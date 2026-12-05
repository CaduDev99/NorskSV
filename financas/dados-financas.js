const CHAVE_FIN = 'nrskFinancas';

function finPadrao() { return { saldo: 0, caixinhas: [], investimentos: 0, salario: { valor: 0, dia: 5, ultimoMes: '' }, recebimentos: [], assinaturas: [], gastos: [] }; }

function lerFin() {
    try {
        const d = JSON.parse(localStorage.getItem(CHAVE_FIN));
        if (d && typeof d === 'object') {
            const p = finPadrao();
            return {
                saldo: Number(d.saldo) || 0,
                caixinhas: Array.isArray(d.caixinhas) ? d.caixinhas : [],
                investimentos: Number(d.investimentos) || 0,
                salario: Object.assign(p.salario, d.salario || {}),
                recebimentos: Array.isArray(d.recebimentos) ? d.recebimentos : [],
                assinaturas: Array.isArray(d.assinaturas) ? d.assinaturas : [],
                gastos: Array.isArray(d.gastos) ? d.gastos : []
            };
        }
    } catch (e) {}
    return finPadrao();
}

let fin = lerFin();
function salvarFin() { localStorage.setItem(CHAVE_FIN, JSON.stringify(fin)); }
function r2(n) { return Math.round(n * 100) / 100; }
function dinheiro(n) { return 'R$ ' + r2(n).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
function chaveMes(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); }
function soma(lista, f) { return lista.reduce(function(s, x) { return s + (Number(f(x)) || 0); }, 0); }
function lerContasCasa() { try { return JSON.parse(localStorage.getItem('nrskContasCasa')) || []; } catch (e) { return []; } }
function totalCaixinhas() { return r2(soma(fin.caixinhas, function(c) { return c.valor; })); }
function patrimonio() { return r2(fin.saldo + totalCaixinhas() + fin.investimentos); }
function assinaturasAtivas() { return fin.assinaturas.filter(function(a) { return a.ativa !== false; }); }

function totaisMes(chave) {
    const contas = lerContasCasa().filter(function(c) { return String(c.vencimento || '').slice(0, 7) === chave; });
    const rec = fin.recebimentos.filter(function(r) { return String(r.data || '').slice(0, 7) === chave; });
    const gastos = fin.gastos.filter(function(g) { return String(g.data || '').slice(0, 7) === chave; });
    return {
        contas: contas, rec: rec, gastos: gastos,
        entradas: r2((Number(fin.salario.valor) || 0) + soma(rec, function(r) { return r.valor; })),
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
