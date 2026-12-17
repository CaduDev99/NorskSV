// Utilitarios compartilhados (carregar antes dos scripts de cada modulo)
function esc(texto) {
    return String(texto == null ? '' : texto).replace(/[&<>"']/g, function(c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
}

function novoId() {
    return Date.now() * 1000 + Math.floor(Math.random() * 1000);
}

function normalizarNome(nome) {
    return String(nome || '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

// Converte quantidade entre unidades compativeis. Retorna null se incompativeis.
function converterQtd(qtd, de, para) {
    if (de === para) return qtd;
    const fatores = { 'kg>g': 1000, 'g>kg': 0.001, 'L>ml': 1000, 'ml>L': 0.001 };
    const f = fatores[de + '>' + para];
    return f === undefined ? null : qtd * f;
}

function hojeISO() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

function nrskBaixarJson(dados, nome) {
    var blob = new Blob([JSON.stringify(dados, null, 2)], { type: 'application/json;charset=utf-8' });
    var url = URL.createObjectURL(blob), link = document.createElement('a');
    link.href = url; link.download = nome; document.body.appendChild(link); link.click(); link.remove();
    setTimeout(function() { URL.revokeObjectURL(url); }, 1000);
}

function nrskLerJsonArquivo(arquivo, limiteBytes) {
    return new Promise(function(resolve, reject) {
        if (!arquivo) return reject(new Error('Nenhum arquivo foi selecionado.'));
        if (limiteBytes && arquivo.size > limiteBytes) return reject(new Error('O arquivo excede o limite permitido.'));
        var leitor = new FileReader();
        leitor.onerror = function() { reject(new Error('Não foi possível ler o arquivo.')); };
        leitor.onload = function() {
            try { resolve(JSON.parse(leitor.result)); }
            catch (e) { reject(new Error('O arquivo não contém JSON válido.')); }
        };
        leitor.readAsText(arquivo);
    });
}

function nrskValidarListaBackup(dados) {
    if (!Array.isArray(dados) || dados.length > 50000) throw new Error('A lista do backup está inválida ou excede o limite de registros.');
    function seguro(valor, profundidade) {
        if (profundidade > 40) return false;
        if (valor === null || typeof valor === 'boolean') return true;
        if (typeof valor === 'string') return valor.length <= 5000000;
        if (typeof valor === 'number') return isFinite(valor);
        if (Array.isArray(valor)) return valor.length <= 50000 && valor.every(function(v) { return seguro(v, profundidade + 1); });
        if (!valor || typeof valor !== 'object') return false;
        return Object.keys(valor).every(function(k) {
            if (k === '__proto__' || k === 'prototype' || k === 'constructor') return false;
            if (k === 'id' && (!Number.isSafeInteger(valor[k]) || valor[k] < 0)) return false;
            return seguro(valor[k], profundidade + 1);
        });
    }
    if (!dados.every(function(item) { return item && typeof item === 'object' && !Array.isArray(item) && seguro(item, 0); })) {
        throw new Error('Há registros inválidos no backup. Nenhum dado foi alterado.');
    }
    return dados;
}

function nrskValidarObjetoBackup(valor) {
    function seguro(dado, profundidade) {
        if (profundidade > 40) return false;
        if (dado === null || typeof dado === 'boolean') return true;
        if (typeof dado === 'string') return dado.length <= 5000000;
        if (typeof dado === 'number') return isFinite(dado);
        if (Array.isArray(dado)) return dado.length <= 50000 && dado.every(function(v) { return seguro(v, profundidade + 1); });
        if (!dado || typeof dado !== 'object') return false;
        return Object.keys(dado).every(function(k) {
            if (k === '__proto__' || k === 'prototype' || k === 'constructor') return false;
            if (k === 'id' && (!Number.isSafeInteger(dado[k]) || dado[k] < 0)) return false;
            return seguro(dado[k], profundidade + 1);
        });
    }
    if (!valor || typeof valor !== 'object' || Array.isArray(valor) || !seguro(valor, 0)) throw new Error('Os dados do backup estão inválidos.');
    return valor;
}

window.nrskFalhasModulo = window.nrskFalhasModulo || [];
function nrskSinalizarFalhaModulo(chave) {
    if (window.nrskFalhasModulo.indexOf(chave) < 0) window.nrskFalhasModulo.push(chave);
}

async function nrskPrepararRestauracao(chaves) {
    if (!window.nrskArmazenamento) throw new Error('O armazenamento seguro do app não está disponível. Nenhum dado foi alterado.');
    const ponto = await window.nrskArmazenamento.criarPontoRestauracao();
    const temDados = (chaves || []).some(function(chave) { return localStorage.getItem(chave) !== null; });
    if (!ponto && temDados) throw new Error('Não foi possível criar uma cópia dos dados atuais neste aparelho. A restauração foi cancelada.');
    return ponto;
}

// ---- Lotes do estoque: cada compra/entrada é um lote com sua validade ----
function garantirLotes(item) {
    if (Array.isArray(item.lotes)) return item;
    var q = Number(item.quantidade) || 0;
    item.lotes = q > 0 ? [{ id: novoId(), qtd: q, validade: item.dataValidade || '', armazenado: item.dataArmazenamento || '' }] : [];
    return item;
}

function ordemLotes(item) {
    return item.lotes.slice().sort(function(a, b) {
        if (!a.validade && !b.validade) return String(a.armazenado || '').localeCompare(String(b.armazenado || ''));
        if (!a.validade) return 1;
        if (!b.validade) return -1;
        return a.validade.localeCompare(b.validade);
    });
}

// Mantém os campos do item coerentes: quantidade = soma dos lotes; validade = a mais próxima
function sincronizarLotes(item) {
    garantirLotes(item);
    item.lotes = item.lotes.filter(function(l) { return Number(l.qtd) > 0; });
    item.quantidade = Math.round(item.lotes.reduce(function(s, l) { return s + Number(l.qtd); }, 0) * 1000) / 1000;
    var vs = item.lotes.map(function(l) { return l.validade; }).filter(Boolean).sort();
    var as = item.lotes.map(function(l) { return l.armazenado; }).filter(Boolean).sort();
    item.dataValidade = vs[0] || '';
    item.dataArmazenamento = as[0] || '';
    return item;
}

function adicionarLote(item, qtd, validade, armazenado) {
    garantirLotes(item);
    validade = validade || ''; armazenado = armazenado || hojeISO();
    var igual = item.lotes.find(function(l) { return (l.validade || '') === validade && (l.armazenado || '') === armazenado; });
    if (igual) igual.qtd = Math.round((Number(igual.qtd) + Number(qtd)) * 1000) / 1000;
    else item.lotes.push({ id: novoId(), qtd: Number(qtd), validade: validade, armazenado: armazenado });
    return sincronizarLotes(item);
}

// Consome primeiro o que vence primeiro (FIFO por validade)
function consumirLotes(item, qtd) {
    garantirLotes(item);
    var falta = Number(qtd);
    ordemLotes(item).forEach(function(l) {
        if (falta <= 0) return;
        var tira = Math.min(Number(l.qtd), falta);
        l.qtd = Math.round((Number(l.qtd) - tira) * 1000) / 1000;
        falta -= tira;
    });
    return sincronizarLotes(item);
}

// ---- Finanças: lança um gasto e desconta da conta corrente (usado pelo Mercado) ----
function registrarGasto(g) {
    var f; try { f = JSON.parse(localStorage.getItem('nrskFinancas')); } catch (e) { f = null; }
    if (!f || typeof f !== 'object') f = {};
    var v = Math.round(Number(g.valor) * 100) / 100;
    if (!(v > 0)) return null;
    f.saldo = Number(f.saldo) || 0;
    f.gastos = Array.isArray(f.gastos) ? f.gastos : [];
    var reg = { id: novoId(), desc: g.desc || 'Gasto', valor: v, data: g.data || hojeISO(), categoria: g.categoria || 'Outros', origem: g.origem || 'manual' };
    f.gastos.push(reg);
    f.historico = Array.isArray(f.historico) ? f.historico : [];
    f.historico.push({ id: novoId(), tipo: 'saida', desc: reg.desc, valor: v, forma: reg.categoria, ref: 'gasto-' + reg.id, quando: Date.now() });
    f.saldo = Math.round((f.saldo - v) * 100) / 100;
    localStorage.setItem('nrskFinancas', JSON.stringify(f));
    return reg;
}

// ---- Migração de formato (versão 2: estoque com lotes) ----
(function migrarDados() {
    try {
        var raw = localStorage.getItem('meuEstoqueCasa');
        if (raw) {
            var lista = JSON.parse(raw), mudou = false;
            if (Array.isArray(lista)) {
                lista.forEach(function(i) { if (!Array.isArray(i.lotes)) { garantirLotes(i); mudou = true; } });
                if (mudou) localStorage.setItem('meuEstoqueCasa', JSON.stringify(lista));
            }
        }
        if (localStorage.getItem('nrskSchema') !== '2') localStorage.setItem('nrskSchema', '2');
    } catch (e) {}
})();
