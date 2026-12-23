const formConta = document.getElementById('formConta');
const filtroMes = document.getElementById('filtroMes');
const filtroStatusConta = document.getElementById('filtroStatusConta');
const importFinancasFile = document.getElementById('importFinancasFile');

formConta.addEventListener('submit', function(e) {
    e.preventDefault();
    listaContas.push({
        id: novoId(),
        nome: document.getElementById('contaNome').value.trim(),
        categoria: document.getElementById('contaCategoria').value,
        valor: parseFloat(document.getElementById('contaValor').value),
        vencimento: document.getElementById('contaVencimento').value,
        diaRecorrencia: parseInt(document.getElementById('contaVencimento').value.slice(-2), 10),
        recorrente: document.getElementById('contaRecorrente').value === 'fixa',
        paga: false
    });
    salvarContas();
    atualizarFiltroMeses();
    renderizarContas();
    formConta.reset();
});

filtroMes.addEventListener('change', renderizarContas);
filtroStatusConta.addEventListener('change', renderizarContas);
document.getElementById('btnPdfFinancas').addEventListener('click', gerarPdfFinancas);
document.getElementById('btnExportarFinancas').addEventListener('click', exportarBackupFinancas);
document.getElementById('btnImportarFinancas').addEventListener('click', function() { importFinancasFile.click(); });
importFinancasFile.addEventListener('change', importarBackupFinancas);

function alternarPagamento(id) {
    const conta = listaContas.find(function(c) { return c.id === id; });
    if (!conta) return;

    conta.paga = !conta.paga;

    if (conta.paga && conta.recorrente && !conta.proximaGerada) {
        nrskConfirmar('Conta fixa paga! Deseja lançar automaticamente a fatura do próximo mês?', { titulo: 'Conta recorrente', okTexto: 'Lançar próximo mês' }).then(function(sim) {
            if (!sim) return;
            conta.proximaGerada = true;
            listaContas.push({
                id: novoId(),
                nome: conta.nome,
                categoria: conta.categoria,
                valor: conta.valor,
                vencimento: avancarUmMes(conta.vencimento, conta.diaRecorrencia),
                diaRecorrencia: conta.diaRecorrencia || parseInt(conta.vencimento.slice(-2), 10),
                recorrente: true,
                paga: false
            });
            salvarContas();
            atualizarFiltroMeses();
            renderizarContas();
            nrskToast('Próxima fatura agendada.', 'sucesso');
        });
    }
    salvarContas();
    atualizarFiltroMeses();
    renderizarContas();
}

async function removerConta(id) {
    if (await nrskConfirmar('Excluir esta conta?', { titulo: 'Excluir conta', okTexto: 'Excluir', perigo: true })) {
        listaContas = listaContas.filter(function(c) { return c.id !== id; });
        salvarContas();
        atualizarFiltroMeses();
        renderizarContas();
        nrskToast('Conta excluída.', 'sucesso');
    }
}

function atualizarFiltroMeses() {
    const valorAtual = filtroMes.value;
    const meses = new Set();
    listaContas.forEach(function(c) {
        if (c.vencimento) meses.add(c.vencimento.substring(0, 7));
    });

    filtroMes.innerHTML = '<option value="Todos">Todos os meses</option>';
    Array.from(meses).sort().forEach(function(ym) {
        const p = ym.split('-');
        const opt = document.createElement('option');
        opt.value = ym;
        opt.textContent = p[1] + '/' + p[0];
        filtroMes.appendChild(opt);
    });
    if (Array.from(meses).includes(valorAtual)) filtroMes.value = valorAtual;
}

function obterContasFiltradas() {
    const mesSel = filtroMes.value;
    const statusSel = filtroStatusConta.value;

    return listaContas.filter(function(c) {
        const bateMes = mesSel === 'Todos' || (c.vencimento && c.vencimento.startsWith(mesSel));
        const bateStatus = statusSel === 'Todos' || (statusSel === 'Pagas' && c.paga) || (statusSel === 'Pendentes' && !c.paga);
        return bateMes && bateStatus;
    }).sort(function(a, b) {
        return a.vencimento.localeCompare(b.vencimento);
    });
}

function renderizarContas() {
    const container = document.getElementById('listaContas');
    const filtradas = obterContasFiltradas();
    container.innerHTML = '';

    let total = 0, pago = 0, pendente = 0;
    filtradas.forEach(function(c) {
        total += c.valor;
        if (c.paga) pago += c.valor; else pendente += c.valor;
    });

    document.getElementById('totalGeral').textContent = formatarMoeda(total);
    document.getElementById('totalPago').textContent = formatarMoeda(pago);
    document.getElementById('totalPendente').textContent = formatarMoeda(pendente);

    if (filtradas.length === 0) {
        nrskRenderEmptyState(container, {
            icone: 'bill',
            titulo: 'Nenhuma conta encontrada',
            texto: 'Adicione suas contas fixas ou avulsas para acompanhar vencimentos e pagamentos.',
            acaoTexto: '＋ Nova conta',
            onAcao: function() {
                if (window.nrskFormularios && window.nrskFormularios.formConta) window.nrskFormularios.formConta.abrir();
            }
        });
        return;
    }

    filtradas.forEach(function(c) {
        const dias = diasAteVencimento(c.vencimento);
        let cardClass = '';
        let badge = '<span class="badge badge-ok">Em dia</span>';

        if (c.paga) {
            cardClass = 'status-paga';
            badge = '<span class="badge badge-ok">Paga</span>';
        } else if (dias < 0) {
            cardClass = 'status-atrasada';
            badge = '<span class="badge badge-late">Vencida há ' + Math.abs(dias) + 'd</span>';
        } else if (dias <= 5) {
            cardClass = 'status-alerta';
            badge = '<span class="badge badge-warn">Vence em ' + dias + 'd</span>';
        }

        const card = document.createElement('div');
        card.className = 'bill-card ' + cardClass;
        card.innerHTML =
            '<div class="bill-info">' +
                '<h3>' + esc(c.nome) + (c.recorrente ? ' 🔄' : '') + '</h3>' +
                '<div class="bill-meta">' +
                    '<span>📁 ' + esc(c.categoria) + '</span>' +
                    '<span>📅 Vence: <strong>' + formatarDataBR(c.vencimento) + '</strong></span>' +
                    badge +
                '</div>' +
            '</div>' +
            '<div class="bill-actions">' +
                '<span class="bill-value">' + formatarMoeda(c.valor) + '</span>' +
                '<button type="button" class="btn-pay ' + (c.paga ? 'paid' : '') + '" onclick="alternarPagamento(' + c.id + ')">' + (c.paga ? '✅ Paga' : 'Marcar Paga') + '</button>' +
                '<button type="button" class="btn-delete" onclick="removerConta(' + c.id + ')" title="Excluir">🗑️</button>' +
            '</div>';
        container.appendChild(card);
    });
}

atualizarFiltroMeses();
renderizarContas();
