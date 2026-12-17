const CHAVE_FIN = 'nrskFinancas';

function finPadrao() { return { saldo: 0, moedas: { USD: 0, EUR: 0 }, caixinhas: [], investimentos: 0, salario: { valor: 0, dia: 5, ultimoMes: '' }, recebimentos: [], assinaturas: [], gastos: [], entradas: [], historico: [] }; }

function estruturaFinValida(d) {
    if (!d || typeof d !== 'object' || Array.isArray(d)) return false;
    try { nrskValidarObjetoBackup(d); } catch (e) { return false; }
    if (!['saldo', 'investimentos'].every(function(k) { return d[k] === undefined || isFinite(Number(d[k])); })) return false;
    if (d.moedas !== undefined && (!d.moedas || typeof d.moedas !== 'object' || Array.isArray(d.moedas) || !Object.keys(d.moedas).every(function(k) { return /^[A-Z]{3}$/.test(k) && isFinite(Number(d.moedas[k])) && Number(d.moedas[k]) >= 0; }))) return false;
    if (d.salario !== undefined && (!d.salario || typeof d.salario !== 'object' || Array.isArray(d.salario) ||
        (d.salario.valor !== undefined && (!isFinite(Number(d.salario.valor)) || Number(d.salario.valor) < 0)) ||
        (d.salario.dia !== undefined && (!Number.isInteger(Number(d.salario.dia)) || Number(d.salario.dia) < 1 || Number(d.salario.dia) > 31)))) return false;
    const definicoes = {
        caixinhas: function(x) { return typeof x.nome === 'string' && Number(x.valor) >= 0 && isFinite(Number(x.valor)); },
        recebimentos: function(x) { return typeof x.desc === 'string' && Number(x.valor) >= 0 && isFinite(Number(x.valor)) && typeof x.data === 'string' && typeof x.recebido === 'boolean'; },
        assinaturas: function(x) { return typeof x.nome === 'string' && Number(x.valor) >= 0 && isFinite(Number(x.valor)) && isFinite(Number(x.dia)) && (x.ativa === undefined || typeof x.ativa === 'boolean'); },
        gastos: function(x) { return typeof x.desc === 'string' && Number(x.valor) >= 0 && isFinite(Number(x.valor)) && typeof x.data === 'string'; },
        entradas: function(x) { return typeof x.desc === 'string' && Number(x.valor) >= 0 && isFinite(Number(x.valor)) && typeof x.data === 'string'; },
        historico: function(x) { return ['entrada', 'saida'].indexOf(x.tipo) >= 0 && typeof x.desc === 'string' && isFinite(Number(x.valor)); }
    };
    return Object.keys(definicoes).every(function(k) {
        return d[k] === undefined || (Array.isArray(d[k]) && d[k].every(function(x) { return x && Number.isSafeInteger(x.id) && definicoes[k](x); }));
    });
}

function lerFin() {
    try {
        const bruto = localStorage.getItem(CHAVE_FIN);
        if (bruto === null) return finPadrao();
        const d = JSON.parse(bruto);
        if (estruturaFinValida(d)) {
            const p = finPadrao();
            return {
                saldo: Number(d.saldo) || 0,
                moedas: Object.assign({ USD: 0, EUR: 0 }, d.moedas && typeof d.moedas === 'object' ? d.moedas : {}),
                caixinhas: Array.isArray(d.caixinhas) ? d.caixinhas : [],
                investimentos: Number(d.investimentos) || 0,
                salario: Object.assign(p.salario, d.salario || {}),
                recebimentos: Array.isArray(d.recebimentos) ? d.recebimentos : [],
                assinaturas: Array.isArray(d.assinaturas) ? d.assinaturas : [],
                gastos: Array.isArray(d.gastos) ? d.gastos : [],
                entradas: Array.isArray(d.entradas) ? d.entradas : [],
                historico: Array.isArray(d.historico) ? d.historico : []
            };
        }
    } catch (e) {}
    nrskSinalizarFalhaModulo(CHAVE_FIN);
    return finPadrao();
}

let fin = lerFin();
function salvarFin() { localStorage.setItem(CHAVE_FIN, JSON.stringify(fin)); }
function r2(n) { return Math.round(n * 100) / 100; }
function dinheiro(n) { return 'R$ ' + r2(n).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
function chaveMes(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); }
function soma(lista, f) { return lista.reduce(function(s, x) { return s + (Number(f(x)) || 0); }, 0); }
function lerContasCasa() { try { const raw = localStorage.getItem('nrskContasCasa'); return raw === null ? [] : validarBackupContas(JSON.parse(raw)); } catch (e) { nrskSinalizarFalhaModulo('nrskContasCasa'); return []; } }
function totalCaixinhas() { return r2(soma(fin.caixinhas, function(c) { return c.valor; })); }
function patrimonio() { return r2(fin.saldo + totalCaixinhas() + fin.investimentos); }
function assinaturasAtivas() { return fin.assinaturas.filter(function(a) { return a.ativa !== false; }); }

function totaisMes(chave) {
    const contas = lerContasCasa().filter(function(c) { return String(c.vencimento || '').slice(0, 7) === chave; });
    const rec = fin.recebimentos.filter(function(r) { return String(r.data || '').slice(0, 7) === chave; });
    const gastos = fin.gastos.filter(function(g) { return String(g.data || '').slice(0, 7) === chave; });
    const ent = fin.entradas.filter(function(x) { return String(x.data || '').slice(0, 7) === chave; });
    return {
        contas: contas, rec: rec, gastos: gastos,
        entradas: r2((Number(fin.salario.valor) || 0) + soma(rec, function(r) { return r.valor; }) + soma(ent, function(x) { return x.valor; })),
        saidas: r2(soma(contas, function(c) { return c.valor; }) + soma(assinaturasAtivas(), function(a) { return a.valor; }) + soma(gastos, function(g) { return g.valor; }))
    };
}

function previsaoAtual() {
    const hoje = new Date(), chave = chaveMes(hoje), t = totaisMes(chave);
    const salPend = (Number(fin.salario.valor) > 0 && fin.salario.ultimoMes !== chave) ? Number(fin.salario.valor) : 0;
    const recPend = soma(t.rec.filter(function(r) { return !r.recebido; }), function(r) { return r.valor; });
    const contasPend = soma(t.contas.filter(function(c) { return !c.paga; }), function(c) { return c.valor; });
    const assPend = soma(assinaturasAtivas().filter(function(a) { return Number(a.dia) >= hoje.getDate(); }), function(a) { return a.valor; });
    return { saldo: fin.saldo, entradas: t.entradas, saidas: t.saidas, previsto: r2(fin.saldo + salPend + recPend - contasPend - assPend) };
}

function serieMeses(qtd) {
    const nomes = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
    const hoje = new Date(), out = [];
    for (let i = qtd - 1; i >= 0; i--) {
        const d = new Date(hoje.getFullYear(), hoje.getMonth() - i, 1);
        const t = totaisMes(chaveMes(d));
        out.push({ rotulo: nomes[d.getMonth()], entradas: t.entradas, saidas: t.saidas });
    }
    return out;
}

// ---- Histórico de movimentações ----
function addHist(tipo, desc, valor, forma, ref, quando) {
    fin.historico.push({ id: novoId(), tipo: tipo, desc: desc, valor: r2(Number(valor)), forma: forma || '', ref: ref || '', quando: quando || Date.now() });
    if (fin.historico.length > 500) fin.historico = fin.historico.slice(-500);
}
function removerHist(ref) { fin.historico = fin.historico.filter(function(h) { return h.ref !== ref; }); }
function quandoDaData(dataStr) {
    const p = String(dataStr || '').split('-'), n = new Date();
    if (p.length !== 3) return Date.now();
    return new Date(+p[0], +p[1] - 1, +p[2], n.getHours(), n.getMinutes(), n.getSeconds()).getTime();
}

// Gastos, entradas e recebidos criados antes do histórico existir ganham sua linha no histórico
function migrarHistorico() {
    let mudou = false;
    const falta = function(ref) { return !fin.historico.some(function(h) { return h.ref === ref; }); };
    fin.gastos.forEach(function(g) { if (falta('gasto-' + g.id)) { fin.historico.push({ id: novoId(), tipo: 'saida', desc: g.desc, valor: r2(Number(g.valor)), forma: g.categoria || '', ref: 'gasto-' + g.id, quando: quandoDaData(g.data) }); mudou = true; } });
    fin.entradas.forEach(function(x) { if (falta('ent-' + x.id)) { fin.historico.push({ id: novoId(), tipo: 'entrada', desc: x.desc, valor: r2(Number(x.valor)), forma: x.forma || '', ref: 'ent-' + x.id, quando: quandoDaData(x.data) }); mudou = true; } });
    fin.recebimentos.filter(function(r) { return r.recebido; }).forEach(function(r) { if (falta('rec-' + r.id)) { fin.historico.push({ id: novoId(), tipo: 'entrada', desc: r.desc, valor: r2(Number(r.valor)), forma: r.forma || 'Outro', ref: 'rec-' + r.id, quando: quandoDaData(r.data) }); mudou = true; } });
    if (mudou) salvarFin();
}
migrarHistorico();
