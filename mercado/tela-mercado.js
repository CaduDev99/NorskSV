function atualizarBarraResumo() {
    const resumo = calcularResumoCarrinho();
    document.getElementById('resumoProgresso').textContent = resumo.pegosCount + ' de ' + resumo.totalCount;
    document.getElementById('resumoTotal').textContent = formatarMoeda(resumo.valorTotal);
}

function renderizarTudo() {
    renderizarPlanejamento();
    renderizarCorredor();
    atualizarBarraResumo();
}

function renderizarPlanejamento() {
    const container = document.getElementById('listaPlanejamento');
    document.getElementById('qtdPlanejados').textContent = listaCompras.length;
    container.innerHTML = '';

    if (listaCompras.length === 0) {
        nrskRenderEmptyState(container, {
            icone: 'cart',
            titulo: 'Lista de compras vazia',
            texto: 'Adicione itens manualmente ou traga automaticamente o que está em falta no estoque.',
            acaoTexto: '＋ Adicionar item',
            onAcao: function() {
                if (window.nrskFormularios && window.nrskFormularios.formPlanejar) window.nrskFormularios.formPlanejar.abrir();
            }
        });
        return;
    }

    listaCompras.forEach(function(item) {
        const unidade = item.unidade || 'un';
        const marcaTexto = item.marca ? ' • Marca: ' + esc(item.marca) : '';
        const div = document.createElement('div');
        div.className = 'plan-item';
        div.innerHTML = 
            '<div class="plan-item-info">' +
                '<strong>' + esc(item.nome) + '</strong>' +
                '<span>Quantidade: ' + item.qtd + ' ' + unidade + marcaTexto + '</span>' +
            '</div>' +
            '<button type="button" class="btn-delete" onclick="removerItem(' + item.id + ')" title="Remover">🗑️</button>';
        container.appendChild(div);
    });
}

function atualizarSubtotalCard(item) {
    const subtotalEl = document.getElementById('subtotalItem-' + item.id);
    const detalheEl = document.getElementById('detalheItem-' + item.id);
    const labelEl = document.getElementById('labelTipoPreco-' + item.id);
    const compEl = document.getElementById('compPreco-' + item.id);
    if (subtotalEl) subtotalEl.textContent = formatarMoeda(calcularSubtotalItem(item));
    if (detalheEl) detalheEl.textContent = formatarDetalheCalculo(item);
    if (labelEl) labelEl.textContent = rotuloTipoPreco(item);
    if (compEl) compEl.innerHTML = formatarComparacaoPreco(item);
}

function agruparPorCorredorAtivo() {
    try { return localStorage.getItem('nrskMercadoAgrupar') === '1'; } catch (e) { return false; }
}

function alternarAgrupamentoCorredor() {
    try { localStorage.setItem('nrskMercadoAgrupar', agruparPorCorredorAtivo() ? '0' : '1'); } catch (e) {}
    renderizarCorredor();
}

function criarCardMercado(item) {
    const unidadeAtual = item.unidade || 'un';
    const tipoPrecoAtual = obterTipoPreco(item);
    const corredorAtual = obterCorredor(item);
    const classeStatus = item.status === 'pego' ? 'status-pego' : (item.status === 'faltou' ? 'status-faltou' : '');
    const badgeExtra = item.extra ? '<span class="badge-extra">Extra</span>' : '';

    const unidadesOpcoes = ['un', 'kg', 'g', 'L', 'ml', 'pct', 'cx'].map(function(u) {
        return '<option value="' + u + '" ' + (unidadeAtual === u ? 'selected' : '') + '>' + u + '</option>';
    }).join('');

    const tiposPrecoOpcoes = opcoesTipoPreco(unidadeAtual).map(function(o) {
        return '<option value="' + o.value + '" ' + (tipoPrecoAtual === o.value ? 'selected' : '') + '>' + o.label + '</option>';
    }).join('');

    const corredoresOpcoes = CORREDORES_MERCADO.map(function(cor) {
        return '<option value="' + cor + '" ' + (corredorAtual === cor ? 'selected' : '') + '>' + cor + '</option>';
    }).join('');

    const subtotal = calcularSubtotalItem(item);
    const detalhe = formatarDetalheCalculo(item);
    const comp = formatarComparacaoPreco(item);

    const card = document.createElement('div');
    card.className = 'shop-card ' + classeStatus;
    card.innerHTML = 
        '<div class="shop-top">' +
            '<div class="shop-title">' + esc(item.nome) + badgeExtra + '</div>' +
            '<div class="shop-actions">' +
                '<select class="corredor-select" title="Corredor/seção" onchange="atualizarCampo(' + item.id + ', \'corredor\', this.value)">' + corredoresOpcoes + '</select>' +
                '<button type="button" class="btn-status ' + (item.status === 'pego' ? 'active-pego' : '') + '" onclick="definirStatus(' + item.id + ', \'pego\')">✅ Peguei</button>' +
                '<button type="button" class="btn-status ' + (item.status === 'faltou' ? 'active-faltou' : '') + '" onclick="definirStatus(' + item.id + ', \'faltou\')">❌ Não tinha</button>' +
            '</div>' +
        '</div>' +
        '<div class="shop-inputs">' +
            '<div class="field field-marca">' +
                '<label>Marca</label>' +
                '<input type="text" value="' + esc(item.marca || '') + '" placeholder="Ex: Tio João" onchange="atualizarCampo(' + item.id + ', \'marca\', this.value)">' +
            '</div>' +
            '<div class="field field-qtd">' +
                '<label>Qtd / Unid.</label>' +
                '<div class="qtd-unidade-group">' +
                    '<input type="number" value="' + item.qtd + '" min="0.001" step="any" oninput="atualizarPrevioCampo(' + item.id + ', \'qtd\', this.value)" onchange="atualizarCampo(' + item.id + ', \'qtd\', this.value)">' +
                    '<select onchange="atualizarCampo(' + item.id + ', \'unidade\', this.value)">' + unidadesOpcoes + '</select>' +
                '</div>' +
            '</div>' +
            '<div class="field field-preco">' +
                '<label>Preço (<span id="labelTipoPreco-' + item.id + '">' + esc(rotuloTipoPreco(item)) + '</span>)</label>' +
                '<div class="preco-tipo-group">' +
                    '<input type="number" value="' + (item.preco || '') + '" placeholder="0,00" min="0" step="0.01" oninput="atualizarPrevioCampo(' + item.id + ', \'preco\', this.value)" onchange="atualizarCampo(' + item.id + ', \'preco\', this.value)">' +
                    '<select title="Como o preço está sendo cobrado" onchange="atualizarCampo(' + item.id + ', \'tipoPreco\', this.value)">' + tiposPrecoOpcoes + '</select>' +
                '</div>' +
            '</div>' +
        '</div>' +
        '<div class="shop-subtotal">' +
            '<span class="subtotal-left"><span id="detalheItem-' + item.id + '">' + esc(detalhe) + '</span> <span id="compPreco-' + item.id + '">' + comp + '</span></span>' +
            '<strong id="subtotalItem-' + item.id + '">' + formatarMoeda(subtotal) + '</strong>' +
        '</div>';
    return card;
}

function renderizarCorredor() {
    const container = document.getElementById('listaCorredor');
    container.innerHTML = '';

    if (listaCompras.length === 0) {
        nrskRenderEmptyState(container, {
            icone: 'cart',
            titulo: 'Nenhum item no corredor',
            texto: 'Monte sua lista na aba anterior ou registre um item extra direto no carrinho.',
            acaoTexto: '＋ Item fora da lista',
            onAcao: function() {
                if (window.nrskFormularios && window.nrskFormularios.formExtra) window.nrskFormularios.formExtra.abrir();
            }
        });
        return;
    }

    const agrupado = agruparPorCorredorAtivo();
    const barra = document.createElement('div');
    barra.className = 'corredor-toolbar';
    barra.innerHTML = '<button type="button" class="btn-corredor-toggle' + (agrupado ? ' active' : '') + '" onclick="alternarAgrupamentoCorredor()">' +
        (agrupado ? '✓ Agrupado por corredor' : 'Agrupar por corredor') + '</button>';
    container.appendChild(barra);

    const ordem = { 'pendente': 1, 'pego': 2, 'faltou': 3 };
    const ordenada = [...listaCompras].sort(function(a, b) {
        return (ordem[a.status] || 1) - (ordem[b.status] || 1);
    });

    if (!agrupado) {
        ordenada.forEach(function(item) { container.appendChild(criarCardMercado(item)); });
        return;
    }

    CORREDORES_MERCADO.forEach(function(cor) {
        const doCorredor = ordenada.filter(function(i) { return obterCorredor(i) === cor; });
        if (!doCorredor.length) return;
        const titulo = document.createElement('div');
        titulo.className = 'corredor-header';
        titulo.innerHTML = '<span>' + esc(cor) + '</span><small>' + doCorredor.length + '</small>';
        container.appendChild(titulo);
        doCorredor.forEach(function(item) { container.appendChild(criarCardMercado(item)); });
    });
}
