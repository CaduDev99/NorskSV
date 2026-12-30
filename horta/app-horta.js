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
function categoriaDaCultura(c) {
    if (c.categoria && TIPOS_GUIA[c.categoria]) return c.categoria;
    if (c.categoria === 'o') return 'o';
    const g = itemDoGuia(c.nome);
    return g ? g.t : 'o';
}
function renderCulturas() {
    const lista = $('listaCulturas'); lista.innerHTML = '';
    const f = $('filtroCult').value;
    const fc = $('filtroCategoria') ? $('filtroCategoria').value : 'todas';
    const itens = horta.culturas.filter(function(c) { return (f === 'todas' || (f === 'colhidas') === (c.status === 'colhida')) && (fc === 'todas' || categoriaDaCultura(c) === fc); })
        .sort(function(a, b) { return String(a.colheita || '9999').localeCompare(String(b.colheita || '9999')); });
    if (!itens.length) {
        nrskRenderEmptyState(lista, {
            icone: 'plant',
            titulo: 'Nenhuma cultura por aqui',
            texto: 'Cadastre suas plantas para acompanhar datas de colheita, cuidados e fotos.',
            acaoTexto: '＋ Nova cultura',
            onAcao: function() {
                if (window.nrskFormularios && window.nrskFormularios.formCultura) window.nrskFormularios.formCultura.abrir();
            }
        });
        return;
    }
    itens.forEach(function(c) {
        const st = statusColheita(c), dias = diasDesde(c.plantio);
        const card = document.createElement('div'); card.className = 'cult-card cult-' + st.k;
        card.innerHTML =
            '<div class="cult-topo"><h3>🌱 ' + esc(c.nome) + '</h3><span class="cult-status ' + st.k + '">' + esc(st.t) + '</span></div>' +
            '<div class="cult-meta"><span>' + esc(TIPOS_GUIA[categoriaDaCultura(c)] || '🌱 Outras') + '</span>' + (c.local ? '<span>📍 ' + esc(c.local) + '</span>' : '') + (c.qtd ? '<span>🔢 ' + esc(c.qtd) + '</span>' : '') +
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
async function removerCultura(id) {
    const c = achar(id); if (!c || !(await nrskConfirmar('Excluir "' + c.nome + '" com todos os registros e fotos?', { titulo: 'Excluir cultura', okTexto: 'Excluir', perigo: true }))) return;
    (c.fotos || []).forEach(function(f) { if (window.nrskArmazenamento) window.nrskArmazenamento.apagarFoto(f.id); });
    horta.culturas = horta.culturas.filter(function(x) { return x.id !== id; });
    salvarHorta(); renderTudo();
    nrskToast('Cultura excluída.', 'sucesso');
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

const fotoPendente = {}; // id da cultura -> { arquivo, url } aguardando o botão Salvar evolução

const evolucaoFormAberto = {}; // id da cultura -> formulário de nova evolução visível

function painelFotos(c) {
    const box = document.createElement('div'); box.className = 'cult-painel';
    const pendente = fotoPendente[c.id];
    const formAberto = !!evolucaoFormAberto[c.id] || !!pendente;
    const topo = document.createElement('div'); topo.className = 'evolucao-topo';
    topo.innerHTML = '<h4>📷 Evolução de ' + esc(c.nome) + '</h4>' +
        '<button type="button" class="btn-icone btn-mais" title="Registrar nova evolução" aria-label="Registrar nova evolução" aria-expanded="' + formAberto + '" onclick="alternarFormEvolucao(' + c.id + ')">＋</button>';
    box.appendChild(topo);
    const form = document.createElement('div');
    form.className = 'evolucao-form' + (formAberto ? ' aberto' : '');
    form.innerHTML =
        '<p class="painel-vazio" style="margin-bottom:8px">Confira a data, escreva a legenda, escolha a foto e toque em “Salvar evolução”.</p>' +
        '<div class="reg-form"><input type="date" id="ftData-' + c.id + '" value="' + hojeISO() + '">' +
        '<input type="text" id="ftLeg-' + c.id + '" placeholder="Legenda (opcional)">' +
        '<button type="button" class="btn-add" onclick="escolherFoto(' + c.id + ', \'arq\')">📁 Da galeria / arquivo</button>' +
        '<button type="button" class="btn-add" onclick="escolherFoto(' + c.id + ', \'cam\')">📷 Usar a câmera</button>' +
        (pendente
            ? '<span class="foto-pendente"><img class="foto-pendente-img" src="' + pendente.url + '" alt="Foto escolhida"> Foto escolhida <button type="button" class="btn-icone" title="Descartar foto escolhida" onclick="descartarFotoPendente(' + c.id + ')">✕</button></span>'
            : '<span class="painel-vazio foto-pendente-vazia">Nenhuma foto escolhida ainda.</span>') +
        '<button type="button" class="btn-add btn-salvar-evolucao" onclick="salvarEvolucao(' + c.id + ')">💾 Salvar evolução</button>' +
        '<input type="file" id="ftArq-' + c.id + '" accept="image/*" hidden onchange="prepararFoto(' + c.id + ', this.files[0]); this.value = \'\';">' +
        '<input type="file" id="ftCam-' + c.id + '" accept="image/*" capture="environment" hidden onchange="prepararFoto(' + c.id + ', this.files[0]); this.value = \'\';"></div>';
    box.appendChild(form);
    const fotos = (c.fotos || []).slice().sort(function(a, b) { return String(a.data).localeCompare(String(b.data)) || a.id - b.id; });
    if (!fotos.length) { const p = document.createElement('p'); p.className = 'painel-vazio'; p.textContent = 'Nenhuma evolução ainda. Toque no ＋ para registrar a primeira foto.'; box.appendChild(p); return box; }
    const lista = document.createElement('div'); lista.className = 'evolucao-lista';
    fotos.forEach(function(f) {
        const it = document.createElement('div'); it.className = 'evolucao-item';
        const img = document.createElement('img'); img.alt = f.legenda || ('Foto de ' + c.nome); img.className = 'evolucao-foto';
        img.addEventListener('click', function() { abrirFoto(img.src, brData(f.data) + (f.legenda ? ' — ' + f.legenda : '')); });
        const info = document.createElement('div'); info.className = 'evolucao-info';
        const leg = document.createElement('p'); leg.className = 'evolucao-legenda';
        leg.textContent = f.legenda || 'Sem legenda';
        const data = document.createElement('p'); data.className = 'evolucao-data';
        data.textContent = '📅 ' + brData(f.data);
        const acoes = document.createElement('div'); acoes.className = 'foto-acoes';
        const btEditar = document.createElement('button'); btEditar.type = 'button'; btEditar.className = 'btn-icone'; btEditar.title = 'Editar data e legenda'; btEditar.textContent = '✏️';
        btEditar.addEventListener('click', function() { editarEvolucao(c.id, f.id); });
        const btTrocar = document.createElement('button'); btTrocar.type = 'button'; btTrocar.className = 'btn-icone'; btTrocar.title = 'Trocar foto'; btTrocar.textContent = '🔁';
        const arqTroca = document.createElement('input'); arqTroca.type = 'file'; arqTroca.accept = 'image/*'; arqTroca.hidden = true;
        arqTroca.addEventListener('change', function() { trocarFotoEvolucao(c.id, f.id, arqTroca.files[0]); arqTroca.value = ''; });
        btTrocar.addEventListener('click', function() { arqTroca.click(); });
        const bt = document.createElement('button'); bt.type = 'button'; bt.className = 'btn-icone'; bt.title = 'Excluir evolução'; bt.textContent = '🗑️';
        bt.addEventListener('click', function() { removerFoto(c.id, f.id); });
        acoes.appendChild(btEditar); acoes.appendChild(btTrocar); acoes.appendChild(bt); acoes.appendChild(arqTroca);
        info.appendChild(leg); info.appendChild(data); info.appendChild(acoes);
        it.appendChild(img); it.appendChild(info); lista.appendChild(it);
        if (window.nrskArmazenamento) window.nrskArmazenamento.lerFoto(f.id).then(function(u) { if (u) img.src = u; });
    });
    box.appendChild(lista); return box;
}
function alternarFormEvolucao(id) {
    evolucaoFormAberto[id] = !evolucaoFormAberto[id];
    aberto[id] = 'foto'; renderTudo();
}
function escolherFoto(id, modo) {
    if (modo === 'arq') return $('ftArq-' + id).click();
    // câmera: no celular o campo com "capture" abre a câmera; no computador usamos a webcam
    const touch = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    if (!touch && navigator.mediaDevices && navigator.mediaDevices.getUserMedia) return abrirCameraWeb(id);
    $('ftCam-' + id).click();
}

function abrirCameraWeb(id) {
    let o = $('cameraModal');
    if (!o) {
        o = document.createElement('div'); o.id = 'cameraModal'; o.className = 'modal-overlay lightbox';
        o.innerHTML = '<div class="lightbox-box"><video id="camVideo" autoplay playsinline muted></video><div class="cam-botoes"><button type="button" class="btn-add" id="camCapturar">📸 Tirar foto</button><button type="button" class="btn-add" id="camFechar">✕ Cancelar</button></div></div>';
        document.body.appendChild(o);
    }
    let stream = null;
    const parar = function() { if (stream) { stream.getTracks().forEach(function(t) { t.stop(); }); stream = null; } $('camVideo').srcObject = null; };
    const fechar = function() { parar(); o.style.display = 'none'; };
    new MutationObserver(function() { if (o.style.display === 'none') parar(); }).observe(o, { attributes: true, attributeFilter: ['style'] });
    $('camFechar').onclick = fechar;
    $('camCapturar').onclick = function() {
        const v = $('camVideo'); if (!v.videoWidth) return;
        const cv = document.createElement('canvas'); cv.width = v.videoWidth; cv.height = v.videoHeight;
        cv.getContext('2d').drawImage(v, 0, 0);
        cv.toBlob(function(b) { fechar(); if (b) prepararFoto(id, new File([b], 'camera.jpg', { type: 'image/jpeg' })); }, 'image/jpeg', 0.9);
    };
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }).then(function(s) {
        stream = s; $('camVideo').srcObject = s; o.style.display = 'flex';
    }).catch(function() { nrskToast('Não consegui acessar a câmera (permissão negada ou sem câmera). Escolha uma foto da galeria.', 'erro'); });
}

async function prepararFoto(id, arq) {
    if (!achar(id) || !arq) return;
    try {
        const url = await reduzirImagem(arq, 1000);
        fotoPendente[id] = { arquivo: arq, url: url };
        aberto[id] = 'foto'; renderTudo();
        nrskToast('Foto escolhida. Confira a data e a legenda e toque em “Salvar evolução”.', 'sucesso');
    } catch (e) { nrskToast(e.message || 'Não foi possível ler a foto.', 'erro'); }
}
function descartarFotoPendente(id) {
    delete fotoPendente[id];
    evolucaoFormAberto[id] = true;
    aberto[id] = 'foto'; renderTudo();
}
async function salvarEvolucao(id) {
    const c = achar(id); if (!c) return;
    const pendente = fotoPendente[id];
    if (!pendente) return nrskToast('Escolha uma foto da galeria ou tire com a câmera antes de salvar a evolução.', 'erro');
    try {
        if (!window.nrskArmazenamento || !(await window.nrskArmazenamento.disponivel())) return nrskToast('Este navegador não permite guardar fotos.', 'erro');
        const fid = novoId();
        await window.nrskArmazenamento.salvarFoto(fid, pendente.url);
        c.fotos = c.fotos || [];
        c.fotos.push({ id: fid, data: $('ftData-' + id).value || hojeISO(), legenda: $('ftLeg-' + id).value.trim() });
        delete fotoPendente[id];
        evolucaoFormAberto[id] = false;
        aberto[id] = 'foto'; salvarHorta(); renderTudo();
        nrskToast('Evolução salva em ' + c.nome + '. Para registrar outra, toque no ＋.', 'sucesso');
    } catch (e) { nrskToast(e.message || 'Não foi possível salvar a evolução.', 'erro'); }
}
async function editarEvolucao(id, fotoId) {
    const c = achar(id); if (!c) return;
    const f = (c.fotos || []).find(function(x) { return x.id === fotoId; }); if (!f) return;
    const res = await nrskDialogCampos({
        titulo: 'Editar evolução — ' + c.nome,
        mensagem: 'Corrija a data e a legenda desta evolução. Para trocar a imagem, use o botão “Trocar foto”.',
        okTexto: 'Salvar alterações',
        campos: [
            { nome: 'data', label: 'Data da evolução', tipo: 'date', valorInicial: f.data || hojeISO() },
            { nome: 'legenda', label: 'Legenda (opcional)', tipo: 'text', placeholder: 'Ex.: primeira floração', valorInicial: f.legenda || '' }
        ]
    });
    if (!res) return;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(res.data || '')) return nrskToast('Informe uma data válida.', 'erro');
    f.data = res.data; f.legenda = String(res.legenda || '').trim();
    aberto[id] = 'foto'; salvarHorta(); renderTudo();
    nrskToast('Evolução atualizada.', 'sucesso');
}
async function trocarFotoEvolucao(id, fotoId, arq) {
    const c = achar(id); if (!c || !arq) return;
    const f = (c.fotos || []).find(function(x) { return x.id === fotoId; }); if (!f) return;
    try {
        if (!window.nrskArmazenamento || !(await window.nrskArmazenamento.disponivel())) return nrskToast('Este navegador não permite guardar fotos.', 'erro');
        const url = await reduzirImagem(arq, 1000);
        await window.nrskArmazenamento.salvarFoto(f.id, url);
        aberto[id] = 'foto'; renderTudo();
        nrskToast('Foto da evolução trocada.', 'sucesso');
    } catch (e) { nrskToast(e.message || 'Não foi possível trocar a foto.', 'erro'); }
}
async function removerFoto(id, fotoId) {
    const c = achar(id); if (!c || !(await nrskConfirmar('Excluir esta foto?', { titulo: 'Excluir foto', okTexto: 'Excluir', perigo: true }))) return;
    c.fotos = (c.fotos || []).filter(function(f) { return f.id !== fotoId; });
    if (window.nrskArmazenamento) window.nrskArmazenamento.apagarFoto(fotoId);
    salvarHorta(); renderTudo();
    nrskToast('Evolução excluída.', 'sucesso');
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
    const nomeCultura = $('cNome').value.trim();
    const categoriaEscolhida = $('cCategoria').value;
    const itemGuia = itemDoGuia(nomeCultura);
    horta.culturas.push({ id: novoId(), nome: nomeCultura, categoria: categoriaEscolhida || (itemGuia ? itemGuia.t : 'o'), local: $('cLocal').value.trim(), qtd: $('cQtd').value.trim(), plantio: $('cPlantio').value || hojeISO(), colheita: $('cColheita').value, status: 'ativa', colhidaEm: '', registros: [], fotos: [] });
    e.target.reset(); $('cPlantio').value = hojeISO(); colheitaAuto = true;
    salvarHorta(); renderTudo();
});
$('filtroCult').addEventListener('change', renderCulturas);
$('filtroCategoria').addEventListener('change', renderCulturas);

// ---------- guia de plantio ----------
let tipoGuia = 'h';
function renderGuia() {
    $('guiaAvisoErvas').style.display = tipoGuia === 'e' ? '' : 'none';
    document.querySelectorAll('#guiaTipos .chip').forEach(function(c) { c.classList.toggle('active', c.dataset.tipo === tipoGuia); });
    const reg = $('guiaRegiao').value, busca = normalizarNome($('guiaBusca').value), soAgora = $('guiaAgora').checked, mes = new Date().getMonth() + 1;
    const lista = $('listaGuia'); lista.innerHTML = '';
    let n = 0;
    GUIA.forEach(function(g) {
        if (g.t !== tipoGuia) return;
        if (busca && normalizarNome(g.n + ' ' + g.cat).indexOf(busca) === -1) return;
        const meses = mesesDe(g.m[reg]), agora = meses.has(mes);
        if (soAgora && !agora) return;
        n++;
        const card = document.createElement('div'); card.className = 'guia-card';
        let strip = '';
        for (let i = 1; i <= 12; i++) strip += '<span class="mes' + (meses.has(i) ? ' on' : '') + (i === mes ? ' agora' : '') + '" title="' + MESES_NOME[i - 1] + '">' + MESES_LETRA[i - 1] + '</span>';
        card.innerHTML = '<div class="cult-topo"><h3><button type="button" class="link-planta" onclick="abrirPlanta(\'' + esc(g.n) + '\')">' + esc(g.n) + '</button> <small>' + esc(g.cat) + '</small></h3>' +
            (meses.size ? (agora ? '<span class="cult-status agora">🌱 Dá para plantar agora</span>' : '<span class="cult-status neutro">Fora da época</span>') : '<span class="cult-status atrasada">Não indicado nesta região</span>') + '</div>' +
            '<div class="mes-strip">' + strip + '</div>' +
            '<p class="guia-info">⏱️ Colheita em cerca de ' + g.ciclo[0] + (g.ciclo[1] !== g.ciclo[0] ? '–' + g.ciclo[1] : '') + ' dias • ' + esc(g.dica) + '</p>' +
            '<div class="cult-botoes"><button type="button" onclick="abrirPlanta(\'' + esc(g.n) + '\')">📖 Ver guia da planta</button>' +
            '<button type="button" onclick="usarNoCadastro(\'' + esc(g.n) + '\')">＋ Plantar na minha horta</button></div>';
        lista.appendChild(card);
    });
    if (!n) {
        nrskRenderEmptyState(lista, {
            icone: 'search',
            titulo: 'Nada encontrado com esses filtros',
            texto: 'Tente mudar a região, limpar a busca ou desmarcar o filtro deste mês.',
            acaoTexto: 'Limpar filtros',
            onAcao: function() {
                $('guiaBusca').value = '';
                $('guiaAgora').checked = false;
                renderGuia();
            }
        });
    }
}
Object.keys(REGIOES).forEach(function(k) { const o = document.createElement('option'); o.value = k; o.textContent = REGIOES[k]; $('guiaRegiao').appendChild(o); });
$('guiaRegiao').value = horta.regiao;
$('guiaRegiao').addEventListener('change', function() { horta.regiao = $('guiaRegiao').value; salvarHorta(); renderGuia(); });
$('guiaBusca').addEventListener('input', renderGuia);
$('guiaAgora').addEventListener('change', renderGuia);
document.querySelectorAll('#guiaTipos .chip').forEach(function(c) { c.addEventListener('click', function() { tipoGuia = c.dataset.tipo; renderGuia(); }); });
$('guiaAvisoErvas').textContent = AVISO_ERVAS;

function lista(itens) { return '<ul>' + itens.map(function(i) { return '<li>' + esc(i) + '</li>'; }).join('') + '</ul>'; }
function slugPlanta(n) { return normalizarNome(n).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
function carregarImagemPadrao(img, slug) {
    const ext = ['jpg', 'webp']; let i = 0;
    img.onload = function() { img.hidden = false; $('plFotoErro').hidden = true; };
    img.onerror = function() {
        i++;
        if (i < ext.length) img.src = 'imagens/' + slug + '.' + ext[i];
        else buscarImagemCommons(img, img.dataset.nome || slug);
    };
    img.src = 'imagens/' + slug + '.' + ext[0];
}
function textoMetadadoCommons(valor) {
    const texto = document.createElement('textarea');
    texto.innerHTML = String(valor || '').replace(/<[^>]*>/g, ' ');
    return texto.value.replace(/\s+/g, ' ').trim();
}
function buscarImagemCommons(img, nome) {
    const g = itemDoGuia(nome), fonte = $('plFotoFonte');
    if (!g || !fonte) { img.hidden = true; return; }
    const slug = slugPlanta(g.n);
    img.dataset.planta = slug;
    const especie = String((g.buscas && g.buscas[0] && g.buscas[0][1]) || g.sci || g.n).split(/ \(| \/ /)[0];
    const termos = [especie, g.n].filter(function(x, i, a) { return a.indexOf(x) === i; });
    function buscar(termo, indice) {
        const params = new URLSearchParams({
            action: 'query', generator: 'search', gsrsearch: '"' + termo + '"',
            gsrnamespace: '6', gsrlimit: '5', prop: 'imageinfo',
            iiprop: 'url|extmetadata', iiurlwidth: '900', format: 'json', origin: '*'
        });
        return fetch('https://commons.wikimedia.org/w/api.php?' + params.toString())
        .then(function(r) { if (!r.ok) throw new Error('Busca indisponível'); return r.json(); })
        .then(function(d) {
            const pages = d.query && d.query.pages ? Object.keys(d.query.pages).map(function(k) { return d.query.pages[k]; }) : [];
            const page = pages.find(function(p) { return p.imageinfo && p.imageinfo[0] && p.imageinfo[0].thumburl; });
            if (img.dataset.planta !== slug) return;
            if (!page) {
                if (indice + 1 < termos.length) return buscar(termos[indice + 1], indice + 1);
                img.hidden = true; $('plFotoErro').hidden = false; return;
            }
            const info = page.imageinfo[0], meta = info.extmetadata || {};
            img.onload = function() {
                if (img.dataset.planta !== slug) return;
                img.hidden = false;
                $('plFotoErro').hidden = true;
                const credit = textoMetadadoCommons(meta.Artist && meta.Artist.value);
                const license = textoMetadadoCommons(meta.LicenseShortName && meta.LicenseShortName.value);
                const link = fonte.querySelector('a');
                fonte.hidden = false;
                fonte.querySelector('span').textContent = 'Foto: ' + (credit || 'Wikimedia Commons') + (license ? ' · ' + license : '');
                if (/^https:\/\//.test(info.descriptionurl || '')) link.href = info.descriptionurl;
                else link.href = 'https://commons.wikimedia.org/wiki/' + encodeURIComponent(page.title);
            };
            img.onerror = function() { img.hidden = true; fonte.hidden = true; $('plFotoErro').hidden = false; };
            img.src = info.thumburl;
        });
    }
    buscar(termos[0], 0).catch(function() { if (img.dataset.planta === slug) { img.hidden = true; fonte.hidden = true; $('plFotoErro').hidden = false; } });
}
function secaoImagens(g) {
    const buscas = g.buscas || [[null, String(g.sci || g.n).split(/ \(| \/ /)[0]]];
    const links = buscas.map(function(b) {
        const url = 'https://commons.wikimedia.org/w/index.php?title=Special:MediaSearch&type=image&search=' + encodeURIComponent(b[1]);
        return '<a class="btn-link" target="_blank" rel="noopener noreferrer" href="' + esc(url) + '">🔎 ' + (b[0] ? 'Fotos: ' + esc(b[0]) : 'Ver fotos na internet') + '</a>';
    }).join('');
    return '<h4>🖼️ Como identificar</h4><div class="planta-imgs"><div class="planta-imgs-linha"><img id="plImgPadrao" alt="Foto de ' + esc(g.n) + '" hidden></div><p id="plFotoFonte" class="planta-sci" hidden><span></span> · <a target="_blank" rel="noopener noreferrer">ver origem e licença</a></p>' +
        '<p id="plFotoErro" class="planta-foto-erro" role="status" hidden>Não foi possível carregar a foto. Verifique se há conexão com a internet.</p>' +
        '<div class="cult-botoes">' + links + '</div></div>';
}
function ligarImagens(g) {
    const slug = slugPlanta(g.n);
    $('plImgPadrao').dataset.nome = g.n;
    $('plFotoFonte').hidden = true;
    $('plFotoErro').hidden = true;
    carregarImagemPadrao($('plImgPadrao'), slug);
}

function abrirPlanta(nome) {
    const g = itemDoGuia(nome); if (!g) return;
    const reg = $('guiaRegiao').value, meses = mesesDe(g.m[reg]), mes = new Date().getMonth() + 1;
    let strip = '';
    for (let i = 1; i <= 12; i++) strip += '<span class="mes' + (meses.has(i) ? ' on' : '') + (i === mes ? ' agora' : '') + '">' + MESES_LETRA[i - 1] + '</span>';
    let h = '<button type="button" class="btn-add" id="plFechar">✕ Fechar</button><h2>' + esc(g.n) + '</h2>' +
        '<p class="planta-sci">' + (g.sci ? '<em>' + esc(g.sci) + '</em> • ' : '') + esc(g.cat) + '</p>';
    h += secaoImagens(g);
    if (g.curio) h += '<h4>💡 Curiosidade</h4><p>' + esc(g.curio) + '</p>';
    h += '<h4>🌱 Como plantar</h4>' + (g.plantar ? '<p>' + esc(g.plantar) + '</p>' : '') + '<p>' + esc(g.dica) + '</p>' +
        '<p class="planta-sci">⏱️ Colheita em cerca de ' + g.ciclo[0] + (g.ciclo[1] !== g.ciclo[0] ? '–' + g.ciclo[1] : '') + ' dias.</p>' +
        '<p class="planta-sci">Época de plantio (' + esc(REGIOES[reg]) + '):</p><div class="mes-strip">' + (meses.size ? strip : '') + '</div>' + (meses.size ? '' : '<p class="planta-sci">Não indicado para esta região.</p>');
    if (g.esp) {
        const rows = [['Família', g.fam], ['Espaçamento (cm)', g.esp], ['Vaso mínimo', g.vaso], ['Solo e adubação', g.solo], ['Clima e luz', g.clima], ['Rega', g.rega], ['Pragas e doenças', g.pragas], ['Boas companheiras', g.comp], ['Plantas incompatíveis', g.incomp]];
        h += '<h4>📋 Ficha de cultivo</h4><dl class="ficha">' + rows.map(function(r) { return '<dt>' + r[0] + '</dt><dd>' + esc(r[1]) + '</dd>'; }).join('') + '</dl>';
        if (g.benef) h += '<h4>💚 Benefícios</h4><p>' + esc(g.benef) + '</p>';
    }
    if (g.usos) h += '<h4>🌿 Para que serve (uso tradicional)</h4>' + lista(g.usos);
    if (g.cha) h += '<h4>🍵 Como preparar</h4><p>' + esc(g.cha) + '</p>';
    if (g.receitas) h += '<h4>🍽️ Receitas e usos na cozinha</h4>' + lista(g.receitas);
    if (g.cuidados) h += '<h4>⚠️ Cuidados</h4><p>' + esc(g.cuidados) + '</p>';
    if (g.t === 'e') h += '<p class="guia-aviso">' + esc(AVISO_ERVAS) + '</p>';
    h += '<button type="button" class="btn-add" id="plUsar">＋ Plantar na minha horta</button>';
    let o = $('plantaModal');
    if (!o) { o = document.createElement('div'); o.id = 'plantaModal'; o.className = 'modal-overlay planta-modal'; o.innerHTML = '<div class="planta-box" id="plantaBox"></div>'; document.body.appendChild(o); o.addEventListener('click', function(e) { if (e.target === o) o.style.display = 'none'; }); }
    $('plantaBox').innerHTML = h;
    ligarImagens(g);
    $('plFechar').onclick = function() { o.style.display = 'none'; };
    $('plUsar').onclick = function() { o.style.display = 'none'; usarNoCadastro(g.n); };
    o.style.display = 'flex'; o.scrollTop = 0;
}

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
