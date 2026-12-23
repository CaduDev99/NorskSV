const formPlanejar = document.getElementById('formPlanejar');
const formExtra = document.getElementById('formExtra');
const extraUnidade = document.getElementById('extraUnidade');
const extraTipoPreco = document.getElementById('extraTipoPreco');

function atualizarOpcoesTipoPrecoExtra() {
    if (!extraUnidade || !extraTipoPreco) return;
    const unidade = extraUnidade.value || 'un';
    const opcoes = opcoesTipoPreco(unidade);
    const padrao = tipoPrecoPadrao(unidade);
    extraTipoPreco.innerHTML = opcoes.map(function(o) {
        return '<option value="' + o.value + '" ' + (o.value === padrao ? 'selected' : '') + '>' + o.label + '</option>';
    }).join('');
}

if (extraUnidade) {
    extraUnidade.addEventListener('change', atualizarOpcoesTipoPrecoExtra);
    atualizarOpcoesTipoPrecoExtra();
}

formPlanejar.addEventListener('submit', function(e) {
    e.preventDefault();
    const nome = document.getElementById('planNome').value.trim();
    if (!nome) return;
    const unidade = document.getElementById('planUnidade').value;
    const qtdVal = parseFloat(document.getElementById('planQtd').value);

    listaCompras.push({
        id: novoId(),
        nome: nome,
        marca: document.getElementById('planMarca').value.trim(),
        qtd: (isFinite(qtdVal) && qtdVal > 0) ? qtdVal : 1,
        unidade: unidade,
        tipoPreco: tipoPrecoPadrao(unidade),
        preco: 0,
        status: 'pendente',
        extra: false
    });

    salvarDadosMercado();
    renderizarTudo();
    formPlanejar.reset();
    document.getElementById('planQtd').value = 1;
    document.getElementById('planUnidade').value = 'un';
});

formExtra.addEventListener('submit', function(e) {
    e.preventDefault();
    const nome = document.getElementById('extraNome').value.trim();
    if (!nome) return;
    const unidade = document.getElementById('extraUnidade').value;
    const qtdVal = parseFloat(document.getElementById('extraQtd').value);
    const precoVal = parseFloat(document.getElementById('extraPreco').value);

    listaCompras.push({
        id: novoId(),
        nome: nome,
        marca: document.getElementById('extraMarca').value.trim(),
        qtd: (isFinite(qtdVal) && qtdVal > 0) ? qtdVal : 1,
        unidade: unidade,
        tipoPreco: extraTipoPreco ? extraTipoPreco.value : tipoPrecoPadrao(unidade),
        preco: (isFinite(precoVal) && precoVal >= 0) ? precoVal : 0,
        status: 'pego',
        extra: true
    });

    salvarDadosMercado();
    renderizarTudo();
    formExtra.reset();
    document.getElementById('extraQtd').value = 1;
    document.getElementById('extraUnidade').value = 'un';
    atualizarOpcoesTipoPrecoExtra();
});

function definirStatus(id, novoStatus) {
    const item = listaCompras.find(function(i) { return i.id === id; });
    if (item) {
        item.status = (item.status === novoStatus) ? 'pendente' : novoStatus;
        salvarDadosMercado();
        renderizarTudo();
    }
}

function atualizarCampo(id, campo, valor) {
    const item = listaCompras.find(function(i) { return i.id === id; });
    if (item) {
        if (campo === 'marca') item.marca = valor;
        if (campo === 'corredor') {
            item.corredor = CORREDORES_MERCADO.indexOf(valor) >= 0 ? valor : 'Outros';
            salvarDadosMercado();
            if (typeof agruparPorCorredorAtivo === 'function' && agruparPorCorredorAtivo()) renderizarCorredor();
            return;
        }
        if (campo === 'unidade') {
            item.unidade = valor;
            item.tipoPreco = obterTipoPreco(item);
            salvarDadosMercado();
            renderizarTudo();
            return;
        }
        if (campo === 'tipoPreco') {
            item.tipoPreco = TIPOS_PRECO_VALIDOS.indexOf(valor) >= 0 ? valor : tipoPrecoPadrao(item.unidade || 'un');
            item.tipoPreco = obterTipoPreco(item);
            salvarDadosMercado();
            atualizarSubtotalCard(item);
            atualizarBarraResumo();
            return;
        }
        if (campo === 'qtd') {
            const parsed = parseFloat(valor);
            item.qtd = (isFinite(parsed) && parsed > 0) ? parsed : 1;
        }
        if (campo === 'preco') {
            const parsed = parseFloat(valor);
            item.preco = (isFinite(parsed) && parsed >= 0) ? parsed : 0;
            if (item.preco > 0 && item.status === 'pendente') {
                item.status = 'pego';
                salvarDadosMercado();
                renderizarTudo();
                return;
            }
        }
        salvarDadosMercado();
        atualizarSubtotalCard(item);
        atualizarBarraResumo();
    }
}

function atualizarPrevioCampo(id, campo, valor) {
    const item = listaCompras.find(function(i) { return i.id === id; });
    if (!item) return;
    const parsed = parseFloat(valor);
    if (campo === 'qtd') {
        if (!isFinite(parsed) || parsed <= 0) return;
        item.qtd = parsed;
    } else if (campo === 'preco') {
        item.preco = (isFinite(parsed) && parsed >= 0) ? parsed : 0;
    } else {
        return;
    }
    salvarDadosMercado();
    atualizarSubtotalCard(item);
    atualizarBarraResumo();
}

function removerItem(id) {
    const idx = listaCompras.findIndex(function(i) { return i.id === id; });
    if (idx < 0) return;
    const removido = listaCompras[idx];
    listaCompras.splice(idx, 1);
    salvarDadosMercado();
    renderizarTudo();
    nrskToast('"' + removido.nome + '" removido da lista.', 'info', {
        acaoTexto: 'Desfazer',
        onAcao: function() {
            if (!listaCompras.some(function(i) { return i.id === removido.id; })) {
                listaCompras.splice(Math.min(idx, listaCompras.length), 0, removido);
                salvarDadosMercado();
                renderizarTudo();
            }
        }
    });
}
