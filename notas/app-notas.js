const CHAVE_NOTAS = 'nrskNotas';
const CORES = [['', 'Padrão'], ['verde', 'Verde'], ['amarelo', 'Amarelo'], ['vermelho', 'Vermelho'], ['azul', 'Azul']];
const $ = function(id) { return document.getElementById(id); };

function lerNotas() {
    try {
        const bruto = localStorage.getItem(CHAVE_NOTAS);
        if (bruto === null) return [];
        const d = nrskValidarListaBackup(JSON.parse(bruto));
        const validas = d.every(function(n) {
            return Number.isSafeInteger(n.id) && ['nota', 'lista'].indexOf(n.tipo) >= 0 && typeof n.titulo === 'string' &&
                (n.texto === undefined || typeof n.texto === 'string') &&
                (n.itens === undefined || (Array.isArray(n.itens) && n.itens.every(function(i) { return i && Number.isSafeInteger(i.id) && typeof i.txt === 'string' && typeof i.feito === 'boolean'; })));
        });
        if (validas) return d.map(function(n) { return Object.assign({ texto: '', itens: [], cor: '', fixada: false, criada: Date.now(), atualizada: Date.now() }, n); });
    } catch (e) {}
    nrskSinalizarFalhaModulo(CHAVE_NOTAS);
    return [];
}
let notas = lerNotas();
function salvarNotas() { localStorage.setItem(CHAVE_NOTAS, JSON.stringify(notas)); }
function achar(id) { return notas.find(function(n) { return n.id === id; }); }
function vazia(n) { return !n.titulo.trim() && !(n.texto || '').trim() && !(n.itens || []).length; }
function quando(ms) { const d = new Date(ms); return d.toLocaleDateString('pt-BR') + ' às ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); }

// ---------- lista ----------
function renderLista() {
    const box = $('listaNotas'); box.innerHTML = '';
    const busca = normalizarNome($('notasBusca').value), f = $('notasFiltro').value;
    const itens = notas.filter(function(n) {
        if (f !== 'todas' && n.tipo !== f) return false;
        if (!busca) return true;
        return normalizarNome([n.titulo, n.texto, (n.itens || []).map(function(i) { return i.txt; }).join(' ')].join(' ')).indexOf(busca) !== -1;
    }).sort(function(a, b) { return (b.fixada ? 1 : 0) - (a.fixada ? 1 : 0) || b.atualizada - a.atualizada; });
    if (!itens.length) {
        if (notas.length) {
            nrskRenderEmptyState(box, {
                icone: 'search',
                titulo: 'Nenhuma nota encontrada',
                texto: 'Nenhuma anotação corresponde à busca ou filtro atual.',
                acaoTexto: 'Limpar busca',
                onAcao: function() {
                    $('notasBusca').value = '';
                    $('notasFiltro').value = 'todas';
                    renderLista();
                }
            });
        } else {
            nrskRenderEmptyState(box, {
                icone: 'note',
                titulo: 'Nenhuma nota ainda',
                texto: 'Guarde ideias rápidas, lembretes ou listas com itens para marcar.',
                acaoTexto: '＋ Nova nota',
                onAcao: function() { novaNota('nota'); }
            });
        }
        return;
    }
    itens.forEach(function(n) {
        const c = document.createElement('div'); c.className = 'nota-card' + (n.cor ? ' cor-' + n.cor : '');
        c.tabIndex = 0; c.setAttribute('role', 'button');
        const t = document.createElement('h3'); t.textContent = (n.fixada ? '📌 ' : '') + (n.titulo || (n.tipo === 'lista' ? 'Lista sem título' : 'Sem título'));
        c.appendChild(t);
        const corpo = document.createElement('div'); corpo.className = 'nota-previa';
        if (n.tipo === 'lista') {
            const its = n.itens || [], feitos = its.filter(function(i) { return i.feito; }).length;
            its.slice(0, 5).forEach(function(i) { const l = document.createElement('div'); l.textContent = (i.feito ? '☑ ' : '☐ ') + i.txt; if (i.feito) l.className = 'feito'; corpo.appendChild(l); });
            if (its.length > 5) { const m = document.createElement('div'); m.textContent = '… +' + (its.length - 5) + ' item(ns)'; corpo.appendChild(m); }
            const r = document.createElement('small'); r.textContent = its.length ? feitos + ' de ' + its.length + ' concluído(s)' : 'Lista vazia'; c.appendChild(corpo); c.appendChild(r);
        } else { corpo.textContent = (n.texto || '').slice(0, 220) || 'Nota vazia'; c.appendChild(corpo); }
        const d = document.createElement('small'); d.className = 'nota-data'; d.textContent = quando(n.atualizada); c.appendChild(d);
        const abrir = function() { abrirEditor(n.id); };
        c.addEventListener('click', abrir); c.addEventListener('keydown', function(e) { if (e.key === 'Enter') abrir(); });
        box.appendChild(c);
    });
}

// ---------- editor ----------
let atual = null, timer = null;
function novaNota(tipo) {
    const n = { id: novoId(), tipo: tipo, titulo: '', texto: '', itens: [], cor: '', fixada: false, criada: Date.now(), atualizada: Date.now() };
    notas.push(n); abrirEditor(n.id); $('nTitulo').focus();
}
function abrirEditor(id) {
    atual = achar(id); if (!atual) return;
    $('nTitulo').value = atual.titulo; $('nTexto').value = atual.texto || '';
    $('nTexto').style.display = atual.tipo === 'lista' ? 'none' : ''; $('nLista').style.display = atual.tipo === 'lista' ? '' : 'none';
    $('nFixar').classList.toggle('ativo', !!atual.fixada); marcarCor(); renderItens(); info();
    $('editorNota').style.display = 'flex';
}
function info() { $('nInfo').textContent = 'Salvo automaticamente • atualizada em ' + quando(atual.atualizada); }
function marcarCor() { document.querySelectorAll('#nCores button').forEach(function(b) { b.classList.toggle('ativo', b.dataset.cor === (atual.cor || '')); }); }
function agendarSalvar() {
    if (!atual) return;
    clearTimeout(timer);
    timer = setTimeout(function() { gravarAtual(); }, 250);
}
function gravarAtual() {
    if (!atual) return;
    atual.titulo = $('nTitulo').value; if (atual.tipo !== 'lista') atual.texto = $('nTexto').value;
    atual.atualizada = Date.now(); salvarNotas(); renderLista(); info();
}
function fecharEditor() {
    if (!atual) { $('editorNota').style.display = 'none'; return; }
    clearTimeout(timer); atual.titulo = $('nTitulo').value; if (atual.tipo !== 'lista') atual.texto = $('nTexto').value;
    if (vazia(atual)) notas = notas.filter(function(n) { return n.id !== atual.id; }); else atual.atualizada = Date.now();
    salvarNotas(); atual = null; $('editorNota').style.display = 'none'; renderLista();
}
function renderItens() {
    const box = $('nItens'); box.innerHTML = '';
    if (!atual || atual.tipo !== 'lista') return;
    atual.itens.forEach(function(i) {
        const l = document.createElement('div'); l.className = 'item-linha' + (i.feito ? ' feito' : '');
        const ck = document.createElement('input'); ck.type = 'checkbox'; ck.checked = !!i.feito;
        ck.addEventListener('change', function() { i.feito = ck.checked; gravarAtual(); renderItens(); });
        const tx = document.createElement('input'); tx.type = 'text'; tx.value = i.txt;
        tx.addEventListener('input', function() { i.txt = tx.value; agendarSalvar(); });
        const x = document.createElement('button'); x.type = 'button'; x.className = 'nota-ic'; x.textContent = '✕'; x.title = 'Remover item';
        x.addEventListener('click', function() { atual.itens = atual.itens.filter(function(o) { return o.id !== i.id; }); gravarAtual(); renderItens(); });
        l.appendChild(ck); l.appendChild(tx); l.appendChild(x); box.appendChild(l);
    });
}
function adicionarItem() {
    const t = $('nNovoItem').value.trim(); if (!t || !atual) return;
    atual.itens.push({ id: novoId(), txt: t, feito: false }); $('nNovoItem').value = ''; gravarAtual(); renderItens(); $('nNovoItem').focus();
}

CORES.forEach(function(c) {
    const b = document.createElement('button'); b.type = 'button'; b.dataset.cor = c[0]; b.title = c[1]; b.className = 'cor-bola ' + (c[0] ? 'cor-' + c[0] : 'cor-padrao');
    b.addEventListener('click', function() { if (!atual) return; atual.cor = c[0]; marcarCor(); gravarAtual(); });
    $('nCores').appendChild(b);
});
$('btnNovaNota').addEventListener('click', function() { novaNota('nota'); });
$('btnNovaLista').addEventListener('click', function() { novaNota('lista'); });
$('nTitulo').addEventListener('input', agendarSalvar);
$('nTexto').addEventListener('input', agendarSalvar);
$('nFixar').addEventListener('click', function() { if (!atual) return; atual.fixada = !atual.fixada; $('nFixar').classList.toggle('ativo', atual.fixada); gravarAtual(); });
$('nExcluir').addEventListener('click', async function() {
    if (!atual) return;
    if (!vazia(atual) && !(await nrskConfirmar('Excluir esta nota?', { titulo: 'Excluir nota', okTexto: 'Excluir', perigo: true }))) return;
    const id = atual.id; clearTimeout(timer); notas = notas.filter(function(n) { return n.id !== id; }); atual = null; salvarNotas(); $('editorNota').style.display = 'none'; renderLista();
    nrskToast('Nota excluída.', 'sucesso');
});
$('nFechar').addEventListener('click', fecharEditor);
$('editorNota').addEventListener('click', function(e) { if (e.target === $('editorNota')) fecharEditor(); });
$('nAddItem').addEventListener('click', adicionarItem);
$('nNovoItem').addEventListener('keydown', function(e) { if (e.key === 'Enter') { e.preventDefault(); adicionarItem(); } });
$('nLimpar').addEventListener('click', function() { if (!atual) return; atual.itens = atual.itens.filter(function(i) { return !i.feito; }); gravarAtual(); renderItens(); });
$('notasBusca').addEventListener('input', renderLista);
$('notasFiltro').addEventListener('change', renderLista);
// o botão voltar do celular fecha o editor (a classe modal-overlay esconde; aqui garantimos o salvamento)
new MutationObserver(function() { if ($('editorNota').style.display === 'none' && atual) fecharEditor(); }).observe($('editorNota'), { attributes: true, attributeFilter: ['style'] });
window.addEventListener('pagehide', function() { if (atual) fecharEditor(); });
renderLista();
