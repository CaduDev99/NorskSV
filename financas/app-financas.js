const $ = function(id) { return document.getElementById(id); };

const btnSaldosIniciais = $('btnAbrirSaldosIniciais');
const painelSaldosIniciais = $('painelSaldosIniciais');
btnSaldosIniciais.addEventListener('click', function() {
    const abrir = painelSaldosIniciais.hidden;
    painelSaldosIniciais.hidden = !abrir;
    btnSaldosIniciais.setAttribute('aria-expanded', String(abrir));
    $('saldoInicialConta').value = Number(fin.saldo || 0).toFixed(2);
    $('saldoInicialUSD').value = Number(fin.moedas.USD || 0).toFixed(2);
    $('saldoInicialEUR').value = Number(fin.moedas.EUR || 0).toFixed(2);
    const extras = $('saldoInicialMoedasExtras'); extras.innerHTML = '';
    Object.keys(fin.moedas).filter(function(cod) { return cod !== 'USD' && cod !== 'EUR' && /^[A-Z]{3}$/.test(cod); }).sort().forEach(function(cod) {
        const label = document.createElement('label'); label.className = 'field-wrap';
        const titulo = document.createElement('span'); titulo.className = 'field-label'; titulo.textContent = (NOMES_MOEDA[cod] || cod) + ' (' + cod + ')';
        const campo = document.createElement('input'); campo.type = 'number'; campo.min = '0'; campo.step = '0.01'; campo.value = Number(fin.moedas[cod] || 0).toFixed(2); campo.dataset.moedaInicial = cod;
        label.appendChild(titulo); label.appendChild(campo); extras.appendChild(label);
    });
    if (abrir) painelSaldosIniciais.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
});
$('btnIrCadastroCarteira').addEventListener('click', function() {
    painelSaldosIniciais.hidden = true;
    btnSaldosIniciais.setAttribute('aria-expanded', 'false');
    abrirAba('investimentos');
    setTimeout(function() {
        $('cadastroCarteiraInicial').scrollIntoView({ behavior: 'smooth', block: 'center' });
        if (!fin.modoCadastroCarteiraInicial) iniciarConfiguracaoInvestimentos();
    }, 80);
});
$('formSaldosIniciais').addEventListener('submit', function(event) {
    event.preventDefault();
    const conta = Number($('saldoInicialConta').value);
    const usd = Number($('saldoInicialUSD').value), eur = Number($('saldoInicialEUR').value);
    const moedasExtras = Array.prototype.map.call($('saldoInicialMoedasExtras').querySelectorAll('[data-moeda-inicial]'), function(campo) { return [campo.dataset.moedaInicial, Number(campo.value)]; });
    if (![conta, usd, eur].every(function(valor) { return isFinite(valor) && valor >= 0; }) || moedasExtras.some(function(item) { return !isFinite(item[1]) || item[1] < 0; })) {
        $('statusSaldosIniciais').textContent = 'Confira cada valor: todos devem ser iguais ou maiores que zero.';
        return;
    }
    const anterior = { saldo: fin.saldo, moedas: Object.assign({}, fin.moedas) };
    fin.saldo = r2(conta); fin.moedas.USD = r2(usd); fin.moedas.EUR = r2(eur);
    moedasExtras.forEach(function(item) { fin.moedas[item[0]] = r2(item[1]); });
    try { salvarFin(); }
    catch (err) {
        fin.saldo = anterior.saldo; fin.moedas = anterior.moedas;
        $('statusSaldosIniciais').textContent = 'Não foi possível salvar. Os valores anteriores foram mantidos.';
        return;
    }
    renderTudo();
    $('statusSaldosIniciais').textContent = 'Conta corrente e saldos em moedas estrangeiras salvos como ponto de partida. Nenhuma transação foi criada.';
});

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
    $('legendaResInvest').textContent = fin.modoCadastroCarteiraInicial ? 'Cadastro em andamento · concluir em Investimentos' : 'Ver carteira →';
    $('resPatrimonio').textContent = dinheiro(patrimonio());
    $('resEntradas').textContent = dinheiro(p.entradas);
    $('resSaidas').textContent = dinheiro(p.saidas);
    $('resPrevisto').textContent = dinheiro(p.previsto);
    $('resResultadoInv').textContent = dinheiro(resultadoInvestimentos(chaveMes(new Date())));
    $('resResultadoInv').className = resultadoInvestimentos(chaveMes(new Date())) >= 0 ? 'positivo' : 'negativo';
    const pendentesCasa = lerContasCasa().filter(function(c) { return !c.paga; }).length;
    $('resContasPendentes').textContent = pendentesCasa + (pendentesCasa === 1 ? ' pendente' : ' pendentes');
    $('btnIrContas').classList.toggle('card-pending', pendentesCasa > 0);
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
        d.innerHTML = '<div class="bill-info"><h3>🐷 ' + esc(x.nome) + '</h3></div><div class="bill-actions reserve-actions"><span class="bill-value">' + dinheiro(x.valor) + '</span>' +
            '<button type="button" class="btn-pay" onclick="movimentarCx(' + x.id + ', \'guardar\')" title="Mover dinheiro da conta corrente para esta caixinha">＋ Guardar</button>' +
            '<button type="button" class="btn-pay" onclick="movimentarCx(' + x.id + ', \'resgatar\')" title="Mover dinheiro desta caixinha para a conta corrente">↗ Resgatar</button>' +
            '<button type="button" class="btn-delete" onclick="removerCx(' + x.id + ')" title="' + (Number(x.valor) > 0 ? 'Excluir e devolver o saldo à conta corrente' : 'Excluir caixinha') + '">🗑️</button></div>';
        c.appendChild(d);
    });
}
function movimentarCx(id, operacao) {
    const x = fin.caixinhas.find(function(i) { return i.id === id; }); if (!x) return;
    if (operacao !== 'guardar' && operacao !== 'resgatar') return;
    const guardar = operacao === 'guardar';
    const disponivel = guardar ? Number(fin.saldo) : Number(x.valor);
    const pergunta = guardar
        ? 'Quanto deseja guardar em "' + x.nome + '"? Será transferido da conta corrente. Disponível: ' + dinheiro(disponivel)
        : 'Quanto deseja resgatar de "' + x.nome + '" para a conta corrente? Disponível: ' + dinheiro(disponivel);
    const valorInformado = prompt(pergunta, ''); if (valorInformado === null) return;
    const valor = r2(Number(String(valorInformado).trim().replace(',', '.')));
    if (!isFinite(valor) || valor <= 0) return alert('Informe um valor maior que zero.');
    if (valor > disponivel) return alert(guardar ? 'O saldo da conta corrente é insuficiente para esse depósito.' : 'A caixinha não tem saldo suficiente para esse resgate.');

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
        return alert('Não foi possível salvar a transferência. Nenhum valor foi alterado. Confira o espaço de armazenamento e tente novamente.');
    }
    renderTudo();
}
function removerCx(id) {
    const x = fin.caixinhas.find(function(i) { return i.id === id; }); if (!x) return;
    const valor = Number(x.valor) || 0;
    const confirmacao = valor > 0
        ? 'Excluir a caixinha "' + x.nome + '"? O saldo de ' + dinheiro(valor) + ' será devolvido à conta corrente.'
        : 'Excluir esta caixinha?';
    if (!confirm(confirmacao)) return;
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
        return alert('Não foi possível excluir a reserva. Nenhum valor foi alterado. Confira o espaço de armazenamento e tente novamente.');
    }
    renderTudo();
}

function removerGasto(id) {
    const g = fin.gastos.find(function(x) { return x.id === id; }); if (!g) return;
    if (g.origem === 'investimento' && Number.isSafeInteger(g.operacaoId) && typeof removerOperacaoInv === 'function') return removerOperacaoInv(g.operacaoId);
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
    const gastoInvestimento = m[1] === 'gasto' && fin.gastos.some(function(g) { return String(g.id) === m[2] && g.origem === 'investimento'; });
    const titulo = gastoInvestimento ? 'Excluir o dividendo e os lançamentos vinculados' : 'Excluir (o valor volta para a conta corrente)';
    return '<button type="button" class="btn-delete" onclick="' + (m[1] === 'gasto' ? 'removerGasto' : 'removerEntrada') + '(' + m[2] + ')" title="' + titulo + '">🗑️</button>';
}

function renderHistorico() {
    const c = $('listaHist'); c.innerHTML = '';
    const filtro = $('histFiltro').value;
    const lista = fin.historico.filter(function(h) { return filtro === 'todos' || h.tipo === filtro; }).sort(function(a, b) { return b.quando - a.quando; });
    if (!lista.length) { c.innerHTML = '<p style="text-align:center;color:var(--text-muted);margin-top:12px;">Nenhuma movimentação ainda.</p>'; return; }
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
    const adicionar = document.createElement('button');
    adicionar.type = 'button'; adicionar.className = 'summary-card add-currency-card';
    adicionar.setAttribute('aria-label', 'Adicionar moeda estrangeira');
    adicionar.setAttribute('aria-expanded', String(!$('boxOutraMoeda').hidden));
    adicionar.innerHTML = '<span class="add-currency-icon" aria-hidden="true"></span><strong>Adicionar moeda</strong><small>Moeda estrangeira</small>';
    adicionar.addEventListener('click', function() {
        const formulario = $('boxOutraMoeda');
        formulario.hidden = !formulario.hidden;
        adicionar.setAttribute('aria-expanded', String(!formulario.hidden));
        if (!formulario.hidden) $('moedaCod').focus();
    });
    box.appendChild(adicionar);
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
$('formMoeda').addEventListener('submit', function(e) {
    e.preventDefault();
    const cod = $('moedaCod').value;
    if (Object.prototype.hasOwnProperty.call(fin.moedas, cod)) return alert('Esta moeda já está cadastrada. Altere o valor no cartão correspondente.');
    fin.moedas[cod] = r2(parseFloat($('moedaValor').value) || 0);
    e.target.reset(); $('boxOutraMoeda').hidden = true; salvarFin(); renderTudo();
});

function renderTudo() { renderMoedas(); renderResumo(); renderHistorico(); renderCx(); renderReceb(); renderAss(); renderGrafico(); if (typeof renderInvestimentos === 'function') renderInvestimentos(); }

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
    $('tituloPagina').textContent = investimentos ? 'Investimentos' : 'Visão geral';
    $('btnAjudaContextual').title = investimentos ? 'Como usar investimentos' : 'Como usar a visão geral';
    $('btnAjudaContextual').setAttribute('aria-label', $('btnAjudaContextual').title);
    const painelAnimado = investimentos ? $('aba-investimentos') : $('aba-geral');
    painelAnimado.classList.remove('nrsk-swipe-esquerda', 'nrsk-swipe-direita');
    void painelAnimado.offsetWidth;
    painelAnimado.classList.add(investimentos ? 'nrsk-swipe-esquerda' : 'nrsk-swipe-direita');
    setTimeout(function() { painelAnimado.classList.remove('nrsk-swipe-esquerda', 'nrsk-swipe-direita'); }, 300);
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
let inicioDeslizeFinancas = null;
$('financas-main').addEventListener('touchstart', function(e) {
    if (!window.matchMedia('(max-width: 700px)').matches || e.touches.length !== 1) return;
    if (e.target.closest('button, a, input, select, textarea, .finance-help-overlay')) { inicioDeslizeFinancas = null; return; }
    inicioDeslizeFinancas = { x: e.touches[0].clientX, y: e.touches[0].clientY };
}, { passive: true });
$('financas-main').addEventListener('touchend', function(e) {
    if (!inicioDeslizeFinancas || !window.matchMedia('(max-width: 700px)').matches || !e.changedTouches.length) return;
    const dx = e.changedTouches[0].clientX - inicioDeslizeFinancas.x;
    const dy = e.changedTouches[0].clientY - inicioDeslizeFinancas.y;
    inicioDeslizeFinancas = null;
    if (Math.abs(dx) < 65 || Math.abs(dx) < Math.abs(dy) * 1.25) return;
    const estaEmInvestimentos = $('aba-investimentos').style.display !== 'none';
    if (dx < 0 && !estaEmInvestimentos) abrirAba('investimentos');
    else if (dx > 0 && estaEmInvestimentos) abrirAba('geral');
}, { passive: true });
$('financas-main').addEventListener('touchcancel', function() { inicioDeslizeFinancas = null; }, { passive: true });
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
function recolherFormularioInvestimentos(tipo, mensagem) {
    alternarFormularioInvestimentos(tipo, false);
    const status = $(tipo === 'ativo' ? 'statusCadastroAtivo' : 'statusOperacaoInv');
    if (mensagem) { status.textContent = mensagem; status.hidden = false; }
}
$('btnAbrirCadastroAtivo').addEventListener('click', function() { alternarFormularioInvestimentos('ativo'); });
$('btnAbrirOperacaoInv').addEventListener('click', function() { alternarFormularioInvestimentos('operacao'); });

const tutoriaisFinancas = {
    geral: {
        titulo: 'Como usar a visão geral',
        secoes: [
            ['Resumo e saldos', 'Conta corrente mostra o dinheiro disponível; moedas mostram valores separados, sem conversão automática. Carteira mostra seus investimentos e Contas da casa, as pendências. Entradas e saídas resumem o mês, Previsto estima o saldo no fim do mês, Ganhos realizados soma lucros e dividendos, e Patrimônio reúne os valores em reais.'],
            ['Contas da casa', 'Total previsto soma as contas cadastradas; Total pago e Falta pagar separam o que já foi quitado. Use “Nova conta” para informar nome, categoria, valor, vencimento e se ela se repete todo mês.'],
            ['Contas cadastradas', 'Abra “Ver contas e histórico” para filtrar por mês ou situação, marcar uma conta como paga ou excluí-la. Ao marcar como paga, o valor sai da conta corrente.'],
            ['Lançamentos e gráfico', 'Em Gasto, preencha descrição, valor, data e categoria; em Entrada, origem, valor, data e forma de recebimento. “A receber” agenda pessoa/serviço, valor, data e forma; Assinatura usa nome, valor mensal e dia da cobrança; Salário usa valor e dia do mês. Em Limpar dados, marque somente o que deseja apagar. O gráfico compara entradas e saídas dos últimos seis meses, e o histórico lista cada movimentação. Transferências entre conta corrente, reservas e investimentos não contam como receita ou gasto.'],
            ['Ferramentas e segurança', 'O PDF reúne o panorama, as contas e os investimentos. O backup de Finanças salva e restaura saldos, movimentações, investimentos e contas da casa; antes de restaurar, o app cria uma cópia segura do estado atual. ⚙️ abre tema, avisos e cópias automáticas.']
        ]
    },
    investimentos: {
        titulo: 'Como usar investimentos',
        secoes: [
            ['Resumo e distribuição', 'Valor atual estima a carteira com as cotações informadas. Total aplicado mostra o custo das posições abertas e reservas. Valorização/desvalorização compara o valor atual ao custo das posições abertas; só se realiza quando você vende. Ganhos realizados somam vendas e proventos. A distribuição separa o valor por classe.'],
            ['Cadastrar ativo', 'Informe nome, código, tipo e moeda. Para renda fixa, também pode informar indexador, taxa anual e vencimento. As cotações e o câmbio são atualizados manualmente nesta versão.'],
            ['Registrar operação', 'Escolha o ativo, o tipo (compra, venda ou dividendo) e se vai informar quantidade ou valor total. Depois informe quantidade/valor, preço por unidade, câmbio quando a moeda não for real e custos/taxas. Dividendo pede valor, data e destino: conta corrente, outro uso ou reinvestimento; observação é opcional.'],
            ['Ativos e operações', '“Meus ativos” mostra quantidade, custo, cotação e valor estimado das posições. Atualize a cotação quando quiser. “Operações recentes” lista compras, vendas e proventos; excluir uma operação desfaz os lançamentos ligados a ela.'],
            ['Caixinhas e reservas', '“Guardar” transfere dinheiro da conta corrente para a reserva; “Resgatar” transfere de volta. O depósito inicial também sai da conta corrente. Essas transferências aparecem no histórico, mas não contam como receita ou despesa. As reservas entram no patrimônio.']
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
const NOMES_LIMPEZA = { saldo: 'conta corrente', caixinhas: 'caixinhas e reservas', investimentos: 'investimentos e operações', moedas: 'moedas estrangeiras', gastos: 'gastos', entradas: 'entradas registradas', recebimentos: 'valores a receber', assinaturas: 'assinaturas', salario: 'salário', historico: 'histórico', contas: 'contas da casa' };
$('btnMarcarTudo').addEventListener('click', function() { document.querySelectorAll('#sec-limpar input[type=checkbox]').forEach(function(c) { c.checked = true; }); });
$('btnLimpar').addEventListener('click', function() {
    const marcados = [].map.call(document.querySelectorAll('#sec-limpar input[type=checkbox]:checked'), function(c) { return c.value; });
    if (!marcados.length) return alert('Marque o que você quer apagar.');
    if (!confirm('Apagar: ' + marcados.map(function(m) { return NOMES_LIMPEZA[m]; }).join(', ') + '?\n\nIsso não pode ser desfeito.')) return;
    const padrao = finPadrao();
    marcados.forEach(function(m) {
        if (m === 'contas') { listaContas = []; salvarContas(); }
        else if (m === 'investimentos') {
            const operacoesRemovidas = fin.operacoesInvestimento.slice();
            fin.saldo = r2(fin.saldo - operacoesRemovidas.reduce(function(total, o) { return total + Number(o.valorCaixa || 0); }, 0));
            const ids = new Set(operacoesRemovidas.map(function(o) { return o.id; }));
            fin.entradas = fin.entradas.filter(function(x) { return !(ids.has(x.operacaoId) || ids.has(x.id) && x.origem === 'investimento'); });
            const gastosDividendo = fin.gastos.filter(function(g) { return g.origem === 'investimento' && ids.has(g.operacaoId); });
            fin.gastos = fin.gastos.filter(function(g) { return !(g.origem === 'investimento' && ids.has(g.operacaoId)); });
            operacoesRemovidas.forEach(function(o) { removerHist(o.tipo === 'provento' ? 'inv-provento-' + o.id : 'inv-' + o.id); });
            gastosDividendo.forEach(function(g) { removerHist('gasto-' + g.id); });
            fin.investimentos = 0; fin.ativos = []; fin.operacoesInvestimento = [];
        }
        else if (m === 'salario') { fin.salario = padrao.salario; $('salValor').value = ''; $('salDia').value = ''; }
        else fin[m] = padrao[m];
    });
    salvarFin(); renderTudo();
    document.querySelectorAll('#sec-limpar input[type=checkbox]').forEach(function(c) { c.checked = false; });
    alert('Pronto! Os dados selecionados foram apagados.');
});
renderTudo();
