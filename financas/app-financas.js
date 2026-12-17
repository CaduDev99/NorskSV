const $ = function(id) { return document.getElementById(id); };

// Botão ＋ dos cartões (conta corrente / investimentos): mostra ou esconde o campo de valor
function fecharEdicao(idBox) {
    const box = $(idBox); box.style.display = 'none';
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
    $('resInvest').textContent = dinheiro(fin.investimentos);
    $('resPatrimonio').textContent = dinheiro(patrimonio());
    $('resEntradas').textContent = dinheiro(p.entradas);
    $('resSaidas').textContent = dinheiro(p.saidas);
    $('resPrevisto').textContent = dinheiro(p.previsto);
    $('resPrevisto').className = p.previsto >= 0 ? 'positivo' : 'negativo';
    const s = fin.salario, chave = chaveMes(new Date());
    $('salInfo').textContent = Number(s.valor) > 0
        ? 'Salário: ' + dinheiro(s.valor) + ' todo dia ' + s.dia + (s.ultimoMes === chave ? ' • já recebido neste mês ✅' : ' • ainda não marcado como recebido neste mês')
        : 'Nenhum salário cadastrado.';
}

function renderReceb() {
    const c = $('listaReceb'); c.innerHTML = '';
    const lista = fin.recebimentos.slice().sort(function(a, b) { return String(a.data).localeCompare(String(b.data)); });
    if (!lista.length) { c.innerHTML = '<p style="text-align:center;color:var(--text-muted);margin-top:12px;">Nenhum valor a receber agendado.</p>'; return; }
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
    if (!fin.assinaturas.length) { c.innerHTML = '<p style="text-align:center;color:var(--text-muted);margin-top:12px;">Nenhuma assinatura cadastrada.</p>'; return; }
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
    const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    const el = function(tag, attrs, txt) { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (txt !== undefined) e.textContent = txt; svg.appendChild(e); return e; };
    el('line', { x1: 0, y1: base, x2: W, y2: base, stroke: 'currentColor', 'stroke-opacity': 0.25 });
    const larg = W / dados.length;
    dados.forEach(function(m, i) {
        const x0 = i * larg + larg * 0.18, bw = larg * 0.3;
        [['entradas', 'bar-in', 0], ['saidas', 'bar-out', 1]].forEach(function(b) {
            const h = Math.max(m[b[0]] > 0 ? 2 : 0, m[b[0]] / max * alt);
            const r = el('rect', { x: x0 + b[2] * (bw + 4), y: base - h, width: bw, height: h, rx: 3, 'class': b[1] });
            const t = document.createElementNS(NS, 'title'); t.textContent = m.rotulo + ' — ' + b[0] + ': ' + dinheiro(m[b[0]]); r.appendChild(t);
        });
        el('text', { x: i * larg + larg / 2, y: base + 16, 'text-anchor': 'middle' }, m.rotulo);
    });
    el('text', { x: 4, y: 12 }, dinheiro(max));
    $('grafico').innerHTML = ''; $('grafico').appendChild(svg);
}

function renderCx() {
    const c = $('listaCx'); c.innerHTML = '';
    if (!fin.caixinhas.length) { c.innerHTML = '<p style="text-align:center;color:var(--text-muted);margin-top:12px;">Nenhuma caixinha cadastrada.</p>'; return; }
    fin.caixinhas.forEach(function(x) {
        const d = document.createElement('div'); d.className = 'bill-card';
        d.innerHTML = '<div class="bill-info"><h3>🐷 ' + esc(x.nome) + '</h3></div><div class="bill-actions"><span class="bill-value">' + dinheiro(x.valor) + '</span>' +
            '<button type="button" class="btn-pay" onclick="editarCx(' + x.id + ')">✏️ Alterar valor</button>' +
            '<button type="button" class="btn-delete" onclick="removerCx(' + x.id + ')" title="Excluir">🗑️</button></div>';
        c.appendChild(d);
    });
}
function editarCx(id) {
    const x = fin.caixinhas.find(function(i) { return i.id === id; }); if (!x) return;
    const v = prompt('Novo valor guardado em "' + x.nome + '" (R$):', x.valor); if (v === null) return;
    const n = parseFloat(String(v).replace(',', '.')); if (!isFinite(n) || n < 0) return alert('Valor inválido.');
    x.valor = r2(n); salvarFin(); renderTudo();
}
function removerCx(id) { if (!confirm('Excluir esta caixinha?')) return; fin.caixinhas = fin.caixinhas.filter(function(i) { return i.id !== id; }); salvarFin(); renderTudo(); }

function removerGasto(id) {
    const g = fin.gastos.find(function(x) { return x.id === id; }); if (!g) return;
    if (!confirm('Excluir este gasto? O valor volta para a conta corrente.')) return;
    fin.gastos = fin.gastos.filter(function(x) { return x.id !== id; }); fin.saldo = r2(fin.saldo + Number(g.valor));
    removerHist('gasto-' + id);
    salvarFin(); renderTudo();
}

function removerEntrada(id) {
    const x = fin.entradas.find(function(i) { return i.id === id; }); if (!x) return;
    if (!confirm('Excluir esta entrada? O valor sai da conta corrente.')) return;
    fin.entradas = fin.entradas.filter(function(i) { return i.id !== id; }); fin.saldo = r2(fin.saldo - Number(x.valor));
    removerHist('ent-' + id); salvarFin(); renderTudo();
}

function botaoExcluirHist(h) {
    const m = String(h.ref || '').match(/^(gasto|ent)-(\d+)$/);
    if (!m) return '';
    return '<button type="button" class="btn-delete" onclick="' + (m[1] === 'gasto' ? 'removerGasto' : 'removerEntrada') + '(' + m[2] + ')" title="Excluir (o valor volta para a conta corrente)">🗑️</button>';
}

function renderHistorico() {
    const c = $('listaHist'); c.innerHTML = '';
    const filtro = $('histFiltro').value;
    const lista = fin.historico.filter(function(h) { return filtro === 'todos' || h.tipo === filtro; }).sort(function(a, b) { return b.quando - a.quando; });
    if (!lista.length) { c.innerHTML = '<p style="text-align:center;color:var(--text-muted);margin-top:12px;">Nenhuma movimentação ainda.</p>'; return; }
    lista.slice(0, 40).forEach(function(h) {
        const dt = new Date(h.quando), entrada = h.tipo === 'entrada';
        const data = dt.toLocaleDateString('pt-BR'), hora = dt.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
        const d = document.createElement('div'); d.className = 'bill-card';
        d.innerHTML = '<div class="bill-info"><h3>' + (entrada ? '⬆️ ' : '⬇️ ') + esc(h.desc) + '</h3><div class="bill-meta"><span>📅 ' + esc(data) + ' às ' + esc(hora) + '</span>' + (h.forma ? '<span>💳 ' + esc(h.forma) + '</span>' : '') + '</div></div>' +
            '<div class="bill-actions"><span class="bill-value ' + (entrada ? 'positivo' : 'negativo') + '">' + (entrada ? '+ ' : '- ') + dinheiro(h.valor) + '</span>' + botaoExcluirHist(h) + '</div>';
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
    Object.keys(fin.moedas).filter(function(cod) { return /^[A-Z]{3}$/.test(cod); }).forEach(function(cod) {
        const fixa = cod === 'USD' || cod === 'EUR';
        const d = document.createElement('div'); d.className = 'summary-card';
        d.innerHTML = '<span>' + esc(NOMES_MOEDA[cod] || cod) + ' (' + esc(cod) + ')</span><button type="button" class="btn-mais" data-alvo="moedaEdit-' + esc(cod) + '" title="Alterar valor" aria-label="Alterar valor">＋</button>' +
            '<strong>' + esc(dinheiroMoeda(fin.moedas[cod], cod)) + '</strong>' +
            '<div class="saldo-edit" id="moedaEdit-' + esc(cod) + '" style="display:none"><input type="number" id="inMoeda-' + esc(cod) + '" step="0.01" min="0" placeholder="Valor nesta moeda">' +
            '<div class="edit-ops"><button type="button" class="btn-add" onclick="ajustarMoeda(\'' + cod + '\', \'somar\')">＋ Somar</button>' +
            '<button type="button" class="btn-add" onclick="ajustarMoeda(\'' + cod + '\', \'subtrair\')">− Tirar</button>' +
            '<button type="button" class="btn-add" onclick="ajustarMoeda(\'' + cod + '\', \'definir\')">= Definir</button>' +
            (fixa ? '' : '<button type="button" class="btn-add btn-perigo" onclick="removerMoeda(\'' + cod + '\')" title="Remover esta moeda">🗑️ Remover</button>') + '</div></div>';
        box.appendChild(d);
    });
}
function ajustarMoeda(cod, op) {
    const campo = $('inMoeda-' + cod), v = parseFloat(campo.value), atual = Number(fin.moedas[cod]) || 0;
    if (!/^[A-Z]{3}$/.test(cod) || !isFinite(v) || v < 0) return alert('Digite um valor válido nesta moeda.');
    if (op === 'definir') fin.moedas[cod] = r2(v);
    else {
        if (!(v > 0)) return alert('Digite um valor maior que zero.');
        if (op === 'subtrair' && v > atual) return alert('O valor é maior que o saldo desta moeda.');
        fin.moedas[cod] = r2(atual + (op === 'somar' ? v : -v));
    }
    salvarFin(); renderTudo();
}
function removerMoeda(cod) { if (cod === 'USD' || cod === 'EUR') return; if (!confirm('Remover ' + (NOMES_MOEDA[cod] || cod) + ' da lista?')) return; delete fin.moedas[cod]; salvarFin(); renderTudo(); }
$('btnOutraMoeda').addEventListener('click', function() { const b = $('boxOutraMoeda'); b.style.display = b.style.display === 'none' ? '' : 'none'; });
$('formMoeda').addEventListener('submit', function(e) {
    e.preventDefault();
    const cod = $('moedaCod').value;
    if (Object.prototype.hasOwnProperty.call(fin.moedas, cod)) return alert('Esta moeda já está cadastrada. Altere o valor no cartão correspondente.');
    fin.moedas[cod] = r2(parseFloat($('moedaValor').value) || 0);
    e.target.reset(); $('boxOutraMoeda').style.display = 'none'; salvarFin(); renderTudo();
});

function renderTudo() { renderMoedas(); renderResumo(); renderHistorico(); renderCx(); renderReceb(); renderAss(); renderGrafico(); }

function alternarRecebido(id) {
    const r = fin.recebimentos.find(function(x) { return x.id === id; }); if (!r) return;
    r.recebido = !r.recebido; fin.saldo = r2(fin.saldo + (r.recebido ? 1 : -1) * Number(r.valor));
    if (r.recebido) addHist('entrada', r.desc, r.valor, r.forma || 'Outro', 'rec-' + id); else removerHist('rec-' + id);
    salvarFin(); renderTudo();
}
function removerReceb(id) { if (!confirm('Excluir este valor a receber?')) return; fin.recebimentos = fin.recebimentos.filter(function(x) { return x.id !== id; }); salvarFin(); renderTudo(); }
function alternarAss(id) { const a = fin.assinaturas.find(function(x) { return x.id === id; }); if (a) { a.ativa = a.ativa === false; salvarFin(); renderTudo(); } }
function removerAss(id) { if (!confirm('Excluir esta assinatura?')) return; fin.assinaturas = fin.assinaturas.filter(function(x) { return x.id !== id; }); salvarFin(); renderTudo(); }

function lerValorAjuste(id, mensagem) {
    const v = parseFloat($(id).value);
    if (!isFinite(v) || v < 0) { alert(mensagem); return null; }
    return v;
}
function ajustarSaldo(op) {
    const v = lerValorAjuste('inSaldo', 'Digite um valor válido para o saldo.'); if (v === null) return;
    if (op === 'definir') fin.saldo = r2(v);
    else {
        if (!(v > 0)) return alert('Digite um valor maior que zero.');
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
}
$('btnSaldo').addEventListener('click', function() { ajustarSaldo('definir'); });
$('btnSaldoMais').addEventListener('click', function() { ajustarSaldo('somar'); });
$('btnSaldoMenos').addEventListener('click', function() { ajustarSaldo('subtrair'); });
$('formSalario').addEventListener('submit', function(e) {
    e.preventDefault(); fin.salario.valor = r2(parseFloat($('salValor').value)); fin.salario.dia = parseInt($('salDia').value, 10); salvarFin(); renderTudo();
});
$('btnReceberSalario').addEventListener('click', function() {
    const chave = chaveMes(new Date());
    if (!(Number(fin.salario.valor) > 0)) return alert('Cadastre o salário primeiro.');
    if (fin.salario.ultimoMes === chave) return alert('O salário deste mês já foi marcado como recebido.');
    fin.salario.ultimoMes = chave; fin.saldo = r2(fin.saldo + Number(fin.salario.valor));
    addHist('entrada', 'Salário', fin.salario.valor, 'Salário', 'sal-' + chave);
    salvarFin(); renderTudo();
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
function ajustarInvest(op) {
    const v = lerValorAjuste('inInvest', 'Digite um valor válido para os investimentos.'); if (v === null) return;
    if (op === 'definir') fin.investimentos = r2(v);
    else {
        if (!(v > 0)) return alert('Digite um valor maior que zero.');
        if (op === 'subtrair' && v > fin.investimentos) return alert('O valor é maior que o total investido.');
        fin.investimentos = r2(fin.investimentos + (op === 'somar' ? v : -v));
    }
    $('inInvest').value = ''; fecharEdicao('investEdit'); salvarFin(); renderTudo();
}
$('btnInvest').addEventListener('click', function() { ajustarInvest('definir'); });
$('btnInvestMais').addEventListener('click', function() { ajustarInvest('somar'); });
$('btnInvestMenos').addEventListener('click', function() { ajustarInvest('subtrair'); });
$('formCx').addEventListener('submit', function(e) {
    e.preventDefault();
    fin.caixinhas.push({ id: novoId(), nome: $('cxNome').value.trim(), valor: r2(parseFloat($('cxValor').value)) });
    e.target.reset(); salvarFin(); renderTudo();
});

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

function abrirAba(nome) {
    $('aba-geral').style.display = nome === 'contas' ? 'none' : '';
    $('aba-contas').style.display = nome === 'contas' ? '' : 'none';
    $('tabGeral').classList.toggle('active', nome !== 'contas');
    $('tabContas').classList.toggle('active', nome === 'contas');
    history.replaceState(history.state, '', nome === 'contas' ? '#contas' : location.pathname + location.search);
}
$('tabGeral').addEventListener('click', function() { abrirAba('geral'); });
$('tabContas').addEventListener('click', function() { abrirAba('contas'); });
window.addEventListener('hashchange', function() { abrirAba(location.hash === '#contas' ? 'contas' : 'geral'); });
if (location.hash === '#contas') abrirAba('contas');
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
const NOMES_LIMPEZA = { saldo: 'conta corrente', caixinhas: 'caixinhas', investimentos: 'investimentos', moedas: 'moedas estrangeiras', gastos: 'gastos', entradas: 'entradas registradas', recebimentos: 'valores a receber', assinaturas: 'assinaturas', salario: 'salário', historico: 'histórico', contas: 'contas da casa' };
$('btnMarcarTudo').addEventListener('click', function() { document.querySelectorAll('#sec-limpar input[type=checkbox]').forEach(function(c) { c.checked = true; }); });
$('btnLimpar').addEventListener('click', function() {
    const marcados = [].map.call(document.querySelectorAll('#sec-limpar input[type=checkbox]:checked'), function(c) { return c.value; });
    if (!marcados.length) return alert('Marque o que você quer apagar.');
    if (!confirm('Apagar: ' + marcados.map(function(m) { return NOMES_LIMPEZA[m]; }).join(', ') + '?\n\nIsso não pode ser desfeito.')) return;
    const padrao = finPadrao();
    marcados.forEach(function(m) {
        if (m === 'contas') { listaContas = []; salvarContas(); }
        else if (m === 'salario') { fin.salario = padrao.salario; $('salValor').value = ''; $('salDia').value = ''; }
        else fin[m] = padrao[m];
    });
    salvarFin(); renderTudo();
    document.querySelectorAll('#sec-limpar input[type=checkbox]').forEach(function(c) { c.checked = false; });
    alert('Pronto! Os dados selecionados foram apagados.');
});
renderTudo();
