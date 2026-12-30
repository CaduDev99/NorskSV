const $inv = function(id) { return document.getElementById(id); };
const ROTULOS_ATIVOS = { acao: 'Ação', fii: 'FII', etf: 'ETF', fundo: 'Fundo de investimento', 'renda-fixa': 'Renda fixa', cripto: 'Criptoativo', internacional: 'Internacional', outro: 'Outro' };
const FORMATADORES_MOEDA = { BRL: 'pt-BR', USD: 'en-US', EUR: 'de-DE', GBP: 'en-GB', CAD: 'en-CA', CHF: 'de-CH', JPY: 'ja-JP' };

function formatarQuantidadeInv(v) {
    return Number(v || 0).toLocaleString('pt-BR', { maximumFractionDigits: 8 });
}

function formatarMoedaInv(v, cod) {
    try { return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: cod || 'BRL', maximumFractionDigits: 2 }).format(Number(v) || 0); }
    catch (e) { return (cod || 'BRL') + ' ' + formatarQuantidadeInv(v); }
}

function ativoPorId(id) { return fin.ativos.find(function(a) { return a.id === Number(id); }); }

function novoIdUnicoInv(lista, reservados) {
    const existentes = (lista || []).map(function(x) { return Number(x.id) || 0; }).concat(reservados || []);
    const minimo = existentes.reduce(function(maior, valor) { return Math.max(maior, Number(valor) || 0); }, 0) + 1;
    let id;
    do { id = Math.max(novoId(), minimo); } while (existentes.indexOf(id) >= 0);
    return id;
}

function ehFundoInvestimento(ativo) { return !!ativo && ativo.tipo === 'fundo'; }

function exigeCotasInteiras(ativo) {
    return ativo && ativo.moeda === 'BRL' && ['acao', 'fii', 'etf'].indexOf(ativo.tipo) >= 0;
}

function calcularQuantidadePeloValor(valor, preco, ativo) {
    const bruta = valor / preco;
    if (!isFinite(bruta) || !(bruta > 0)) return 0;
    const casas = exigeCotasInteiras(ativo) ? 0 : 8;
    const escala = Math.pow(10, casas);
    return Math.floor((bruta + 0.000000001) * escala) / escala;
}

function atualizarPreviaOperacao() {
    const previa = $inv('previsaoQuantidade'), ativo = ativoPorId($inv('operacaoAtivo').value);
    const tipo = $inv('operacaoTipo').value, modo = $inv('operacaoModo').value;
    const primeiroValor = Number($inv('operacaoQuantidade').value), preco = Number($inv('operacaoPreco').value);
    if (tipo === 'provento' || ehFundoInvestimento(ativo) || !(primeiroValor > 0) || !(preco > 0) || !isFinite(primeiroValor) || !isFinite(preco)) {
        previa.textContent = ''; previa.style.display = 'none'; return;
    }
    const moeda = ativo ? ativo.moeda : 'BRL';
    if (modo === 'valor') {
        const quantidade = ativo ? calcularQuantidadePeloValor(primeiroValor, preco, ativo) : primeiroValor / preco;
        if (!(quantidade > 0) || !isFinite(quantidade)) {
            previa.textContent = 'Esse valor não alcança o preço de uma unidade inteira. Aumente o total informado.';
        } else {
            const brutoCalculado = quantidade * preco;
            const restante = Math.max(0, primeiroValor - brutoCalculado);
            previa.textContent = (ehFundoInvestimento(ativo) ? 'Cotas calculadas: ' : 'Quantidade calculada: ') + formatarQuantidadeInv(quantidade) + (ehFundoInvestimento(ativo) ? ' cota(s) · valor bruto: ' : ' unidade(s) · valor bruto: ') + formatarMoedaInv(brutoCalculado, moeda) +
                (restante >= 0.005 ? ' · não utilizado: ' + formatarMoedaInv(restante, moeda) : '') +
                (exigeCotasInteiras(ativo) ? ' · cotas inteiras para este ativo.' : '');
        }
    } else {
        previa.textContent = 'Valor bruto estimado: ' + formatarMoedaInv(primeiroValor * preco, moeda) + '.';
    }
    previa.style.display = 'block';
}

function mostrarCamposRendaFixa() {
    $inv('camposRendaFixa').style.display = $inv('ativoTipo').value === 'renda-fixa' ? 'grid' : 'none';
    $inv('camposFundo').style.display = $inv('ativoTipo').value === 'fundo' ? 'grid' : 'none';
    mostrarCamposPosicaoInicial();
}

function mostrarCamposPosicaoInicial() {
    const jaTenho = $inv('ativoJaTenho') && $inv('ativoJaTenho').checked;
    const moeda = $inv('ativoMoeda').value || 'BRL';
    const estrangeiro = moeda !== 'BRL';
    $inv('camposPosicaoInicial').hidden = !jaTenho;
    $inv('campoAtivoCambioInicial').hidden = !jaTenho || !estrangeiro;
    $inv('ativoQtdInicial').required = !!jaTenho;
    $inv('ativoCustoInicial').required = !!jaTenho;
    $inv('ativoCotacaoInicial').required = !!jaTenho && estrangeiro;
    $inv('ativoCambioInicial').required = !!jaTenho && estrangeiro;
    const fundo = $inv('ativoTipo').value === 'fundo';
    document.querySelector('label[for="ativoQtdInicial"] .field-label').textContent = fundo ? 'Saldo atual do fundo (R$)' : 'Quantidade atual';
    document.querySelector('label[for="ativoQtdInicial"] small').textContent = fundo ? 'Quanto o fundo vale hoje, já com o rendimento.' : 'Cotas, ações ou unidades que você já possui.';
    $inv('campoAtivoCotacaoInicial') && ($inv('campoAtivoCotacaoInicial').hidden = fundo);
    $inv('labelAtivoCotacaoInicial').textContent = 'Cotação atual (' + moeda + ')';
    $inv('ativoCotacaoInicial').placeholder = estrangeiro ? 'Obrigatória em ' + moeda : 'Opcional em R$';
    $inv('ajudaAtivoCotacaoInicial').textContent = estrangeiro
        ? 'Preço de 1 unidade em ' + moeda + ' hoje.'
        : 'Se deixar em branco em BRL, usa o custo médio.';
    $inv('labelAtivoCambioInicial').textContent = 'Câmbio atual (1 ' + moeda + ' em R$)';
}

function obterPosicaoAntesDaOperacao(ativo, operacao) {
    const anteriores = fin.operacoesInvestimento.filter(function(o) {
        return o.ativoId === ativo.id && (String(o.data) < operacao.data || (String(o.data) === operacao.data && o.id < operacao.id));
    });
    return calcularPosicaoAtivo(ativo, anteriores);
}

function mostrarCamposOperacao(preservarCambio) {
    const tipo = $inv('operacaoTipo').value;
    const provento = tipo === 'provento';
    const modo = $inv('operacaoModo').value;
    const ativo = ativoPorId($inv('operacaoAtivo').value);
    const moeda = ativo ? ativo.moeda : 'moeda do ativo';
    const fundo = ehFundoInvestimento(ativo);
    const opcoesTipo = $inv('operacaoTipo').options;
    opcoesTipo[0].textContent = fundo ? 'Investir (aporte)' : 'Compra';
    opcoesTipo[1].textContent = fundo ? 'Resgatar' : 'Venda';
    opcoesTipo[2].textContent = fundo ? 'Rendimento/distribuição recebido' : 'Dividendo/provento recebido';
    const opcoesModo = $inv('operacaoModo').options;
    opcoesModo[0].textContent = 'Pela quantidade de cotas';
    opcoesModo[1].textContent = 'Pelo valor total';
    const destinoReinvestimento = provento && $inv('operacaoDestinoDividendo').value === 'reinvestir';
    const mostrarCambio = !!ativo && ativo.moeda !== 'BRL';
    const alvo = ativoPorId($inv('dividendoAtivoDestino').value);
    const mostrarCambioDestino = !!alvo && alvo.moeda !== 'BRL';
    $inv('campoModoOperacao').style.display = provento || fundo ? 'none' : '';
    $inv('campoQuantidade').style.display = provento ? 'none' : '';
    $inv('campoPreco').style.display = provento || fundo ? 'none' : '';
    $inv('campoProvento').style.display = provento ? '' : 'none';
    $inv('operacaoQuantidade').required = !provento;
    $inv('operacaoPreco').required = !provento && !fundo;
    $inv('operacaoProvento').required = provento;
    $inv('labelAtivoOperacao').textContent = provento ? '1. Ativo que pagou' : '1. Ativo';
    $inv('ajudaAtivoOperacao').textContent = provento ? 'Escolha o fundo imobiliário, ação ou fundo que pagou o dividendo.' : 'Cadastre o ativo na seção acima antes de lançar uma operação.';
    $inv('labelValorProvento').textContent = '3. Valor do dividendo/provento';
    $inv('ajudaValorProvento').textContent = 'Informe o valor total recebido deste ativo, não o valor por cota.';
    $inv('labelQuantidade').textContent = fundo
        ? '3. ' + (tipo === 'venda' ? 'Valor do resgate (R$)' : 'Valor do investimento (R$)')
        : modo === 'valor'
        ? '4. Valor total' + (ativo ? ' (' + ativo.moeda + ')' : '')
        : '4. Quantidade de cotas/unidades';
    $inv('operacaoQuantidade').placeholder = modo === 'valor' ? 'Ex.: 500' : 'Ex.: 10';
    $inv('ajudaQuantidade').textContent = fundo
        ? 'Fundo de investimento não usa cota aqui: informe só o valor ' + (tipo === 'venda' ? 'resgatado. Pode resgatar o saldo todo, incluindo o rendimento.' : 'investido (aporte).') + (Number(ativo.rendimentoCDI) > 0 ? ' Este fundo rende ' + formatarQuantidadeInv(ativo.rendimentoCDI) + '% do CDI.' : '')
        : modo === 'valor'
        ? 'Informe o total bruto na moeda do ativo. O aplicativo divide pelo preço unitário e calcula as cotas; custos em reais são lançados separadamente.' + (exigeCotasInteiras(ativo) ? ' Para este tipo de ativo, o cálculo usa cotas inteiras.' : ' Para este ativo, o cálculo aceita até 8 casas decimais.')
        : 'Número de ações, cotas ou unidades compradas/vendidas. Ativos internacionais podem usar frações de até 8 casas decimais.';
    $inv('labelPreco') && ($inv('labelPreco').textContent = '5. Preço por unidade');
    $inv('operacaoPreco').placeholder = 'Preço por unidade (' + moeda + ')';
    $inv('operacaoProvento').placeholder = 'Valor do provento (' + moeda + ')';
    $inv('campoCambio').style.display = mostrarCambio ? '' : 'none';
    $inv('labelCambioOperacao').textContent = provento ? '4. Câmbio para reais' : '6. Câmbio para reais';
    const numeroTaxas = provento ? 4 + (mostrarCambio ? 1 : 0) : fundo ? 4 : 6 + (mostrarCambio ? 1 : 0);
    $inv('labelTaxasOperacao').textContent = numeroTaxas + (provento ? '. Retenções/taxas (R$)' : '. Custos da operação (R$)');
    $inv('ajudaTaxasOperacao').textContent = provento
        ? 'Informe retenções ou taxas descontadas do pagamento; use 0 se não houve.'
        : fundo ? 'Taxas ou imposto retido neste ' + (tipo === 'venda' ? 'resgate' : 'investimento') + '; use 0 se não houve.'
        : 'Corretagem e taxas cobradas nesta compra/venda. Não inclua imposto de renda aqui.';
    const numeroDestino = numeroTaxas + 1;
    $inv('labelDestinoDividendo').textContent = numeroDestino + '. Destino do dividendo';
    $inv('ajudaDestinoDividendo').textContent = $inv('operacaoDestinoDividendo').value === 'outro'
        ? 'O valor será registrado como rendimento e como uso/despesa; não aumenta o saldo da conta corrente.'
        : $inv('operacaoDestinoDividendo').value === 'reinvestir'
            ? 'O aplicativo registra o recebimento e a compra vinculada do ativo escolhido.'
            : 'O valor líquido será somado ao saldo da conta corrente.';
    const numeroAtivoDestino = numeroDestino + 1;
    $inv('labelAtivoDestino').textContent = numeroAtivoDestino + '. Ativo comprado com o dividendo';
    $inv('labelPrecoDestino').textContent = (numeroAtivoDestino + 1) + '. Preço por unidade' + (alvo ? ' (' + alvo.moeda + ')' : ' no reinvestimento');
    $inv('labelCambioDestino').textContent = (numeroAtivoDestino + 2) + '. Câmbio' + (alvo && alvo.moeda !== 'BRL' ? ' (' + alvo.moeda + ' para R$)' : ' do ativo de destino');
    const numeroTaxasDestino = numeroAtivoDestino + 2 + (mostrarCambioDestino ? 1 : 0);
    $inv('labelTaxasDestino').textContent = numeroTaxasDestino + '. Custos do reinvestimento (R$)';
    const numeroData = provento
        ? (destinoReinvestimento ? numeroTaxasDestino + 1 : numeroDestino + 1)
        : fundo ? 5 : 7 + (mostrarCambio ? 1 : 0);
    $inv('labelDataOperacao').textContent = numeroData + (provento ? '. Data do recebimento' : '. Data da operação');
    $inv('ajudaDataOperacao').textContent = provento ? 'Dia em que o dividendo foi pago.' : fundo ? 'Dia em que o ' + (tipo === 'venda' ? 'resgate' : 'investimento') + ' aconteceu.' : 'Dia em que a compra ou venda aconteceu.';
    $inv('labelObsOperacao').textContent = (numeroData + 1) + '. Observação';
    $inv('operacaoObs').placeholder = provento && $inv('operacaoDestinoDividendo').value === 'outro'
        ? 'Opcional: descreva onde usou o dividendo' : 'Opcional: corretora, nota ou comentário';
    $inv('btnRegistrarOperacao').textContent = provento
        ? $inv('operacaoDestinoDividendo').value === 'reinvestir' ? '＋ Registrar dividendo e reinvestimento'
            : $inv('operacaoDestinoDividendo').value === 'outro' ? '＋ Registrar dividendo e outro uso' : '＋ Registrar dividendo na conta corrente'
        : fundo ? '＋ Registrar ' + (tipo === 'venda' ? 'resgate' : 'investimento') + ($inv('operacaoSemCaixa').checked ? ' apenas na carteira' : ' no caixa e na carteira')
        : ($inv('operacaoSemCaixa').checked ? '＋ Registrar apenas na carteira' : '＋ Registrar no caixa e na carteira');
    $inv('campoOperacaoSemCaixa').hidden = provento;
    if (!preservarCambio) {
        if (ativo) {
            $inv('operacaoCambio').value = ativo.moeda === 'BRL' ? '1' : (Number(ativo.cotacaoAtual) > 0 ? String(ativo.cambioAtual || '') : '');
            $inv('operacaoCambio').disabled = ativo.moeda === 'BRL';
            $inv('operacaoCambio').placeholder = ativo.moeda === 'BRL' ? 'Câmbio BRL = 1' : 'Câmbio: 1 ' + ativo.moeda + ' = R$';
            $inv('ajudaCambio').textContent = ativo.moeda === 'BRL'
                ? 'O ativo está em reais; o aplicativo usa câmbio 1 automaticamente.'
                : 'Informe quantos reais valem 1 ' + ativo.moeda + '. Exemplo: se US$ 1 = R$ 5,20, digite 5,20.';
        } else {
            $inv('operacaoCambio').disabled = false;
            $inv('operacaoCambio').value = '1';
            $inv('operacaoCambio').placeholder = 'Câmbio: 1 unidade = R$';
            $inv('ajudaCambio').textContent = 'Selecione um ativo para ver como preencher o câmbio.';
        }
    }
    mostrarCamposDestinoDividendo();
    atualizarPreviaOperacao();
}

function feedbackOperacao(texto, tipo) {
    const el = $inv('operacaoFeedback');
    el.textContent = texto || '';
    el.className = 'form-feedback' + (tipo ? ' ' + tipo : '');
    return false;
}

function atualizarSeletorAtivos() {
    const campo = $inv('operacaoAtivo'), atual = campo.value;
    campo.innerHTML = '<option value="">Escolha um ativo</option>';
    fin.ativos.slice().sort(function(a, b) { return a.nome.localeCompare(b.nome); }).forEach(function(a) {
        const opt = document.createElement('option'); opt.value = String(a.id); opt.textContent = (a.ticker ? a.ticker + ' — ' : '') + a.nome + ' (' + a.moeda + ')'; campo.appendChild(opt);
    });
    if (fin.ativos.some(function(a) { return String(a.id) === atual; })) campo.value = atual;
    mostrarCamposOperacao();
}

function atualizarSeletorAtivoDestino() {
    const campo = $inv('dividendoAtivoDestino'), atual = campo.value;
    campo.innerHTML = '<option value="">Escolha o ativo de destino</option>';
    fin.ativos.slice().sort(function(a, b) { return a.nome.localeCompare(b.nome); }).forEach(function(a) {
        const opt = document.createElement('option'); opt.value = String(a.id); opt.textContent = (a.ticker ? a.ticker + ' — ' : '') + a.nome + ' (' + a.moeda + ')'; campo.appendChild(opt);
    });
    if (fin.ativos.some(function(a) { return String(a.id) === atual; })) campo.value = atual;
}

function mostrarCamposDestinoDividendo() {
    const provento = $inv('operacaoTipo').value === 'provento';
    const reinvestir = provento && $inv('operacaoDestinoDividendo').value === 'reinvestir';
    $inv('campoDestinoDividendo').style.display = provento ? '' : 'none';
    $inv('camposReinvestDividendo').style.display = reinvestir ? 'grid' : 'none';
    $inv('dividendoAtivoDestino').required = reinvestir;
    $inv('dividendoPrecoDestino').required = reinvestir;
    $inv('dividendoTaxasDestino').required = reinvestir;
    const alvo = ativoPorId($inv('dividendoAtivoDestino').value);
    const mostrarCambio = !!alvo && alvo.moeda !== 'BRL';
    $inv('campoCambioDestino').style.display = reinvestir && mostrarCambio ? '' : 'none';
    $inv('dividendoCambioDestino').required = reinvestir && mostrarCambio;
    $inv('dividendoCambioDestino').disabled = false;
    $inv('dividendoPrecoDestino').placeholder = alvo ? 'Preço em ' + alvo.moeda : 'Preço na moeda do ativo';
    $inv('ajudaCambioDestino').textContent = alvo && alvo.moeda === 'BRL'
        ? 'O ativo está em reais; o câmbio de destino é 1 automaticamente.'
        : alvo ? 'Informe quantos reais valem 1 ' + alvo.moeda + '.' : 'Reais por unidade da moeda do ativo. Para BRL, use 1.';
    atualizarPreviaReinvestDividendo();
}

function atualizarPreviaReinvestDividendo() {
    const previa = $inv('previsaoReinvestDividendo');
    if ($inv('operacaoTipo').value !== 'provento' || $inv('operacaoDestinoDividendo').value !== 'reinvestir') {
        previa.textContent = ''; previa.style.display = 'none'; return;
    }
    const pagador = ativoPorId($inv('operacaoAtivo').value), alvo = ativoPorId($inv('dividendoAtivoDestino').value);
    const valor = Number($inv('operacaoProvento').value), cambioOrigem = pagador && pagador.moeda === 'BRL' ? 1 : Number($inv('operacaoCambio').value);
    const taxasOrigem = Number($inv('operacaoTaxas').value || 0), preco = Number($inv('dividendoPrecoDestino').value);
    const cambioDestino = alvo && alvo.moeda === 'BRL' ? 1 : Number($inv('dividendoCambioDestino').value);
    const taxasDestino = Number($inv('dividendoTaxasDestino').value || 0);
    if (!pagador || !alvo || !(valor > 0) || !(cambioOrigem > 0) || !(preco > 0) || !(cambioDestino > 0) ||
        ![valor, cambioOrigem, taxasOrigem, preco, cambioDestino, taxasDestino].every(isFinite) || taxasOrigem < 0 || taxasDestino < 0) {
        previa.textContent = ''; previa.style.display = 'none'; return;
    }
    const liquido = r2(valor * cambioOrigem - taxasOrigem), disponivel = liquido - taxasDestino;
    if (!(disponivel > 0)) {
        previa.textContent = 'O valor líquido do dividendo precisa cobrir os custos do reinvestimento.';
        previa.style.display = 'block'; return;
    }
    const quantidade = calcularQuantidadePeloValor(disponivel / cambioDestino, preco, alvo);
    if (!(quantidade > 0)) {
        previa.textContent = 'O valor disponível não compra uma unidade negociável do ativo de destino.';
        previa.style.display = 'block'; return;
    }
    const gastoCompra = r2(quantidade * preco * cambioDestino + taxasDestino), sobra = r2(Math.max(0, liquido - gastoCompra));
    previa.textContent = 'Serão compradas ' + formatarQuantidadeInv(quantidade) + ' unidade(s) de ' + (alvo.ticker || alvo.nome) +
        ' · usado: ' + dinheiro(gastoCompra) + (sobra > 0 ? ' · saldo restante na conta: ' + dinheiro(sobra) : '');
    previa.style.display = 'block';
}

function corResultadoInv(v) { return Number(v) >= 0 ? 'positivo' : 'negativo'; }

function renderAlocacaoInv() {
    const c = $inv('invAlocacao'), grupos = {};
    fin.ativos.forEach(function(a) {
        const p = calcularPosicaoAtivo(a), classe = ROTULOS_ATIVOS[a.tipo] || 'Outro';
        if (p.valorAtual > 0) grupos[classe] = (grupos[classe] || 0) + p.valorAtual;
    });
    if (Number(fin.investimentos) > 0) grupos['Patrimônio inicial (sem detalhamento)'] = Number(fin.investimentos);
    if (totalCaixinhas() > 0) grupos.Reservas = (grupos.Reservas || 0) + totalCaixinhas();
    const itens = Object.keys(grupos).map(function(nome) { return { nome: nome, valor: grupos[nome] }; }).sort(function(a, b) { return b.valor - a.valor; });
    const total = itens.reduce(function(s, x) { return s + x.valor; }, 0);
    c.innerHTML = '';
    if (!itens.length) { c.innerHTML = '<p class="empty-state">Cadastre seus ativos para ver a distribuição da carteira.</p>'; return; }
    itens.forEach(function(x, i) {
        const percentual = total > 0 ? x.valor / total * 100 : 0;
        const row = document.createElement('div'); row.className = 'allocation-row';
        row.innerHTML = '<div class="allocation-meta"><span><i class="allocation-dot dot-' + (i % 5) + '"></i>' + esc(x.nome) + '</span><strong>' + esc(dinheiro(x.valor)) + '</strong></div>' +
            '<div class="allocation-track"><span class="allocation-fill fill-' + (i % 5) + '" style="width:' + Math.max(0, Math.min(100, percentual)) + '%"></span></div>' +
            '<small>' + percentual.toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + '% da carteira detalhada</small>';
        c.appendChild(row);
    });
}

function renderAtivosInv() {
    const c = $inv('listaAtivos'), posicoes = fin.ativos.map(function(a) { return { ativo: a, posicao: calcularPosicaoAtivo(a) }; });
    $inv('invPosicoesCount').textContent = posicoes.filter(function(x) { return x.posicao.quantidade > 0; }).length + ' posições';
    c.innerHTML = '';
    if (!posicoes.length) { c.innerHTML = '<p class="empty-state">Nenhum ativo cadastrado ainda. Comece adicionando uma ação, fundo, título ou criptoativo.</p>'; return; }
    posicoes.sort(function(a, b) { return b.posicao.valorAtual - a.posicao.valorAtual || a.ativo.nome.localeCompare(b.ativo.nome); }).forEach(function(item) {
        const a = item.ativo, p = item.posicao, card = document.createElement('article');
        card.id = 'ativo-' + a.id;
        card.className = 'asset-card';
        const identificacao = (a.ticker ? '<strong class="asset-ticker">' + esc(a.ticker) + '</strong>' : '') + '<h3>' + esc(a.nome) + '</h3>';
        const cotacao = a.moeda === 'BRL' ? formatarMoedaInv(a.cotacaoAtual, 'BRL') : formatarMoedaInv(a.cotacaoAtual, a.moeda) + ' × R$ ' + formatarQuantidadeInv(a.cambioAtual);
        const temOperacoesAtivo = fin.operacoesInvestimento.some(function(o) { return o.ativoId === a.id; });
        const valorNaMoedaAtivo = p.quantidade * Number(a.cotacaoAtual || 0);
        const valorMoedaAtivo = a.moeda !== 'BRL' ? '<div><small>Valor atual em ' + esc(a.moeda) + '</small><strong>' + esc(formatarMoedaInv(valorNaMoedaAtivo, a.moeda)) + '</strong></div>' : '';
        const atualizado = a.atualizadoEm ? 'Atualizado em ' + esc(a.atualizadoEm.split('-').reverse().join('/')) : 'Cotação ainda não informada';
        const termosRendaFixa = a.tipo === 'renda-fixa' && (a.indexador || a.taxaAnual || a.vencimento) ? '<div class="asset-terms">' + (a.indexador ? '<span>' + esc(a.indexador) + '</span>' : '') + (Number(a.taxaAnual) > 0 ? '<span>' + esc(formatarQuantidadeInv(a.taxaAnual)) + '% a.a.</span>' : '') + (a.vencimento ? '<span>Vence em ' + esc(a.vencimento.split('-').reverse().join('/')) + '</span>' : '') + '</div>' : '';
        const badgeInicial = a.posicaoInicial && Number(a.posicaoInicial.quantidade) > 0
            ? '<div class="asset-initial-badge">Posição inicial (sem caixa): ' + (ehFundoInvestimento(a) ? 'saldo ' + esc(dinheiro(a.posicaoInicial.quantidade)) + ' · aplicado ' + esc(dinheiro(a.posicaoInicial.custoTotal)) : esc(formatarQuantidadeInv(a.posicaoInicial.quantidade)) + ' un. · ' + esc(dinheiro(a.posicaoInicial.custoTotal))) + '</div>' : '';
        const badgeCDI = ehFundoInvestimento(a) && Number(a.rendimentoCDI) > 0
            ? '<div class="asset-terms"><span>Rende ' + esc(formatarQuantidadeInv(a.rendimentoCDI)) + '% do CDI</span></div>' : '';
        const metricas = ehFundoInvestimento(a)
            ? '<div class="asset-metrics"><div><small>Saldo atual</small><strong>' + esc(dinheiro(p.valorAtual)) + '</strong></div>' +
              '<div><small>Total aplicado</small><strong>' + esc(dinheiro(p.custoTotal)) + '</strong></div>' +
              '<div><small>Rendimento acumulado</small><strong class="' + corResultadoInv(p.resultadoNaoRealizado) + '">' + esc(dinheiro(p.resultadoNaoRealizado)) + '</strong></div></div>'
            : '<div class="asset-metrics"><div><small>Quantidade</small><strong>' + formatarQuantidadeInv(p.quantidade) + '</strong></div><div><small>Valor atual em R$</small><strong>' + esc(dinheiro(p.valorAtual)) + '</strong></div>' + valorMoedaAtivo +
              '<div><small>Custo médio / unidade</small><strong>' + esc(dinheiro(p.custoMedio)) + '</strong></div><div><small>Resultado aberto</small><strong class="' + corResultadoInv(p.resultadoNaoRealizado) + '">' + esc(dinheiro(p.resultadoNaoRealizado)) + '</strong></div></div>';
        card.innerHTML = '<div class="asset-main"><div class="asset-heading"><div>' + identificacao + '</div><span class="asset-type">' + esc(ROTULOS_ATIVOS[a.tipo] || 'Outro') + ' · ' + esc(a.moeda) + '</span></div>' + termosRendaFixa + badgeCDI + badgeInicial +
            metricas +
            '<div class="asset-footer"><span>' + (ehFundoInvestimento(a) ? 'Saldo informado por você' : esc(cotacao)) + ' <small>· ' + atualizado + '</small></span><div><button type="button" class="btn-small" onclick="atualizarCotacaoAtivo(' + a.id + ')">' + (ehFundoInvestimento(a) ? 'Atualizar saldo' : 'Atualizar cotação') + '</button>' +
            (temOperacoesAtivo ? '' : '<button type="button" class="btn-small btn-delete-asset" onclick="removerAtivoInv(' + a.id + ')">Excluir</button>') + '</div></div>' +
            (p.inconsistente ? '<p class="inline-error">As operações deste ativo não fecham: confira a ordem das compras e vendas.</p>' : '') + '</div>';
        c.appendChild(card);
    });
}

function nomeOperacaoInv(o, ativo) {
    const nome = ativo ? (ativo.ticker || ativo.nome) : 'Ativo removido';
    if (o.tipo === 'compra') return ehFundoInvestimento(ativo) ? 'Investimento em ' + nome : 'Compra de ' + nome;
    if (o.tipo === 'venda') return ehFundoInvestimento(ativo) ? 'Resgate de ' + nome : 'Venda de ' + nome;
    return 'Dividendo/provento de ' + nome;
}

function renderOperacoesInv() {
    const c = $inv('listaOperacoesInv'), lista = fin.operacoesInvestimento.slice().sort(function(a, b) { return String(b.data).localeCompare(String(a.data)) || b.id - a.id; });
    c.innerHTML = '';
    if (!lista.length) { c.innerHTML = '<p class="empty-state">As compras, vendas e distribuições registradas aparecerão aqui.</p>'; return; }
    lista.slice(0, 30).forEach(function(o) {
        const ativo = ativoPorId(o.ativoId), row = document.createElement('div'); row.id = 'operacao-' + o.id; row.className = 'operation-row';
        const quantidade = o.tipo === 'provento' ? 'Valor recebido: ' + esc(formatarMoedaInv(o.valor, ativo ? ativo.moeda : 'BRL')) : ehFundoInvestimento(ativo) ? esc(dinheiro(o.quantidade)) : esc(formatarQuantidadeInv(o.quantidade)) + ' un. × ' + esc(formatarMoedaInv(o.preco, ativo ? ativo.moeda : 'BRL'));
        let extra = '';
        if (o.tipo === 'venda') {
            const resultado = calcularResultadoVenda(o);
            extra = '<span class="operation-result ' + corResultadoInv(resultado) + '">' + (resultado >= 0 ? 'Lucro ' : 'Prejuízo ') + esc(dinheiro(Math.abs(resultado))) + '</span>';
        }
        else if (o.tipo === 'compra') extra = o.vinculadoCaixa === false
            ? '<span class="operation-result">Sem impacto na conta corrente</span>'
            : '<span class="operation-result">Transferência: − ' + esc(dinheiro(Math.abs(o.valorCaixa))) + '</span>';
        else {
            const liquido = Number(o.valorLiquido === undefined ? o.valorCaixa : o.valorLiquido);
            const ativoDestino = ativoPorId(o.reinvestimentoAtivoId);
            const destino = o.destino === 'reinvestir' ? 'Reinvestido em ' + (ativoDestino ? (ativoDestino.ticker || ativoDestino.nome) : 'outro ativo')
                : o.destino === 'outro' ? 'Usado em outra coisa' : 'Transferido para a conta corrente';
            extra = '<span class="operation-result ' + (o.vinculadoCaixa === false ? '' : 'positivo') + '">Dividendo: ' + (o.vinculadoCaixa === false ? '' : '+ ') + esc(dinheiro(liquido)) + ' · ' + esc(destino) + (o.vinculadoCaixa === false ? ' · sem impacto no caixa' : '') + '</span>';
        }
        const data = String(o.data).split('-').reverse().join('/');
        row.innerHTML = '<div class="operation-icon ' + esc(o.tipo) + '">' + (o.tipo === 'compra' ? '↘' : (o.tipo === 'venda' ? '↗' : '＋')) + '</div><div class="operation-description"><strong>' + esc(nomeOperacaoInv(o, ativo)) + '</strong><small>' + esc(data) + ' · ' + quantidade + (o.observacao ? ' · ' + esc(o.observacao) : '') + '</small></div><div class="operation-values">' + extra + '<button type="button" class="btn-delete" onclick="removerOperacaoInv(' + o.id + ')" aria-label="Excluir operação">×</button></div>';
        c.appendChild(row);
    });
    if (lista.length > 30) { const p = document.createElement('p'); p.className = 'empty-state'; p.textContent = 'Mostrando as 30 operações mais recentes.'; c.appendChild(p); }
}

function renderInvestimentos() {
    if (!$inv('aba-investimentos')) return;
    const ativos = fin.ativos.map(function(a) { return { ativo: a, posicao: calcularPosicaoAtivo(a) }; });
    const abertas = ativos.filter(function(x) { return x.posicao.quantidade > 0; });
    const custo = abertas.reduce(function(s, x) { return s + x.posicao.custoTotal; }, 0);
    const realizado = fin.operacoesInvestimento.reduce(function(s, o) {
        if (o.tipo === 'venda') return s + calcularResultadoVenda(o);
        if (o.tipo === 'provento') return s + Number(o.valorLiquido === undefined ? o.valorCaixa : o.valorLiquido);
        return s;
    }, 0);
    const naoRealizado = abertas.reduce(function(s, x) { return s + x.posicao.resultadoNaoRealizado; }, 0);
    const mesAtual = resultadoInvestimentos(chaveMes(new Date()));
    $inv('invValorAtual').textContent = dinheiro(totalCarteiraInvestimentos());
    $inv('invCusto').textContent = dinheiro(custo + Number(fin.investimentos || 0) + totalCaixinhas());
    $inv('invNaoRealizado').textContent = dinheiro(naoRealizado);
    $inv('invNaoRealizado').className = corResultadoInv(naoRealizado);
    $inv('invRealizado').textContent = dinheiro(realizado);
    $inv('invRealizado').className = corResultadoInv(realizado);
    $inv('invResultadoMes').textContent = 'Neste mês: ' + dinheiro(mesAtual);
    $inv('invQtdAtivos').textContent = abertas.length + (abertas.length === 1 ? ' posição aberta' : ' posições abertas') + ' · ' + fin.ativos.length + ' ativo(s) detalhado(s)' + (Number(fin.investimentos) > 0 ? ' · inclui saldo inicial' : '');
    renderAlocacaoInv(); renderAtivosInv(); renderOperacoesInv(); atualizarSeletorAtivos(); atualizarSeletorAtivoDestino(); mostrarCamposDestinoDividendo(); renderCx();
    if (typeof aplicarPrivacidadeFinancas === 'function') aplicarPrivacidadeFinancas();
}

$inv('formAtivo').addEventListener('submit', function(e) {
    e.preventDefault();
    const nome = $inv('ativoNome').value.trim(), ticker = $inv('ativoTicker').value.trim().toUpperCase();
    if (!nome) return nrskToast('Informe o nome do ativo.', 'aviso');
    if (ticker && !/^[A-Z0-9.^_-]{1,20}$/.test(ticker)) return nrskToast('Use um código de ativo válido, sem espaços.', 'erro');
    if (fin.ativos.some(function(a) { return ticker && a.ticker === ticker; })) return nrskToast('Esse código já está cadastrado.', 'aviso');
    const moeda = $inv('ativoMoeda').value;
    const tipo = $inv('ativoTipo').value;
    const jaTenho = $inv('ativoJaTenho').checked;
    const ativo = { id: novoId(), nome: nome, ticker: ticker, tipo: tipo, moeda: moeda, cotacaoAtual: 0, cambioAtual: 1, atualizadoEm: '' };
    if (tipo === 'fundo') {
        ativo.rendimentoCDI = $inv('ativoRendimentoCDI').value === '' ? 0 : Number($inv('ativoRendimentoCDI').value);
        if (!isFinite(ativo.rendimentoCDI) || ativo.rendimentoCDI < 0) return nrskToast('Informe o rendimento em % do CDI (ex.: 110) ou deixe em branco.', 'erro');
        ativo.cotacaoAtual = 1;
    }
    if (tipo === 'renda-fixa') {
        ativo.indexador = $inv('ativoIndexador').value;
        ativo.taxaAnual = $inv('ativoTaxa').value === '' ? 0 : Number($inv('ativoTaxa').value);
        ativo.vencimento = $inv('ativoVencimento').value;
        if (!isFinite(ativo.taxaAnual) || ativo.taxaAnual < 0) return nrskToast('Informe uma taxa anual válida.', 'erro');
    }
    if (jaTenho) {
        const qtdInicial = Number($inv('ativoQtdInicial').value);
        const custoInicial = r2(Number($inv('ativoCustoInicial').value));
        const cotacaoTxt = $inv('ativoCotacaoInicial').value.trim();
        if (!isFinite(qtdInicial) || !(qtdInicial > 0)) return nrskToast(tipo === 'fundo' ? 'Informe o saldo atual do fundo, maior que zero.' : 'Informe uma quantidade inicial maior que zero.', 'erro');
        if (!isFinite(custoInicial) || !(custoInicial > 0)) return nrskToast('Informe o total aplicado (R$) maior que zero.', 'erro');
        let cotacaoInicial = cotacaoTxt === '' ? 0 : Number(cotacaoTxt);
        let cambioInicial = 1;
        if (moeda !== 'BRL') {
            cambioInicial = Number($inv('ativoCambioInicial').value);
            if (!isFinite(cotacaoInicial) || !(cotacaoInicial > 0)) return nrskToast('Informe a cotação atual em ' + moeda + '.', 'erro');
            if (!isFinite(cambioInicial) || !(cambioInicial > 0)) return nrskToast('Informe o câmbio atual em reais para 1 ' + moeda + '.', 'erro');
        } else if (cotacaoTxt === '') {
            cotacaoInicial = Math.round((custoInicial / qtdInicial) * 1000000) / 1000000;
        } else if (!isFinite(cotacaoInicial) || cotacaoInicial < 0) {
            return nrskToast('Informe uma cotação atual válida.', 'erro');
        }
        ativo.posicaoInicial = { quantidade: r8(qtdInicial), custoTotal: custoInicial };
        if (tipo === 'fundo') { ativo.saldoAtualFundo = r2(qtdInicial); ativo.cotacaoAtual = 1; }
        else ativo.cotacaoAtual = cotacaoInicial;
        ativo.cambioAtual = cambioInicial;
        ativo.atualizadoEm = hojeISO();
    }
    const snapshotAnterior = JSON.stringify(fin);
    fin.ativos.push(ativo);
    try { salvarFin(); } catch (err) { fin = JSON.parse(snapshotAnterior); return nrskToast('Não foi possível salvar o ativo. Confira o espaço de armazenamento.', 'erro'); }
    e.target.reset(); $inv('ativoMoeda').value = 'BRL'; mostrarCamposRendaFixa(); mostrarCamposPosicaoInicial(); renderTudo(); $inv('operacaoAtivo').value = String(ativo.id); mostrarCamposOperacao();
    const statusAtivo = $inv('statusCadastroAtivo');
    statusAtivo.textContent = jaTenho
        ? 'Ativo e posição inicial salvos sem alterar a conta corrente.'
        : 'Ativo cadastrado e salvo. Agora selecione-o em “Registrar operação” para informar compras e vendas.';
    statusAtivo.hidden = false;
    const cardAtivo = document.getElementById('ativo-' + ativo.id);
    if (cardAtivo) cardAtivo.scrollIntoView({ behavior: 'smooth', block: 'center' });
});

$inv('formOperacaoInv').addEventListener('submit', function(e) {
    e.preventDefault();
    const ativo = ativoPorId($inv('operacaoAtivo').value), tipo = $inv('operacaoTipo').value, modo = $inv('operacaoModo').value;
    if (!ativo) return feedbackOperacao('Nenhum ativo cadastrado. Use “Cadastrar ativo” acima e depois selecione-o aqui.', 'erro');
    const data = $inv('operacaoData').value || hojeISO(), taxasInformadas = Number($inv('operacaoTaxas').value || 0);
    if (!isFinite(taxasInformadas) || taxasInformadas < 0) return feedbackOperacao('Informe custos/taxas em reais iguais ou maiores que zero.', 'erro');
    const taxas = r2(taxasInformadas);
    const cambio = ativo.moeda === 'BRL' ? 1 : Number($inv('operacaoCambio').value);
    if (!(cambio > 0) || !isFinite(cambio)) return feedbackOperacao('Informe o valor em reais de 1 unidade da moeda do ativo.', 'erro');
    const id = novoIdUnicoInv(fin.operacoesInvestimento), observacao = $inv('operacaoObs').value.trim();
    const semCaixa = tipo !== 'provento' && $inv('operacaoSemCaixa').checked;
    let precoOperacao = 0;
    let operacaoReinvestimento = null, gastoDividendo = null;
    const operacao = { id: id, ativoId: ativo.id, tipo: tipo, data: data, cambio: cambio, taxas: taxas, valorCaixa: 0, observacao: observacao };
    if (semCaixa) operacao.vinculadoCaixa = false;
    if (tipo === 'provento') {
        const valor = Number($inv('operacaoProvento').value);
        const liquido = r2(valor * cambio - taxas);
        if (!isFinite(valor) || !(valor > 0) || !isFinite(liquido) || !(liquido > 0)) return feedbackOperacao('O provento líquido precisa ser maior que zero. Confira o valor e os custos.', 'erro');
        const destino = $inv('operacaoDestinoDividendo').value;
        if (['caixa', 'outro', 'reinvestir'].indexOf(destino) < 0) return feedbackOperacao('Escolha o destino do dividendo.', 'erro');
        operacao.valor = r2(valor); operacao.valorLiquido = liquido; operacao.destino = destino;
        operacao.valorCaixa = destino === 'outro' ? 0 : liquido;
        if (destino === 'outro') {
            gastoDividendo = { id: novoIdUnicoInv(fin.gastos), desc: 'Uso de dividendo de ' + (ativo.ticker || ativo.nome), valor: liquido, data: data, categoria: 'Uso de dividendos', origem: 'investimento', operacaoId: id };
        }
        if (destino === 'reinvestir') {
            const alvo = ativoPorId($inv('dividendoAtivoDestino').value);
            if (!alvo) return feedbackOperacao('Escolha o ativo em que o dividendo foi reinvestido.', 'erro');
            const precoDestino = Number($inv('dividendoPrecoDestino').value);
            const cambioDestino = alvo.moeda === 'BRL' ? 1 : Number($inv('dividendoCambioDestino').value);
            const taxasDestinoInformadas = Number($inv('dividendoTaxasDestino').value || 0);
            if (!(precoDestino > 0) || !isFinite(precoDestino) || !(cambioDestino > 0) || !isFinite(cambioDestino) || !isFinite(taxasDestinoInformadas) || taxasDestinoInformadas < 0)
                return feedbackOperacao('Confira o preço, o câmbio e os custos do reinvestimento.', 'erro');
            const taxasDestino = r2(taxasDestinoInformadas), disponivel = liquido - taxasDestino;
            if (!(disponivel > 0)) return feedbackOperacao('O dividendo líquido precisa cobrir os custos da compra reinvestida.', 'erro');
            const quantidadeDestino = calcularQuantidadePeloValor(disponivel / cambioDestino, precoDestino, alvo);
            if (!(quantidadeDestino > 0) || !isFinite(quantidadeDestino)) return feedbackOperacao('O valor disponível não compra uma unidade negociável do ativo escolhido.', 'erro');
            const idReinvestimento = novoIdUnicoInv(fin.operacoesInvestimento, [id]);
            operacao.reinvestimentoAtivoId = alvo.id; operacao.reinvestimentoOperacaoId = idReinvestimento;
            operacaoReinvestimento = {
                id: idReinvestimento, ativoId: alvo.id, tipo: 'compra', data: data, cambio: cambioDestino, taxas: taxasDestino,
                quantidade: quantidadeDestino, preco: precoDestino,
                valorCaixa: -r2(quantidadeDestino * precoDestino * cambioDestino + taxasDestino),
                observacao: 'Reinvestimento do dividendo de ' + (ativo.ticker || ativo.nome), origemDividendoId: id
            };
        }
    } else {
        const fundo = ehFundoInvestimento(ativo);
        const informado = Number($inv('operacaoQuantidade').value), preco = fundo ? 1 : Number($inv('operacaoPreco').value);
        if (!isFinite(informado) || !isFinite(preco) || !(informado > 0) || !(preco > 0)) return feedbackOperacao(fundo
            ? 'Informe o valor ' + (tipo === 'venda' ? 'resgatado' : 'investido') + ', maior que zero.'
            : (modo === 'valor' ? 'Informe um valor total e um preço por unidade maiores que zero.' : 'Informe uma quantidade e um preço por unidade maiores que zero.'), 'erro');
        const quantidade = fundo ? r2(informado) : modo === 'valor' ? calcularQuantidadePeloValor(informado, preco, ativo) : informado;
        if (!isFinite(quantidade) || !(quantidade > 0)) return feedbackOperacao('O valor informado não compra uma unidade negociável. Aumente o total ou confira o preço.', 'erro');
        operacao.quantidade = quantidade; operacao.preco = preco; precoOperacao = preco;
        if (tipo === 'compra') operacao.valorCaixa = semCaixa ? 0 : -r2(quantidade * preco * cambio + taxas);
        else {
            const antes = obterPosicaoAntesDaOperacao(ativo, operacao);
            if (antes.inconsistente || (!fundo && quantidade > antes.quantidade + 0.00000001)) return feedbackOperacao('A quantidade vendida excede a posição disponível nessa data. Confira as compras e as datas.', 'erro');
            if (fundo && ativo.saldoAtualFundo !== undefined && quantidade > Number(ativo.saldoAtualFundo) + 0.004) return feedbackOperacao('O resgate é maior que o saldo atual do fundo (' + dinheiro(ativo.saldoAtualFundo) + '). Atualize o saldo do fundo antes, se ele rendeu.', 'erro');
            const liquido = quantidade * preco * cambio - taxas;
            if (!(liquido > 0)) return feedbackOperacao(fundo ? 'O valor líquido do resgate precisa ser maior que zero. Confira o valor e os custos.' : 'O valor líquido da venda precisa ser maior que zero. Confira preço e custos.', 'erro');
            operacao.valorCaixa = semCaixa ? 0 : r2(liquido);
            operacao.resultado = r2(liquido - antes.custoMedio * quantidade);
        }
    }
    if (!isFinite(operacao.valorCaixa) || (operacao.resultado !== undefined && !isFinite(operacao.resultado)) || (operacaoReinvestimento && !isFinite(operacaoReinvestimento.valorCaixa))) return feedbackOperacao('Os valores excedem o limite de cálculo suportado. Confira preço, câmbio e custos.', 'erro');
    const simulacao = calcularPosicaoAtivo(ativo, fin.operacoesInvestimento.concat([operacao]));
    if (simulacao.inconsistente) return feedbackOperacao('Essa operação deixaria a posição negativa. Confira as datas e as quantidades.', 'erro');
    if (operacaoReinvestimento) {
        const alvo = ativoPorId(operacaoReinvestimento.ativoId);
        if (calcularPosicaoAtivo(alvo, fin.operacoesInvestimento.concat([operacao, operacaoReinvestimento])).inconsistente) return feedbackOperacao('Não foi possível validar a posição do ativo reinvestido.', 'erro');
    }
    const snapshotAnterior = JSON.stringify(fin);
    try {
        fin.operacoesInvestimento.push(operacao);
        if (operacaoReinvestimento) fin.operacoesInvestimento.push(operacaoReinvestimento);
        const descricao = nomeOperacaoInv(operacao, ativo) + (tipo === 'provento' ? '' : ehFundoInvestimento(ativo) ? ' · ' + dinheiro(operacao.quantidade) : ' · ' + formatarQuantidadeInv(operacao.quantidade) + ' un.');
        if (ehFundoInvestimento(ativo) && tipo !== 'provento') {
            const saldoAnterior = ativo.saldoAtualFundo !== undefined ? Number(ativo.saldoAtualFundo) : calcularPosicaoAtivo(ativo, fin.operacoesInvestimento.filter(function(o) { return o.id !== operacao.id; })).valorAtual;
            ativo.saldoAtualFundo = Math.max(0, r2(saldoAnterior + (tipo === 'compra' ? operacao.quantidade : -operacao.quantidade)));
            ativo.cotacaoAtual = 1; ativo.atualizadoEm = data;
        }
        const quando = quandoDaData(data);
        fin.saldo = r2(fin.saldo + (semCaixa ? 0 : operacao.valorCaixa) + (operacaoReinvestimento ? operacaoReinvestimento.valorCaixa : 0));
        if (tipo === 'provento') {
            fin.entradas.push({ id: id, desc: descricao, valor: operacao.valorLiquido, data: data, forma: 'Dividendo/provento', origem: 'investimento', operacaoId: id });
            addHist('entrada', descricao, operacao.valorLiquido, 'Dividendo/provento', 'inv-provento-' + id, quando);
            if (gastoDividendo) {
                fin.gastos.push(gastoDividendo);
                addHist('saida', gastoDividendo.desc, gastoDividendo.valor, gastoDividendo.categoria, 'gasto-' + gastoDividendo.id, quando);
            }
            if (operacaoReinvestimento) {
                const alvo = ativoPorId(operacaoReinvestimento.ativoId);
                const descricaoReinvestimento = nomeOperacaoInv(operacaoReinvestimento, alvo) + ' · ' + formatarQuantidadeInv(operacaoReinvestimento.quantidade) + ' un.';
                addHist('transferencia', descricaoReinvestimento, Math.abs(operacaoReinvestimento.valorCaixa), 'Reinvestimento de dividendos', 'inv-' + operacaoReinvestimento.id, quando);
                if (!Number(alvo.cotacaoAtual)) {
                    alvo.cotacaoAtual = operacaoReinvestimento.preco; alvo.cambioAtual = operacaoReinvestimento.cambio; alvo.atualizadoEm = data;
                }
            }
        } else if (!semCaixa) {
            addHist('transferencia', descricao, Math.abs(operacao.valorCaixa), 'Investimentos', 'inv-' + id, quando);
        }
        if (tipo === 'compra' && !Number(ativo.cotacaoAtual)) {
            ativo.cotacaoAtual = precoOperacao; ativo.cambioAtual = cambio; ativo.atualizadoEm = data;
        }
        salvarFin();
    } catch (err) {
        fin = JSON.parse(snapshotAnterior); renderTudo();
        return feedbackOperacao('Não foi possível gravar a operação. Os dados anteriores foram preservados; confira o espaço de armazenamento e tente novamente.', 'erro');
    }
    e.target.reset(); $inv('operacaoData').value = hojeISO(); $inv('operacaoTaxas').value = '0'; atualizarSeletorAtivos(); $inv('operacaoAtivo').value = String(ativo.id); mostrarCamposOperacao(); renderTudo();
    feedbackOperacao(semCaixa
        ? nomeOperacaoInv(operacao, ativo) + ' salva apenas na carteira. A conta corrente não foi alterada.'
        : nomeOperacaoInv(operacao, ativo) + ' salva. O saldo da conta e a carteira foram atualizados.', 'sucesso');
    const registroSalvo = document.getElementById('operacao-' + operacao.id);
    if (registroSalvo) registroSalvo.scrollIntoView({ behavior: 'smooth', block: 'center' });
});

async function atualizarCotacaoAtivo(id) {
    const ativo = ativoPorId(id); if (!ativo) return;
    if (ehFundoInvestimento(ativo)) {
        const posicao = calcularPosicaoAtivo(ativo);
        const res = await nrskDialogCampos({
            titulo: 'Atualizar saldo — ' + ativo.nome,
            mensagem: 'Informe quanto o fundo vale hoje, já com o rendimento' + (Number(ativo.rendimentoCDI) > 0 ? ' (' + formatarQuantidadeInv(ativo.rendimentoCDI) + '% do CDI)' : '') + '. Total aplicado: ' + dinheiro(posicao.custoTotal) + '.',
            okTexto: 'Salvar saldo',
            campos: [
                { nome: 'saldo', label: 'Saldo atual do fundo (R$)', tipo: 'number', step: '0.01', min: '0', placeholder: '0,00', valorInicial: posicao.valorAtual || '' },
                { nome: 'cdi', label: 'Rendimento (% do CDI, opcional)', tipo: 'number', step: '0.01', min: '0', placeholder: 'Ex.: 110', valorInicial: ativo.rendimentoCDI || '' }
            ]
        });
        if (!res) return;
        const saldo = Number(String(res.saldo).replace(',', '.'));
        const cdi = res.cdi === '' ? 0 : Number(String(res.cdi).replace(',', '.'));
        if (!isFinite(saldo) || saldo < 0) return nrskToast('Saldo inválido.', 'erro');
        if (!isFinite(cdi) || cdi < 0) return nrskToast('Rendimento em % do CDI inválido.', 'erro');
        ativo.saldoAtualFundo = r2(saldo); ativo.rendimentoCDI = cdi; ativo.cotacaoAtual = 1; ativo.atualizadoEm = hojeISO();
        salvarFin(); renderTudo();
        nrskToast('Saldo de ' + ativo.nome + ' atualizado para ' + dinheiro(saldo) + '.', 'sucesso');
        return;
    }
    const campos = [{
        nome: 'preco',
        label: 'Cotação atual por unidade (' + ativo.moeda + ')',
        tipo: 'number',
        step: 'any',
        min: '0',
        placeholder: '0,00',
        valorInicial: ativo.cotacaoAtual || ''
    }];
    if (ativo.moeda !== 'BRL') {
        campos.push({
            nome: 'cambio',
            label: 'Câmbio (quantos reais valem 1 ' + ativo.moeda + ')',
            tipo: 'number',
            step: 'any',
            min: '0.000001',
            placeholder: 'Ex.: 5,20',
            valorInicial: ativo.cambioAtual || ''
        });
    }
    const res = await nrskDialogCampos({
        titulo: 'Atualizar cotação — ' + (ativo.ticker || ativo.nome),
        mensagem: 'Informe o valor atual para recalcular a carteira.',
        okTexto: 'Salvar cotação',
        campos: campos
    });
    if (!res) return;
    const preco = Number(String(res.preco).replace(',', '.'));
    if (!isFinite(preco) || preco < 0) return nrskToast('Cotação inválida.', 'erro');
    let cambio = 1;
    if (ativo.moeda !== 'BRL') {
        cambio = Number(String(res.cambio).replace(',', '.'));
        if (!isFinite(cambio) || cambio <= 0) return nrskToast('Taxa de câmbio inválida.', 'erro');
    }
    ativo.cotacaoAtual = r2(preco); ativo.cambioAtual = cambio; ativo.atualizadoEm = hojeISO(); salvarFin(); renderTudo();
    nrskToast('Cotação de ' + (ativo.ticker || ativo.nome) + ' atualizada.', 'sucesso');
}

async function removerAtivoInv(id) {
    const ativo = ativoPorId(id); if (!ativo) return;
    if (fin.operacoesInvestimento.some(function(o) { return o.ativoId === ativo.id; })) return nrskToast('Não é possível excluir um ativo com operações registradas.', 'aviso');
    if (!(await nrskConfirmar('Excluir o ativo "' + ativo.nome + '"?', { titulo: 'Excluir ativo', okTexto: 'Excluir', perigo: true }))) return;
    fin.ativos = fin.ativos.filter(function(a) { return a.id !== ativo.id; }); salvarFin(); renderTudo();
    nrskToast('Ativo removido.', 'sucesso');
}

async function removerOperacaoInv(id) {
    let operacao = fin.operacoesInvestimento.find(function(o) { return o.id === id; }); if (!operacao) return;
    if (operacao.origemDividendoId !== undefined) {
        const idOrigem = operacao.origemDividendoId;
        operacao = fin.operacoesInvestimento.find(function(o) { return o.id === idOrigem && o.tipo === 'provento'; }) || operacao;
    }
    const relacionadas = [operacao];
    if (operacao.reinvestimentoOperacaoId) {
        const compra = fin.operacoesInvestimento.find(function(o) { return o.id === operacao.reinvestimentoOperacaoId; });
        if (compra) relacionadas.push(compra);
    }
    const ids = new Set(relacionadas.map(function(o) { return o.id; }));
    const restantes = fin.operacoesInvestimento.filter(function(o) { return !ids.has(o.id); });
    if (fin.ativos.some(function(a) { return calcularPosicaoAtivo(a, restantes).inconsistente; })) return nrskToast('Exclua primeiro as vendas posteriores que dependem desta operação.', 'aviso');
    const confirma = operacao.reinvestimentoOperacaoId
        ? 'Excluir o dividendo e a compra reinvestida vinculada? Os lançamentos correspondentes serão revertidos.'
        : 'Excluir esta operação e reverter qualquer movimentação vinculada à conta corrente?';
    if (!(await nrskConfirmar(confirma, { titulo: 'Excluir operação', okTexto: 'Excluir', perigo: true }))) return;
    const snapshotAnterior = JSON.stringify(fin);
    try {
        fin.saldo = r2(fin.saldo - relacionadas.reduce(function(s, o) { return s + (o.vinculadoCaixa === false ? 0 : Number(o.valorCaixa)); }, 0));
        fin.operacoesInvestimento = restantes;
        fin.entradas = fin.entradas.filter(function(x) { return !ids.has(x.operacaoId) && !(ids.has(x.id) && x.origem === 'investimento'); });
        const gastosLigados = fin.gastos.filter(function(g) { return ids.has(g.operacaoId); });
        fin.gastos = fin.gastos.filter(function(g) { return !ids.has(g.operacaoId); });
        relacionadas.forEach(function(o) {
            removerHist(o.tipo === 'provento' ? 'inv-provento-' + o.id : 'inv-' + o.id);
            if (o.tipo === 'provento') removerHist('inv-provento-uso-' + o.id);
        });
        gastosLigados.forEach(function(g) { removerHist('gasto-' + g.id); });
        salvarFin();
    } catch (err) {
        fin = JSON.parse(snapshotAnterior); renderTudo();
        nrskToast('Não foi possível excluir a operação. Os dados foram preservados.', 'erro');
        return;
    }
    renderTudo();
    nrskToast('Operação excluída.', 'sucesso');
}

$inv('operacaoAtivo').addEventListener('change', function() {
    $inv('operacaoQuantidade').value = ''; $inv('operacaoPreco').value = ''; $inv('operacaoProvento').value = '';
    if (ehFundoInvestimento(ativoPorId($inv('operacaoAtivo').value))) $inv('operacaoModo').value = 'valor';
    mostrarCamposOperacao(); feedbackOperacao('');
});
$inv('operacaoTipo').addEventListener('change', function() { mostrarCamposOperacao(true); feedbackOperacao(''); });
$inv('operacaoSemCaixa').addEventListener('change', function() { mostrarCamposOperacao(true); feedbackOperacao(''); });
$inv('operacaoDestinoDividendo').addEventListener('change', function() { mostrarCamposOperacao(true); feedbackOperacao(''); });
$inv('dividendoAtivoDestino').addEventListener('change', function() {
    const alvo = ativoPorId($inv('dividendoAtivoDestino').value), pagador = ativoPorId($inv('operacaoAtivo').value);
    if (!alvo) {
        $inv('dividendoPrecoDestino').value = ''; $inv('dividendoCambioDestino').value = '1';
    } else {
        $inv('dividendoPrecoDestino').value = Number(alvo.cotacaoAtual) > 0 ? String(alvo.cotacaoAtual) : '';
        if (alvo.moeda === 'BRL') $inv('dividendoCambioDestino').value = '1';
        else if (pagador && pagador.moeda === alvo.moeda && Number($inv('operacaoCambio').value) > 0) $inv('dividendoCambioDestino').value = $inv('operacaoCambio').value;
        else $inv('dividendoCambioDestino').value = Number(alvo.cotacaoAtual) > 0 ? String(alvo.cambioAtual || '') : '';
    }
    mostrarCamposOperacao(true); feedbackOperacao('');
});
$inv('operacaoModo').addEventListener('change', function() {
    $inv('operacaoQuantidade').value = '';
    mostrarCamposOperacao(true); feedbackOperacao('');
});
$inv('formOperacaoInv').addEventListener('input', function() { atualizarPreviaOperacao(); atualizarPreviaReinvestDividendo(); feedbackOperacao(''); });
$inv('ativoTipo').addEventListener('change', mostrarCamposRendaFixa);
$inv('ativoJaTenho').addEventListener('change', mostrarCamposPosicaoInicial);
$inv('ativoMoeda').addEventListener('change', mostrarCamposPosicaoInicial);
$inv('btnInicioAtivoExistente').addEventListener('click', function() {
    alternarFormularioInvestimentos('ativo', true);
    $inv('ativoJaTenho').checked = true;
    mostrarCamposPosicaoInicial();
    $inv('camposCadastroAtivo').scrollIntoView({ behavior: 'smooth', block: 'center' });
    $inv('ativoNome').focus();
});
$inv('btnInicioCompraAntiga').addEventListener('click', function() {
    alternarFormularioInvestimentos('operacao', true);
    $inv('operacaoTipo').value = 'compra';
    $inv('operacaoSemCaixa').checked = true;
    mostrarCamposOperacao(true);
    $inv('camposOperacaoInv').scrollIntoView({ behavior: 'smooth', block: 'center' });
    $inv('operacaoAtivo').focus();
});
$inv('btnInicioReservaExistente').addEventListener('click', function() {
    const form = $inv('formCx');
    form.hidden = false;
    $inv('btnNovaCaixinha').setAttribute('aria-expanded', 'true');
    $inv('btnNovaCaixinha').textContent = '− Fechar formulário';
    $inv('cxJaTenho').checked = true;
    form.scrollIntoView({ behavior: 'smooth', block: 'center' });
    $inv('cxNome').focus();
});
$inv('formCx').addEventListener('submit', function(e) {
    e.preventDefault();
    const nome = $inv('cxNome').value.trim(), valor = r2(Number($inv('cxValor').value));
    const jaTenho = $inv('cxJaTenho') && $inv('cxJaTenho').checked;
    if (!nome || !isFinite(valor) || valor < 0) return nrskToast('Confira o nome e o valor da reserva.', 'erro');
    if (!jaTenho && valor > Number(fin.saldo)) return nrskToast('Saldo insuficiente. Se você já tinha esse valor guardado, marque “Já tenho esse valor guardado”.', 'aviso');
    const snapshotAnterior = JSON.stringify(fin), id = novoId();
    try {
        fin.caixinhas.push({ id: id, nome: nome, valor: r2(valor) });
        if (!jaTenho && valor > 0) {
            fin.saldo = r2(Number(fin.saldo) - valor);
            addHist('transferencia', 'Depósito inicial na caixinha: ' + nome, valor, 'Caixinha', 'cx-guardar-' + id + '-' + novoId());
        }
        salvarFin();
    } catch (err) {
        fin = JSON.parse(snapshotAnterior);
        return nrskToast('Não foi possível salvar a reserva. Nenhum valor foi alterado.', 'erro');
    }
    e.target.reset();
    $inv('formCx').hidden = true;
    $inv('btnNovaCaixinha').setAttribute('aria-expanded', 'false');
    $inv('btnNovaCaixinha').textContent = '＋ Adicionar nova caixinha';
    renderTudo();
});
$inv('btnNovaCaixinha').addEventListener('click', function() {
    const form = $inv('formCx'), abrir = form.hidden;
    form.hidden = !abrir;
    this.setAttribute('aria-expanded', String(abrir));
    this.textContent = abrir ? '− Fechar formulário' : '＋ Adicionar nova caixinha';
    if (abrir) $inv('cxNome').focus();
});

$inv('dataAtual').textContent = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' });
$inv('operacaoData').value = hojeISO();
mostrarCamposRendaFixa();
mostrarCamposPosicaoInicial();
atualizarSeletorAtivos();
atualizarSeletorAtivoDestino();
renderInvestimentos();
