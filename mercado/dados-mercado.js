// Estas constantes precisam ficar antes da leitura inicial da lista:
// validarBackupMercado() as usa já no carregamento da página, e uma
// const declarada depois ainda não existe nesse momento (ReferenceError),
// o que fazia uma lista válida ser tratada como "registros inválidos".
const TIPOS_PRECO_VALIDOS = ['unidade', 'kg', '100g', 'L', '100ml', 'total'];
const CORREDORES_MERCADO = ['Hortifrúti', 'Carnes', 'Laticínios', 'Padaria', 'Mercearia', 'Bebidas', 'Limpeza', 'Higiene', 'Outros'];
const CHAVE_PRECOS_MERCADO = 'nrskHistoricoPrecos';

function lerListaCompras() {
    try {
        const raw = localStorage.getItem('nrskListaMercado');
        if (raw === null) return [];
        return validarBackupMercado(JSON.parse(raw));
    } catch (e) { nrskSinalizarFalhaModulo('nrskListaMercado'); return []; }
}
function lerEstoqueMercado() {
    try {
        const raw = localStorage.getItem('meuEstoqueCasa');
        if (raw === null) return [];
        const d = JSON.parse(raw);
        if (Array.isArray(d) && d.every(function(i) { return i && Number.isSafeInteger(i.id) && typeof i.nome === 'string' && isFinite(Number(i.quantidade)) && isFinite(Number(i.minimo)); })) return d;
    } catch (e) {}
    nrskSinalizarFalhaModulo('meuEstoqueCasa');
    return [];
}
let listaCompras = lerListaCompras();

function salvarDadosMercado() {
    localStorage.setItem('nrskListaMercado', JSON.stringify(listaCompras));
}

function formatarMoeda(valor) {
    return (valor || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function puxarFaltantesDoEstoque() {
    const estoqueAtual = lerEstoqueMercado();
    const faltantes = estoqueAtual.filter(function(i) { return i.quantidade <= i.minimo; });

    if (faltantes.length === 0) {
        nrskToast('Nenhum item com estoque baixo ou zerado no momento.', 'aviso');
        return false;
    }

    let adicionados = 0;
    faltantes.forEach(function(itemEst) {
        const jaExiste = listaCompras.some(function(i) {
            return i.nome.toLowerCase() === itemEst.nome.toLowerCase() && i.status === 'pendente';
        });

        if (!jaExiste) {
            const sugestaoQtd = Math.max(1, itemEst.minimo - itemEst.quantidade);
            listaCompras.push({
                id: novoId(),
                nome: itemEst.nome,
                marca: '',
                qtd: sugestaoQtd,
                unidade: itemEst.unidade || 'un',
                preco: 0,
                status: 'pendente',
                extra: false
            });
            adicionados++;
        }
    });

    if (adicionados > 0) {
        salvarDadosMercado();
        nrskToast(adicionados + ' item(ns) trazido(s) do estoque para a lista!', 'sucesso');
        return true;
    } else {
        nrskToast('Todos os itens em falta já estão na sua lista.', 'info');
        return false;
    }
}

function inferirCorredor(nome) {
    const n = normalizarNome(nome);
    if (!n) return 'Outros';
    if (/(banana|maca|laranja|limao|tomate|cebola|alho|batata|cenoura|alface|rucula|brocolis|couve|abobrinha|morango|uva|mamao|melancia|melao|abacate|abacaxi|manga|pimentao|pepino|cheiro|coentro|salsa|cebolinha|fruta|verdura|legume|horti)/.test(n)) return 'Hortifrúti';
    if (/(carne|frango|peixe|bife|patinho|acem|picanha|alcatra|file|moida|porco|suino|bisteca|costela|linguica|salsicha|bacon|calabresa|salmao|tilapia|sardinha|camarao|peito|coxa|sobrecoxa|ovo)/.test(n)) return 'Carnes';
    if (/(leite|queijo|mussarela|prato|parmesao|requeijao|manteiga|margarina|iogurte|creme de leite|leite condensado|nata|ricota|cottage|danone|yakult)/.test(n)) return 'Laticínios';
    if (/(pao|bolo|biscoito|bolacha|torrada|croissant|bisnaguinha|brioche|sonho|rosca|farinha de rosca|fermento)/.test(n)) return 'Padaria';
    if (/(arroz|feijao|macarrao|massa|espaguete|penne|molho|extrato|oleo|azeite|vinagre|sal|acucar|cafe|cha|achocolatado|toddy|nescau|farinha|fuba|aveia|granola|cereal|milho|ervilha|atum|maionese|ketchup|mostarda|tempero|pimenta|oregano|pipoca|chocolate|bala|gelatina|mel|geleia|pipoca|lentilha|grao)/.test(n)) return 'Mercearia';
    if (/(agua|refrigerante|coca|guarana|suco|cerveja|vinho|energetico|isotoni|cha gelado|sprite|fanta|pepsi|vodka|whisky|gin|refriger)/.test(n)) return 'Bebidas';
    if (/(detergente|sabao|amaciante|desinfetante|agua sanitaria|cloro|esponja|bombril|saco de lixo|alvejante|multiuso|limpa|alcool|pano|vassoura|rodo|lava)/.test(n)) return 'Limpeza';
    if (/(shampoo|condicionador|sabonete|pasta de dente|creme dental|escova|fio dental|desodorante|papel higienico|absorvente|algodao|cotonete|barbear|gillette|protetor|hidratante|enxaguante|fralda|lenco)/.test(n)) return 'Higiene';
    return 'Outros';
}

function obterCorredor(item) {
    if (item && item.corredor && CORREDORES_MERCADO.indexOf(item.corredor) >= 0) return item.corredor;
    return inferirCorredor(item ? item.nome : '');
}

function lerHistoricoPrecos() {
    try {
        const raw = localStorage.getItem(CHAVE_PRECOS_MERCADO);
        if (!raw) return {};
        const d = JSON.parse(raw);
        return d && typeof d === 'object' && !Array.isArray(d) ? d : {};
    } catch (e) { return {}; }
}

function registrarPrecosHistorico(itens) {
    const hist = lerHistoricoPrecos();
    const data = hojeISO();
    let mudou = false;
    (itens || []).forEach(function(item) {
        const preco = Number(item.preco) || 0;
        if (preco <= 0) return;
        const chave = normalizarNome(item.nome);
        if (!chave) return;
        hist[chave] = { preco: Math.round(preco * 100) / 100, tipoPreco: obterTipoPreco(item), data: data };
        mudou = true;
    });
    if (mudou) {
        try { localStorage.setItem(CHAVE_PRECOS_MERCADO, JSON.stringify(hist)); } catch (e) {}
    }
}

function formatarComparacaoPreco(item) {
    const chave = normalizarNome(item.nome);
    if (!chave) return '';
    const reg = lerHistoricoPrecos()[chave];
    if (!reg || !(Number(reg.preco) > 0)) return '';
    const tipoAtual = obterTipoPreco(item);
    if (reg.tipoPreco !== tipoAtual) return '';
    const ultimo = Number(reg.preco);
    const atual = Number(item.preco) || 0;
    const unidadeRotulo = tipoAtual === 'total' ? '' : (tipoAtual === 'unidade' ? '/' + (item.unidade || 'un') : '/' + tipoAtual);
    if (atual <= 0) {
        return '<span class="price-hist">Últ.: ' + formatarMoeda(ultimo) + esc(unidadeRotulo) + '</span>';
    }
    const difPct = ((atual - ultimo) / ultimo) * 100;
    if (Math.abs(difPct) < 0.5) {
        return '<span class="price-hist same">Últ.: ' + formatarMoeda(ultimo) + ' (=)</span>';
    }
    const subiu = difPct > 0;
    const pctTxt = (subiu ? '+' : '−') + Math.abs(difPct).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + '%';
    return '<span class="price-hist ' + (subiu ? 'up' : 'down') + '">Últ.: ' + formatarMoeda(ultimo) + ' (' + pctTxt + (subiu ? ' ↑' : ' ↓') + ')</span>';
}

function tipoPrecoPadrao(unidade) {
    if (unidade === 'kg' || unidade === 'g') return 'kg';
    if (unidade === 'L' || unidade === 'ml') return 'L';
    return 'unidade';
}

function opcoesTipoPreco(unidade) {
    const u = unidade || 'un';
    if (u === 'kg' || u === 'g') {
        return [
            { value: 'kg', label: 'R$/kg' },
            { value: '100g', label: 'R$/100g' },
            { value: 'total', label: 'Total' }
        ];
    }
    if (u === 'L' || u === 'ml') {
        return [
            { value: 'L', label: 'R$/L' },
            { value: '100ml', label: 'R$/100ml' },
            { value: 'total', label: 'Total' }
        ];
    }
    return [
        { value: 'unidade', label: 'R$/' + u },
        { value: 'total', label: 'Total' }
    ];
}

function obterTipoPreco(item) {
    const unidade = item.unidade || 'un';
    const opcoes = opcoesTipoPreco(unidade);
    if (item.tipoPreco && opcoes.some(function(o) { return o.value === item.tipoPreco; })) {
        return item.tipoPreco;
    }
    return tipoPrecoPadrao(unidade);
}

function rotuloTipoPreco(item) {
    const unidade = item.unidade || 'un';
    const tipo = obterTipoPreco(item);
    if (tipo === 'total') return 'Total';
    if (tipo === 'unidade') return 'R$/' + unidade;
    return 'R$/' + tipo;
}

function calcularSubtotalItem(item) {
    const qtd = Number(item.qtd) || 0;
    const preco = Number(item.preco) || 0;
    if (qtd <= 0 || preco <= 0) return 0;

    const unidade = item.unidade || 'un';
    const tipo = obterTipoPreco(item);

    let subtotal = 0;
    if (tipo === 'total') {
        subtotal = preco;
    } else if (tipo === 'kg') {
        const qtdKg = (unidade === 'g') ? converterQtd(qtd, 'g', 'kg') : qtd;
        subtotal = qtdKg * preco;
    } else if (tipo === '100g') {
        const qtdG = (unidade === 'kg') ? converterQtd(qtd, 'kg', 'g') : qtd;
        subtotal = (qtdG / 100) * preco;
    } else if (tipo === 'L') {
        const qtdL = (unidade === 'ml') ? converterQtd(qtd, 'ml', 'L') : qtd;
        subtotal = qtdL * preco;
    } else if (tipo === '100ml') {
        const qtdMl = (unidade === 'L') ? converterQtd(qtd, 'L', 'ml') : qtd;
        subtotal = (qtdMl / 100) * preco;
    } else {
        subtotal = qtd * preco;
    }

    return Math.round(subtotal * 100) / 100;
}

function formatarDetalheCalculo(item) {
    const qtd = Number(item.qtd) || 0;
    const preco = Number(item.preco) || 0;
    if (qtd <= 0 || preco <= 0) return 'Subtotal';
    const unidade = item.unidade || 'un';
    const tipo = obterTipoPreco(item);
    const qtdFmt = function(n) {
        return Number(n).toLocaleString('pt-BR', { maximumFractionDigits: 3 });
    };
    if (tipo === 'total') {
        return 'Valor total (' + qtdFmt(qtd) + ' ' + unidade + ')';
    }
    if (tipo === 'kg' && unidade === 'g') {
        return qtdFmt(converterQtd(qtd, 'g', 'kg')) + ' kg × ' + formatarMoeda(preco) + '/kg';
    }
    if (tipo === '100g') {
        const qtdG = (unidade === 'kg') ? converterQtd(qtd, 'kg', 'g') : qtd;
        return qtdFmt(qtdG / 100) + ' × 100g (' + formatarMoeda(preco) + ')';
    }
    if (tipo === 'L' && unidade === 'ml') {
        return qtdFmt(converterQtd(qtd, 'ml', 'L')) + ' L × ' + formatarMoeda(preco) + '/L';
    }
    if (tipo === '100ml') {
        const qtdMl = (unidade === 'L') ? converterQtd(qtd, 'L', 'ml') : qtd;
        return qtdFmt(qtdMl / 100) + ' × 100ml (' + formatarMoeda(preco) + ')';
    }
    return qtdFmt(qtd) + ' ' + unidade + ' × ' + formatarMoeda(preco);
}

function calcularResumoCarrinho() {
    const totalItens = listaCompras.length;
    const itensPegos = listaCompras.filter(function(i) { return i.status === 'pego'; });
    
    const valorTotal = itensPegos.reduce(function(soma, item) {
        return soma + calcularSubtotalItem(item);
    }, 0);

    return {
        pegosCount: itensPegos.length,
        totalCount: totalItens,
        valorTotal: Math.round(valorTotal * 100) / 100
    };
}

function exportarBackupMercado() {
    nrskBaixarJson(listaCompras, 'lista_mercado_nrsk_sv_' + hojeISO() + '.json');
    if (typeof nrskRegistrarBackup === 'function') nrskRegistrarBackup();
    nrskToast('Backup da lista salvo.', 'sucesso');
}

function validarBackupMercado(dados) {
    const lista = nrskValidarListaBackup(dados);
    if (!lista.every(function(i) { return Number.isSafeInteger(i.id) && typeof i.nome === 'string' && i.nome.trim().length > 0 && isFinite(Number(i.qtd)) && Number(i.qtd) > 0 && isFinite(Number(i.preco || 0)) && Number(i.preco || 0) >= 0 && ['pendente', 'pego', 'faltou'].indexOf(i.status) >= 0 && (i.tipoPreco === undefined || TIPOS_PRECO_VALIDOS.indexOf(i.tipoPreco) >= 0) && (i.corredor === undefined || CORREDORES_MERCADO.indexOf(i.corredor) >= 0); })) {
        throw new Error('O arquivo não contém uma lista de mercado válida.');
    }
    return lista;
}

async function importarBackupMercado(event, callbackSucesso) {
    const arquivo = event.target.files.item(0);
    if (!arquivo) return;
    const anterior = listaCompras;
    try {
        const dados = validarBackupMercado(await nrskLerJsonArquivo(arquivo, 50 * 1024 * 1024));
        if (!(await nrskConfirmar('Substituir a lista atual pelos ' + dados.length + ' item(ns) deste backup?', { titulo: 'Restaurar lista', okTexto: 'Substituir', perigo: true }))) return;
        await nrskPrepararRestauracao(['nrskListaMercado']);
        listaCompras = dados;
        try { salvarDadosMercado(); } catch (e) { listaCompras = anterior; throw new Error('Não foi possível salvar a restauração. Os dados atuais foram mantidos.'); }
        callbackSucesso();
        nrskToast('Lista restaurada com sucesso!', 'sucesso');
    } catch (err) { nrskToast(err.message || 'Não foi possível restaurar a lista.', 'erro'); }
    finally { event.target.value = ''; }
}

function enviarComprasParaEstoque(valorPago) {
    const itensPegos = listaCompras.filter(function(i) { return i.status === 'pego' && !i.enviado; });
    if (itensPegos.length === 0) {
        nrskToast('Nenhum item novo marcado como Peguei para enviar (itens já enviados não são somados de novo).', 'aviso');
        return false;
    }

    const estoqueAtual = lerEstoqueMercado();
    const hojeIso = hojeISO();

    let atualizados = 0;
    let criados = 0;

    itensPegos.forEach(function(itemMercado) {
        const chave = normalizarNome(itemMercado.nome);
        const unidMercado = itemMercado.unidade || 'un';
        let somado = false;

        for (let k = 0; k < estoqueAtual.length && !somado; k++) {
            const e = estoqueAtual[k];
            if (normalizarNome(e.nome) !== chave) continue;
            const qtdConvertida = converterQtd(Number(itemMercado.qtd), unidMercado, e.unidade || 'un');
            if (qtdConvertida === null) continue; // unidade incompativel: não mistura
            garantirLotes(e);
            adicionarLote(e, qtdConvertida, '', hojeIso); // cada compra vira um lote (a validade pode ser preenchida no estoque)
            somado = true;
        }

        if (somado) {
            atualizados++;
        } else {
            const novo = {
                id: novoId(),
                nome: itemMercado.nome.trim(),
                categoria: 'Alimentos',
                quantidade: 0,
                unidade: unidMercado,
                minimo: 1,
                dataArmazenamento: '',
                dataValidade: '',
                lotes: []
            };
            adicionarLote(novo, Number(itemMercado.qtd), '', hojeIso);
            estoqueAtual.push(novo);
            criados++;
        }
        itemMercado.enviado = true;
    });

    registrarPrecosHistorico(itensPegos);
    localStorage.setItem('meuEstoqueCasa', JSON.stringify(estoqueAtual));
    salvarDadosMercado();

    // Gasto nas Finanças: usa o valor pago no caixa; se não foi informado, o total da lista
    const totalLista = Math.round(itensPegos.reduce(function(s, i) { return s + calcularSubtotalItem(i); }, 0) * 100) / 100;
    const pago = parseFloat(valorPago) > 0 ? parseFloat(valorPago) : totalLista;
    const gasto = registrarGasto({ desc: 'Compra no mercado (' + itensPegos.length + ' item(ns))', valor: pago, categoria: 'Mercado', origem: 'mercado' });

    nrskToast('Estoque atualizado: ' + atualizados + ' somado(s), ' + criados + ' novo(s)' +
        (gasto ? ' · ' + gasto.valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) + ' lançado(s) em Finanças' : '') + '.', 'sucesso', { duracao: 5000 });
    return true;
}

function gerarPdfMercado(apenasComprados, valorPagoCaixa) {
    const itensFiltrados = apenasComprados
        ? listaCompras.filter(function(i) { return i.status === 'pego'; })
        : listaCompras;

    if (itensFiltrados.length === 0) {
        nrskToast(apenasComprados ? 'Nenhum item marcado como pego para gerar PDF.' : 'A lista está vazia.', 'aviso');
        return;
    }

    const dataEmissao = new Date().toLocaleDateString('pt-BR');
    const janelaPrint = window.open('', '_blank');
    if (!janelaPrint) { nrskToast('O navegador bloqueou a janela do PDF. Permita pop-ups para este app e tente de novo.', 'erro'); return; }
    const resumo = calcularResumoCarrinho();

    const linhas = itensFiltrados.map(function(item) {
        const subtotal = calcularSubtotalItem(item);
        const precoTexto = formatarMoeda(item.preco) + ' (' + esc(rotuloTipoPreco(item)) + ')';
        const statusLabel = item.status === 'pego' ? 'Comprado' : (item.status === 'faltou' ? 'Não tinha' : 'Pendente');
        return '<tr>' +
            '<td>' + esc(item.nome) + (item.extra ? ' <em>(Extra)</em>' : '') + '</td>' +
            '<td>' + esc(item.marca || '-') + '</td>' +
            '<td>' + item.qtd + ' ' + esc(item.unidade || 'un') + '</td>' +
            '<td>' + precoTexto + '</td>' +
            '<td><strong>' + formatarMoeda(subtotal) + '</strong></td>' +
            '<td>' + statusLabel + '</td>' +
        '</tr>';
    }).join('');

    let rodapeFinanceiro = '';
    if (apenasComprados) {
        const caixaNum = parseFloat(valorPagoCaixa);
        let linhaCaixa = '';
        if (!isNaN(caixaNum) && caixaNum > 0) {
            const dif = caixaNum - resumo.valorTotal;
            const textoDif = Math.abs(dif) < 0.01
                ? 'Valor bateu exato com a lista!'
                : (dif > 0 ? 'Caixa cobrou ' + formatarMoeda(dif) + ' a mais' : 'Caixa cobrou ' + formatarMoeda(Math.abs(dif)) + ' a menos');
            linhaCaixa = '<p><strong>Valor Pago no Caixa:</strong> ' + formatarMoeda(caixaNum) + ' (' + textoDif + ')</p>';
        }
        rodapeFinanceiro = '<div class="resumo-box">' +
            '<p><strong>Total Calculado na Lista:</strong> ' + formatarMoeda(resumo.valorTotal) + '</p>' +
            linhaCaixa +
        '</div>';
    }

    const tituloDoc = apenasComprados ? 'Comprovante de Compra — NORSK SV' : 'Lista de Compras — NORSK SV';

    janelaPrint.document.write(
        '<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"><title>' + tituloDoc + '</title>' +
        '<style>' +
        'body { font-family: Arial, sans-serif; color: #111; padding: 20px; }' +
        '.header { display: flex; justify-content: space-between; border-bottom: 2px solid #2d4c3e; padding-bottom: 10px; margin-bottom: 20px; }' +
        '.header h1 { color: #2d4c3e; margin: 0; font-size: 20px; }' +
        'table { width: 100%; border-collapse: collapse; font-size: 13px; margin-bottom: 20px; }' +
        'th, td { border: 1px solid #ccc; padding: 8px; text-align: left; }' +
        'th { background-color: #2d4c3e; color: #fff; }' +
        'tr:nth-child(even) { background-color: #f4f6f5; }' +
        '.resumo-box { background: #f4f6f5; border-left: 4px solid #2d4c3e; padding: 12px; font-size: 14px; }' +
        '</style></head><body>' +
        '<div class="header"><h1>' + tituloDoc + '</h1><span>Data: ' + dataEmissao + '</span></div>' +
        '<table><thead><tr><th>Item</th><th>Marca</th><th>Qtd</th><th>Preço</th><th>Subtotal</th><th>Status</th></tr></thead>' +
        '<tbody>' + linhas + '</tbody></table>' +
        rodapeFinanceiro +
        '</body></html>'
    );

    janelaPrint.document.close();
    janelaPrint.focus();
    setTimeout(function() { janelaPrint.print(); }, 250);
}
