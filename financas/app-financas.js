const $ = function(id) { return document.getElementById(id); };
let indiceMesGrafico = 5;

function aplicarPrivacidadeFinancas() {
    const privado = typeof nrskPrivacidadeAtiva === 'function' && nrskPrivacidadeAtiva();
    document.body.classList.toggle('nrsk-privado', privado);
    const btn = $('btnPrivacidadeFinancas');
    if (btn) {
        btn.setAttribute('aria-pressed', String(privado));
        btn.title = privado ? 'Mostrar valores' : 'Ocultar valores';
        btn.setAttribute('aria-label', btn.title);
        const b = btn.querySelector('b');
        if (b) b.textContent = privado ? 'Mostrar' : 'Ocultar';
    }
    const seletores = '#resSaldo,#resFaturaAtual,#resInvest,#resPatrimonio,#resEntradas,#resSaidas,#resPrevisto,#resResultadoInv,#totalGeral,#totalPago,#totalPendente,#invValorAtual,#invCusto,#invNaoRealizado,#invRealizado,#invResultadoMes,#moedasBox .summary-card strong,.bill-value,.asset-metrics strong,.allocation-meta strong';
    document.querySelectorAll(seletores).forEach(function(el) {
        if (privado) {
            if (el.textContent !== 'R$ •••••') el.dataset.valorReal = el.textContent;
            el.textContent = 'R$ •••••';
        } else if (el.dataset.valorReal) {
            if (el.textContent === 'R$ •••••') el.textContent = el.dataset.valorReal;
            delete el.dataset.valorReal;
        }
    });
    const detalhe = $('graficoDetalhe');
    if (detalhe && detalhe.dataset.mesRotulo) {
        detalhe.innerHTML = '<strong>' + esc(detalhe.dataset.mesRotulo) + '</strong>' +
            (privado
                ? '<span>Entradas: R$ ••••• · Saídas: R$ ••••• · Saldo: R$ •••••</span>'
                : '<span>Entradas: ' + esc(dinheiro(detalhe.dataset.entradas)) + ' · Saídas: ' + esc(dinheiro(detalhe.dataset.saidas)) + ' · Saldo: <span class="' + (Number(detalhe.dataset.saldo) >= 0 ? 'positivo' : 'negativo') + '">' + esc(dinheiro(detalhe.dataset.saldo)) + '</span></span>');
    }
}
if ($('btnPrivacidadeFinancas')) {
    $('btnPrivacidadeFinancas').addEventListener('click', function() {
        nrskAlternarPrivacidade();
        renderTudo();
    });
}

// Botão ＋ dos cartões (conta corrente / investimentos): mostra ou esconde o campo de valor
function fecharEdicao(idBox) {
    const box = $(idBox); if (!box) return; box.style.display = 'none';
    const b = document.querySelector('.btn-mais[data-alvo="' + idBox + '"]'); if (b) b.textContent = '＋';
}
document.addEventListener('click', function(e) {
    const b = e.target.closest ? e.target.closest('.btn-mais') : null; if (!b) return;
    const box = $(b.dataset.alvo), abrir = box.style.display === 'none';
    box.style.display = abrir ? 'flex' : 'none';
    b.textContent = abrir ? '✕' : '＋';
    if (abrir) box.querySelector('input').focus();
});

function renderResumo() {
    const p = previsaoAtual();
    $('resSaldo').textContent = dinheiro(p.saldo);
    $('resInvest').textContent = dinheiro(totalCarteiraInvestimentos());
    $('legendaResInvest').textContent = 'Ver carteira →';
    $('resPatrimonio').textContent = dinheiro(patrimonio());
    $('resEntradas').textContent = dinheiro(p.entradas);
    $('resSaidas').textContent = dinheiro(p.saidas);
    $('resPrevisto').textContent = dinheiro(p.previsto);
    $('resResultadoInv').textContent = dinheiro(resultadoInvestimentos(chaveMes(new Date())));
    $('resResultadoInv').className = resultadoInvestimentos(chaveMes(new Date())) >= 0 ? 'positivo' : 'negativo';
    const pendentesCasa = lerContasCasa().filter(function(c) { return !c.paga; }).length;
    $('resContasPendentes').textContent = pendentesCasa + (pendentesCasa === 1 ? ' pendente' : ' pendentes');
    $('btnIrContas').classList.toggle('card-pending', pendentesCasa > 0);
    if (!(fin.cartoes || []).length) $('resFaturaAtual').textContent = 'Sem cartão';
    else {
        const totalFaturas = (fin.cartoes || []).reduce(function(total, cartao) { return total + Math.max(0, faturaAtualDoCartao(cartao).restante); }, 0);
        $('resFaturaAtual').textContent = 'Fatura: ' + dinheiro(totalFaturas);
    }
    $('resPrevisto').className = p.previsto >= 0 ? 'positivo' : 'negativo';
    const s = fin.salario, chave = chaveMes(new Date());
    $('salInfo').textContent = Number(s.valor) > 0
        ? 'Salário: ' + dinheiro(s.valor) + ' todo dia ' + s.dia + (s.ultimoMes === chave ? ' • já recebido neste mês ✅' : ' • ainda não marcado como recebido neste mês')
        : 'Nenhum salário cadastrado.';
}

function renderReceb() {
    const c = $('listaReceb'); c.innerHTML = '';
    const lista = fin.recebimentos.slice().sort(function(a, b) { return String(a.data).localeCompare(String(b.data)); });
    if (!lista.length) { nrskRenderEmptyState(c, { icone: 'wallet', titulo: 'Nenhum valor a receber', texto: 'Agende pagamentos futuros para acompanhar o previsto do mês.' }); return; }
    lista.forEach(function(r) {
        const d = document.createElement('div'); d.className = 'bill-card' + (r.recebido ? ' status-paga' : '');
        d.innerHTML = '<div class="bill-info"><h3>' + esc(r.desc) + '</h3><div class="bill-meta"><span>📅 ' + esc(String(r.data).split('-').reverse().join('/')) + '</span></div></div>' +
            '<div class="bill-actions"><span class="bill-value">' + dinheiro(r.valor) + '</span>' +
            '<button type="button" class="btn-pay ' + (r.recebido ? 'paid' : '') + '" onclick="alternarRecebido(' + r.id + ')">' + (r.recebido ? '✅ Recebido' : 'Marcar recebido') + '</button>' +
            '<button type="button" class="btn-delete" onclick="removerReceb(' + r.id + ')" title="Excluir">🗑️</button></div>';
        c.appendChild(d);
    });
}

function renderAss() {
    const c = $('listaAss'); c.innerHTML = '';
    if (!fin.assinaturas.length) { nrskRenderEmptyState(c, { icone: 'bill', titulo: 'Nenhuma assinatura cadastrada', texto: 'Adicione cobranças mensais recorrentes como streaming ou internet.' }); return; }
    fin.assinaturas.slice().sort(function(a, b) { return a.dia - b.dia; }).forEach(function(a) {
        const d = document.createElement('div'); d.className = 'bill-card' + (a.ativa === false ? ' status-paga' : '');
        d.innerHTML = '<div class="bill-info"><h3>' + esc(a.nome) + '</h3><div class="bill-meta"><span>📅 Cobra todo dia ' + esc(a.dia) + '</span></div></div>' +
            '<div class="bill-actions"><span class="bill-value">' + dinheiro(a.valor) + '</span>' +
            '<button type="button" class="btn-pay ' + (a.ativa === false ? '' : 'paid') + '" onclick="alternarAss(' + a.id + ')">' + (a.ativa === false ? 'Pausada' : '✅ Ativa') + '</button>' +
            '<button type="button" class="btn-delete" onclick="removerAss(' + a.id + ')" title="Excluir">🗑️</button></div>';
        c.appendChild(d);
    });
}

function renderGrafico() {
    const dados = serieMeses(6), NS = 'http://www.w3.org/2000/svg';
    const W = 600, H = 220, base = 190, topo = 20, alt = base - topo;
    const max = Math.max.apply(null, dados.map(function(m) { return Math.max(m.entradas, m.saidas); }).concat([1]));
    if (indiceMesGrafico < 0 || indiceMesGrafico >= dados.length) indiceMesGrafico = dados.length - 1;
    const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    const criar = function(pai, tag, attrs, txt) { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (txt !== undefined) e.textContent = txt; pai.appendChild(e); return e; };
    criar(svg, 'line', { x1: 0, y1: base, x2: W, y2: base, stroke: 'currentColor', 'stroke-opacity': 0.25 });
    const larg = W / dados.length;
    const grupos = [];
    const selecionar = function(idx) {
        indiceMesGrafico = idx;
        grupos.forEach(function(g, gi) { g.classList.toggle('ativo', gi === idx); });
        const m = dados[idx], saldoMes = r2(m.entradas - m.saidas);
        const det = $('graficoDetalhe');
        if (det) {
            det.dataset.mesRotulo = m.rotulo.toUpperCase();
            det.dataset.entradas = String(m.entradas);
            det.dataset.saidas = String(m.saidas);
            det.dataset.saldo = String(saldoMes);
            aplicarPrivacidadeFinancas();
        }
    };
    dados.forEach(function(m, i) {
        const g = criar(svg, 'g', { 'class': 'chart-bar-group' + (i === indiceMesGrafico ? ' ativo' : ''), tabindex: '0', role: 'button', 'aria-label': m.rotulo + ': ver entradas e saídas' });
        criar(g, 'rect', { x: i * larg + 4, y: topo - 6, width: larg - 8, height: H - topo, rx: 8, 'class': 'chart-hit' });
        const x0 = i * larg + larg * 0.18, bw = larg * 0.3;
        [['entradas', 'bar-in', 0], ['saidas', 'bar-out', 1]].forEach(function(b) {
            const h = Math.max(m[b[0]] > 0 ? 2 : 0, m[b[0]] / max * alt);
            criar(g, 'rect', { x: x0 + b[2] * (bw + 4), y: base - h, width: bw, height: h, rx: 3, 'class': b[1] });
        });
        criar(g, 'text', { x: i * larg + larg / 2, y: base + 16, 'text-anchor': 'middle' }, m.rotulo);
        g.addEventListener('click', function() { selecionar(i); });
        g.addEventListener('keydown', function(e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selecionar(i); } });
        grupos.push(g);
    });
    criar(svg, 'text', { x: 4, y: 12 }, nrskPrivacidadeAtiva() ? 'R$ •••••' : dinheiro(max));
    $('grafico').innerHTML = ''; $('grafico').appendChild(svg);
    selecionar(indiceMesGrafico);
}

function renderCx() {
    const c = $('listaCx'); c.innerHTML = '';
    if (!fin.caixinhas.length) { nrskRenderEmptyState(c, { icone: 'wallet', titulo: 'Nenhuma caixinha cadastrada', texto: 'Crie reservas separadas da conta corrente ou informe valores que já possui.', acaoTexto: '＋ Nova caixinha', onAcao: function() { const b = $('btnNovaCaixinha'); if (b) b.click(); } }); return; }
    fin.caixinhas.forEach(function(x) {
        const d = document.createElement('div'); d.className = 'bill-card';
        d.innerHTML = '<div class="bill-info"><h3>🐷 ' + esc(x.nome) + '</h3></div><div class="bill-actions reserve-actions"><span class="bill-value">' + dinheiro(x.valor) + '</span>' +
            '<button type="button" class="btn-pay" onclick="movimentarCx(' + x.id + ', \'guardar\')" title="Mover dinheiro da conta corrente para esta caixinha">＋ Guardar</button>' +
            '<button type="button" class="btn-pay" onclick="movimentarCx(' + x.id + ', \'resgatar\')" title="Mover dinheiro desta caixinha para a conta corrente">↗ Resgatar</button>' +
            '<button type="button" class="btn-delete" onclick="removerCx(' + x.id + ')" title="' + (Number(x.valor) > 0 ? 'Excluir e devolver o saldo à conta corrente' : 'Excluir caixinha') + '">🗑️</button></div>';
        c.appendChild(d);
    });
}
async function movimentarCx(id, operacao) {
    const x = fin.caixinhas.find(function(i) { return i.id === id; }); if (!x) return;
    if (operacao !== 'guardar' && operacao !== 'resgatar') return;
    const guardar = operacao === 'guardar';
    const disponivel = guardar ? Number(fin.saldo) : Number(x.valor);
    const pergunta = guardar
        ? 'Será transferido da conta corrente para "' + x.nome + '". Disponível: ' + dinheiro(disponivel)
        : 'Será devolvido de "' + x.nome + '" para a conta corrente. Disponível: ' + dinheiro(disponivel);
    const valorInformado = await nrskPrompt(pergunta, { titulo: guardar ? 'Guardar na caixinha' : 'Resgatar da caixinha', label: 'Valor (R$)', tipo: 'number', step: '0.01', min: '0.01', placeholder: '0,00', okTexto: guardar ? 'Guardar' : 'Resgatar' });
    if (valorInformado === null) return;
    const valor = r2(Number(String(valorInformado).trim().replace(',', '.')));
    if (!isFinite(valor) || valor <= 0) return nrskToast('Informe um valor maior que zero.', 'erro');
    if (valor > disponivel) return nrskToast(guardar ? 'O saldo da conta corrente é insuficiente para esse depósito.' : 'A caixinha não tem saldo suficiente para esse resgate.', 'erro');

    const snapshotAnterior = JSON.stringify(fin);
    try {
        if (guardar) {
            fin.saldo = r2(Number(fin.saldo) - valor);
            x.valor = r2(Number(x.valor) + valor);
        } else {
            x.valor = r2(Number(x.valor) - valor);
            fin.saldo = r2(Number(fin.saldo) + valor);
        }
        addHist('transferencia', (guardar ? 'Depósito na caixinha: ' : 'Resgate da caixinha: ') + x.nome, valor, 'Caixinha', 'cx-' + operacao + '-' + x.id + '-' + novoId());
        salvarFin();
    } catch (err) {
        fin = JSON.parse(snapshotAnterior);
        return nrskToast('Não foi possível salvar a transferência. Nenhum valor foi alterado.', 'erro');
    }
    renderTudo();
    nrskToast((guardar ? 'Guardado ' : 'Resgatado ') + dinheiro(valor) + ' em "' + x.nome + '".', 'sucesso');
}
async function removerCx(id) {
    const x = fin.caixinhas.find(function(i) { return i.id === id; }); if (!x) return;
    const valor = Number(x.valor) || 0;
    const confirmacao = valor > 0
        ? 'Excluir a caixinha "' + x.nome + '"? O saldo de ' + dinheiro(valor) + ' será devolvido à conta corrente.'
        : 'Excluir esta caixinha?';
    if (!(await nrskConfirmar(confirmacao, { titulo: 'Excluir caixinha', okTexto: 'Excluir', perigo: true }))) return;
    const snapshotAnterior = JSON.stringify(fin);
    try {
        if (valor > 0) {
            fin.saldo = r2(Number(fin.saldo) + valor);
            addHist('transferencia', 'Resgate ao excluir a caixinha: ' + x.nome, valor, 'Caixinha', 'cx-resgatar-' + x.id + '-' + novoId());
        }
        fin.caixinhas = fin.caixinhas.filter(function(i) { return i.id !== id; });
        salvarFin();
    } catch (err) {
        fin = JSON.parse(snapshotAnterior);
        return nrskToast('Não foi possível excluir a reserva. Nenhum valor foi alterado.', 'erro');
    }
    renderTudo();
    nrskToast('Caixinha excluída.', 'sucesso');
}

async function removerGasto(id) {
    const g = fin.gastos.find(function(x) { return x.id === id; }); if (!g) return;
    if (g.origem === 'investimento' && Number.isSafeInteger(g.operacaoId) && typeof removerOperacaoInv === 'function') return removerOperacaoInv(g.operacaoId);
    if (!(await nrskConfirmar('Excluir este gasto? O valor volta para a conta corrente.', { titulo: 'Excluir gasto', okTexto: 'Excluir', perigo: true }))) return;
    fin.gastos = fin.gastos.filter(function(x) { return x.id !== id; }); fin.saldo = r2(fin.saldo + Number(g.valor));
    removerHist('gasto-' + id);
    salvarFin(); renderTudo();
    nrskToast('Gasto excluído e valor devolvido ao saldo.', 'sucesso');
}

async function removerEntrada(id) {
    const x = fin.entradas.find(function(i) { return i.id === id; }); if (!x) return;
    if (!(await nrskConfirmar('Excluir esta entrada? O valor sai da conta corrente.', { titulo: 'Excluir entrada', okTexto: 'Excluir', perigo: true }))) return;
    fin.entradas = fin.entradas.filter(function(i) { return i.id !== id; }); fin.saldo = r2(fin.saldo - Number(x.valor));
    removerHist('ent-' + id); salvarFin(); renderTudo();
    nrskToast('Entrada excluída.', 'sucesso');
}

function botaoExcluirHist(h) {
    const mc = String(h.ref || '').match(/^cartao-(\d+)$/);
    if (mc) return '<button type="button" class="btn-delete" onclick="removerCompraCartao(' + mc[1] + ')" title="Excluir compra do cartão">🗑️</button>';
    const m = String(h.ref || '').match(/^(gasto|ent)-(\d+)$/);
    if (!m) return '';
    const gastoInvestimento = m[1] === 'gasto' && fin.gastos.some(function(g) { return String(g.id) === m[2] && g.origem === 'investimento'; });
    const titulo = gastoInvestimento ? 'Excluir o dividendo e os lançamentos vinculados' : 'Excluir (o valor volta para a conta corrente)';
    return '<button type="button" class="btn-delete" onclick="' + (m[1] === 'gasto' ? 'removerGasto' : 'removerEntrada') + '(' + m[2] + ')" title="' + titulo + '">🗑️</button>';
}

function renderHistorico() {
    const c = $('listaHist'); c.innerHTML = '';
    const filtro = $('histFiltro').value;
    const lista = fin.historico.filter(function(h) { return filtro === 'todos' || h.tipo === filtro; }).sort(function(a, b) { return b.quando - a.quando; });
    if (!lista.length) { nrskRenderEmptyState(c, { icone: 'wallet', titulo: 'Nenhuma movimentação ainda', texto: 'Entradas, saídas e transferências aparecerão aqui automaticamente.' }); return; }
    lista.slice(0, 40).forEach(function(h) {
        const dt = new Date(h.quando), entrada = h.tipo === 'entrada', transferencia = h.tipo === 'transferencia';
        const data = dt.toLocaleDateString('pt-BR'), hora = dt.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
        const d = document.createElement('div'); d.className = 'bill-card';
        d.innerHTML = '<div class="bill-info"><h3>' + (transferencia ? '⇄ ' : (entrada ? '⬆️ ' : '⬇️ ')) + esc(h.desc) + '</h3><div class="bill-meta"><span>📅 ' + esc(data) + ' às ' + esc(hora) + '</span>' + (h.forma ? '<span>💳 ' + esc(h.forma) + '</span>' : '') + (transferencia ? '<span>Não entra no total de gastos/receitas</span>' : '') + '</div></div>' +
            '<div class="bill-actions"><span class="bill-value ' + (transferencia ? '' : (entrada ? 'positivo' : 'negativo')) + '">' + (transferencia ? '↔ ' : (entrada ? '+ ' : '- ')) + dinheiro(h.valor) + '</span>' + botaoExcluirHist(h) + '</div>';
        c.appendChild(d);
    });
    if (lista.length > 40) { const p = document.createElement('p'); p.style.cssText = 'color:var(--text-muted);font-size:13px;text-align:center;margin-top:8px'; p.textContent = 'Mostrando as 40 movimentações mais recentes de ' + lista.length + '.'; c.appendChild(p); }
}

const NOMES_MOEDA = { USD: 'Dólar', EUR: 'Euro', GBP: 'Libra esterlina', CAD: 'Dólar canadense', AUD: 'Dólar australiano', CHF: 'Franco suíço', JPY: 'Iene', CNY: 'Yuan', MXN: 'Peso mexicano', ARS: 'Peso argentino', CLP: 'Peso chileno', UYU: 'Peso uruguaio', PYG: 'Guarani' };
function dinheiroMoeda(v, cod) {
    try { return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: cod }).format(r2(v)); } catch (e) { return cod + ' ' + r2(v).toLocaleString('pt-BR', { minimumFractionDigits: 2 }); }
}
function renderMoedas() {
    const box = $('moedasBox'); box.innerHTML = '';
    const brl = document.createElement('div'); brl.className = 'summary-card';
    brl.innerHTML = '<span>Real em espécie (BRL)</span><button type="button" class="btn-mais" data-alvo="especieEdit" title="Alterar valor" aria-label="Alterar valor">＋</button>' +
        '<strong>' + esc(dinheiro(fin.especieBRL || 0)) + '</strong>' +
        '<div class="saldo-edit" id="especieEdit" style="display:none"><input type="number" id="inEspecie" step="0.01" min="0" placeholder="Valor em reais">' +
        '<div class="edit-ops"><button type="button" class="btn-add" onclick="ajustarEspecie(\'somar\')">＋ Somar</button>' +
        '<button type="button" class="btn-add" onclick="ajustarEspecie(\'subtrair\')">− Tirar</button>' +
        '<button type="button" class="btn-add" onclick="ajustarEspecie(\'definir\')">= Definir</button></div></div>';
    box.appendChild(brl);
    Object.keys(fin.moedas).filter(function(cod) { return /^[A-Z]{3}$/.test(cod); }).forEach(function(cod) {
        const fixa = cod === 'USD' || cod === 'EUR';
        const d = document.createElement('div'); d.className = 'summary-card';
        d.innerHTML = '<span>' + esc(NOMES_MOEDA[cod] || cod) + ' em espécie (' + esc(cod) + ')</span><button type="button" class="btn-mais" data-alvo="moedaEdit-' + esc(cod) + '" title="Alterar valor" aria-label="Alterar valor">＋</button>' +
            '<strong>' + esc(dinheiroMoeda(fin.moedas[cod], cod)) + '</strong>' +
            '<div class="saldo-edit" id="moedaEdit-' + esc(cod) + '" style="display:none"><input type="number" id="inMoeda-' + esc(cod) + '" step="0.01" min="0" placeholder="Valor nesta moeda">' +
            '<div class="edit-ops"><button type="button" class="btn-add" onclick="ajustarMoeda(\'' + cod + '\', \'somar\')">＋ Somar</button>' +
            '<button type="button" class="btn-add" onclick="ajustarMoeda(\'' + cod + '\', \'subtrair\')">− Tirar</button>' +
            '<button type="button" class="btn-add" onclick="ajustarMoeda(\'' + cod + '\', \'definir\')">= Definir</button>' +
            (fixa ? '' : '<button type="button" class="btn-add btn-perigo" onclick="removerMoeda(\'' + cod + '\')" title="Remover esta moeda">🗑️ Remover</button>') + '</div></div>';
        box.appendChild(d);
    });
    const adicionar = document.createElement('button');
    adicionar.type = 'button'; adicionar.className = 'summary-card add-currency-card';
    adicionar.setAttribute('aria-label', 'Adicionar moeda estrangeira');
    adicionar.setAttribute('aria-expanded', String(!$('boxOutraMoeda').hidden));
    adicionar.innerHTML = '<span class="add-currency-icon" aria-hidden="true"></span><strong>Adicionar moeda</strong><small>Outra moeda em espécie</small>';
    adicionar.addEventListener('click', function() {
        const formulario = $('boxOutraMoeda');
        formulario.hidden = !formulario.hidden;
        adicionar.setAttribute('aria-expanded', String(!formulario.hidden));
        if (!formulario.hidden) $('moedaCod').focus();
    });
    box.appendChild(adicionar);
}
function ajustarEspecie(op) {
    const campo = $('inEspecie'), v = parseFloat(campo.value), atual = Number(fin.especieBRL) || 0;
    if (!isFinite(v) || v < 0) return nrskToast('Digite um valor válido em reais.', 'erro');
    if (op === 'definir') fin.especieBRL = r2(v);
    else {
        if (!(v > 0)) return nrskToast('Digite um valor maior que zero.', 'erro');
        if (op === 'subtrair' && v > atual) return nrskToast('O valor é maior que o espécie em reais.', 'erro');
        fin.especieBRL = r2(atual + (op === 'somar' ? v : -v));
    }
    salvarFin(); renderTudo();
    nrskToast('Dinheiro em espécie atualizado.', 'sucesso');
}
function ajustarMoeda(cod, op) {
    const campo = $('inMoeda-' + cod), v = parseFloat(campo.value), atual = Number(fin.moedas[cod]) || 0;
    if (!/^[A-Z]{3}$/.test(cod) || !isFinite(v) || v < 0) return nrskToast('Digite um valor válido nesta moeda.', 'erro');
    if (op === 'definir') fin.moedas[cod] = r2(v);
    else {
        if (!(v > 0)) return nrskToast('Digite um valor maior que zero.', 'erro');
        if (op === 'subtrair' && v > atual) return nrskToast('O valor é maior que o saldo desta moeda.', 'erro');
        fin.moedas[cod] = r2(atual + (op === 'somar' ? v : -v));
    }
    salvarFin(); renderTudo();
    nrskToast('Saldo de ' + cod + ' atualizado.', 'sucesso');
}
async function removerMoeda(cod) { if (cod === 'USD' || cod === 'EUR') return; if (!(await nrskConfirmar('Remover ' + (NOMES_MOEDA[cod] || cod) + ' da lista?', { titulo: 'Remover moeda', okTexto: 'Remover', perigo: true }))) return; delete fin.moedas[cod]; salvarFin(); renderTudo(); nrskToast('Moeda removida.', 'sucesso'); }
$('formMoeda').addEventListener('submit', function(e) {
    e.preventDefault();
    const cod = $('moedaCod').value;
    if (Object.prototype.hasOwnProperty.call(fin.moedas, cod)) return nrskToast('Esta moeda já está cadastrada. Altere o valor no cartão correspondente.', 'aviso');
    fin.moedas[cod] = r2(parseFloat($('moedaValor').value) || 0);
    e.target.reset(); $('boxOutraMoeda').hidden = true; salvarFin(); renderTudo();
    nrskToast(cod + ' adicionada.', 'sucesso');
});


// ---- Cartão de crédito ----
function nomeMesReferencia(mes) {
    const nomes = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
    const p = String(mes).split('-');
    return nomes[+p[1] - 1] + '/' + p[0];
}
function renderCartoes() {
    const c = $('listaCartoes'); if (!c) return;
    c.innerHTML = '';
    const seletor = $('compraCartaoId');
    if (seletor) {
        const atual = seletor.value;
        seletor.innerHTML = (fin.cartoes || []).map(function(cartao) {
            return '<option value="' + cartao.id + '">' + esc(cartao.nome) + '</option>';
        }).join('');
        if (atual) seletor.value = atual;
    }
    if ($('boxCompraCartao')) $('boxCompraCartao').hidden = !(fin.cartoes || []).length;
    if (!(fin.cartoes || []).length) {
        nrskRenderEmptyState(c, { icone: 'wallet', titulo: 'Nenhum cartão cadastrado', texto: 'Cadastre seu cartão abaixo com limite, dia de fechamento e dia de vencimento para acompanhar a fatura.' });
        return;
    }
    fin.cartoes.forEach(function(cartao) {
        const atual = faturaAtualDoCartao(cartao);
        const proxima = faturaDoMes(cartao, mesSomado(atual.mesReferencia, 1));
        const usado = limiteUsadoCartao(cartao);
        const limite = Number(cartao.limite) || 0;
        const disponivel = Math.max(0, r2(limite - usado));
        const pct = limite > 0 ? Math.min(100, Math.round(usado / limite * 100)) : 0;
        const compras = (fin.comprasCartao || []).filter(function(x) { return x.cartaoId === cartao.id; })
            .slice().sort(function(a, b) { return String(b.data).localeCompare(String(a.data)) || b.id - a.id; });
        const d = document.createElement('div'); d.className = 'bill-card cartao-card';
        let html = '<div class="bill-info"><h3>💳 ' + esc(cartao.nome) + (cartao.final4 ? ' <small>•••• ' + esc(cartao.final4) + '</small>' : '') + '</h3>' +
            '<div class="bill-meta"><span>Fecha dia ' + esc(cartao.diaFechamento) + '</span><span>Vence dia ' + esc(cartao.diaVencimento) + '</span></div>' +
            '<div class="cartao-resumo">' +
            '<div><span>Fatura atual (' + esc(nomeMesReferencia(atual.mesReferencia)) + ')</span><strong>' + dinheiro(atual.total) + '</strong>' +
            (atual.pago > 0 ? '<small>Pago: ' + dinheiro(atual.pago) + ' · Restante: ' + dinheiro(atual.restante) + '</small>' : '') + '</div>' +
            '<div><span>Próxima fatura (' + esc(nomeMesReferencia(proxima.mesReferencia)) + ')</span><strong>' + dinheiro(proxima.total) + '</strong></div>' +
            '<div><span>Limite disponível</span><strong>' + dinheiro(disponivel) + '</strong><small>de ' + dinheiro(limite) + ' · usado ' + dinheiro(usado) + '</small></div>' +
            '</div>' +
            '<div class="cartao-barra" role="img" aria-label="Limite usado: ' + pct + '%"><i style="width:' + pct + '%"></i></div>';
        if (atual.itens.length) {
            html += '<div class="cartao-itens"><h4>Compras da fatura atual</h4>' + atual.itens.map(function(item) {
                return '<div class="cartao-item"><span>' + esc(item.compra.desc) + (item.totalParcelas > 1 ? ' <small>(' + (item.indice + 1) + '/' + item.totalParcelas + ')</small>' : '') + '</span><strong>' + dinheiro(item.valor) + '</strong></div>';
            }).join('') + '</div>';
        }
        if (compras.length) {
            html += '<div class="cartao-itens"><h4>Compras lançadas</h4>' + compras.slice(0, 10).map(function(compra) {
                return '<div class="cartao-item"><span>' + esc(compra.desc) + ' <small>' + esc(String(compra.data).split('-').reverse().join('/')) +
                    ((Number(compra.parcelas) || 1) > 1 ? ' · ' + compra.parcelas + 'x de ' + dinheiro(valorParcela(compra, 0)) : '') + '</small></span>' +
                    '<strong>' + dinheiro(compra.valorTotal) + '</strong>' +
                    '<button type="button" class="btn-delete" onclick="removerCompraCartao(' + compra.id + ')" title="Excluir compra">🗑️</button></div>';
            }).join('') + '</div>';
        }
        html += '</div><div class="bill-actions cartao-acoes">' +
            (atual.restante > 0.004 ? '<button type="button" class="btn-pay" onclick="pagarFatura(' + cartao.id + ')">Pagar fatura</button>' : '<span class="btn-pay paid">✅ Fatura em dia</span>') +
            '<button type="button" class="btn-delete" onclick="removerCartao(' + cartao.id + ')" title="Excluir cartão">🗑️</button></div>';
        d.innerHTML = html;
        c.appendChild(d);
    });
}
async function pagarFatura(cartaoId) {
    const cartao = (fin.cartoes || []).find(function(c) { return c.id === cartaoId; }); if (!cartao) return;
    const fatura = faturaAtualDoCartao(cartao);
    if (!(fatura.restante > 0.004)) return nrskToast('Esta fatura já está paga.', 'aviso');
    const informado = await nrskPrompt(
        'Fatura de ' + nomeMesReferencia(fatura.mesReferencia) + ' do ' + cartao.nome + ': total ' + dinheiro(fatura.total) +
        (fatura.pago > 0 ? ', já pago ' + dinheiro(fatura.pago) : '') + '. O valor será debitado da conta corrente.',
        { titulo: 'Pagar fatura', label: 'Valor do pagamento (R$)', tipo: 'number', step: '0.01', min: '0.01', valorInicial: fatura.restante.toFixed(2), okTexto: 'Pagar' });
    if (informado === null) return;
    const valor = r2(Number(String(informado).trim().replace(',', '.')));
    if (!isFinite(valor) || valor <= 0) return nrskToast('Informe um valor maior que zero.', 'erro');
    if (valor > fatura.restante + 0.004) return nrskToast('O valor é maior que o restante da fatura (' + dinheiro(fatura.restante) + ').', 'erro');
    fin.pagamentosFatura.push({ id: novoId(), cartaoId: cartao.id, mesReferencia: fatura.mesReferencia, valor: valor, data: hojeISO() });
    fin.saldo = r2(fin.saldo - valor);
    addHist('transferencia', 'Pagamento de fatura: ' + cartao.nome + ' (' + nomeMesReferencia(fatura.mesReferencia) + ')', valor, 'Cartão de crédito', 'fatura-' + cartao.id + '-' + fatura.mesReferencia + '-' + novoId());
    salvarFin(); renderTudo();
    nrskToast('Fatura paga: ' + dinheiro(valor) + ' debitados da conta corrente.', 'sucesso');
}
async function removerCompraCartao(id) {
    const compra = (fin.comprasCartao || []).find(function(c) { return c.id === id; }); if (!compra) return;
    if (!(await nrskConfirmar('Excluir a compra "' + compra.desc + '" (' + dinheiro(compra.valorTotal) + ') do cartão? As parcelas saem das faturas.', { titulo: 'Excluir compra do cartão', okTexto: 'Excluir', perigo: true }))) return;
    fin.comprasCartao = fin.comprasCartao.filter(function(c) { return c.id !== id; });
    removerHist('cartao-' + id);
    salvarFin(); renderTudo();
    nrskToast('Compra excluída do cartão.', 'sucesso');
}
async function removerCartao(id) {
    const cartao = (fin.cartoes || []).find(function(c) { return c.id === id; }); if (!cartao) return;
    const qtd = (fin.comprasCartao || []).filter(function(c) { return c.cartaoId === id; }).length;
    if (!(await nrskConfirmar('Excluir o cartão "' + cartao.nome + '"' + (qtd ? ' e as ' + qtd + ' compra(s) lançadas nele' : '') + '?', { titulo: 'Excluir cartão', okTexto: 'Excluir', perigo: true }))) return;
    (fin.comprasCartao || []).filter(function(c) { return c.cartaoId === id; }).forEach(function(c) { removerHist('cartao-' + c.id); });
    fin.comprasCartao = (fin.comprasCartao || []).filter(function(c) { return c.cartaoId !== id; });
    fin.pagamentosFatura = (fin.pagamentosFatura || []).filter(function(p) { return p.cartaoId !== id; });
    fin.cartoes = fin.cartoes.filter(function(c) { return c.id !== id; });
    salvarFin(); renderTudo();
    nrskToast('Cartão excluído.', 'sucesso');
}
$('formCartao').addEventListener('submit', function(e) {
    e.preventDefault();
    const nome = $('cartaoNome').value.trim();
    const limite = r2(parseFloat($('cartaoLimite').value));
    const fechamento = parseInt($('cartaoFechamento').value, 10);
    const vencimento = parseInt($('cartaoVencimento').value, 10);
    const final4 = $('cartaoFinal4').value.replace(/\D/g, '').slice(0, 4);
    if (!nome || !isFinite(limite) || limite < 0 || !(fechamento >= 1 && fechamento <= 31) || !(vencimento >= 1 && vencimento <= 31)) {
        return nrskToast('Confira nome, limite, fechamento e vencimento do cartão.', 'erro');
    }
    fin.cartoes.push({ id: novoId(), nome: nome, limite: limite, diaFechamento: fechamento, diaVencimento: vencimento, final4: final4 });
    e.target.reset(); salvarFin(); renderTudo();
    nrskToast('Cartão ' + nome + ' cadastrado.', 'sucesso');
});
$('formCompraCartao').addEventListener('submit', function(e) {
    e.preventDefault();
    const cartao = (fin.cartoes || []).find(function(c) { return c.id === Number($('compraCartaoId').value); });
    if (!cartao) return nrskToast('Cadastre um cartão primeiro.', 'aviso');
    const valor = r2(parseFloat($('compraValor').value));
    const parcelas = parseInt($('compraParcelas').value, 10);
    const desc = $('compraDesc').value.trim();
    const data = $('compraData').value || hojeISO();
    if (!desc || !(valor > 0) || !(parcelas >= 1 && parcelas <= 60)) return nrskToast('Confira descrição, valor e parcelas da compra.', 'erro');
    const id = novoId();
    fin.comprasCartao.push({ id: id, cartaoId: cartao.id, desc: desc, valorTotal: valor, parcelas: parcelas, data: data, categoria: $('compraCategoria').value });
    addHist('saida', 'Cartão ' + cartao.nome + ': ' + desc + (parcelas > 1 ? ' (' + parcelas + 'x)' : ''), valor, 'Cartão de crédito', 'cartao-' + id, quandoDaData(data));
    e.target.reset(); $('compraParcelas').value = '1'; $('compraData').value = hojeISO();
    salvarFin(); renderTudo();
    nrskToast('Compra lançada no ' + cartao.nome + '.', 'sucesso');
});
$('compraData').value = hojeISO();

function renderTudo() { renderMoedas(); renderCartoes(); renderResumo(); renderHistorico(); renderCx(); renderReceb(); renderAss(); renderGrafico(); if (typeof renderInvestimentos === 'function') renderInvestimentos(); aplicarPrivacidadeFinancas(); if (typeof nrskAtualizarBadgeBackup === 'function') nrskAtualizarBadgeBackup(); }

function alternarRecebido(id) {
    const r = fin.recebimentos.find(function(x) { return x.id === id; }); if (!r) return;
    r.recebido = !r.recebido; fin.saldo = r2(fin.saldo + (r.recebido ? 1 : -1) * Number(r.valor));
    if (r.recebido) addHist('entrada', r.desc, r.valor, r.forma || 'Outro', 'rec-' + id); else removerHist('rec-' + id);
    salvarFin(); renderTudo();
}
async function removerReceb(id) { if (!(await nrskConfirmar('Excluir este valor a receber?', { titulo: 'Excluir a receber', okTexto: 'Excluir', perigo: true }))) return; fin.recebimentos = fin.recebimentos.filter(function(x) { return x.id !== id; }); salvarFin(); renderTudo(); nrskToast('Registro removido.', 'sucesso'); }
function alternarAss(id) { const a = fin.assinaturas.find(function(x) { return x.id === id; }); if (a) { a.ativa = a.ativa === false; salvarFin(); renderTudo(); } }
async function removerAss(id) { if (!(await nrskConfirmar('Excluir esta assinatura?', { titulo: 'Excluir assinatura', okTexto: 'Excluir', perigo: true }))) return; fin.assinaturas = fin.assinaturas.filter(function(x) { return x.id !== id; }); salvarFin(); renderTudo(); nrskToast('Assinatura removida.', 'sucesso'); }

function lerValorAjuste(id, mensagem) {
    const v = parseFloat($(id).value);
    if (!isFinite(v) || v < 0) { nrskToast(mensagem, 'erro'); return null; }
    return v;
}
function ajustarSaldo(op) {
    const v = lerValorAjuste('inSaldo', 'Digite um valor válido para o saldo.'); if (v === null) return;
    if (op === 'definir') fin.saldo = r2(v);
    else {
        if (!(v > 0)) return nrskToast('Digite um valor maior que zero.', 'erro');
        const id = novoId(), data = hojeISO();
        if (op === 'somar') {
            fin.entradas.push({ id: id, desc: 'Depósito / ajuste', valor: r2(v), data: data, forma: 'Ajuste' });
            fin.saldo = r2(fin.saldo + v); addHist('entrada', 'Depósito / ajuste', v, 'Ajuste', 'ent-' + id);
        } else {
            fin.gastos.push({ id: id, desc: 'Retirada / ajuste', valor: r2(v), data: data, categoria: 'Outros', origem: 'manual' });
            fin.saldo = r2(fin.saldo - v); addHist('saida', 'Retirada / ajuste', v, 'Outros', 'gasto-' + id);
        }
    }
    $('inSaldo').value = ''; fecharEdicao('saldoEdit'); salvarFin(); renderTudo();
    nrskToast('Saldo atualizado.', 'sucesso');
}
$('btnSaldo').addEventListener('click', function() { ajustarSaldo('definir'); });
$('btnSaldoMais').addEventListener('click', function() { ajustarSaldo('somar'); });
$('btnSaldoMenos').addEventListener('click', function() { ajustarSaldo('subtrair'); });
$('formSalario').addEventListener('submit', function(e) {
    e.preventDefault(); fin.salario.valor = r2(parseFloat($('salValor').value)); fin.salario.dia = parseInt($('salDia').value, 10); salvarFin(); renderTudo();
    nrskToast('Salário salvo.', 'sucesso');
});
$('btnReceberSalario').addEventListener('click', function() {
    const chave = chaveMes(new Date());
    if (!(Number(fin.salario.valor) > 0)) return nrskToast('Cadastre o salário primeiro.', 'aviso');
    if (fin.salario.ultimoMes === chave) return nrskToast('O salário deste mês já foi marcado como recebido.', 'aviso');
    fin.salario.ultimoMes = chave; fin.saldo = r2(fin.saldo + Number(fin.salario.valor));
    addHist('entrada', 'Salário', fin.salario.valor, 'Salário', 'sal-' + chave);
    salvarFin(); renderTudo();
    nrskToast('Salário creditado na conta corrente.', 'sucesso');
});
$('formReceb').addEventListener('submit', function(e) {
    e.preventDefault();
    fin.recebimentos.push({ id: novoId(), desc: $('recDesc').value.trim(), valor: r2(parseFloat($('recValor').value)), data: $('recData').value, forma: $('recForma').value, recebido: false });
    e.target.reset(); salvarFin(); renderTudo();
});
$('formAss').addEventListener('submit', function(e) {
    e.preventDefault();
    fin.assinaturas.push({ id: novoId(), nome: $('assNome').value.trim(), valor: r2(parseFloat($('assValor').value)), dia: parseInt($('assDia').value, 10), ativa: true });
    e.target.reset(); salvarFin(); renderTudo();
});
if (Number(fin.salario.valor) > 0) { $('salValor').value = fin.salario.valor; $('salDia').value = fin.salario.dia; }
$('formGasto').addEventListener('submit', function(e) {
    e.preventDefault();
    const v = r2(parseFloat($('gValor').value)); if (!(v > 0)) return;
    const gid = novoId(), gdata = $('gData').value || hojeISO();
    fin.gastos.push({ id: gid, desc: $('gDesc').value.trim(), valor: v, data: gdata, categoria: $('gCat').value, origem: 'manual' });
    addHist('saida', $('gDesc').value.trim(), v, $('gCat').value, 'gasto-' + gid, quandoDaData(gdata));
    fin.saldo = r2(fin.saldo - v); // lançou um gasto: sai da conta corrente
    e.target.reset(); $('gData').value = hojeISO(); salvarFin(); renderTudo();
});
$('gData').value = hojeISO();

// Contas pagas também saem da conta corrente (e voltam se desmarcar)
const alternarPagamentoOriginal = alternarPagamento;
alternarPagamento = function(id) {
    const conta = listaContas.find(function(c) { return c.id === id; });
    const estavaPaga = !!(conta && conta.paga);
    alternarPagamentoOriginal(id);
    const depois = listaContas.find(function(c) { return c.id === id; });
    if (depois && !!depois.paga !== estavaPaga) {
        fin.saldo = r2(fin.saldo + (depois.paga ? -1 : 1) * Number(depois.valor));
        if (depois.paga) addHist('saida', 'Conta: ' + depois.nome, depois.valor, 'Conta', 'conta-' + id); else removerHist('conta-' + id);
        salvarFin(); renderTudo();
    }
};

// Contas da casa: qualquer mudança nas contas atualiza o resumo de Finanças
const salvarContasOriginal = salvarContas;
salvarContas = function() { salvarContasOriginal(); renderTudo(); };

function alternarHistoricoContas(abrir) {
    const painel = $('historicoContas');
    const botao = $('btnAlternarHistoricoContas');
    const mostrar = typeof abrir === 'boolean' ? abrir : painel.style.display === 'none';
    painel.style.display = mostrar ? '' : 'none';
    botao.setAttribute('aria-expanded', String(mostrar));
    botao.textContent = mostrar ? 'Ocultar contas e histórico' : 'Ver contas e histórico';
}
$('btnAlternarHistoricoContas').addEventListener('click', function() { alternarHistoricoContas(); });

function abrirAba(nome, atualizarHash) {
    const investimentos = nome === 'investimentos';
    $('aba-geral').style.display = investimentos ? 'none' : '';
    $('aba-investimentos').style.display = investimentos ? '' : 'none';
    $('tabGeral').classList.toggle('active', !investimentos);
    $('tabInvestimentos').classList.toggle('active', investimentos);
    $('tabGeral').setAttribute('aria-selected', String(!investimentos));
    $('tabInvestimentos').setAttribute('aria-selected', String(investimentos));
    if (typeof window.nrskSyncTabPill === 'function') window.nrskSyncTabPill();
    $('tituloPagina').textContent = investimentos ? 'Investimentos' : 'Visão geral';
    $('btnAjudaContextual').title = investimentos ? 'Como usar investimentos' : 'Como usar a visão geral';
    $('btnAjudaContextual').setAttribute('aria-label', $('btnAjudaContextual').title);
    if (atualizarHash !== false) history.replaceState(history.state, '', investimentos ? '#investimentos' : location.pathname + location.search);
    if (investimentos && typeof renderInvestimentos === 'function') renderInvestimentos();
    if (!investimentos && location.hash === '#contas') setTimeout(function() {
        alternarHistoricoContas(true);
        $('sec-contas').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 0);
}
$('tabGeral').addEventListener('click', function() { abrirAba('geral'); });
$('tabInvestimentos').addEventListener('click', function() { abrirAba('investimentos'); });
$('btnAbrirInvestimentos').addEventListener('click', function() { abrirAba('investimentos'); });
$('btnIrCartoes').addEventListener('click', function() {
    abrirAba('geral', false);
    $('sec-cartoes').scrollIntoView({ behavior: 'smooth', block: 'start' });
});
$('btnIrContas').addEventListener('click', function() {
    history.replaceState(history.state, '', '#contas');
    abrirAba('geral', false);
    alternarHistoricoContas(true);
    $('sec-contas').scrollIntoView({ behavior: 'smooth', block: 'start' });
});
window.addEventListener('hashchange', function() {
    abrirAba(location.hash === '#investimentos' ? 'investimentos' : 'geral', false);
    if (location.hash === '#contas') setTimeout(function() { alternarHistoricoContas(true); $('sec-contas').scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 0);
});
if (location.hash === '#investimentos') abrirAba('investimentos', false);
else if (location.hash === '#contas') setTimeout(function() { alternarHistoricoContas(true); $('sec-contas').scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 0);

function alternarFormularioInvestimentos(tipo, abrir) {
    const ativo = tipo === 'ativo';
    const painel = $(ativo ? 'camposCadastroAtivo' : 'camposOperacaoInv');
    const botao = $(ativo ? 'btnAbrirCadastroAtivo' : 'btnAbrirOperacaoInv');
    const status = $(ativo ? 'statusCadastroAtivo' : 'statusOperacaoInv');
    const mostrar = typeof abrir === 'boolean' ? abrir : painel.hidden;
    painel.hidden = !mostrar;
    botao.setAttribute('aria-expanded', String(mostrar));
    botao.textContent = mostrar
        ? '− Fechar ' + (ativo ? 'cadastro de ativo' : 'registro de operação')
        : '＋ ' + (ativo ? 'Cadastrar novo ativo' : 'Registrar nova operação');
    if (mostrar) { status.hidden = true; status.textContent = ''; }
}
$('btnAbrirCadastroAtivo').addEventListener('click', function() { alternarFormularioInvestimentos('ativo'); });
$('btnAbrirOperacaoInv').addEventListener('click', function() { alternarFormularioInvestimentos('operacao'); });

const tutoriaisFinancas = {
    geral: {
        titulo: 'Como usar a visão geral',
        secoes: [
            ['Navegação e privacidade', 'Alterne entre Visão geral e Investimentos pelas abas no topo — ou deslizando o dedo para os lados no celular. O botão “Ocultar” no cabeçalho mascara valores financeiros e o detalhe do gráfico como R$ •••••.'],
            ['Resumo e saldos', 'Conta corrente mostra o dinheiro disponível (use “＋” → “= Definir” para ajustar o saldo inicial sem criar entrada falsa); moedas estrangeiras ficam separadas sem conversão automática. Carteira soma ativos e reservas, e Patrimônio reúne os valores em reais.'],
            ['Dinheiro em espécie e cartão de crédito', 'Em Dinheiro em espécie, o real é a moeda principal e entra no patrimônio; dólar, euro e outras moedas ficam separados sem conversão. No Cartão de crédito, cadastre limite, fechamento e vencimento, lance compras à vista ou parceladas e pague a fatura pelo botão do cartão: a compra conta como gasto do mês, mas o dinheiro só sai da conta corrente no pagamento da fatura.'],
            ['Contas da casa', 'Total previsto, Total pago e Falta pagar resumem o mês. Cadastre contas fixas (mensais) ou avulsas; ao marcar como paga, o valor sai da conta corrente e volta se desmarcada. Abra “Ver contas e histórico” para filtrar, pagar ou excluir.'],
            ['Lançamentos e gráfico interativo', 'Em Gasto, Entrada, A receber, Assinatura e Salário você registra a rotina financeira. No gráfico dos últimos 6 meses, toque em qualquer mês/barra para ver o resumo exato de entradas, saídas e saldo logo abaixo. Transferências entre conta corrente, reservas e investimentos não contam como receita ou gasto.'],
            ['Limpar dados e segurança', 'Em “Limpar dados”, marque apenas o que deseja apagar (os lançamentos vinculados são tratados de forma consistente). O PDF reúne panorama, contas e investimentos; o backup salva Finanças e contas, atualiza o indicador “Último backup” no menu e cria uma cópia segura antes de restaurar.']
        ]
    },
    investimentos: {
        titulo: 'Como usar investimentos',
        secoes: [
            ['Primeira configuração', 'Use o card “Primeira configuração” para cadastrar o que você já possuía antes do app sem descontar da conta corrente: “Ativo que já tenho” (posição inicial completa), “Compra antiga (sem caixa)” ou “Caixinha existente”.'],
            ['Resumo e distribuição', 'Valor atual estima a carteira com as cotações informadas. Total aplicado mostra o custo das posições abertas e reservas. Valorização/desvalorização compara valor atual ao custo; ganhos realizados somam vendas e proventos. A distribuição separa a carteira por classe.'],
            ['Cadastrar ativo e atualizar cotação', 'Informe nome, código, tipo e moeda (em renda fixa, também indexador, taxa anual e vencimento). Nos cartões de “Meus ativos”, clique em atualizar cotação: um único modal permite informar preço e câmbio (quando o ativo é em moeda estrangeira).'],
            ['Registrar operação', 'Escolha o ativo, o tipo (compra, venda ou dividendo) e se vai informar quantidade ou valor total. Para fundo de investimento (ex.: Nu Reserva Imediata), não há cota: cadastre o rendimento em % do CDI (ex.: 110%), as opções viram Investir (aporte) e Resgatar só pelo valor, e você atualiza o saldo do fundo quando ele render. O fundo aparece separado dos fundos imobiliários (FII) na distribuição da carteira. Para compras/vendas anteriores ao uso do app, marque “Não movimentar a conta corrente”. Dividendos podem ir para o caixa, outro uso ou reinvestimento.'],
            ['Operações, caixinhas e backup', 'Excluir uma operação desfaz apenas os lançamentos ligados a ela. Em Caixinhas e reservas, “Guardar” e “Resgatar” fazem transferências internas sem afetar receitas/despesas. Para segurança extra, ative o bloqueio por PIN e confira as cópias automáticas em ⚙️ Configurações.']
        ]
    }
};
const modalAjudaFinancas = $('modalAjudaFinancas');
let ultimoBotaoAjuda = null;
function abrirTutorialFinancas(tipo, botao) {
    const tutorial = tutoriaisFinancas[tipo];
    const conteudo = $('conteudoAjudaFinancas');
    $('tituloAjudaFinancas').textContent = tutorial.titulo;
    conteudo.textContent = '';
    tutorial.secoes.forEach(function(secao) {
        const bloco = document.createElement('section');
        const titulo = document.createElement('h3');
        const texto = document.createElement('p');
        titulo.textContent = secao[0];
        texto.textContent = secao[1];
        bloco.appendChild(titulo); bloco.appendChild(texto); conteudo.appendChild(bloco);
    });
    const rodape = document.createElement('div');
    rodape.className = 'ajuda-rodape';
    const linkManual = document.createElement('a');
    linkManual.className = 'ajuda-link-manual';
    linkManual.href = '../manual/index.html';
    linkManual.textContent = 'Abrir manual completo →';
    rodape.appendChild(linkManual);
    conteudo.appendChild(rodape);
    ultimoBotaoAjuda = botao;
    modalAjudaFinancas.style.display = 'flex';
    modalAjudaFinancas.setAttribute('aria-hidden', 'false');
    $('btnFecharAjudaFinancas').focus();
}
function fecharTutorialFinancas() {
    modalAjudaFinancas.style.display = 'none';
    modalAjudaFinancas.setAttribute('aria-hidden', 'true');
    if (ultimoBotaoAjuda) ultimoBotaoAjuda.focus();
}
$('btnAjudaContextual').addEventListener('click', function() {
    abrirTutorialFinancas($('aba-investimentos').style.display === 'none' ? 'geral' : 'investimentos', this);
});
$('btnFecharAjudaFinancas').addEventListener('click', fecharTutorialFinancas);
modalAjudaFinancas.addEventListener('click', function(e) { if (e.target === modalAjudaFinancas) fecharTutorialFinancas(); });
document.addEventListener('keydown', function(e) { if (e.key === 'Escape' && modalAjudaFinancas.style.display !== 'none') fecharTutorialFinancas(); });
$('formEntrada').addEventListener('submit', function(e) {
    e.preventDefault();
    const v = r2(parseFloat($('enValor').value)); if (!(v > 0)) return;
    const id = novoId(), data = $('enData').value || hojeISO(), desc = $('enDesc').value.trim(), forma = $('enForma').value;
    fin.entradas.push({ id: id, desc: desc, valor: v, data: data, forma: forma });
    fin.saldo = r2(fin.saldo + v); // entrou dinheiro: soma na conta corrente
    addHist('entrada', desc, v, forma, 'ent-' + id, quandoDaData(data));
    e.target.reset(); $('enData').value = hojeISO(); salvarFin(); renderTudo();
});
$('enData').value = hojeISO();
$('histFiltro').addEventListener('change', renderHistorico);

// Painel "Lançar ou cadastrar": fica recolhido; os chips escolhem qual seção aparece
let secAtual = 'gasto';
function abrirSecao(nome) {
    secAtual = nome;
    document.querySelectorAll('.sec-box').forEach(function(b) { b.style.display = b.id === 'sec-' + nome ? '' : 'none'; });
    document.querySelectorAll('.chip').forEach(function(c) { c.classList.toggle('active', c.dataset.sec === nome); });
}
$('btnLancar').addEventListener('click', function() {
    const p = $('painelLancar'), abrir = p.style.display === 'none';
    p.style.display = abrir ? '' : 'none';
    $('btnLancar').textContent = abrir ? '✕ Fechar lançamentos' : '＋ Lançar ou cadastrar (gasto, entrada, assinatura…)';
    if (abrir) { abrirSecao(secAtual); p.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
});
document.querySelectorAll('.chip').forEach(function(c) { c.addEventListener('click', function() { abrirSecao(c.dataset.sec); }); });

// Limpar dados para recomeçar
const NOMES_LIMPEZA = { saldo: 'conta corrente', caixinhas: 'caixinhas e reservas', investimentos: 'investimentos e operações', moedas: 'moedas estrangeiras em espécie', especieBRL: 'dinheiro em espécie (R$)', cartoes: 'cartões, compras e faturas', gastos: 'gastos', entradas: 'entradas registradas', recebimentos: 'valores a receber', assinaturas: 'assinaturas', salario: 'salário', historico: 'histórico', contas: 'contas da casa' };
$('btnMarcarTudo').addEventListener('click', function() { document.querySelectorAll('#sec-limpar input[type=checkbox]').forEach(function(c) { c.checked = true; }); });
$('btnLimpar').addEventListener('click', async function() {
    const marcados = [].map.call(document.querySelectorAll('#sec-limpar input[type=checkbox]:checked'), function(c) { return c.value; });
    if (!marcados.length) return nrskToast('Marque o que você quer apagar.', 'aviso');
    if (!(await nrskConfirmar('Apagar: ' + marcados.map(function(m) { return NOMES_LIMPEZA[m]; }).join(', ') + '?\n\nIsso não pode ser desfeito.', { titulo: 'Limpar dados financeiros', okTexto: 'Apagar', perigo: true }))) return;
    const padrao = finPadrao();
    marcados.forEach(function(m) {
        if (m === 'contas') { listaContas = []; salvarContas(); }
        else if (m === 'investimentos') {
            const operacoesRemovidas = fin.operacoesInvestimento.slice();
            fin.saldo = r2(fin.saldo - operacoesRemovidas.reduce(function(total, o) { return total + (o.vinculadoCaixa === false ? 0 : Number(o.valorCaixa || 0)); }, 0));
            const ids = new Set(operacoesRemovidas.map(function(o) { return o.id; }));
            fin.entradas = fin.entradas.filter(function(x) { return !(ids.has(x.operacaoId) || ids.has(x.id) && x.origem === 'investimento'); });
            const gastosDividendo = fin.gastos.filter(function(g) { return g.origem === 'investimento' && ids.has(g.operacaoId); });
            fin.gastos = fin.gastos.filter(function(g) { return !(g.origem === 'investimento' && ids.has(g.operacaoId)); });
            operacoesRemovidas.forEach(function(o) { removerHist(o.tipo === 'provento' ? 'inv-provento-' + o.id : 'inv-' + o.id); });
            gastosDividendo.forEach(function(g) { removerHist('gasto-' + g.id); });
            fin.investimentos = 0; fin.ativos = []; fin.operacoesInvestimento = [];
        }
        else if (m === 'cartoes') {
            (fin.comprasCartao || []).forEach(function(c) { removerHist('cartao-' + c.id); });
            fin.cartoes = []; fin.comprasCartao = []; fin.pagamentosFatura = [];
        }
        else if (m === 'salario') { fin.salario = padrao.salario; $('salValor').value = ''; $('salDia').value = ''; }
        else fin[m] = padrao[m];
    });
    salvarFin(); renderTudo();
    document.querySelectorAll('#sec-limpar input[type=checkbox]').forEach(function(c) { c.checked = false; });
    nrskToast('Os dados selecionados foram apagados.', 'sucesso');
});
renderTudo();
