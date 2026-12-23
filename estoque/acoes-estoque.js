const form = document.getElementById('itemForm');
const boxFormulario = document.getElementById('boxFormulario');
const avisoEdicao = document.getElementById('avisoEdicao');
const btnSubmitForm = document.getElementById('btnSubmitForm');
const btnCancelarEdicao = document.getElementById('btnCancelarEdicao');
const inputEditId = document.getElementById('editId');
const importFile = document.getElementById('importFile');

form.addEventListener('submit', salvarItemForm);
btnCancelarEdicao.addEventListener('click', cancelarEdicao);

document.getElementById('btnPdf').addEventListener('click', function() { gerarPDF(obterItensFiltrados()); });
document.getElementById('btnExportar').addEventListener('click', exportarDados);
document.getElementById('btnImportar').addEventListener('click', function() { importFile.click(); });
importFile.addEventListener('change', function(e) { importarDados(e, renderizar); });

const lotesAbertos = new Set();

function travarCamposDeLotes(travar) {
    ['quantidade', 'dataArmazenamento', 'dataValidade'].forEach(function(id) { document.getElementById(id).disabled = travar; });
    document.getElementById('quantidade').title = travar ? 'Este item tem vários lotes: altere a quantidade pelos lotes.' : '';
}

function salvarItemForm(e) {
    e.preventDefault();
    const idEdicao = inputEditId.value;

    const dadosItem = {
        id: idEdicao ? Number(idEdicao) : novoId(),
        nome: document.getElementById('nome').value.trim(),
        categoria: document.getElementById('categoria').value,
        local: document.getElementById('local').value.trim(),
        quantidade: parseFloat(document.getElementById('quantidade').value),
        unidade: document.getElementById('unidade').value,
        minimo: parseFloat(document.getElementById('minimo').value),
        dataArmazenamento: document.getElementById('dataArmazenamento').value,
        dataValidade: document.getElementById('dataValidade').value
    };

    if (idEdicao) {
        const index = estoque.findIndex(function(i) { return i.id === Number(idEdicao); });
        if (index !== -1) {
            const antigo = garantirLotes(estoque[index]);
            if (antigo.lotes.length > 1) {
                dadosItem.lotes = antigo.lotes; // vários lotes: quantidade e validades vêm dos lotes
            } else {
                dadosItem.lotes = dadosItem.quantidade > 0 ? [{ id: antigo.lotes[0] ? antigo.lotes[0].id : novoId(), qtd: dadosItem.quantidade, validade: dadosItem.dataValidade, armazenado: dadosItem.dataArmazenamento }] : [];
            }
            estoque[index] = sincronizarLotes(dadosItem);
        }
        cancelarEdicao();
    } else {
        dadosItem.lotes = dadosItem.quantidade > 0 ? [{ id: novoId(), qtd: dadosItem.quantidade, validade: dadosItem.dataValidade, armazenado: dadosItem.dataArmazenamento }] : [];
        estoque.push(sincronizarLotes(dadosItem));
        form.reset();
    }

    salvarNoNavegador();
    renderizar();
}

function iniciarEdicao(id) {
    const item = estoque.find(function(i) { return i.id === id; });
    if (!item) return;
    garantirLotes(item);

    inputEditId.value = item.id;
    document.getElementById('nome').value = item.nome;
    document.getElementById('categoria').value = item.categoria;
    document.getElementById('local').value = item.local || '';
    document.getElementById('quantidade').value = item.quantidade;
    document.getElementById('unidade').value = item.unidade || 'un';
    document.getElementById('minimo').value = item.minimo;
    document.getElementById('dataArmazenamento').value = item.dataArmazenamento || '';
    document.getElementById('dataValidade').value = item.dataValidade || '';
    travarCamposDeLotes(item.lotes.length > 1);

    boxFormulario.classList.add('editing-mode');
    avisoEdicao.style.display = 'flex';
    btnSubmitForm.textContent = 'Salvar Alterações';
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function cancelarEdicao() {
    inputEditId.value = '';
    form.reset();
    travarCamposDeLotes(false);
    boxFormulario.classList.remove('editing-mode');
    avisoEdicao.style.display = 'none';
    btnSubmitForm.textContent = 'Adicionar ao Estoque';
}

function alterarQuantidade(id, direcao) {
    const item = estoque.find(function(i) { return i.id === id; });
    if (!item) return;
    garantirLotes(item);
    const passo = (item.unidade === 'kg' || item.unidade === 'L') ? 0.5 : 1;
    if (direcao < 0) {
        consumirLotes(item, Math.min(passo, item.quantidade)); // sai primeiro o lote que vence antes
    } else {
        const alvo = ordemLotes(item).pop(); // soma no lote mais novo (ou cria um sem validade)
        if (alvo) { alvo.qtd = Math.round((Number(alvo.qtd) + passo) * 1000) / 1000; sincronizarLotes(item); }
        else adicionarLote(item, passo, '', '');
    }
    salvarNoNavegador();
    renderizar();
}

function alternarLotes(id) {
    if (lotesAbertos.has(id)) lotesAbertos.delete(id); else lotesAbertos.add(id);
    renderizar();
}

function adicionarLoteForm(id) {
    const item = estoque.find(function(i) { return i.id === id; });
    const qtd = parseFloat(document.getElementById('loteQtd-' + id).value);
    if (!item || !(qtd > 0)) return nrskToast('Digite a quantidade do lote.', 'aviso');
    adicionarLote(item, qtd, document.getElementById('loteVal-' + id).value, '');
    lotesAbertos.add(id);
    salvarNoNavegador();
    renderizar();
    nrskToast('Lote adicionado.', 'sucesso');
}

async function removerLote(id, loteId) {
    const item = estoque.find(function(i) { return i.id === id; });
    if (!item || !(await nrskConfirmar('Excluir este lote?', { titulo: 'Excluir lote', okTexto: 'Excluir', perigo: true }))) return;
    item.lotes = item.lotes.filter(function(l) { return l.id !== loteId; });
    sincronizarLotes(item);
    salvarNoNavegador();
    renderizar();
    nrskToast('Lote excluído.', 'sucesso');
}

function alterarValidadeLote(id, loteId, valor) {
    const item = estoque.find(function(i) { return i.id === id; });
    const lote = item && item.lotes.find(function(l) { return l.id === loteId; });
    if (!lote) return;
    lote.validade = valor;
    sincronizarLotes(item);
    salvarNoNavegador();
    renderizar();
}

async function removerItem(id) {
    if (await nrskConfirmar('Tem certeza que deseja excluir este item?', { titulo: 'Excluir item', okTexto: 'Excluir', perigo: true })) {
        if (Number(inputEditId.value) === id) cancelarEdicao();
        estoque = estoque.filter(function(i) { return i.id !== id; });
        lotesAbertos.delete(id);
        salvarNoNavegador();
        renderizar();
        nrskToast('Item excluído do estoque.', 'sucesso');
    }
}
