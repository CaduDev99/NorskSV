const $ = function(id) { return document.getElementById(id); };
const TIPOS_REGISTRO = ['Rega', 'Adubação', 'Poda', 'Aplicação de produto', 'Transplante', 'Controle de pragas', 'Observação'];
const aberto = {}; // id da cultura -> 'reg' | 'foto'

function achar(id) { return horta.culturas.find(function(c) { return c.id === id; }); }

// ---------- resumo ----------
function renderResumo() {
    const ativas = horta.culturas.filter(function(c) { return c.status !== 'colhida'; });
    $('resAtivas').textContent = ativas.length;
    $('resColher').textContent = ativas.filter(function(c) { return c.colheita && c.colheita <= mesAtualChave(); }).length;
    $('resColhidas').textContent = horta.culturas.length - ativas.length;
}

// ---------- lista de culturas ----------
function renderCulturas() {
    const lista = $('listaCulturas'); lista.innerHTML = '';
    const f = $('filtroCult').value;
    const itens = horta.culturas.filter(function(c) { return f === 'todas' || (f === 'colhidas') === (c.status === 'colhida'); })
        .sort(function(a, b) { return String(a.colheita || '9999').localeCompare(String(b.colheita || '9999')); });
    if (!itens.length) { lista.innerHTML = '<p style="text-align:center;color:var(--text-muted);margin-top:14px;">Nenhuma cultura por aqui. Toque em “＋ Nova cultura”.</p>'; return; }
    itens.forEach(function(c) {
        const st = statusColheita(c), dias = diasDesde(c.plantio);
        const card = document.createElement('div'); card.className = 'cult-card cult-' + st.k;
        card.innerHTML =
            '<div class="cult-topo"><h3>🌱 ' + esc(c.nome) + '</h3><span class="cult-status ' + st.k + '">' + esc(st.t) + '</span></div>' +
            '<div class="cult-meta">' + (c.local ? '<span>📍 ' + esc(c.local) + '</span>' : '') + (c.qtd ? '<span>🔢 ' + esc(c.qtd) + '</span>' : '') +
            '<span>📅 Plantado em ' + esc(brData(c.plantio)) + (dias !== null && dias >= 0 ? ' (há ' + dias + ' dia' + (dias === 1 ? '' : 's') + ')' : '') + '</span></div>' +
            '<div class="cult-botoes">' +
            '<button type="button" onclick="alternarPainel(' + c.id + ', \'reg\')">📋 Registros (' + (c.registros || []).length + ')</button>' +
            '<button type="button" onclick="alternarPainel(' + c.id + ', \'foto\')">📷 Evolução (' + (c.fotos || []).length + ')</button>' +
            '<button type="button" onclick="alternarColhida(' + c.id + ')">' + (c.status === 'colhida' ? '↩️ Reabrir' : '✅ Colhi') + '</button>' +
            '<button type="button" class="btn-delete" onclick="removerCultura(' + c.id + ')" title="Excluir cultura">🗑️</button></div>';
        lista.appendChild(card);
        if (aberto[c.id] === 'reg') lista.appendChild(painelRegistros(c));
        if (aberto[c.id] === 'foto') lista.appendChild(painelFotos(c));
    });
}

function alternarPainel(id, qual) { aberto[id] = aberto[id] === qual ? null : qual; renderCulturas(); }

function alternarColhida(id) {
    const c = achar(id); if (!c) return;
    if (c.status === 'colhida') { c.status = 'ativa'; c.colhidaEm = ''; }
    else {
        c.status = 'colhida'; c.colhidaEm = hojeISO();
        c.registros = c.registros || []; c.registros.push({ id: novoId(), data: hojeISO(), tipo: 'Colheita', produto: '', obs: 'Cultura marcada como colhida.' });
    }
    salvarHorta(); renderTudo();
}
function removerCultura(id) {
    const c = achar(id); if (!c || !confirm('Excluir "' + c.nome + '" com todos os registros e fotos?')) return;
    (c.fotos || []).forEach(function(f) { if (window.nrskArmazenamento) window.nrskArmazenamento.apagarFoto(f.id); });
    horta.culturas = horta.culturas.filter(function(x) { return x.id !== id; });
    salvarHorta(); renderTudo();
}

// ---------- registros de procedimentos ----------
function painelRegistros(c) {
    const box = document.createElement('div'); box.className = 'cult-painel';
    let h = '<h4>📋 Procedimentos de ' + esc(c.nome) + '</h4>';
    h += '<div class="reg-form"><input type="date" id="rgData-' + c.id + '" value="' + hojeISO() + '">' +
        '<select id="rgTipo-' + c.id + '">' + TIPOS_REGISTRO.map(function(t) { return '<option>' + t + '</option>'; }).join('') + '</select>' +
        '<input type="text" id="rgProd-' + c.id + '" placeholder="Produto / adubo usado (opcional)">' +
        '<input type="text" id="rgObs-' + c.id + '" placeholder="Observações (opcional)">' +
        '<button type="button" class="btn-add" onclick="adicionarRegistro(' + c.id + ')">+ Registrar</button></div>';
    const regs = (c.registros || []).slice().sort(function(a, b) { return String(b.data).localeCompare(String(a.data)) || b.id - a.id; });
    if (!regs.length) h += '<p class="painel-vazio">Nenhum procedimento registrado ainda.</p>';
    regs.forEach(function(r) {
        h += '<div class="reg-linha"><strong>' + esc(r.tipo) + '</strong><span>' + esc(brData(r.data)) + '</span>' +
            (r.produto ? '<span>🧪 ' + esc(r.produto) + '</span>' : '') + (r.obs ? '<em>' + esc(r.obs) + '</em>' : '') +
            '<button type="button" class="btn-delete" onclick="removerRegistro(' + c.id + ', ' + r.id + ')" title="Excluir registro">🗑️</button></div>';
    });
    box.innerHTML = h; return box;
}
function adicionarRegistro(id) {
    const c = achar(id); if (!c) return;
    c.registros = c.registros || [];
    c.registros.push({ id: novoId(), data: $('rgData-' + id).value || hojeISO(), tipo: $('rgTipo-' + id).value, produto: $('rgProd-' + id).value.trim(), obs: $('rgObs-' + id).value.trim() });
    aberto[id] = 'reg'; salvarHorta(); renderTudo();
}
function removerRegistro(id, regId) {
    const c = achar(id); if (!c) return;
    c.registros = (c.registros || []).filter(function(r) { return r.id !== regId; });
    salvarHorta(); renderTudo();
}

// ---------- fotos (evolução) ----------
function reduzirImagem(arquivo, max) {
    return new Promise(function(ok, erro) {
        const leitor = new FileReader();
        leitor.onerror = function() { erro(new Error('Não consegui ler a foto.')); };
        leitor.onload = function() {
            const img = new Image();
            img.onerror = function() { erro(new Error('Arquivo de imagem inválido.')); };
            img.onload = function() {
                const f = Math.min(1, max / Math.max(img.width, img.height));
                const cv = document.createElement('canvas'); cv.width = Math.round(img.width * f); cv.height = Math.round(img.height * f);
                cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
                ok(cv.toDataURL('image/jpeg', 0.78));
            };
            img.src = leitor.result;
        };
        leitor.readAsDataURL(arquivo);
    });
}

function painelFotos(c) {
    const box = document.createElement('div'); box.className = 'cult-painel';
    box.innerHTML = '<h4>📷 Evolução de ' + esc(c.nome) + ' (da mais antiga para a mais recente)</h4>' +
        '<div class="reg-form"><input type="date" id="ftData-' + c.id + '" value="' + hojeISO() + '">' +
        '<input type="text" id="ftLeg-' + c.id + '" placeholder="Legenda (opcional)">' +
        '<input type="file" id="ftArq-' + c.id + '" accept="image/*">' +
        '<button type="button" class="btn-add" onclick="adicionarFoto(' + c.id + ')">+ Adicionar foto</button></div>';
    const fotos = (c.fotos || []).slice().sort(function(a, b) { return String(a.data).localeCompare(String(b.data)) || a.id - b.id; });
    if (!fotos.length) { const p = document.createElement('p'); p.className = 'painel-vazio'; p.textContent = 'Nenhuma foto ainda. Tire uma por mês para acompanhar o crescimento.'; box.appendChild(p); return box; }
    const grade = document.createElement('div'); grade.className = 'foto-grade';
    fotos.forEach(function(f) {
        const it = document.createElement('figure'); it.className = 'foto-item';
        const img = document.createElement('img'); img.alt = f.legenda || ('Foto de ' + c.nome); img.className = 'foto-mini';
        img.addEventListener('click', function() { abrirFoto(img.src, brData(f.data) + (f.legenda ? ' — ' + f.legenda : '')); });
        const leg = document.createElement('figcaption'); leg.textContent = brData(f.data) + (f.legenda ? ' • ' + f.legenda : '');
        const bt = document.createElement('button'); bt.type = 'button'; bt.className = 'btn-delete'; bt.title = 'Excluir foto'; bt.textContent = '🗑️';
        bt.addEventListener('click', function() { removerFoto(c.id, f.id); });
        it.appendChild(img); it.appendChild(leg); it.appendChild(bt); grade.appendChild(it);
        if (window.nrskArmazenamento) window.nrskArmazenamento.lerFoto(f.id).then(function(u) { if (u) img.src = u; });
    });
    box.appendChild(grade); return box;
}
async function adicionarFoto(id) {
    const c = achar(id), arq = $('ftArq-' + id).files[0];
    if (!c) return;
    if (!arq) return alert('Escolha ou tire uma foto primeiro.');
    try {
        if (!window.nrskArmazenamento || !(await window.nrskArmazenamento.disponivel())) return alert('Este navegador não permite guardar fotos.');
        const url = await reduzirImagem(arq, 1000), fid = novoId();
        await window.nrskArmazenamento.salvarFoto(fid, url);
        c.fotos = c.fotos || []; c.fotos.push({ id: fid, data: $('ftData-' + id).value || hojeISO(), legenda: $('ftLeg-' + id).value.trim() });
        aberto[id] = 'foto'; salvarHorta(); renderTudo();
    } catch (e) { alert(e.message || 'Não foi possível salvar a foto.'); }
}
function removerFoto(id, fotoId) {
    const c = achar(id); if (!c || !confirm('Excluir esta foto?')) return;
    c.fotos = (c.fotos || []).filter(function(f) { return f.id !== fotoId; });
    if (window.nrskArmazenamento) window.nrskArmazenamento.apagarFoto(fotoId);
    salvarHorta(); renderTudo();
}
function abrirFoto(src, legenda) {
    let o = $('lightbox');
    if (!o) {
        o = document.createElement('div'); o.id = 'lightbox'; o.className = 'modal-overlay lightbox';
        o.innerHTML = '<div class="lightbox-box"><button type="button" class="btn-add" id="lbFechar">✕ Fechar</button><img id="lbImg" alt=""><p id="lbLeg"></p></div>';
        document.body.appendChild(o);
        o.addEventListener('click', function(e) { if (e.target === o || e.target.id === 'lbFechar') o.style.display = 'none'; });
    }
    $('lbImg').src = src; $('lbLeg').textContent = legenda || ''; o.style.display = 'flex';
}

// ---------- nova cultura ----------
const listaNomes = $('nomesGuia'); GUIA.forEach(function(g) { const o = document.createElement('option'); o.value = g.n; listaNomes.appendChild(o); });
let colheitaAuto = true;
function sugerirColheita() {
    if (!colheitaAuto) return;
    const s = colheitaSugerida($('cNome').value, $('cPlantio').value);
    if (s) $('cColheita').value = s;
}
$('cNome').addEventListener('input', sugerirColheita);
$('cPlantio').addEventListener('change', sugerirColheita);
$('cColheita').addEventListener('input', function() { colheitaAuto = false; });
$('cPlantio').value = hojeISO();

$('formCultura').addEventListener('submit', function(e) {
    e.preventDefault();
    horta.culturas.push({ id: novoId(), nome: $('cNome').value.trim(), local: $('cLocal').value.trim(), qtd: $('cQtd').value.trim(), plantio: $('cPlantio').value || hojeISO(), colheita: $('cColheita').value, status: 'ativa', colhidaEm: '', registros: [], fotos: [] });
    e.target.reset(); $('cPlantio').value = hojeISO(); colheitaAuto = true;
    salvarHorta(); renderTudo();
});
$('filtroCult').addEventListener('change', renderCulturas);

// ---------- guia de plantio ----------
function renderGuia() {
    const reg = $('guiaRegiao').value, busca = normalizarNome($('guiaBusca').value), soAgora = $('guiaAgora').checked, mes = new Date().getMonth() + 1;
    const lista = $('listaGuia'); lista.innerHTML = '';
    let n = 0;
    GUIA.forEach(function(g) {
        if (busca && normalizarNome(g.n + ' ' + g.cat).indexOf(busca) === -1) return;
        const meses = mesesDe(g.m[reg]), agora = meses.has(mes);
        if (soAgora && !agora) return;
        n++;
        const card = document.createElement('div'); card.className = 'guia-card';
        let strip = '';
        for (let i = 1; i <= 12; i++) strip += '<span class="mes' + (meses.has(i) ? ' on' : '') + (i === mes ? ' agora' : '') + '" title="' + MESES_NOME[i - 1] + '">' + MESES_LETRA[i - 1] + '</span>';
        card.innerHTML = '<div class="cult-topo"><h3>' + esc(g.n) + ' <small>' + esc(g.cat) + '</small></h3>' +
            (meses.size ? (agora ? '<span class="cult-status agora">🌱 Dá para plantar agora</span>' : '<span class="cult-status neutro">Fora da época</span>') : '<span class="cult-status atrasada">Não indicado nesta região</span>') + '</div>' +
            '<div class="mes-strip">' + strip + '</div>' +
            '<p class="guia-info">⏱️ Colheita em cerca de ' + g.ciclo[0] + (g.ciclo[1] !== g.ciclo[0] ? '–' + g.ciclo[1] : '') + ' dias • ' + esc(g.dica) + '</p>' +
            '<button type="button" class="btn-add" onclick="usarNoCadastro(\'' + esc(g.n) + '\')">＋ Plantar na minha horta</button>';
        lista.appendChild(card);
    });
    if (!n) lista.innerHTML = '<p style="text-align:center;color:var(--text-muted);margin-top:14px;">Nada encontrado com esses filtros.</p>';
}
Object.keys(REGIOES).forEach(function(k) { const o = document.createElement('option'); o.value = k; o.textContent = REGIOES[k]; $('guiaRegiao').appendChild(o); });
$('guiaRegiao').value = horta.regiao;
$('guiaRegiao').addEventListener('change', function() { horta.regiao = $('guiaRegiao').value; salvarHorta(); renderGuia(); });
$('guiaBusca').addEventListener('input', renderGuia);
$('guiaAgora').addEventListener('change', renderGuia);
function usarNoCadastro(nome) {
    abrirAba('culturas');
    if (window.nrskFormularios && window.nrskFormularios.formCultura) window.nrskFormularios.formCultura.abrir();
    $('cNome').value = nome; colheitaAuto = true; sugerirColheita();
}

// ---------- abas ----------
function abrirAba(nome) {
    $('aba-culturas').style.display = nome === 'guia' ? 'none' : '';
    $('aba-guia').style.display = nome === 'guia' ? '' : 'none';
    $('tabCulturas').classList.toggle('active', nome !== 'guia');
    $('tabGuia').classList.toggle('active', nome === 'guia');
    history.replaceState(history.state, '', nome === 'guia' ? '#guia' : location.pathname + location.search);
}
$('tabCulturas').addEventListener('click', function() { abrirAba('culturas'); });
$('tabGuia').addEventListener('click', function() { abrirAba('guia'); });

function renderTudo() { renderResumo(); renderCulturas(); }
renderTudo(); renderGuia();
if (location.hash === '#guia') abrirAba('guia');
