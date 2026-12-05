const $ = function(id) { return document.getElementById(id); };

function renderResumo() {
    const p = previsaoAtual();
    $('resSaldo').textContent = dinheiro(p.saldo);
    $('resCaixinhas').textContent = dinheiro(totalCaixinhas());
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

function renderGastos() {
    const c = $('listaGastos'); c.innerHTML = '';
    const chave = chaveMes(new Date());
    const lista = fin.gastos.filter(function(g) { return String(g.data).slice(0, 7) === chave; }).sort(function(a, b) { return String(b.data).localeCompare(String(a.data)) || b.id - a.id; });
    if (!lista.length) { c.innerHTML = '<p style="text-align:center;color:var(--text-muted);margin-top:12px;">Nenhum gasto lançado neste mês.</p>'; return; }
    const total = soma(lista, function(g) { return g.valor; });
    const t = document.createElement('p'); t.style.cssText = 'color:var(--text-muted);font-size:14px;margin:10px 0'; t.textContent = lista.length + ' gasto(s) • total ' + dinheiro(total); c.appendChild(t);
    lista.slice(0, 30).forEach(function(g) {
        const d = document.createElement('div'); d.className = 'bill-card';
        d.innerHTML = '<div class="bill-info"><h3>' + (g.origem === 'mercado' ? '🛒 ' : '') + esc(g.desc) + '</h3><div class="bill-meta"><span>📁 ' + esc(g.categoria) + '</span><span>📅 ' + esc(String(g.data).split('-').reverse().join('/')) + '</span></div></div>' +
            '<div class="bill-actions"><span class="bill-value">- ' + dinheiro(g.valor) + '</span><button type="button" class="btn-delete" onclick="removerGasto(' + g.id + ')" title="Excluir (o valor volta para a conta corrente)">🗑️</button></div>';
        c.appendChild(d);
    });
}
function removerGasto(id) {
    const g = fin.gastos.find(function(x) { return x.id === id; }); if (!g) return;
    if (!confirm('Excluir este gasto? O valor volta para a conta corrente.')) return;
    fin.gastos = fin.gastos.filter(function(x) { return x.id !== id; }); fin.saldo = r2(fin.saldo + Number(g.valor));
    salvarFin(); renderTudo();
}

function renderTudo() { renderResumo(); renderGastos(); renderCx(); renderReceb(); renderAss(); renderGrafico(); }

function alternarRecebido(id) {
    const r = fin.recebimentos.find(function(x) { return x.id === id; }); if (!r) return;
    r.recebido = !r.recebido; fin.saldo = r2(fin.saldo + (r.recebido ? 1 : -1) * Number(r.valor));
    salvarFin(); renderTudo();
}
function removerReceb(id) { if (!confirm('Excluir este valor a receber?')) return; fin.recebimentos = fin.recebimentos.filter(function(x) { return x.id !== id; }); salvarFin(); renderTudo(); }
function alternarAss(id) { const a = fin.assinaturas.find(function(x) { return x.id === id; }); if (a) { a.ativa = a.ativa === false; salvarFin(); renderTudo(); } }
function removerAss(id) { if (!confirm('Excluir esta assinatura?')) return; fin.assinaturas = fin.assinaturas.filter(function(x) { return x.id !== id; }); salvarFin(); renderTudo(); }

$('btnSaldo').addEventListener('click', function() {
    const v = parseFloat($('inSaldo').value); if (!isFinite(v)) return alert('Digite o saldo atual da conta.');
    fin.saldo = r2(v); $('inSaldo').value = ''; salvarFin(); renderTudo();
});
$('formSalario').addEventListener('submit', function(e) {
    e.preventDefault(); fin.salario.valor = r2(parseFloat($('salValor').value)); fin.salario.dia = parseInt($('salDia').value, 10); salvarFin(); renderTudo();
});
$('btnReceberSalario').addEventListener('click', function() {
    const chave = chaveMes(new Date());
    if (!(Number(fin.salario.valor) > 0)) return alert('Cadastre o salário primeiro.');
    if (fin.salario.ultimoMes === chave) return alert('O salário deste mês já foi marcado como recebido.');
    fin.salario.ultimoMes = chave; fin.saldo = r2(fin.saldo + Number(fin.salario.valor)); salvarFin(); renderTudo();
});
$('formReceb').addEventListener('submit', function(e) {
    e.preventDefault();
    fin.recebimentos.push({ id: novoId(), desc: $('recDesc').value.trim(), valor: r2(parseFloat($('recValor').value)), data: $('recData').value, recebido: false });
    e.target.reset(); salvarFin(); renderTudo();
});
$('formAss').addEventListener('submit', function(e) {
    e.preventDefault();
    fin.assinaturas.push({ id: novoId(), nome: $('assNome').value.trim(), valor: r2(parseFloat($('assValor').value)), dia: parseInt($('assDia').value, 10), ativa: true });
    e.target.reset(); salvarFin(); renderTudo();
});
if (Number(fin.salario.valor) > 0) { $('salValor').value = fin.salario.valor; $('salDia').value = fin.salario.dia; }
$('btnInvest').addEventListener('click', function() {
    const v = parseFloat($('inInvest').value); if (!isFinite(v) || v < 0) return alert('Digite o total investido.');
    fin.investimentos = r2(v); $('inInvest').value = ''; salvarFin(); renderTudo();
});
$('formCx').addEventListener('submit', function(e) {
    e.preventDefault();
    fin.caixinhas.push({ id: novoId(), nome: $('cxNome').value.trim(), valor: r2(parseFloat($('cxValor').value)) });
    e.target.reset(); salvarFin(); renderTudo();
});

$('formGasto').addEventListener('submit', function(e) {
    e.preventDefault();
    const v = r2(parseFloat($('gValor').value)); if (!(v > 0)) return;
    fin.gastos.push({ id: novoId(), desc: $('gDesc').value.trim(), valor: v, data: $('gData').value, categoria: $('gCat').value, origem: 'manual' });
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
renderTudo();
