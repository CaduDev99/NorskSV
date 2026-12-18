const $inv = function(id) { return document.getElementById(id); };
const ROTULOS_ATIVOS = { acao: 'Ação', fii: 'FII', etf: 'ETF', fundo: 'Fundo', 'renda-fixa': 'Renda fixa', cripto: 'Criptoativo', internacional: 'Internacional', outro: 'Outro' };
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
    if (tipo === 'provento' || !(primeiroValor > 0) || !(preco > 0) || !isFinite(primeiroValor) || !isFinite(preco)) {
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
            previa.textContent = 'Quantidade calculada: ' + formatarQuantidadeInv(quantidade) + ' unidade(s) · valor bruto: ' + formatarMoedaInv(brutoCalculado, moeda) +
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
    const destinoReinvestimento = provento && $inv('operacaoDestinoDividendo').value === 'reinvestir';
    const mostrarCambio = !!ativo && ativo.moeda !== 'BRL';
    const alvo = ativoPorId($inv('dividendoAtivoDestino').value);
    const mostrarCambioDestino = !!alvo && alvo.moeda !== 'BRL';
    $inv('campoModoOperacao').style.display = provento ? 'none' : '';
    $inv('campoQuantidade').style.display = provento ? 'none' : '';
    $inv('campoPreco').style.display = provento ? 'none' : '';
    $inv('campoProvento').style.display = provento ? '' : 'none';
    $inv('operacaoQuantidade').required = !provento;
    $inv('operacaoPreco').required = !provento;
    $inv('operacaoProvento').required = provento;
    $inv('labelAtivoOperacao').textContent = provento ? '1. Ativo que pagou' : '1. Ativo';
    $inv('ajudaAtivoOperacao').textContent = provento ? 'Escolha o fundo imobiliário, ação ou fundo que pagou o dividendo.' : 'Cadastre o ativo na seção acima antes de lançar uma operação.';
    $inv('labelValorProvento').textContent = '3. Valor do dividendo/provento';
    $inv('ajudaValorProvento').textContent = 'Informe o valor total recebido deste ativo, não o valor por cota.';
    $inv('labelQuantidade').textContent = modo === 'valor' ? '4. Valor total' + (ativo ? ' (' + ativo.moeda + ')' : '') : '4. Quantidade de cotas/unidades';
    $inv('operacaoQuantidade').placeholder = modo === 'valor' ? 'Ex.: 500' : 'Ex.: 10';
    $inv('ajudaQuantidade').textContent = modo === 'valor'
        ? 'Informe o total bruto na moeda do ativo. O aplicativo divide pelo preço unitário e calcula as cotas; custos em reais são lançados separadamente.' + (exigeCotasInteiras(ativo) ? ' Para este tipo de ativo, o cálculo usa cotas inteiras.' : ' Para este ativo, o cálculo aceita até 8 casas decimais.')
        : 'Número de ações, cotas ou unidades compradas/vendidas. Ativos internacionais podem usar frações de até 8 casas decimais.';
    $inv('operacaoPreco').placeholder = 'Preço por unidade (' + moeda + ')';
    $inv('operacaoProvento').placeholder = 'Valor do provento (' + moeda + ')';
    $inv('campoCambio').style.display = mostrarCambio ? '' : 'none';
    $inv('labelCambioOperacao').textContent = provento ? '4. Câmbio para reais' : '6. Câmbio para reais';
    const numeroTaxas = provento ? 4 + (mostrarCambio ? 1 : 0) : 6 + (mostrarCambio ? 1 : 0);
    $inv('labelTaxasOperacao').textContent = numeroTaxas + (provento ? '. Retenções/taxas (R$)' : '. Custos da operação (R$)');
    $inv('ajudaTaxasOperacao').textContent = provento
        ? 'Informe retenções ou taxas descontadas do pagamento; use 0 se não houve.'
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
        : 7 + (mostrarCambio ? 1 : 0);
    $inv('labelDataOperacao').textContent = numeroData + (provento ? '. Data do recebimento' : '. Data da operação');
    $inv('ajudaDataOperacao').textContent = provento ? 'Dia em que o dividendo foi pago.' : 'Dia em que a compra ou venda aconteceu.';
    $inv('labelObsOperacao').textContent = (numeroData + 1) + '. Observação';
    $inv('operacaoObs').placeholder = provento && $inv('operacaoDestinoDividendo').value === 'outro'
        ? 'Opcional: descreva onde usou o dividendo' : 'Opcional: corretora, nota ou comentário';
    $inv('btnRegistrarOperacao').textContent = provento
        ? $inv('operacaoDestinoDividendo').value === 'reinvestir' ? '＋ Registrar dividendo e reinvestimento'
            : $inv('operacaoDestinoDividendo').value === 'outro' ? '＋ Registrar dividendo e outro uso' : '＋ Registrar dividendo na conta corrente'
        : '＋ Registrar no caixa e na carteira';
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

function atualizarModoCadastroCarteira() {
    const importando = fin.modoCadastroCarteiraInicial === true;
    const posicoesIniciais = fin.ativos.filter(function(a) { return Number(a.posicaoInicial && a.posicaoInicial.quantidade) > 0; });
    const podeEditar = posicoesIniciais.length > 0 && fin.operacoesInvestimento.length === 0;
    const campos = $inv('camposPosicaoInicial');
    const slot = $inv('initialPortfolioFormSlot'), placeholder = $inv('assetFormPlaceholder');
    const entry = $inv('btnAbrirCadastroAtivo').closest('.finance-form-entry');
    if (campos) campos.hidden = !importando;
    $inv('btnModoCadastroCarteira').hidden = importando || podeEditar || fin.operacoesInvestimento.length > 0;
    $inv('btnEditarConfigInvestimentos').hidden = importando || !podeEditar;
    $inv('btnConcluirCadastroCarteira').hidden = !importando || posicoesIniciais.length === 0;
    $inv('secaoOperacoesInv').hidden = importando;
    if (importando) {
        slot.hidden = false; slot.appendChild(entry); slot.appendChild(campos);
    } else {
        slot.hidden = true;
        placeholder.parentNode.insertBefore(entry, placeholder.nextSibling);
        entry.parentNode.insertBefore(campos, entry.nextSibling);
    }
    $inv('tituloCadastroCarteira').textContent = importando ? 'Configuração de investimentos em andamento' : 'Configurar investimentos atuais';
    $inv('textoCadastroCarteira').textContent = importando
        ? 'Adicione e revise cada ativo que já possui. As posições não criam operações e não alteram sua conta. Você pode voltar à Visão geral e continuar depois; a carteira só será atualizada quando finalizar.'
        : fin.operacoesInvestimento.length > 0
            ? 'A carteira já tem operações registradas. Para preservar os saldos e o histórico, a configuração inicial foi encerrada.'
            : podeEditar
            ? 'As posições atuais continuam disponíveis para edição enquanto você não registrar novas operações. O total exibido é calculado pela quantidade e cotação de cada ativo.'
            : 'Cadastre os ativos e as quantidades que já possui. O valor total da carteira será calculado com as cotações informadas; nada será descontado da conta corrente.';
    const status = $inv('statusCadastroCarteira');
    status.hidden = !importando;
    status.textContent = importando
        ? posicoesIniciais.length + ' posição(ões) com quantidade cadastrada. ' + (posicoesIniciais.length ? 'Você pode continuar editando ou finalizar.' : 'Use “Adicionar posição existente” abaixo para cadastrar seus ativos.')
        : '';
    $inv('btnAbrirCadastroAtivo').textContent = importando ? '＋ Adicionar posição existente' : '＋ Cadastrar novo ativo';
}

function atualizarMoedaPosicaoInicial() {
    const moeda = $inv('ativoMoeda').value || 'BRL';
    const campos = $inv('camposPosicaoInicial').querySelectorAll('.field-wrap .field-label');
    campos[1].textContent = 'Preço médio de compra por unidade (' + moeda + ')';
    campos[2].textContent = 'Cotação atual por unidade (' + moeda + ')';
    campos[3].parentElement.style.display = moeda === 'BRL' ? 'none' : '';
    if (moeda === 'BRL') $inv('ativoCambioInicial').value = '1';
}
$inv('ativoMoeda').addEventListener('change', atualizarMoedaPosicaoInicial);

$inv('btnModoCadastroCarteira').addEventListener('click', function() {
    iniciarConfiguracaoInvestimentos();
});
$inv('btnEditarConfigInvestimentos').addEventListener('click', iniciarConfiguracaoInvestimentos);
$inv('btnVoltarVisaoGeral').addEventListener('click', function() { abrirAba('geral'); });

function iniciarConfiguracaoInvestimentos() {
    if (fin.operacoesInvestimento.length) return alert('Há operações financeiras registradas na carteira. Não é seguro reabrir o ponto de partida porque isso poderia alterar cálculos e histórico já usados.');
    fin.modoCadastroCarteiraInicial = true;
    try { salvarFin(); } catch (err) { fin.modoCadastroCarteiraInicial = false; return alert('Não foi possível abrir a configuração de investimentos.'); }
    atualizarModoCadastroCarteira(); renderTudo();
    alternarFormularioInvestimentos('ativo', true);
    document.getElementById('cadastroCarteiraInicial').scrollIntoView({ behavior: 'smooth', block: 'center' });
}

$inv('btnConcluirCadastroCarteira').addEventListener('click', function() {
    const qtd = fin.ativos.filter(function(a) { return Number(a.posicaoInicial && a.posicaoInicial.quantidade) > 0; }).length;
    if (qtd === 0) return alert('Adicione pelo menos uma posição com quantidade antes de finalizar.');
    const ajusteAnterior = Number(fin.investimentos) > 0 ? ' O valor genérico de investimentos que estava salvo (' + dinheiro(fin.investimentos) + ') será zerado para não duplicar as posições detalhadas.' : '';
    if (!confirm('Concluir o cadastro com ' + qtd + ' posição(ões)? A carteira passará a mostrar a soma das cotações atuais cadastradas. O saldo da conta corrente e o histórico não serão alterados.' + ajusteAnterior + ' Compras, vendas e proventos que você lançar daqui em diante serão vinculados ao caixa.')) return;
    const anterior = { modo: fin.modoCadastroCarteiraInicial, investimentos: fin.investimentos };
    fin.modoCadastroCarteiraInicial = false;
    fin.investimentos = 0;
    try { salvarFin(); }
    catch (err) {
        fin.modoCadastroCarteiraInicial = anterior.modo; fin.investimentos = anterior.investimentos;
        return alert('Não foi possível concluir. O cadastro e os valores anteriores foram mantidos.');
    }
    atualizarModoCadastroCarteira(); renderTudo();
    $inv('statusCadastroCarteira').textContent = 'Cadastro inicial concluído. A carteira foi somada sem alterar o caixa nem criar histórico.';
    $inv('statusCadastroCarteira').hidden = false;
});
atualizarModoCadastroCarteira(); atualizarMoedaPosicaoInicial();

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
        card.className = 'asset-card';
        const identificacao = (a.ticker ? '<strong class="asset-ticker">' + esc(a.ticker) + '</strong>' : '') + '<h3>' + esc(a.nome) + '</h3>';
        const cotacao = a.moeda === 'BRL' ? formatarMoedaInv(a.cotacaoAtual, 'BRL') : formatarMoedaInv(a.cotacaoAtual, a.moeda) + ' × R$ ' + formatarQuantidadeInv(a.cambioAtual);
        const temOperacoesAtivo = fin.operacoesInvestimento.some(function(o) { return o.ativoId === a.id; });
        const acaoEditarInicial = fin.modoCadastroCarteiraInicial && !temOperacoesAtivo ? '<button type="button" class="btn-small" onclick="editarPosicaoInicial(' + a.id + ')">Editar valores</button>' : '';
        const valorNaMoedaAtivo = p.quantidade * Number(a.cotacaoAtual || 0);
        const valorMoedaAtivo = a.moeda !== 'BRL' ? '<div><small>Valor atual em ' + esc(a.moeda) + '</small><strong>' + esc(formatarMoedaInv(valorNaMoedaAtivo, a.moeda)) + '</strong></div>' : '';
        const atualizado = a.atualizadoEm ? 'Atualizado em ' + esc(a.atualizadoEm.split('-').reverse().join('/')) : 'Cotação ainda não informada';
        const termosRendaFixa = a.tipo === 'renda-fixa' && (a.indexador || a.taxaAnual || a.vencimento) ? '<div class="asset-terms">' + (a.indexador ? '<span>' + esc(a.indexador) + '</span>' : '') + (Number(a.taxaAnual) > 0 ? '<span>' + esc(formatarQuantidadeInv(a.taxaAnual)) + '% a.a.</span>' : '') + (a.vencimento ? '<span>Vence em ' + esc(a.vencimento.split('-').reverse().join('/')) + '</span>' : '') + '</div>' : '';
        card.innerHTML = '<div class="asset-main"><div class="asset-heading"><div>' + identificacao + '</div><span class="asset-type">' + esc(ROTULOS_ATIVOS[a.tipo] || 'Outro') + ' · ' + esc(a.moeda) + '</span></div>' + termosRendaFixa +
            '<div class="asset-metrics"><div><small>Quantidade</small><strong>' + formatarQuantidadeInv(p.quantidade) + '</strong></div><div><small>Valor atual em R$</small><strong>' + esc(dinheiro(p.valorAtual)) + '</strong></div>' + valorMoedaAtivo +
            '<div><small>Custo médio / unidade</small><strong>' + esc(dinheiro(p.custoMedio)) + '</strong></div><div><small>Resultado aberto</small><strong class="' + corResultadoInv(p.resultadoNaoRealizado) + '">' + esc(dinheiro(p.resultadoNaoRealizado)) + '</strong></div></div>' +
            '<div class="asset-footer"><span>' + esc(cotacao) + ' <small>· ' + atualizado + '</small></span><div>' + acaoEditarInicial + '<button type="button" class="btn-small" onclick="atualizarCotacaoAtivo(' + a.id + ')">Atualizar cotação</button>' +
            (temOperacoesAtivo ? '' : '<button type="button" class="btn-small btn-delete-asset" onclick="removerAtivoInv(' + a.id + ')">Excluir</button>') + '</div></div>' +
            (p.inconsistente ? '<p class="inline-error">As operações deste ativo não fecham: confira a ordem das compras e vendas.</p>' : '') + '</div>';
        c.appendChild(card);
    });
}

function nomeOperacaoInv(o, ativo) {
    const nome = ativo ? (ativo.ticker || ativo.nome) : 'Ativo removido';
    if (o.tipo === 'compra') return 'Compra de ' + nome;
    if (o.tipo === 'venda') return 'Venda de ' + nome;
    return 'Dividendo/provento de ' + nome;
}

function renderOperacoesInv() {
    const c = $inv('listaOperacoesInv'), lista = fin.operacoesInvestimento.slice().sort(function(a, b) { return String(b.data).localeCompare(String(a.data)) || b.id - a.id; });
    c.innerHTML = '';
    if (!lista.length) { c.innerHTML = '<p class="empty-state">As compras, vendas e distribuições registradas aparecerão aqui.</p>'; return; }
    lista.slice(0, 30).forEach(function(o) {
        const ativo = ativoPorId(o.ativoId), row = document.createElement('div'); row.className = 'operation-row';
        const quantidade = o.tipo === 'provento' ? 'Valor recebido: ' + esc(formatarMoedaInv(o.valor, ativo ? ativo.moeda : 'BRL')) : esc(formatarQuantidadeInv(o.quantidade)) + ' un. × ' + esc(formatarMoedaInv(o.preco, ativo ? ativo.moeda : 'BRL'));
        let extra = '';
        if (o.tipo === 'venda') {
            const resultado = calcularResultadoVenda(o);
            extra = '<span class="operation-result ' + corResultadoInv(resultado) + '">' + (resultado >= 0 ? 'Lucro ' : 'Prejuízo ') + esc(dinheiro(Math.abs(resultado))) + '</span>';
        }
        else if (o.tipo === 'compra') extra = '<span class="operation-result">Transferência: − ' + esc(dinheiro(Math.abs(o.valorCaixa))) + '</span>';
        else {
            const liquido = Number(o.valorLiquido === undefined ? o.valorCaixa : o.valorLiquido);
            const ativoDestino = ativoPorId(o.reinvestimentoAtivoId);
            const destino = o.destino === 'reinvestir' ? 'Reinvestido em ' + (ativoDestino ? (ativoDestino.ticker || ativoDestino.nome) : 'outro ativo')
                : o.destino === 'outro' ? 'Usado em outra coisa' : 'Transferido para a conta corrente';
            extra = '<span class="operation-result positivo">Dividendo: + ' + esc(dinheiro(liquido)) + ' · ' + esc(destino) + '</span>';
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
}

$inv('formAtivo').addEventListener('submit', function(e) {
    e.preventDefault();
    const nome = $inv('ativoNome').value.trim(), ticker = $inv('ativoTicker').value.trim().toUpperCase();
    if (!nome) return alert('Informe o nome do ativo.');
    if (ticker && !/^[A-Z0-9.^_-]{1,20}$/.test(ticker)) return alert('Use um código de ativo válido, sem espaços.');
    if (fin.ativos.some(function(a) { return ticker && a.ticker === ticker; })) return alert('Esse código já está cadastrado.');
    const moeda = $inv('ativoMoeda').value;
    const tipo = $inv('ativoTipo').value;
    const ativo = { id: novoId(), nome: nome, ticker: ticker, tipo: tipo, moeda: moeda, cotacaoAtual: 0, cambioAtual: 1, atualizadoEm: '' };
    const importando = fin.modoCadastroCarteiraInicial === true;
    if (importando) {
        const quantidade = Number($inv('ativoQuantidadeInicial').value || 0);
        const custoMedio = Number($inv('ativoCustoMedioInicial').value || 0);
        const cotacao = Number($inv('ativoCotacaoInicial').value || 0);
        const cambioInicial = moeda === 'BRL' ? 1 : Number($inv('ativoCambioInicial').value);
        if (!isFinite(quantidade) || quantidade < 0 || !isFinite(custoMedio) || custoMedio < 0 || !isFinite(cotacao) || cotacao < 0 || !(cambioInicial > 0) || !isFinite(cambioInicial))
            return alert('Confira quantidade, preço médio, cotação e câmbio da posição.');
        if (quantidade > 0 && (!(custoMedio > 0) || !(cotacao > 0))) return alert('Para cadastrar uma posição, informe a quantidade, o preço médio de compra e a cotação atual.');
        ativo.cotacaoAtual = cotacao; ativo.cambioAtual = cambioInicial; ativo.atualizadoEm = quantidade > 0 ? hojeISO() : '';
        ativo.posicaoInicial = { quantidade: quantidade, custoTotal: r2(quantidade * custoMedio * cambioInicial) };
    }
    if (tipo === 'renda-fixa') {
        ativo.indexador = $inv('ativoIndexador').value;
        ativo.taxaAnual = $inv('ativoTaxa').value === '' ? 0 : Number($inv('ativoTaxa').value);
        ativo.vencimento = $inv('ativoVencimento').value;
        if (!isFinite(ativo.taxaAnual) || ativo.taxaAnual < 0) return alert('Informe uma taxa anual válida.');
    }
    const snapshotAnterior = JSON.stringify(fin);
    fin.ativos.push(ativo);
    try { salvarFin(); } catch (err) { fin = JSON.parse(snapshotAnterior); return alert('Não foi possível salvar o ativo. Confira o espaço de armazenamento e tente novamente.'); }
    e.target.reset(); $inv('ativoMoeda').value = 'BRL'; $inv('ativoCambioInicial').value = '1'; atualizarMoedaPosicaoInicial(); mostrarCamposRendaFixa(); atualizarModoCadastroCarteira(); renderTudo(); $inv('operacaoAtivo').value = String(ativo.id); mostrarCamposOperacao();
    recolherFormularioInvestimentos('ativo', importando ? 'Posição adicionada à carteira inicial. O caixa e o histórico não foram alterados.' : 'Ativo cadastrado e selecionado para uma nova operação.');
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
    let precoOperacao = 0;
    let operacaoReinvestimento = null, gastoDividendo = null;
    const operacao = { id: id, ativoId: ativo.id, tipo: tipo, data: data, cambio: cambio, taxas: taxas, valorCaixa: 0, observacao: observacao };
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
        const informado = Number($inv('operacaoQuantidade').value), preco = Number($inv('operacaoPreco').value);
        if (!isFinite(informado) || !isFinite(preco) || !(informado > 0) || !(preco > 0)) return feedbackOperacao(modo === 'valor' ? 'Informe um valor total e um preço por unidade maiores que zero.' : 'Informe uma quantidade e um preço por unidade maiores que zero.', 'erro');
        const quantidade = modo === 'valor' ? calcularQuantidadePeloValor(informado, preco, ativo) : informado;
        if (!isFinite(quantidade) || !(quantidade > 0)) return feedbackOperacao('O valor informado não compra uma unidade negociável. Aumente o total ou confira o preço.', 'erro');
        operacao.quantidade = quantidade; operacao.preco = preco; precoOperacao = preco;
        if (tipo === 'compra') operacao.valorCaixa = -r2(quantidade * preco * cambio + taxas);
        else {
            const antes = obterPosicaoAntesDaOperacao(ativo, operacao);
            if (antes.inconsistente || quantidade > antes.quantidade + 0.00000001) return feedbackOperacao('A quantidade vendida excede a posição disponível nessa data. Confira as compras e as datas.', 'erro');
            const liquido = quantidade * preco * cambio - taxas;
            if (!(liquido > 0)) return feedbackOperacao('O valor líquido da venda precisa ser maior que zero. Confira preço e custos.', 'erro');
            operacao.valorCaixa = r2(liquido);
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
        fin.saldo = r2(fin.saldo + operacao.valorCaixa + (operacaoReinvestimento ? operacaoReinvestimento.valorCaixa : 0));
        const descricao = nomeOperacaoInv(operacao, ativo) + (tipo === 'provento' ? '' : ' · ' + formatarQuantidadeInv(operacao.quantidade) + ' un.');
        const quando = quandoDaData(data);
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
        } else {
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
    recolherFormularioInvestimentos('operacao', nomeOperacaoInv(operacao, ativo) + ' registrada. O saldo e a carteira foram atualizados.');
});

function atualizarCotacaoAtivo(id) {
    const ativo = ativoPorId(id); if (!ativo) return;
    const precoTxt = prompt('Informe a cotação atual por unidade em ' + ativo.moeda + ':', String(ativo.cotacaoAtual || ''));
    if (precoTxt === null) return;
    const preco = Number(String(precoTxt).replace(',', '.'));
    if (!isFinite(preco) || preco < 0) return alert('Cotação inválida.');
    let cambio = 1;
    if (ativo.moeda !== 'BRL') {
        const cambioTxt = prompt('Informe quantos reais valem 1 ' + ativo.moeda + ':', String(ativo.cambioAtual || ''));
        if (cambioTxt === null) return;
        cambio = Number(String(cambioTxt).replace(',', '.'));
        if (!isFinite(cambio) || cambio <= 0) return alert('Taxa de câmbio inválida.');
    }
    ativo.cotacaoAtual = r2(preco); ativo.cambioAtual = cambio; ativo.atualizadoEm = hojeISO(); salvarFin(); renderTudo();
}

function editarPosicaoInicial(id) {
    if (!fin.modoCadastroCarteiraInicial) return;
    const ativo = ativoPorId(id); if (!ativo || fin.operacoesInvestimento.some(function(o) { return o.ativoId === id; })) return;
    const posicao = ativo.posicaoInicial || { quantidade: 0, custoTotal: 0 };
    const quantidadeAtual = Number(posicao.quantidade) || 0;
    const cambioAtual = ativo.moeda === 'BRL' ? 1 : Number(ativo.cambioAtual) || 1;
    const precoMedioAtual = quantidadeAtual > 0 ? Number(posicao.custoTotal) / quantidadeAtual / cambioAtual : 0;
    const quantidadeTxt = prompt('Quantidade atual de ' + (ativo.ticker || ativo.nome) + ':', String(quantidadeAtual));
    if (quantidadeTxt === null) return;
    const quantidade = Number(quantidadeTxt.replace(',', '.'));
    const custoTxt = prompt('Preço médio de compra por unidade (' + ativo.moeda + '):', String(precoMedioAtual));
    if (custoTxt === null) return;
    const custoMedio = Number(custoTxt.replace(',', '.'));
    const cotacaoTxt = prompt('Cotação atual por unidade (' + ativo.moeda + '):', String(ativo.cotacaoAtual || ''));
    if (cotacaoTxt === null) return;
    const cotacao = Number(cotacaoTxt.replace(',', '.'));
    let cambio = 1;
    if (ativo.moeda !== 'BRL') {
        const cambioTxt = prompt('Câmbio atual: quantos reais valem 1 ' + ativo.moeda + '?', String(cambioAtual));
        if (cambioTxt === null) return;
        cambio = Number(cambioTxt.replace(',', '.'));
    }
    if (!isFinite(quantidade) || quantidade < 0 || !isFinite(custoMedio) || custoMedio < 0 || !isFinite(cotacao) || cotacao < 0 || !(cambio > 0) || !isFinite(cambio) || (quantidade > 0 && (!(custoMedio > 0) || !(cotacao > 0))))
        return alert('Confira quantidade, preço médio, cotação e câmbio. Para uma posição aberta, o preço médio e a cotação precisam ser maiores que zero.');
    const anterior = JSON.stringify(fin);
    ativo.posicaoInicial = { quantidade: quantidade, custoTotal: r2(quantidade * custoMedio * cambio) };
    ativo.cotacaoAtual = cotacao; ativo.cambioAtual = cambio; ativo.atualizadoEm = quantidade > 0 ? hojeISO() : '';
    try { salvarFin(); } catch (err) { fin = JSON.parse(anterior); return alert('Não foi possível salvar. Os valores anteriores foram mantidos.'); }
    atualizarModoCadastroCarteira(); renderTudo();
}

function removerAtivoInv(id) {
    const ativo = ativoPorId(id); if (!ativo) return;
    if (fin.operacoesInvestimento.some(function(o) { return o.ativoId === ativo.id; })) return alert('Não é possível excluir um ativo com operações registradas.');
    if (!confirm('Excluir o ativo "' + ativo.nome + '"?')) return;
    fin.ativos = fin.ativos.filter(function(a) { return a.id !== ativo.id; }); salvarFin(); renderTudo();
}

function removerOperacaoInv(id) {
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
    if (fin.ativos.some(function(a) { return calcularPosicaoAtivo(a, restantes).inconsistente; })) return alert('Exclua primeiro as vendas posteriores que dependem desta operação.');
    const confirma = operacao.reinvestimentoOperacaoId
        ? 'Excluir o dividendo e a compra reinvestida vinculada? O saldo e os lançamentos relacionados serão revertidos.'
        : 'Excluir esta operação e reverter a movimentação correspondente no saldo?';
    if (!confirm(confirma)) return;
    const snapshotAnterior = JSON.stringify(fin);
    try {
        fin.saldo = r2(fin.saldo - relacionadas.reduce(function(s, o) { return s + Number(o.valorCaixa); }, 0));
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
        alert('Não foi possível excluir a operação. Os dados foram preservados; tente novamente.');
        return;
    }
    renderTudo();
}

$inv('operacaoAtivo').addEventListener('change', function() {
    $inv('operacaoQuantidade').value = ''; $inv('operacaoPreco').value = ''; $inv('operacaoProvento').value = '';
    mostrarCamposOperacao(); feedbackOperacao('');
});
$inv('operacaoTipo').addEventListener('change', function() { mostrarCamposOperacao(true); feedbackOperacao(''); });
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
$inv('formCx').addEventListener('submit', function(e) {
    e.preventDefault();
    const nome = $inv('cxNome').value.trim(), valor = r2(Number($inv('cxValor').value));
    if (!nome || !isFinite(valor) || valor < 0) return alert('Confira o nome e o valor da reserva.');
    if (valor > Number(fin.saldo)) return alert('O saldo da conta corrente é insuficiente para o depósito inicial.');
    const snapshotAnterior = JSON.stringify(fin), id = novoId();
    try {
        fin.caixinhas.push({ id: id, nome: nome, valor: r2(valor) });
        if (valor > 0) {
            fin.saldo = r2(Number(fin.saldo) - valor);
            addHist('transferencia', 'Depósito inicial na caixinha: ' + nome, valor, 'Caixinha', 'cx-guardar-' + id + '-' + novoId());
        }
        salvarFin();
    } catch (err) {
        fin = JSON.parse(snapshotAnterior);
        return alert('Não foi possível salvar a reserva. Nenhum valor foi alterado. Confira o espaço de armazenamento e tente novamente.');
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
atualizarSeletorAtivos();
atualizarSeletorAtivoDestino();
renderInvestimentos();
