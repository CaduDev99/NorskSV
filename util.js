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

// ---- Privacidade e lembrete de backup ----
function nrskPrivacidadeAtiva() {
    try { return localStorage.getItem('nrskPrivacidade') === '1'; } catch (e) { return false; }
}
function nrskAlternarPrivacidade() {
    var novo = !nrskPrivacidadeAtiva();
    try { localStorage.setItem('nrskPrivacidade', novo ? '1' : '0'); } catch (e) {}
    return novo;
}
function nrskRegistrarBackup() {
    try { localStorage.setItem('nrskUltimoBackup', new Date().toISOString()); } catch (e) {}
    nrskAtualizarBadgeBackup();
}
function nrskTextoUltimoBackup() {
    try {
        var iso = localStorage.getItem('nrskUltimoBackup');
        if (!iso) return 'Último backup: ainda não feito';
        var dt = new Date(iso);
        if (!isFinite(dt.getTime())) return 'Último backup: ainda não feito';
        var hoje = new Date();
        var d0 = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate()).getTime();
        var d1 = new Date(dt.getFullYear(), dt.getMonth(), dt.getDate()).getTime();
        var dias = Math.max(0, Math.round((d0 - d1) / 86400000));
        if (dias === 0) return 'Último backup: hoje';
        if (dias === 1) return 'Último backup: ontem';
        return 'Último backup: há ' + dias + ' dias';
    } catch (e) { return 'Último backup: —'; }
}
function nrskAtualizarBadgeBackup() {
    var els = document.querySelectorAll('.nrsk-backup-hint');
    var txt = nrskTextoUltimoBackup();
    els.forEach(function(el) { el.textContent = txt; });
}

// ---- Toasts e modais próprios (compatível com tema escuro e claro) ----
function nrskGarantirEstiloUI() {
    if (!document.head || document.getElementById('nrsk-ui-styles')) return;
    var s = document.createElement('style');
    s.id = 'nrsk-ui-styles';
    s.textContent =
        '.nrsk-toast-stack{position:fixed;z-index:10050;right:16px;bottom:calc(18px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;gap:8px;max-width:min(380px,calc(100vw - 32px));pointer-events:none}' +
        '@media(max-width:700px){.nrsk-toast-stack{left:12px;right:12px;bottom:calc(74px + env(safe-area-inset-bottom,0px));max-width:none}}' +
        '.nrsk-toast{pointer-events:auto;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 14px;border:1px solid rgba(108,196,151,.34);border-left:4px solid #6cc497;border-radius:11px;background:#232d28;color:#eef4f0;font-size:13px;line-height:1.4;box-shadow:0 12px 30px rgba(0,0,0,.38);opacity:0;transform:translateY(10px);transition:opacity .2s ease,transform .2s ease}' +
        '.nrsk-toast.visivel{opacity:1;transform:translateY(0)}' +
        '.nrsk-toast.erro{border-color:rgba(217,83,79,.4);border-left-color:#d9534f}' +
        '.nrsk-toast.aviso{border-color:rgba(232,184,107,.4);border-left-color:#e8b86b}' +
        '.nrsk-toast-btn{flex:none;padding:5px 10px;border:1px solid rgba(108,196,151,.45);border-radius:7px;background:rgba(45,76,62,.65);color:#d7f0e0;font:inherit;font-size:12px;font-weight:700;cursor:pointer}' +
        '.nrsk-toast-btn:hover{background:#385e4d}' +
        ':root[data-tema="claro"] .nrsk-toast{background:#fff;color:#18231d;border-color:#bfd3c6;border-left-color:#2d6a4f;box-shadow:0 10px 26px rgba(24,35,29,.16)}' +
        ':root[data-tema="claro"] .nrsk-toast.erro{border-color:#e8b4b2;border-left-color:#b53835}' +
        ':root[data-tema="claro"] .nrsk-toast.aviso{border-color:#e8d3ad;border-left-color:#a67c37}' +
        ':root[data-tema="claro"] .nrsk-toast-btn{background:#e4efe8;color:#1d4e36;border-color:#9fc0ab}' +
        '.nrsk-modal-backdrop{position:fixed;z-index:10040;inset:0;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(8,12,10,.76)}' +
        '.nrsk-modal-box{width:min(440px,100%);padding:20px;border:1px solid rgba(108,196,151,.3);border-radius:14px;background:#26302b;color:#f1f6f3;box-shadow:0 20px 60px rgba(0,0,0,.45);display:grid;gap:14px}' +
        '.nrsk-modal-box h3{margin:0;font-size:17px}' +
        '.nrsk-modal-msg{margin:0;color:#c2cec7;font-size:13px;line-height:1.5;white-space:pre-line}' +
        '.nrsk-modal-field{display:grid;gap:6px}' +
        '.nrsk-modal-field label{color:#c9d6ce;font-size:12px;font-weight:600}' +
        '.nrsk-modal-field-checkbox{display:flex;align-items:center;gap:10px}' +
        '.nrsk-modal-field-checkbox input{width:20px;height:20px;min-height:20px;flex:0 0 auto;accent-color:#4a7862}' +
        '.nrsk-modal-field-checkbox label{font-size:14px;cursor:pointer}' +
        '.nrsk-modal-field input{width:100%;min-height:42px;padding:9px 12px;border:1px solid #3d4b43;border-radius:8px;background:#19201c;color:#f1f6f3;font:inherit;font-size:14px}' +
        '.nrsk-modal-actions{display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap}' +
        '.nrsk-modal-actions button{min-height:38px;padding:8px 14px;border:1px solid #3d4b43;border-radius:8px;background:#1c2420;color:#e0e8e3;font:inherit;font-size:13px;font-weight:600;cursor:pointer}' +
        '.nrsk-modal-actions button.nrsk-ok{background:#2d4c3e;border-color:#4a7862;color:#fff}' +
        '.nrsk-modal-actions button.nrsk-perigo{background:#8f3434;border-color:#b24747;color:#fff}' +
        ':root[data-tema="claro"] .nrsk-modal-box{background:#fff;color:#18231d;border-color:#bfd3c6}' +
        ':root[data-tema="claro"] .nrsk-modal-msg,:root[data-tema="claro"] .nrsk-modal-field label{color:#3c4d43}' +
        ':root[data-tema="claro"] .nrsk-modal-field input{background:#f4f7f5;color:#18231d;border-color:#c2d0c7}' +
        ':root[data-tema="claro"] .nrsk-modal-actions button{background:#eef3f0;color:#1f3027;border-color:#c2d0c7}' +
        ':root[data-tema="claro"] .nrsk-modal-actions button.nrsk-ok{background:#2d4c3e;border-color:#2d4c3e;color:#fff}';
    document.head.appendChild(s);
}

function nrskToast(mensagem, tipo, opcoes) {
    if (!document.body) return;
    nrskGarantirEstiloUI();
    var opts = opcoes || {};
    var stack = document.getElementById('nrsk-toast-stack');
    if (!stack) {
        stack = document.createElement('div');
        stack.id = 'nrsk-toast-stack';
        stack.className = 'nrsk-toast-stack';
        stack.setAttribute('aria-live', 'polite');
        document.body.appendChild(stack);
    }
    var toast = document.createElement('div');
    toast.className = 'nrsk-toast' + (tipo ? ' ' + tipo : '');
    var txt = document.createElement('span');
    txt.textContent = String(mensagem || '');
    toast.appendChild(txt);
    var fechar = function() {
        toast.classList.remove('visivel');
        setTimeout(function() { if (toast.parentNode) toast.parentNode.removeChild(toast); }, 220);
    };
    if (opts.acaoTexto && typeof opts.onAcao === 'function') {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'nrsk-toast-btn';
        btn.textContent = opts.acaoTexto;
        btn.addEventListener('click', function() { fechar(); opts.onAcao(); });
        toast.appendChild(btn);
    }
    stack.appendChild(toast);
    requestAnimationFrame(function() { toast.classList.add('visivel'); });
    var ms = opts.duracao || (opts.acaoTexto ? 6000 : (tipo === 'erro' ? 4800 : 3200));
    setTimeout(fechar, ms);
}

function nrskAbrirModalBase(opcoes) {
    nrskGarantirEstiloUI();
    return new Promise(function(resolve) {
        var backdrop = document.createElement('div');
        backdrop.className = 'nrsk-modal-backdrop';
        backdrop.setAttribute('role', 'dialog');
        backdrop.setAttribute('aria-modal', 'true');
        var box = document.createElement('div');
        box.className = 'nrsk-modal-box';
        if (opcoes.titulo) {
            var h = document.createElement('h3');
            h.textContent = opcoes.titulo;
            box.appendChild(h);
        }
        if (opcoes.mensagem) {
            var p = document.createElement('p');
            p.className = 'nrsk-modal-msg';
            p.textContent = opcoes.mensagem;
            box.appendChild(p);
        }
        var inputs = [];
        if (Array.isArray(opcoes.campos)) {
            opcoes.campos.forEach(function(c) {
                var wrap = document.createElement('div');
                wrap.className = 'nrsk-modal-field';
                var id = 'nrsk-mf-' + novoId();
                var lbl = document.createElement('label');
                lbl.setAttribute('for', id);
                lbl.textContent = c.label || '';
                var inp = document.createElement('input');
                inp.id = id;
                inp.type = c.tipo || 'text';
                if (c.step !== undefined) inp.step = String(c.step);
                if (c.min !== undefined) inp.min = String(c.min);
                if (c.placeholder) inp.placeholder = c.placeholder;
                inp.value = c.valorInicial !== undefined && c.valorInicial !== null ? String(c.valorInicial) : '';
                if ((c.tipo || 'text') === 'checkbox') inp.checked = c.valorInicial !== false;
                if ((c.tipo || 'text') === 'checkbox') { wrap.classList.add('nrsk-modal-field-checkbox'); wrap.appendChild(inp); wrap.appendChild(lbl); }
                else { wrap.appendChild(lbl); wrap.appendChild(inp); }
                box.appendChild(wrap);
                inputs.push({ nome: c.nome, el: inp });
            });
        }
        var actions = document.createElement('div');
        actions.className = 'nrsk-modal-actions';
        var finalizado = false;
        function encerrar(valor) {
            if (finalizado) return;
            finalizado = true;
            document.removeEventListener('keydown', onKey);
            backdrop.remove();
            resolve(valor);
        }
        if (!opcoes.apenasOk) {
            var btnCancel = document.createElement('button');
            btnCancel.type = 'button';
            btnCancel.textContent = opcoes.cancelarTexto || 'Cancelar';
            btnCancel.addEventListener('click', function() { encerrar(null); });
            actions.appendChild(btnCancel);
        }
        var btnOk = document.createElement('button');
        btnOk.type = 'button';
        btnOk.className = opcoes.perigo ? 'nrsk-perigo' : 'nrsk-ok';
        btnOk.textContent = opcoes.okTexto || 'Confirmar';
        btnOk.addEventListener('click', function() {
            if (inputs.length) {
                var out = {};
                inputs.forEach(function(item) { out[item.nome] = item.el.type === 'checkbox' ? item.el.checked : item.el.value; });
                encerrar(out);
            } else {
                encerrar(true);
            }
        });
        actions.appendChild(btnOk);
        box.appendChild(actions);
        backdrop.appendChild(box);
        document.body.appendChild(backdrop);
        function onKey(e) {
            if (e.key === 'Escape') encerrar(null);
            if (e.key === 'Enter' && inputs.length) { e.preventDefault(); btnOk.click(); }
        }
        document.addEventListener('keydown', onKey);
        backdrop.addEventListener('click', function(e) { if (e.target === backdrop) encerrar(null); });
        if (inputs.length) { inputs[0].el.focus(); inputs[0].el.select(); }
        else btnOk.focus();
    });
}

function nrskConfirmar(mensagem, opcoes) {
    var o = Object.assign({ titulo: 'Confirmar ação', okTexto: 'Confirmar', cancelarTexto: 'Cancelar' }, opcoes || {}, { mensagem: mensagem });
    return nrskAbrirModalBase(o).then(function(res) { return res === true; });
}

function nrskPrompt(mensagem, opcoes) {
    var opts = opcoes || {};
    return nrskAbrirModalBase({
        titulo: opts.titulo || 'Informar valor',
        mensagem: mensagem,
        okTexto: opts.okTexto || 'Salvar',
        cancelarTexto: opts.cancelarTexto || 'Cancelar',
        campos: [{
            nome: 'valor',
            label: opts.label || '',
            tipo: opts.tipo || 'text',
            step: opts.step,
            min: opts.min,
            placeholder: opts.placeholder || '',
            valorInicial: opts.valorInicial !== undefined ? opts.valorInicial : ''
        }]
    }).then(function(res) { return res ? res.valor : null; });
}

function nrskDialogCampos(opcoes) {
    return nrskAbrirModalBase(opcoes || {});
}

// ---- Estados vazios padronizados (SVG + mensagem + ação direta) ----
var NRSK_EMPTY_ICONS = {
    box: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"></path><path d="m3.3 7 8.7 5 8.7-5"></path><path d="M12 22V12"></path></svg>',
    cart: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="20" r="1.4"></circle><circle cx="18" cy="20" r="1.4"></circle><path d="M2.5 3.5h2.8l2.2 11a2 2 0 0 0 2 1.6h8.7a2 2 0 0 0 1.95-1.56l1.35-6.54H6.1"></path></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="3.5"></rect><path d="m8.2 12.3 2.6 2.6 5.2-5.4"></path></svg>',
    wallet: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-3"></path><path d="M3 7h16a2 2 0 0 1 2 2v2h-4a2 2 0 0 0 0 4h4"></path></svg>',
    plant: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21V11"></path><path d="M12 13c0-4.4 3.1-8 7.5-8 0 4.4-3.1 8-7.5 8Z"></path><path d="M12 16c0-3.7-2.6-6.5-6.5-6.5 0 3.7 2.6 6.5 6.5 6.5Z"></path><path d="M7 21h10"></path></svg>',
    note: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8.5Z"></path><path d="M14 3v5.5h6"></path><path d="M8.5 13h7M8.5 17h5"></path></svg>',
    bill: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16v16l-3-2-3 2-2-2-2 2-3-2-3 2Z"></path><path d="M8 9h8M8 13h5"></path></svg>',
    search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="m20 20-3.5-3.5"></path></svg>'
};

function nrskRenderEmptyState(container, opcoes) {
    if (!container) return;
    var o = opcoes || {};
    var box = document.createElement('div');
    box.className = 'nrsk-empty-state';
    var ic = document.createElement('div');
    ic.className = 'nrsk-empty-icon';
    ic.innerHTML = NRSK_EMPTY_ICONS[o.icone] || NRSK_EMPTY_ICONS.box;
    box.appendChild(ic);
    if (o.titulo) {
        var st = document.createElement('strong');
        st.textContent = o.titulo;
        box.appendChild(st);
    }
    if (o.texto) {
        var p = document.createElement('p');
        p.textContent = o.texto;
        box.appendChild(p);
    }
    if (o.acaoTexto && typeof o.onAcao === 'function') {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'nrsk-empty-btn';
        btn.textContent = o.acaoTexto;
        btn.addEventListener('click', o.onAcao);
        box.appendChild(btn);
    }
    container.innerHTML = '';
    container.appendChild(box);
}
