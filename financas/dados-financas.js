const CHAVE_FIN = 'nrskFinancas';

function finPadrao() { return { saldo: 0, especieBRL: 0, moedas: { USD: 0, EUR: 0 }, caixinhas: [], investimentos: 0, ativos: [], operacoesInvestimento: [], salario: { valor: 0, dia: 5, ultimoMes: '' }, recebimentos: [], assinaturas: [], gastos: [], entradas: [], historico: [], cartoes: [], comprasCartao: [], pagamentosFatura: [] }; }

const TIPOS_ATIVO = ['acao', 'fii', 'etf', 'fundo', 'renda-fixa', 'cripto', 'internacional', 'outro'];
const TIPOS_OPERACAO_INV = ['compra', 'venda', 'provento'];

function ativoInvestimentoValido(a) {
    return !!a && Number.isSafeInteger(a.id) && typeof a.nome === 'string' && a.nome.trim() !== '' &&
        TIPOS_ATIVO.indexOf(a.tipo) >= 0 && typeof (a.ticker || '') === 'string' && /^[A-Z]{3}$/.test(a.moeda || 'BRL') &&
        isFinite(Number(a.cotacaoAtual)) && Number(a.cotacaoAtual) >= 0 &&
        isFinite(Number(a.cambioAtual)) && Number(a.cambioAtual) > 0 &&
        (a.posicaoInicial === undefined || (!!a.posicaoInicial && isFinite(Number(a.posicaoInicial.quantidade)) && Number(a.posicaoInicial.quantidade) >= 0 && isFinite(Number(a.posicaoInicial.custoTotal)) && Number(a.posicaoInicial.custoTotal) >= 0)) &&
        (a.atualizadoEm === undefined || !a.atualizadoEm || /^\d{4}-\d{2}-\d{2}$/.test(a.atualizadoEm)) &&
        (a.indexador === undefined || (typeof a.indexador === 'string' && a.indexador.length <= 40)) &&
        (a.taxaAnual === undefined || (isFinite(Number(a.taxaAnual)) && Number(a.taxaAnual) >= 0)) &&
        (a.vencimento === undefined || !a.vencimento || /^\d{4}-\d{2}-\d{2}$/.test(a.vencimento)) &&
        (a.rendimentoCDI === undefined || (isFinite(Number(a.rendimentoCDI)) && Number(a.rendimentoCDI) >= 0)) &&
        (a.saldoAtualFundo === undefined || (isFinite(Number(a.saldoAtualFundo)) && Number(a.saldoAtualFundo) >= 0));
}

function operacaoInvestimentoValida(o) {
    if (!o || !Number.isSafeInteger(o.id) || !Number.isSafeInteger(o.ativoId) || TIPOS_OPERACAO_INV.indexOf(o.tipo) < 0 ||
        !/^\d{4}-\d{2}-\d{2}$/.test(o.data || '') || !isFinite(Number(o.cambio)) || Number(o.cambio) <= 0 ||
        !isFinite(Number(o.taxas || 0)) || Number(o.taxas || 0) < 0 || !isFinite(Number(o.valorCaixa)) ||
        (o.observacao !== undefined && (typeof o.observacao !== 'string' || o.observacao.length > 120)) ||
        (o.resultado !== undefined && !isFinite(Number(o.resultado))) ||
        (o.valorLiquido !== undefined && (!isFinite(Number(o.valorLiquido)) || Number(o.valorLiquido) <= 0)) ||
        (o.destino !== undefined && (o.tipo !== 'provento' || ['caixa', 'outro', 'reinvestir'].indexOf(o.destino) < 0)) ||
        (o.reinvestimentoAtivoId !== undefined && !Number.isSafeInteger(o.reinvestimentoAtivoId)) ||
        (o.reinvestimentoOperacaoId !== undefined && !Number.isSafeInteger(o.reinvestimentoOperacaoId)) ||
        (o.origemDividendoId !== undefined && !Number.isSafeInteger(o.origemDividendoId)) ||
        (o.vinculadoCaixa !== undefined && typeof o.vinculadoCaixa !== 'boolean')) return false;
    if (o.tipo === 'provento') return isFinite(Number(o.valor)) && Number(o.valor) > 0;
    return isFinite(Number(o.quantidade)) && Number(o.quantidade) > 0 && isFinite(Number(o.preco)) && Number(o.preco) > 0;
}

function operacoesCarteiraValidas(ativos, operacoes) {
    return ativos.every(function(a) {
        let quantidade = Number(a.posicaoInicial && a.posicaoInicial.quantidade) || 0;
        const lista = operacoes.filter(function(o) { return o.ativoId === a.id; }).slice()
            .sort(function(x, y) { return String(x.data).localeCompare(String(y.data)) || x.id - y.id; });
        for (let i = 0; i < lista.length; i++) {
            const o = lista[i];
            if (o.tipo === 'compra') quantidade += Number(o.quantidade);
            else if (o.tipo === 'venda') {
                // Fundo de investimento: o resgate pode incluir o rendimento, além do valor aplicado.
                if (a.tipo !== 'fundo' && Number(o.quantidade) > quantidade + 0.00000001) return false;
                quantidade = Math.max(0, quantidade - Number(o.quantidade));
            }
        }
        return true;
    });
}

function estruturaFinValida(d) {
    if (!d || typeof d !== 'object' || Array.isArray(d)) return false;
    try { nrskValidarObjetoBackup(d); } catch (e) { return false; }
    if (!['saldo', 'investimentos'].every(function(k) { return d[k] === undefined || isFinite(Number(d[k])); })) return false;
    if (d.especieBRL !== undefined && (!isFinite(Number(d.especieBRL)) || Number(d.especieBRL) < 0)) return false;
    if (d.cartoes !== undefined && (!Array.isArray(d.cartoes) || !d.cartoes.every(function(c) {
        return c && Number.isSafeInteger(c.id) && typeof c.nome === 'string' && c.nome.trim() !== '' &&
            isFinite(Number(c.limite)) && Number(c.limite) >= 0 &&
            Number.isInteger(Number(c.diaFechamento)) && Number(c.diaFechamento) >= 1 && Number(c.diaFechamento) <= 31 &&
            Number.isInteger(Number(c.diaVencimento)) && Number(c.diaVencimento) >= 1 && Number(c.diaVencimento) <= 31 &&
            (c.final4 === undefined || typeof c.final4 === 'string');
    }))) return false;
    if (d.comprasCartao !== undefined && (!Array.isArray(d.comprasCartao) || !d.comprasCartao.every(function(c) {
        return c && Number.isSafeInteger(c.id) && Number.isSafeInteger(c.cartaoId) && typeof c.desc === 'string' &&
            isFinite(Number(c.valorTotal)) && Number(c.valorTotal) > 0 &&
            Number.isInteger(Number(c.parcelas)) && Number(c.parcelas) >= 1 && Number(c.parcelas) <= 60 &&
            /^\d{4}-\d{2}-\d{2}$/.test(c.data || '') && typeof (c.categoria || '') === 'string';
    }))) return false;
    if (d.pagamentosFatura !== undefined && (!Array.isArray(d.pagamentosFatura) || !d.pagamentosFatura.every(function(c) {
        return c && Number.isSafeInteger(c.id) && Number.isSafeInteger(c.cartaoId) &&
            /^\d{4}-\d{2}$/.test(c.mesReferencia || '') && isFinite(Number(c.valor)) && Number(c.valor) > 0 &&
            /^\d{4}-\d{2}-\d{2}$/.test(c.data || '');
    }))) return false;
    if (d.moedas !== undefined && (!d.moedas || typeof d.moedas !== 'object' || Array.isArray(d.moedas) || !Object.keys(d.moedas).every(function(k) { return /^[A-Z]{3}$/.test(k) && isFinite(Number(d.moedas[k])) && Number(d.moedas[k]) >= 0; }))) return false;
    if (d.salario !== undefined && (!d.salario || typeof d.salario !== 'object' || Array.isArray(d.salario) ||
        (d.salario.valor !== undefined && (!isFinite(Number(d.salario.valor)) || Number(d.salario.valor) < 0)) ||
        (d.salario.dia !== undefined && (!Number.isInteger(Number(d.salario.dia)) || Number(d.salario.dia) < 1 || Number(d.salario.dia) > 31)))) return false;
    if (d.ativos !== undefined && (!Array.isArray(d.ativos) || !d.ativos.every(ativoInvestimentoValido))) return false;
    if (d.operacoesInvestimento !== undefined && (!Array.isArray(d.operacoesInvestimento) || !d.operacoesInvestimento.every(operacaoInvestimentoValida))) return false;
    if ((d.operacoesInvestimento || []).some(function(o) { return !(d.ativos || []).some(function(a) { return a.id === o.ativoId; }); })) return false;
    const operacoesInv = d.operacoesInvestimento || [];
    if (operacoesInv.some(function(o) {
        if (o.tipo === 'provento' && o.destino === 'reinvestir') {
            return !operacoesInv.some(function(compra) {
                return compra.id === o.reinvestimentoOperacaoId && compra.tipo === 'compra' && compra.origemDividendoId === o.id && compra.ativoId === o.reinvestimentoAtivoId;
            });
        }
        if (o.origemDividendoId !== undefined) {
            return !operacoesInv.some(function(dividendo) {
                return dividendo.id === o.origemDividendoId && dividendo.tipo === 'provento' && dividendo.destino === 'reinvestir' && dividendo.reinvestimentoOperacaoId === o.id;
            });
        }
        return false;
    })) return false;
    if (!operacoesCarteiraValidas(d.ativos || [], d.operacoesInvestimento || [])) return false;
    const definicoes = {
        caixinhas: function(x) { return typeof x.nome === 'string' && Number(x.valor) >= 0 && isFinite(Number(x.valor)); },
        recebimentos: function(x) { return typeof x.desc === 'string' && Number(x.valor) >= 0 && isFinite(Number(x.valor)) && typeof x.data === 'string' && typeof x.recebido === 'boolean'; },
        assinaturas: function(x) { return typeof x.nome === 'string' && Number(x.valor) >= 0 && isFinite(Number(x.valor)) && isFinite(Number(x.dia)) && (x.ativa === undefined || typeof x.ativa === 'boolean'); },
        gastos: function(x) { return typeof x.desc === 'string' && Number(x.valor) >= 0 && isFinite(Number(x.valor)) && typeof x.data === 'string'; },
        entradas: function(x) { return typeof x.desc === 'string' && Number(x.valor) >= 0 && isFinite(Number(x.valor)) && typeof x.data === 'string'; },
        historico: function(x) { return ['entrada', 'saida', 'transferencia'].indexOf(x.tipo) >= 0 && typeof x.desc === 'string' && isFinite(Number(x.valor)); }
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
                especieBRL: Number(d.especieBRL) || 0,
                moedas: Object.assign({ USD: 0, EUR: 0 }, d.moedas && typeof d.moedas === 'object' ? d.moedas : {}),
                caixinhas: Array.isArray(d.caixinhas) ? d.caixinhas : [],
                investimentos: Number(d.investimentos) || 0,
                ativos: Array.isArray(d.ativos) ? d.ativos : [],
                operacoesInvestimento: Array.isArray(d.operacoesInvestimento) ? d.operacoesInvestimento : [],
                salario: Object.assign(p.salario, d.salario || {}),
                recebimentos: Array.isArray(d.recebimentos) ? d.recebimentos : [],
                assinaturas: Array.isArray(d.assinaturas) ? d.assinaturas : [],
                gastos: Array.isArray(d.gastos) ? d.gastos : [],
                entradas: Array.isArray(d.entradas) ? d.entradas : [],
                historico: Array.isArray(d.historico) ? d.historico : [],
                cartoes: Array.isArray(d.cartoes) ? d.cartoes : [],
                comprasCartao: Array.isArray(d.comprasCartao) ? d.comprasCartao : [],
                pagamentosFatura: Array.isArray(d.pagamentosFatura) ? d.pagamentosFatura : []
            };
        }
    } catch (e) {}
    nrskSinalizarFalhaModulo(CHAVE_FIN);
    return finPadrao();
}

let fin = lerFin();
function salvarFin() { localStorage.setItem(CHAVE_FIN, JSON.stringify(fin)); }
function r2(n) { return Math.round(n * 100) / 100; }
function r8(n) { return Math.round(n * 100000000) / 100000000; }
function dinheiro(n) { return 'R$ ' + r2(n).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
function chaveMes(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); }
function soma(lista, f) { return lista.reduce(function(s, x) { return s + (Number(f(x)) || 0); }, 0); }
function lerContasCasa() { try { const raw = localStorage.getItem('nrskContasCasa'); return raw === null ? [] : validarBackupContas(JSON.parse(raw)); } catch (e) { nrskSinalizarFalhaModulo('nrskContasCasa'); return []; } }
function totalCaixinhas() { return r2(soma(fin.caixinhas, function(c) { return c.valor; })); }
function calcularPosicaoAtivo(ativo, operacoes) {
    let quantidade = Number(ativo.posicaoInicial && ativo.posicaoInicial.quantidade) || 0;
    let custoTotal = Number(ativo.posicaoInicial && ativo.posicaoInicial.custoTotal) || 0, realizado = 0, inconsistente = false;
    const ops = (operacoes || fin.operacoesInvestimento).filter(function(o) { return o.ativoId === ativo.id; })
        .slice().sort(function(a, b) { return String(a.data).localeCompare(String(b.data)) || a.id - b.id; });
    ops.forEach(function(o) {
        if (o.tipo === 'compra') {
            const q = Number(o.quantidade), custo = r2(q * Number(o.preco) * Number(o.cambio) + Number(o.taxas || 0));
            quantidade += q; custoTotal += custo;
        } else if (o.tipo === 'venda') {
            const q = Number(o.quantidade);
            if (ativo.tipo !== 'fundo' && q > quantidade + 0.00000001) { inconsistente = true; return; }
            const custoMedio = quantidade > 0 ? custoTotal / quantidade : 0;
            const custoBaixado = Math.min(custoTotal, custoMedio * q);
            const liquido = r2(q * Number(o.preco) * Number(o.cambio) - Number(o.taxas || 0));
            realizado += liquido - custoBaixado;
            quantidade = Math.max(0, quantidade - q);
            custoTotal = Math.max(0, custoTotal - custoBaixado);
        }
    });
    const ehFundo = ativo.tipo === 'fundo';
    const saldoFundo = ehFundo && ativo.saldoAtualFundo !== undefined && isFinite(Number(ativo.saldoAtualFundo)) ? Number(ativo.saldoAtualFundo) : null;
    const valorAtual = saldoFundo !== null ? saldoFundo : quantidade * Number(ativo.cotacaoAtual || 0) * Number(ativo.cambioAtual || 1);
    const quantidadeExibida = saldoFundo !== null ? saldoFundo : quantidade;
    const custoMedio = quantidadeExibida > 0 ? custoTotal / quantidadeExibida : 0;
    return { quantidade: r8(quantidadeExibida), custoTotal: r2(custoTotal), custoMedio: custoMedio, valorAtual: r2(valorAtual), resultadoRealizado: r2(realizado), resultadoNaoRealizado: r2(valorAtual - custoTotal), inconsistente: inconsistente };
}
function calcularResultadoVenda(operacao) {
    const ativo = fin.ativos.find(function(a) { return a.id === operacao.ativoId; });
    if (!ativo) return Number(operacao.resultado) || 0;
    const anteriores = fin.operacoesInvestimento.filter(function(o) {
        return o.ativoId === ativo.id && (String(o.data) < String(operacao.data) || (String(o.data) === String(operacao.data) && o.id < operacao.id));
    });
    const antes = calcularPosicaoAtivo(ativo, anteriores);
    if (antes.inconsistente || (ativo.tipo !== 'fundo' && Number(operacao.quantidade) > antes.quantidade + 0.00000001)) return 0;
    return r2(Number(operacao.quantidade) * Number(operacao.preco) * Number(operacao.cambio) - Number(operacao.taxas || 0) - Math.min(antes.custoTotal, antes.custoMedio * Number(operacao.quantidade)));
}
function totalAtivosInvestidos() {
    return r2(fin.ativos.reduce(function(total, ativo) { return total + calcularPosicaoAtivo(ativo).valorAtual; }, 0));
}
function totalCarteiraInvestimentos() {
    return r2(Number(fin.investimentos || 0) + totalCaixinhas() + totalAtivosInvestidos());
}
function resultadoInvestimentos(chave) {
    return r2(fin.operacoesInvestimento.filter(function(o) {
        return (o.tipo === 'venda' || o.tipo === 'provento') && String(o.data).slice(0, 7) === chave;
    }).reduce(function(total, o) {
        return total + (o.tipo === 'venda' ? calcularResultadoVenda(o) : Number(o.valorLiquido === undefined ? o.valorCaixa : o.valorLiquido));
    }, 0));
}
function patrimonio() { return r2(fin.saldo + (Number(fin.especieBRL) || 0) + totalCarteiraInvestimentos()); }
function assinaturasAtivas() { return fin.assinaturas.filter(function(a) { return a.ativa !== false; }); }

function totaisMes(chave) {
    const contas = lerContasCasa().filter(function(c) { return String(c.vencimento || '').slice(0, 7) === chave; });
    const rec = fin.recebimentos.filter(function(r) { return String(r.data || '').slice(0, 7) === chave; });
    const gastos = fin.gastos.filter(function(g) { return String(g.data || '').slice(0, 7) === chave; });
    const ent = fin.entradas.filter(function(x) { return String(x.data || '').slice(0, 7) === chave; });
    return {
        contas: contas, rec: rec, gastos: gastos,
        entradas: r2((Number(fin.salario.valor) || 0) + soma(rec, function(r) { return r.valor; }) + soma(ent, function(x) { return x.valor; })),
        saidas: r2(soma(contas, function(c) { return c.valor; }) + soma(assinaturasAtivas(), function(a) { return a.valor; }) + soma(gastos, function(g) { return g.valor; }) + soma((fin.comprasCartao || []).filter(function(c) { return String(c.data || '').slice(0, 7) === chave; }), function(c) { return c.valorTotal; }))
    };
}

function previsaoAtual() {
    const hoje = new Date(), chave = chaveMes(hoje), t = totaisMes(chave);
    const salPend = (Number(fin.salario.valor) > 0 && fin.salario.ultimoMes !== chave) ? Number(fin.salario.valor) : 0;
    const recPend = soma(t.rec.filter(function(r) { return !r.recebido; }), function(r) { return r.valor; });
    const contasPend = soma(t.contas.filter(function(c) { return !c.paga; }), function(c) { return c.valor; });
    const assPend = soma(assinaturasAtivas().filter(function(a) { return Number(a.dia) >= hoje.getDate(); }), function(a) { return a.valor; });
    const faturasPend = (fin.cartoes || []).reduce(function(total, cartao) {
        const f = faturaDoMes(cartao, chave);
        return total + Math.max(0, r2(f.total - f.pago));
    }, 0);
    return { saldo: fin.saldo, entradas: t.entradas, saidas: t.saidas, previsto: r2(fin.saldo + salPend + recPend - contasPend - assPend - faturasPend) };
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

// ---- Cartão de crédito: faturas, parcelas e limite ----
// A fatura é identificada pelo mês do vencimento (YYYY-MM). Compras feitas
// até o dia de fechamento entram na fatura que vence em seguida; depois do
// fechamento, vão para a fatura do mês seguinte.
function mesSomado(chave, meses) {
    const p = String(chave).split('-'), d = new Date(+p[0], +p[1] - 1 + meses, 1);
    return chaveMes(d);
}
function mesDaPrimeiraFatura(cartao, dataCompra) {
    const p = String(dataCompra).split('-');
    const fechamento = Math.min(31, Math.max(1, Number(cartao.diaFechamento) || 1));
    const vencimento = Math.min(31, Math.max(1, Number(cartao.diaVencimento) || 10));
    let mes = p[0] + '-' + p[1];
    if (+p[2] > fechamento) mes = mesSomado(mes, 1);
    // Se o vencimento é antes do fechamento no calendário, a fatura vence no mês seguinte ao fechamento.
    if (vencimento <= fechamento) mes = mesSomado(mes, 1);
    return mes;
}
function valorParcela(compra, indice) {
    const parcelas = Math.max(1, Number(compra.parcelas) || 1);
    const base = Math.floor(Number(compra.valorTotal) * 100 / parcelas) / 100;
    return indice === parcelas - 1 ? r2(Number(compra.valorTotal) - base * (parcelas - 1)) : base;
}
function parcelasDaCompra(cartao, compra) {
    const primeira = mesDaPrimeiraFatura(cartao, compra.data), lista = [];
    for (let i = 0; i < Math.max(1, Number(compra.parcelas) || 1); i++) {
        lista.push({ compraId: compra.id, indice: i, totalParcelas: Number(compra.parcelas) || 1, mesReferencia: mesSomado(primeira, i), valor: valorParcela(compra, i) });
    }
    return lista;
}
function faturaDoMes(cartao, mesReferencia) {
    const itens = [];
    (fin.comprasCartao || []).filter(function(c) { return c.cartaoId === cartao.id; }).forEach(function(compra) {
        parcelasDaCompra(cartao, compra).forEach(function(parcela) {
            if (parcela.mesReferencia === mesReferencia) itens.push(Object.assign({}, parcela, { compra: compra }));
        });
    });
    const total = r2(soma(itens, function(i) { return i.valor; }));
    const pago = r2(soma((fin.pagamentosFatura || []).filter(function(p) { return p.cartaoId === cartao.id && p.mesReferencia === mesReferencia; }), function(p) { return p.valor; }));
    return { cartao: cartao, mesReferencia: mesReferencia, itens: itens, total: total, pago: pago, restante: r2(total - pago) };
}
function faturasDoCartao(cartao) {
    const meses = new Set();
    (fin.comprasCartao || []).filter(function(c) { return c.cartaoId === cartao.id; }).forEach(function(compra) {
        parcelasDaCompra(cartao, compra).forEach(function(p) { meses.add(p.mesReferencia); });
    });
    (fin.pagamentosFatura || []).filter(function(p) { return p.cartaoId === cartao.id; }).forEach(function(p) { meses.add(p.mesReferencia); });
    return Array.from(meses).sort().map(function(mes) { return faturaDoMes(cartao, mes); });
}
function faturaAtualDoCartao(cartao, hoje) {
    const chaveHoje = chaveMes(hoje || new Date());
    const faturas = faturasDoCartao(cartao);
    const abertas = faturas.filter(function(f) { return f.restante > 0.004; });
    const vencendo = abertas.filter(function(f) { return f.mesReferencia >= chaveHoje; });
    if (vencendo.length) return vencendo[0];
    if (abertas.length) return abertas[abertas.length - 1];
    return faturaDoMes(cartao, mesSomado(chaveHoje, Number(cartao.diaVencimento) >= (hoje || new Date()).getDate() ? 0 : 1));
}
function limiteUsadoCartao(cartao) {
    return r2(faturasDoCartao(cartao).reduce(function(total, f) { return total + Math.max(0, f.restante); }, 0));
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

const CHAVES_BACKUP_FINANCAS = ['nrskFinancas', 'nrskContasCasa'];
const FORMATO_BACKUP_FINANCAS = 'NRSK-FINANCAS-BACKUP';

function validarPacoteFinancas(pacote) {
    if (Array.isArray(pacote)) return { financas: JSON.parse(JSON.stringify(fin)), contas: validarBackupContas(pacote), legadoContas: true };
    if (!pacote || typeof pacote !== 'object' || Array.isArray(pacote)) throw new Error('O arquivo selecionado não contém um backup válido.');
    const formatoFinancas = pacote.formato === FORMATO_BACKUP_FINANCAS && Number(pacote.versao) === 1;
    const formatoGeral = pacote.formato === 'NRSK-SV-BACKUP' && Number(pacote.versao) === 2;
    if (!formatoFinancas && !formatoGeral) throw new Error('Selecione um backup de Finanças válido.');
    const dados = pacote.dados;
    if (!dados || typeof dados !== 'object' || Array.isArray(dados) ||
        !Object.prototype.hasOwnProperty.call(dados, 'nrskFinancas') ||
        !Object.prototype.hasOwnProperty.call(dados, 'nrskContasCasa')) {
        throw new Error('O backup precisa conter os dados financeiros e as contas da casa.');
    }
    if (!estruturaFinValida(dados.nrskFinancas)) throw new Error('Os saldos, lançamentos ou investimentos do arquivo são inválidos.');
    const contas = validarBackupContas(dados.nrskContasCasa);
    return { financas: dados.nrskFinancas, contas: contas };
}

function exportarBackupFinancas() {
    try {
        if (Array.isArray(window.nrskFalhasModulo) && CHAVES_BACKUP_FINANCAS.some(function(k) { return window.nrskFalhasModulo.indexOf(k) >= 0; })) {
            throw new Error('Há dados financeiros com falha de leitura. Confira uma cópia automática antes de gerar outro backup.');
        }
        if (!estruturaFinValida(fin)) throw new Error('Os dados financeiros atuais estão inválidos; o backup não foi criado.');
        const dados = {
            nrskFinancas: JSON.parse(JSON.stringify(fin)),
            nrskContasCasa: validarBackupContas(JSON.parse(JSON.stringify(listaContas)))
        };
        const pacote = { sistema: 'NORSK SV', formato: FORMATO_BACKUP_FINANCAS, versao: 1, dataBackup: new Date().toISOString(), dados: dados };
        nrskValidarObjetoBackup(pacote);
        const conteudo = JSON.stringify(pacote, null, 2);
        if (new Blob([conteudo]).size > 50 * 1024 * 1024) throw new Error('O backup financeiro excederia 50 MB.');
        nrskBaixarJson(pacote, 'backup_financas_nrsk_sv_' + hojeISO() + '.json');
        if (typeof nrskRegistrarBackup === 'function') nrskRegistrarBackup();
    } catch (err) { nrskToast(err.message || 'Não foi possível criar o backup de Finanças.', 'erro'); }
}

async function importarBackupFinancas(event) {
    const arquivo = event.target.files && event.target.files.item(0);
    if (!arquivo) return;
    try {
        const pacote = await nrskLerJsonArquivo(arquivo, 50 * 1024 * 1024);
        const backup = validarPacoteFinancas(pacote);
        const pergunta = backup.legadoContas
            ? 'Este backup antigo contém apenas as contas da casa; saldo e investimentos atuais serão mantidos. Restaurar essas contas? Uma cópia segura será criada antes.'
            : 'Restaurar conta corrente, lançamentos, investimentos e contas da casa deste backup? Uma cópia segura dos dados atuais será criada antes.';
        if (!(await nrskConfirmar(pergunta, { titulo: 'Restaurar Finanças', okTexto: 'Restaurar', perigo: true }))) return;
        await nrskPrepararRestauracao(CHAVES_BACKUP_FINANCAS);
        const anteriores = {};
        CHAVES_BACKUP_FINANCAS.forEach(function(k) { anteriores[k] = localStorage.getItem(k); });
        try {
            localStorage.setItem('nrskFinancas', JSON.stringify(backup.financas));
            localStorage.setItem('nrskContasCasa', JSON.stringify(backup.contas));
        } catch (erroGravacao) {
            try {
                CHAVES_BACKUP_FINANCAS.forEach(function(k) {
                    if (anteriores[k] === null) localStorage.removeItem(k); else localStorage.setItem(k, anteriores[k]);
                });
            } catch (erroRestauracao) {
                throw new Error('A gravação falhou. Foi criada uma cópia segura dos dados anteriores; use Configurações para recuperá-la.');
            }
            throw new Error('Não foi possível salvar o backup. Os dados atuais foram mantidos.');
        }
        nrskToast('Finanças restauradas com sucesso. Atualizando…', 'sucesso');
        setTimeout(function() { location.reload(); }, 600);
    } catch (err) { nrskToast(err.message || 'Não foi possível restaurar Finanças. Os dados atuais foram preservados.', 'erro'); }
    finally { event.target.value = ''; }
}

function tabelaPdfFinancas(titulo, colunas, linhas) {
    const cabecalho = '<tr>' + colunas.map(function(c) { return '<th>' + esc(c) + '</th>'; }).join('') + '</tr>';
    const corpo = linhas.length
        ? linhas.map(function(linha) { return '<tr>' + linha.map(function(c) { return '<td>' + esc(String(c === undefined || c === null ? '' : c)) + '</td>'; }).join('') + '</tr>'; }).join('')
        : '<tr><td colspan="' + colunas.length + '" class="empty">Nenhum registro.</td></tr>';
    return '<section><h2>' + esc(titulo) + '</h2><table><thead>' + cabecalho + '</thead><tbody>' + corpo + '</tbody></table></section>';
}

function gerarPdfFinancas() {
    const janela = window.open('', '_blank');
    if (!janela) return nrskToast('O navegador bloqueou a janela do relatório. Permita pop-ups para este app e tente novamente.', 'erro');
    try {
        const hoje = new Date(), chave = chaveMes(hoje), totais = totaisMes(chave), previsao = previsaoAtual();
        const contas = validarBackupContas(listaContas).slice().sort(function(a, b) { return a.vencimento.localeCompare(b.vencimento); });
        const totalContas = soma(contas, function(c) { return c.valor; });
        const contasPagas = soma(contas.filter(function(c) { return c.paga; }), function(c) { return c.valor; });
        const contasPendentes = totalContas - contasPagas;
        const resumo = [
            ['Conta corrente', dinheiro(fin.saldo)], ['Dinheiro em espécie (R$)', dinheiro(fin.especieBRL || 0)], ['Previsto no fim do mês', dinheiro(previsao.previsto)],
            ['Entradas previstas no mês', dinheiro(totais.entradas)], ['Saídas previstas no mês', dinheiro(totais.saidas)],
            ['Carteira de investimentos e reservas', dinheiro(totalCarteiraInvestimentos())],
            ['Lucros realizados + proventos no mês', dinheiro(resultadoInvestimentos(chave))],
            ['Patrimônio financeiro em reais', dinheiro(patrimonio())],
            ['Contas da casa: previsto / pago / pendente', dinheiro(totalContas) + ' / ' + dinheiro(contasPagas) + ' / ' + dinheiro(contasPendentes)]
        ];
        const linhasResumo = resumo.map(function(x) { return x; });
        const linhasContas = contas.map(function(c) { return [c.nome, c.categoria, formatarDataBR(c.vencimento), dinheiro(c.valor), c.paga ? 'Paga' : 'Pendente', c.recorrente ? 'Mensal' : 'Avulsa']; });
        const movimentos = fin.historico.slice().sort(function(a, b) { return Number(b.quando) - Number(a.quando); }).map(function(h) {
            const data = Number(h.quando) ? new Date(Number(h.quando)).toLocaleString('pt-BR') : '-';
            return [data, h.tipo === 'entrada' ? 'Entrada' : h.tipo === 'saida' ? 'Saída' : 'Transferência', h.desc, h.forma || '-', dinheiro(h.valor)];
        });
        const linhasAtivos = fin.ativos.map(function(a) {
            const p = calcularPosicaoAtivo(a);
            return [a.nome + (a.ticker ? ' (' + a.ticker + ')' : ''), ROTULOS_ATIVOS[a.tipo] || a.tipo, formatarQuantidadeInv(p.quantidade), formatarMoedaInv(a.cotacaoAtual, a.moeda), dinheiro(p.custoTotal), dinheiro(p.valorAtual), dinheiro(p.resultadoNaoRealizado)];
        });
        const ativosPorId = new Map(fin.ativos.map(function(a) { return [a.id, a]; }));
        const operacoesOrdenadas = fin.operacoesInvestimento.slice().sort(function(a, b) { return String(b.data).localeCompare(String(a.data)) || b.id - a.id; });
        const maxOperacoesPdf = 2000;
        const operacoesPdf = operacoesOrdenadas.slice(0, maxOperacoesPdf);
        const linhasOperacoes = operacoesPdf.map(function(o) {
            const a = ativosPorId.get(o.ativoId), tipo = o.tipo === 'compra' ? 'Compra' : o.tipo === 'venda' ? 'Venda' : 'Provento';
            const quantidade = o.quantidade === undefined ? '-' : formatarQuantidadeInv(o.quantidade);
            const preco = o.preco === undefined ? '-' : formatarMoedaInv(o.preco, a ? a.moeda : 'BRL');
            const resultado = o.tipo === 'venda' ? dinheiro(calcularResultadoVenda(o)) : o.tipo === 'provento' ? dinheiro(o.valorLiquido === undefined ? o.valor : o.valorLiquido) : '-';
            return [formatarDataBR(o.data), a ? a.nome : 'Ativo removido', tipo, quantidade, preco, o.cambio, dinheiro(o.taxas || 0), o.vinculadoCaixa === false ? 'Sem impacto' : dinheiro(o.valorCaixa), resultado, o.observacao || '-'];
        });
        const linhasAReceber = fin.recebimentos.map(function(r) { return [r.desc, formatarDataBR(r.data), dinheiro(r.valor), r.recebido ? 'Recebido' : 'Pendente', r.forma || '-']; });
        const linhasAssinaturas = assinaturasAtivas().map(function(a) { return [a.nome, dinheiro(a.valor), 'Dia ' + a.dia]; });
        const linhasReservas = fin.caixinhas.map(function(c) { return [c.nome, dinheiro(c.valor)]; });
        const linhasSalario = Number(fin.salario.valor) > 0 ? [[dinheiro(fin.salario.valor), 'Dia ' + fin.salario.dia, fin.salario.ultimoMes === chave ? 'Recebido neste mês' : 'Ainda não recebido neste mês']] : [];
        const linhasMoedas = [['BRL (espécie)', dinheiro(fin.especieBRL || 0)]].concat(Object.keys(fin.moedas).sort().map(function(c) { return [c + ' (espécie)', formatarMoedaInv(fin.moedas[c], c)]; }));
        const linhasCartoes = (fin.cartoes || []).map(function(cartao) {
            const atual = faturaAtualDoCartao(cartao), usado = limiteUsadoCartao(cartao);
            return [cartao.nome + (cartao.final4 ? ' •••• ' + cartao.final4 : ''), dinheiro(cartao.limite), dinheiro(usado), dinheiro(Math.max(0, r2(Number(cartao.limite) - usado))), 'Fatura ' + atual.mesReferencia.split('-').reverse().join('/') + ': ' + dinheiro(atual.total) + (atual.pago > 0 ? ' (pago ' + dinheiro(atual.pago) + ')' : ''), 'Fecha dia ' + cartao.diaFechamento + ' · vence dia ' + cartao.diaVencimento];
        });
        const linhasComprasCartao = (fin.comprasCartao || []).slice().sort(function(a, b) { return String(b.data).localeCompare(String(a.data)); }).map(function(c) {
            const cartao = (fin.cartoes || []).find(function(x) { return x.id === c.cartaoId; });
            return [formatarDataBR(c.data), cartao ? cartao.nome : 'Cartão removido', c.desc, c.categoria || '-', dinheiro(c.valorTotal), (Number(c.parcelas) || 1) + 'x de ' + dinheiro(valorParcela(c, 0))];
        });
        const mesNome = hoje.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
        const secaoResumo = tabelaPdfFinancas('Resumo financeiro — ' + mesNome, ['Indicador', 'Valor'], linhasResumo);
        const secaoContas = tabelaPdfFinancas('Contas da casa', ['Conta', 'Categoria', 'Vencimento', 'Valor', 'Situação', 'Repetição'], linhasContas);
        const secaoMovimentos = tabelaPdfFinancas('Histórico de movimentações', ['Data', 'Tipo', 'Descrição', 'Forma/categoria', 'Valor'], movimentos);
        const secaoAtivos = tabelaPdfFinancas('Posições de investimentos', ['Ativo', 'Classe', 'Unidades', 'Cotação na moeda do ativo', 'Custo', 'Valor atual (R$)', 'Resultado não realizado'], linhasAtivos);
        const secaoOperacoes = tabelaPdfFinancas('Operações de investimentos', ['Data', 'Ativo', 'Operação', 'Unidades', 'Preço', 'Câmbio', 'Custos/taxas (R$)', 'Impacto no caixa (R$)', 'Resultado/provento (R$)', 'Observação'], linhasOperacoes) + (operacoesOrdenadas.length > maxOperacoesPdf ? '<p class="note">O relatório mostra as ' + maxOperacoesPdf + ' operações mais recentes de ' + operacoesOrdenadas.length + '.</p>' : '');
        const secaoCartoes = tabelaPdfFinancas('Cartões de crédito', ['Cartão', 'Limite', 'Usado', 'Disponível', 'Fatura atual', 'Fechamento/vencimento'], linhasCartoes) +
            tabelaPdfFinancas('Compras no cartão', ['Data', 'Cartão', 'Descrição', 'Categoria', 'Valor total', 'Parcelas'], linhasComprasCartao);
        const secaoPlanejados = tabelaPdfFinancas('Salário configurado', ['Valor mensal', 'Dia do pagamento', 'Situação neste mês'], linhasSalario) +
            tabelaPdfFinancas('Valores a receber', ['Origem/serviço', 'Data prevista', 'Valor', 'Situação', 'Forma'], linhasAReceber) +
            tabelaPdfFinancas('Assinaturas ativas', ['Assinatura', 'Valor mensal', 'Cobrança'], linhasAssinaturas) +
            tabelaPdfFinancas('Caixinhas e reservas', ['Reserva', 'Valor guardado'], linhasReservas) +
            tabelaPdfFinancas('Dinheiro em espécie', ['Moeda', 'Saldo informado'], linhasMoedas);
        janela.document.write('<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"><title>Relatório Financeiro — NORSK SV</title>' +
            '<style>@page{margin:16mm}*{box-sizing:border-box}body{font-family:Arial,sans-serif;color:#202823;padding:16px;max-width:1100px;margin:auto}header{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #4a7862;padding-bottom:12px;margin-bottom:18px}h1{font-size:22px;margin:0 0 5px}h2{font-size:15px;margin:20px 0 8px;color:#2d4c3e}p,small{font-size:10px;color:#59665f}.report{font-size:10px}table{width:100%;border-collapse:collapse;margin:8px 0 18px;font-size:9px}th,td{border:1px solid #cbd3ce;padding:6px;text-align:left;vertical-align:top;overflow-wrap:anywhere}th{background:#2d4c3e;color:white}tr:nth-child(even){background:#f1f5f2}.empty{text-align:center;color:#68756e}.note{margin-top:-10px;margin-bottom:18px}@media print{body{padding:0}section{break-inside:avoid}table{break-inside:auto}tr{break-inside:avoid;break-after:auto}}</style></head><body>' +
            '<header><div><h1>NORSK SV — Relatório Financeiro</h1><p>Visão geral, contas da casa, movimentações e investimentos.</p></div><p>Gerado em ' + esc(hoje.toLocaleString('pt-BR')) + '</p></header><main class="report">' +
            secaoResumo + secaoContas + secaoCartoes + secaoMovimentos + secaoAtivos + secaoOperacoes + secaoPlanejados + '</main></body></html>');
        janela.document.close(); janela.focus(); setTimeout(function() { janela.print(); }, 300);
    } catch (err) { janela.close(); nrskToast(err.message || 'Não foi possível gerar o relatório financeiro.', 'erro'); }
}
