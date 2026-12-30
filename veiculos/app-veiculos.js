const $v = function(id) { return document.getElementById(id); };
let veiculoSel = null;

function veiculoAtual() {
    return dadosVeiculos.veiculos.find(function(v) { return v.id === veiculoSel; }) || dadosVeiculos.veiculos[0] || null;
}
function doVeiculo(lista) {
    const v = veiculoAtual(); if (!v) return [];
    return dadosVeiculos[lista].filter(function(x) { return x.veiculoId === v.id; });
}
function atualizarKm(veiculo, km) {
    if (veiculo && Number(km) > Number(veiculo.kmAtual || 0)) veiculo.kmAtual = Number(km);
}

function renderResumoV() {
    $v('resVeiculos').textContent = dadosVeiculos.veiculos.length;
    $v('resProblemas').textContent = dadosVeiculos.problemas.filter(function(p) { return p.status !== 'consertado'; }).length;
    $v('resDocumentos').textContent = dadosVeiculos.documentos.filter(function(d) { return !d.pago; }).length;
}

function renderFiltroVeiculo() {
    const sel = $v('filtroVeiculo');
    const atual = veiculoAtual();
    sel.innerHTML = dadosVeiculos.veiculos.length
        ? dadosVeiculos.veiculos.map(function(v) { return '<option value="' + v.id + '">' + esc(v.nome) + (v.placa ? ' · ' + esc(v.placa) : '') + '</option>'; }).join('')
        : '<option value="">Nenhum veículo cadastrado</option>';
    if (atual) { veiculoSel = atual.id; sel.value = String(atual.id); }
}

function renderVeiculos() {
    const box = $v('listaVeiculos'); box.innerHTML = '';
    if (!dadosVeiculos.veiculos.length) {
        nrskRenderEmptyState(box, {
            icone: 'check',
            titulo: 'Nenhum veículo por aqui',
            texto: 'Cadastre seu carro ou moto acima para controlar abastecimentos, manutenções, problemas e documentos (IPVA, licenciamento).'
        });
        return;
    }
    dadosVeiculos.veiculos.forEach(function(v) {
        const abs = dadosVeiculos.abastecimentos.filter(function(a) { return a.veiculoId === v.id; })
            .slice().sort(function(a, b) { return a.km - b.km; });
        let consumo = '';
        if (abs.length >= 2) {
            const ultimo = abs[abs.length - 1], anterior = abs[abs.length - 2];
            if (ultimo.km > anterior.km && ultimo.litros > 0) {
                consumo = '<span>⛽ Consumo médio: ' + ((ultimo.km - anterior.km) / ultimo.litros).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' km/L</span>';
            }
        }
        const abertos = dadosVeiculos.problemas.filter(function(p) { return p.veiculoId === v.id && p.status !== 'consertado'; }).length;
        const card = document.createElement('div');
        card.className = 'item-card' + (abertos ? ' alerta' : '');
        card.innerHTML =
            '<div class="item-topo"><h3>' + (v.tipo === 'Moto' ? '🏍️' : '🚗') + ' ' + esc(v.nome) + '</h3>' +
            (abertos ? '<span class="badge">⚠️ ' + abertos + ' problema(s) em aberto</span>' : '<span class="badge">✅ Sem problemas abertos</span>') + '</div>' +
            '<div class="item-meta">' +
            (v.placa ? '<span>🔖 ' + esc(v.placa) + '</span>' : '') +
            '<span>' + esc(v.tipo || 'Veículo') + (v.ano ? ' · ' + esc(v.ano) : '') + '</span>' +
            '<span>🛣️ ' + kmFmt(v.kmAtual) + '</span>' +
            (v.combustivel ? '<span>⛽ ' + esc(v.combustivel) + '</span>' : '') + consumo +
            '</div>' +
            '<div class="item-botoes">' +
            '<button type="button" class="btn-small" onclick="selecionarVeiculo(' + v.id + ')">Selecionar</button>' +
            '<button type="button" class="btn-small" onclick="editarKmVeiculo(' + v.id + ')">Atualizar km</button>' +
            '<button type="button" class="btn-delete" onclick="removerVeiculo(' + v.id + ')" title="Excluir veículo">🗑️</button></div>';
        box.appendChild(card);
    });
}
function selecionarVeiculo(id) { veiculoSel = id; renderTudoV(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
async function editarKmVeiculo(id) {
    const v = dadosVeiculos.veiculos.find(function(x) { return x.id === id; }); if (!v) return;
    const res = await nrskDialogCampos({
        titulo: 'Quilometragem — ' + v.nome, okTexto: 'Salvar',
        campos: [{ nome: 'km', label: 'Km atual no hodômetro', tipo: 'number', step: 'any', min: '0', valorInicial: v.kmAtual || '' }]
    });
    if (!res) return;
    const km = Number(res.km);
    if (!isFinite(km) || km < 0) return nrskToast('Quilometragem inválida.', 'erro');
    v.kmAtual = km; salvarVeiculos(); renderTudoV();
    nrskToast('Quilometragem atualizada.', 'sucesso');
}
async function removerVeiculo(id) {
    const v = dadosVeiculos.veiculos.find(function(x) { return x.id === id; }); if (!v) return;
    if (!(await nrskConfirmar('Excluir "' + v.nome + '" com todos os abastecimentos, manutenções, problemas e documentos? Os gastos já lançados nas Finanças serão mantidos.', { titulo: 'Excluir veículo', okTexto: 'Excluir', perigo: true }))) return;
    dadosVeiculos.veiculos = dadosVeiculos.veiculos.filter(function(x) { return x.id !== id; });
    ['abastecimentos', 'manutencoes', 'problemas', 'documentos'].forEach(function(k) {
        dadosVeiculos[k] = dadosVeiculos[k].filter(function(x) { return x.veiculoId !== id; });
    });
    if (veiculoSel === id) veiculoSel = null;
    salvarVeiculos(); renderTudoV();
    nrskToast('Veículo excluído.', 'sucesso');
}

function vazio(box, texto) {
    const p = document.createElement('p'); p.className = 'painel-vazio'; p.textContent = texto; box.appendChild(p);
}

function renderAbastecimentos() {
    const box = $v('listaAbastecimentos'); box.innerHTML = '';
    const lista = doVeiculo('abastecimentos').slice().sort(function(a, b) { return String(b.data).localeCompare(String(a.data)) || b.id - a.id; });
    if (!lista.length) return vazio(box, 'Nenhum abastecimento registrado para este veículo.');
    const porKm = doVeiculo('abastecimentos').slice().sort(function(a, b) { return a.km - b.km; });
    lista.forEach(function(a) {
        const idx = porKm.findIndex(function(x) { return x.id === a.id; });
        let consumo = '';
        if (idx > 0 && a.km > porKm[idx - 1].km && a.litros > 0) {
            consumo = '<span>⛽ ' + ((a.km - porKm[idx - 1].km) / a.litros).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' km/L desde o anterior</span>';
        }
        const precoLitro = a.litros > 0 ? '<span>' + dinheiroV(a.valor / a.litros) + '/L</span>' : '';
        const card = document.createElement('div'); card.className = 'item-card';
        card.innerHTML =
            '<div class="item-topo"><h3>⛽ ' + dinheiroV(a.valor) + ' · ' + Number(a.litros).toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + ' L</h3>' +
            '<button type="button" class="btn-delete" onclick="removerRegistroV(\'abastecimentos\', ' + a.id + ')" title="Excluir abastecimento">🗑️</button></div>' +
            '<div class="item-meta"><span>📅 ' + brDataV(a.data) + '</span><span>🛣️ ' + kmFmt(a.km) + '</span>' + precoLitro + consumo +
            (a.posto ? '<span>📍 ' + esc(a.posto) + '</span>' : '') + '</div>';
        box.appendChild(card);
    });
}

function statusManutencao(m, veiculo) {
    const hoje = hojeISO();
    if (m.proximaData && m.proximaData < hoje) return { t: '⚠️ Vencida em ' + brDataV(m.proximaData), k: 'atrasado' };
    if (m.proximaKm && veiculo && Number(veiculo.kmAtual || 0) >= Number(m.proximaKm)) return { t: '⚠️ Já passou de ' + kmFmt(m.proximaKm), k: 'atrasado' };
    if (m.proximaKm && veiculo && Number(m.proximaKm) - Number(veiculo.kmAtual || 0) <= 500) return { t: '🟡 Perto: faltam ' + kmFmt(Number(m.proximaKm) - Number(veiculo.kmAtual || 0)), k: 'alerta' };
    if (m.proximaData) {
        const dias = Math.round((new Date(m.proximaData + 'T12:00:00') - new Date(hoje + 'T12:00:00')) / 86400000);
        if (dias <= 30) return { t: '🟡 Vence em ' + dias + ' dia(s)', k: 'alerta' };
    }
    return { t: '', k: '' };
}
function renderManutencoes() {
    const box = $v('listaManutencoes'); box.innerHTML = '';
    const v = veiculoAtual();
    const lista = doVeiculo('manutencoes').slice().sort(function(a, b) { return String(b.data).localeCompare(String(a.data)) || b.id - a.id; });
    if (!lista.length) return vazio(box, 'Nenhuma manutenção registrada. Registre trocas de óleo, revisões, pneus etc. com a próxima quilometragem para ser avisado.');
    lista.forEach(function(m) {
        const st = statusManutencao(m, v);
        const card = document.createElement('div'); card.className = 'item-card ' + st.k;
        card.innerHTML =
            '<div class="item-topo"><h3>🔧 ' + esc(m.tipo) + (m.descricao ? ' — ' + esc(m.descricao) : '') + '</h3>' +
            (st.t ? '<span class="badge">' + esc(st.t) + '</span>' : '') +
            '<button type="button" class="btn-delete" onclick="removerRegistroV(\'manutencoes\', ' + m.id + ')" title="Excluir manutenção">🗑️</button></div>' +
            '<div class="item-meta"><span>📅 ' + brDataV(m.data) + '</span>' +
            (m.km ? '<span>🛣️ ' + kmFmt(m.km) + '</span>' : '') +
            (Number(m.valor) > 0 ? '<span>💰 ' + dinheiroV(m.valor) + '</span>' : '') +
            (m.proximaKm ? '<span>⏭️ Próxima: ' + kmFmt(m.proximaKm) + '</span>' : '') +
            (m.proximaData ? '<span>⏭️ Próxima até: ' + brDataV(m.proximaData) + '</span>' : '') +
            '</div>';
        box.appendChild(card);
    });
}

function renderProblemas() {
    const box = $v('listaProblemas'); box.innerHTML = '';
    const lista = doVeiculo('problemas').slice().sort(function(a, b) {
        const peso = { alta: 1, media: 2, baixa: 3 };
        const abertoA = a.status !== 'consertado' ? 0 : 1, abertoB = b.status !== 'consertado' ? 0 : 1;
        return abertoA - abertoB || (peso[a.prioridade] || 2) - (peso[b.prioridade] || 2) || String(b.data).localeCompare(String(a.data));
    });
    if (!lista.length) return vazio(box, 'Nenhum problema registrado. Anote aqui o que precisa consertar e marque quando resolver.');
    lista.forEach(function(p) {
        const consertado = p.status === 'consertado';
        const prio = p.prioridade === 'alta' ? '🔴 Alta' : p.prioridade === 'baixa' ? '🟢 Baixa' : '🟡 Média';
        const card = document.createElement('div');
        card.className = 'item-card ' + (consertado ? 'ok' : p.prioridade === 'alta' ? 'atrasado' : 'alerta');
        card.innerHTML =
            '<div class="item-topo"><h3>' + (consertado ? '✅ ' : '⚠️ ') + esc(p.descricao) + '</h3>' +
            '<span class="badge">' + (consertado ? 'Consertado' : prio) + '</span></div>' +
            '<div class="item-meta"><span>📅 Notado em ' + brDataV(p.data) + '</span>' +
            (consertado && p.consertadoEm ? '<span>🔧 Consertado em ' + brDataV(p.consertadoEm) + '</span>' : '') +
            (Number(p.valorConserto) > 0 ? '<span>💰 ' + dinheiroV(p.valorConserto) + '</span>' : '') +
            '</div>' +
            '<div class="item-botoes">' +
            (consertado
                ? '<button type="button" class="btn-small" onclick="reabrirProblema(' + p.id + ')">↩️ Reabrir problema</button>'
                : '<button type="button" class="btn-small" onclick="consertarProblema(' + p.id + ')">✅ Foi consertado</button>') +
            '<button type="button" class="btn-delete" onclick="removerRegistroV(\'problemas\', ' + p.id + ')" title="Excluir problema">🗑️</button></div>';
        box.appendChild(card);
    });
}
async function consertarProblema(id) {
    const p = dadosVeiculos.problemas.find(function(x) { return x.id === id; }); if (!p) return;
    const v = dadosVeiculos.veiculos.find(function(x) { return x.id === p.veiculoId; });
    const res = await nrskDialogCampos({
        titulo: 'Problema consertado', okTexto: 'Salvar conserto',
        mensagem: 'Informe quanto custou o conserto (deixe 0 se não custou nada).',
        campos: [
            { nome: 'valor', label: 'Valor do conserto (R$)', tipo: 'number', step: '0.01', min: '0', placeholder: '0,00' },
            { nome: 'financas', label: 'Lançar gasto nas Finanças (descontar da conta)', tipo: 'checkbox', valorInicial: true }
        ]
    });
    if (!res) return;
    const valor = Number(String(res.valor).replace(',', '.')) || 0;
    p.status = 'consertado'; p.consertadoEm = hojeISO(); p.valorConserto = valor;
    p.gastoId = lancarGastoVeiculo('Conserto ' + (v ? v.nome : 'veículo') + ': ' + p.descricao, valor, hojeISO(), 'Veículo', res.financas !== false);
    salvarVeiculos(); renderTudoV();
    nrskToast('Problema marcado como consertado.', 'sucesso');
}
function reabrirProblema(id) {
    const p = dadosVeiculos.problemas.find(function(x) { return x.id === id; }); if (!p) return;
    p.status = 'aberto'; p.consertadoEm = '';
    salvarVeiculos(); renderTudoV();
}

function renderDocumentos() {
    const box = $v('listaDocumentos'); box.innerHTML = '';
    const lista = doVeiculo('documentos').slice().sort(function(a, b) {
        return (a.pago ? 1 : 0) - (b.pago ? 1 : 0) || String(a.vencimento).localeCompare(String(b.vencimento));
    });
    if (!lista.length) return vazio(box, 'Nenhum documento cadastrado. Cadastre IPVA, licenciamento e seguro com o vencimento para não perder o prazo.');
    lista.forEach(function(d) {
        const hoje = hojeISO();
        const vencido = !d.pago && d.vencimento < hoje;
        const dias = Math.round((new Date(d.vencimento + 'T12:00:00') - new Date(hoje + 'T12:00:00')) / 86400000);
        const status = d.pago ? '✅ Pago' + (d.pagoEm ? ' em ' + brDataV(d.pagoEm) : '')
            : vencido ? '⚠️ Vencido há ' + Math.abs(dias) + ' dia(s)'
            : dias === 0 ? '🧾 Vence hoje' : '🗓️ Vence em ' + dias + ' dia(s)';
        const card = document.createElement('div');
        card.className = 'item-card ' + (d.pago ? 'ok' : vencido ? 'atrasado' : dias <= 30 ? 'alerta' : '');
        card.innerHTML =
            '<div class="item-topo"><h3>🧾 ' + esc(d.tipo) + (d.ano ? ' ' + esc(d.ano) : '') + ' — ' + dinheiroV(d.valor) + '</h3>' +
            '<span class="badge">' + esc(status) + '</span></div>' +
            '<div class="item-meta"><span>📅 Vencimento: ' + brDataV(d.vencimento) + '</span></div>' +
            '<div class="item-botoes">' +
            (d.pago
                ? '<button type="button" class="btn-small" onclick="desmarcarDocumentoPago(' + d.id + ')">↩️ Desmarcar pagamento</button>'
                : '<button type="button" class="btn-small" onclick="pagarDocumento(' + d.id + ')">✅ Marcar como pago</button>') +
            '<button type="button" class="btn-delete" onclick="removerRegistroV(\'documentos\', ' + d.id + ')" title="Excluir documento">🗑️</button></div>';
        box.appendChild(card);
    });
}
async function pagarDocumento(id) {
    const d = dadosVeiculos.documentos.find(function(x) { return x.id === id; }); if (!d) return;
    const v = dadosVeiculos.veiculos.find(function(x) { return x.id === d.veiculoId; });
    const res = await nrskDialogCampos({
        titulo: 'Pagar ' + d.tipo, okTexto: 'Confirmar pagamento',
        mensagem: dinheiroV(d.valor) + ' — vencimento ' + brDataV(d.vencimento) + '.',
        campos: [{ nome: 'financas', label: 'Lançar gasto nas Finanças (descontar da conta)', tipo: 'checkbox', valorInicial: true }]
    });
    if (!res) return;
    d.pago = true; d.pagoEm = hojeISO();
    d.gastoId = lancarGastoVeiculo(d.tipo + (d.ano ? ' ' + d.ano : '') + ' — ' + (v ? v.nome : 'veículo'), d.valor, hojeISO(), 'Veículo', res.financas !== false);
    salvarVeiculos(); renderTudoV();
    nrskToast(d.tipo + ' marcado como pago.', 'sucesso');
}
function desmarcarDocumentoPago(id) {
    const d = dadosVeiculos.documentos.find(function(x) { return x.id === id; }); if (!d) return;
    desfazerGastoVeiculo(d.gastoId);
    d.pago = false; d.pagoEm = ''; d.gastoId = null;
    salvarVeiculos(); renderTudoV();
}

async function removerRegistroV(lista, id) {
    const item = dadosVeiculos[lista].find(function(x) { return x.id === id; }); if (!item) return;
    const nomes = { abastecimentos: 'este abastecimento', manutencoes: 'esta manutenção', problemas: 'este problema', documentos: 'este documento' };
    if (!(await nrskConfirmar('Excluir ' + nomes[lista] + '?' + (item.gastoId ? ' O gasto lançado nas Finanças será desfeito e o valor volta para a conta.' : ''), { titulo: 'Excluir registro', okTexto: 'Excluir', perigo: true }))) return;
    desfazerGastoVeiculo(item.gastoId);
    dadosVeiculos[lista] = dadosVeiculos[lista].filter(function(x) { return x.id !== id; });
    salvarVeiculos(); renderTudoV();
    nrskToast('Registro excluído.', 'sucesso');
}

function aplicarFiltroSecao() {
    const f = $v('filtroSecao').value;
    const secoes = { abastecimentos: 'secAbastecimentos', manutencoes: 'secManutencoes', problemas: 'secProblemas', documentos: 'secDocumentos' };
    Object.keys(secoes).forEach(function(k) {
        $v(secoes[k]).style.display = (f === 'todas' || f === k) ? '' : 'none';
    });
}
function renderTudoV() {
    renderResumoV(); renderFiltroVeiculo(); renderVeiculos();
    renderAbastecimentos(); renderManutencoes(); renderProblemas(); renderDocumentos();
    aplicarFiltroSecao();
}

$v('filtroVeiculo').addEventListener('change', function() { veiculoSel = Number(this.value) || null; renderTudoV(); });
$v('filtroSecao').addEventListener('change', aplicarFiltroSecao);

$v('formVeiculo').addEventListener('submit', function(e) {
    e.preventDefault();
    const v = {
        id: novoId(), nome: $v('vNome').value.trim(), placa: $v('vPlaca').value.trim().toUpperCase(),
        tipo: $v('vTipo').value, ano: $v('vAno').value, kmAtual: Number($v('vKm').value) || 0,
        combustivel: $v('vCombustivel').value
    };
    dadosVeiculos.veiculos.push(v);
    veiculoSel = v.id;
    salvarVeiculos(); renderTudoV(); e.target.reset(); fecharCaixa('caixaFormVeiculo');
    nrskToast('Veículo cadastrado.', 'sucesso');
});

function exigirVeiculo() {
    const v = veiculoAtual();
    if (!v) { nrskToast('Cadastre um veículo primeiro.', 'erro'); return null; }
    return v;
}
$v('formAbastecimento').addEventListener('submit', function(e) {
    e.preventDefault();
    const v = exigirVeiculo(); if (!v) return;
    const a = {
        id: novoId(), veiculoId: v.id, data: $v('abData').value || hojeISO(),
        km: Number($v('abKm').value), litros: Number($v('abLitros').value),
        valor: Number($v('abValor').value), posto: $v('abPosto').value.trim(), gastoId: null
    };
    if (!(a.km > 0) || !(a.litros > 0) || !(a.valor > 0)) return nrskToast('Informe km, litros e valor maiores que zero.', 'erro');
    a.gastoId = lancarGastoVeiculo('Combustível — ' + v.nome, a.valor, a.data, 'Veículo', $v('abFinancas').value === 'sim');
    dadosVeiculos.abastecimentos.push(a);
    atualizarKm(v, a.km);
    salvarVeiculos(); renderTudoV(); e.target.reset(); $v('abData').value = hojeISO();
    fecharEvento();
    nrskToast('Abastecimento registrado.', 'sucesso');
});
$v('formManutencao').addEventListener('submit', function(e) {
    e.preventDefault();
    const v = exigirVeiculo(); if (!v) return;
    const m = {
        id: novoId(), veiculoId: v.id, tipo: $v('manTipo').value, descricao: $v('manDesc').value.trim(),
        data: $v('manData').value || hojeISO(), km: Number($v('manKm').value) || 0,
        valor: Number($v('manValor').value) || 0,
        proximaKm: Number($v('manProximaKm').value) || 0, proximaData: $v('manProximaData').value, gastoId: null
    };
    m.gastoId = lancarGastoVeiculo('Manutenção ' + v.nome + ': ' + m.tipo, m.valor, m.data, 'Veículo', $v('manFinancas').value === 'sim');
    dadosVeiculos.manutencoes.push(m);
    atualizarKm(v, m.km);
    salvarVeiculos(); renderTudoV(); e.target.reset(); $v('manData').value = hojeISO();
    fecharEvento();
    nrskToast('Manutenção registrada.', 'sucesso');
});
$v('formProblema').addEventListener('submit', function(e) {
    e.preventDefault();
    const v = exigirVeiculo(); if (!v) return;
    dadosVeiculos.problemas.push({
        id: novoId(), veiculoId: v.id, descricao: $v('probDesc').value.trim(),
        data: $v('probData').value || hojeISO(), prioridade: $v('probPrioridade').value,
        status: 'aberto', consertadoEm: '', valorConserto: 0, gastoId: null
    });
    salvarVeiculos(); renderTudoV(); e.target.reset(); $v('probData').value = hojeISO();
    fecharEvento();
    nrskToast('Problema registrado.', 'sucesso');
});
$v('formDocumento').addEventListener('submit', function(e) {
    e.preventDefault();
    const v = exigirVeiculo(); if (!v) return;
    const d = {
        id: novoId(), veiculoId: v.id, tipo: $v('docTipo').value, ano: $v('docAno').value,
        valor: Number($v('docValor').value), vencimento: $v('docVencimento').value,
        pago: false, pagoEm: '', gastoId: null
    };
    if (!(d.valor > 0) || !d.vencimento) return nrskToast('Informe valor e vencimento.', 'erro');
    dadosVeiculos.documentos.push(d);
    salvarVeiculos(); renderTudoV(); e.target.reset();
    fecharEvento();
    nrskToast('Documento cadastrado.', 'sucesso');
});

$v('btnExportarVeiculos').addEventListener('click', exportarBackupVeiculos);
$v('btnImportarVeiculos').addEventListener('click', function() { $v('importVeiculosFile').click(); });
$v('importVeiculosFile').addEventListener('change', function(e) { importarBackupVeiculos(e, renderTudoV); });

['abData', 'manData', 'probData'].forEach(function(id) { $v(id).value = hojeISO(); });
renderTudoV();


// ---------- Formulários recolhidos (abrir/fechar com animação) ----------
function alternarCaixa(idCaixa, btn) {
    const caixa = $v(idCaixa);
    const abrir = !caixa.classList.contains('aberto');
    caixa.classList.toggle('aberto', abrir);
    if (btn) btn.setAttribute('aria-expanded', String(abrir));
    return abrir;
}
function fecharCaixa(idCaixa) { $v(idCaixa).classList.remove('aberto'); }
$v('btnNovoVeiculo').addEventListener('click', function() { alternarCaixa('caixaFormVeiculo', this); });
$v('btnRegistrarEvento').addEventListener('click', function() {
    if (!exigirVeiculo()) return;
    alternarCaixa('caixaEvento', this);
});
const CAIXAS_EVENTO = { abastecimento: 'caixaFormAbastecimento', manutencao: 'caixaFormManutencao', problema: 'caixaFormProblema', documento: 'caixaFormDocumento' };
document.querySelectorAll('.evento-tipo').forEach(function(btn) {
    btn.addEventListener('click', function() {
        document.querySelectorAll('.evento-tipo').forEach(function(b) { b.classList.toggle('ativo', b === btn); });
        Object.keys(CAIXAS_EVENTO).forEach(function(tipo) {
            $v(CAIXAS_EVENTO[tipo]).classList.toggle('aberto', tipo === btn.dataset.evento);
        });
        const primeiro = $v(CAIXAS_EVENTO[btn.dataset.evento]).querySelector('input, select');
        if (primeiro) setTimeout(function() { primeiro.focus(); }, 350);
    });
});
function fecharEvento() {
    fecharCaixa('caixaEvento');
    Object.keys(CAIXAS_EVENTO).forEach(function(tipo) { fecharCaixa(CAIXAS_EVENTO[tipo]); });
    document.querySelectorAll('.evento-tipo').forEach(function(b) { b.classList.remove('ativo'); });
    $v('btnRegistrarEvento').setAttribute('aria-expanded', 'false');
}
