const btnSalvarBackup = document.getElementById('btnSalvarBackup');
const btnCompartilharBackup = document.getElementById('btnCompartilharBackup');
const btnRestaurarGeral = document.getElementById('btnRestaurarGeral');
const importGeralFile = document.getElementById('importGeralFile');

if (btnSalvarBackup) btnSalvarBackup.addEventListener('click', salvarBackupGeral);
if (btnCompartilharBackup) btnCompartilharBackup.addEventListener('click', compartilharBackupGeral);
if (btnRestaurarGeral && importGeralFile) btnRestaurarGeral.addEventListener('click', function() { importGeralFile.click(); });
if (importGeralFile) importGeralFile.addEventListener('change', importarBackupGeral);

function lerSeguro(chave, padrao, tipo) {
    try {
        const valor = JSON.parse(localStorage.getItem(chave));
        if (tipo === 'array' && Array.isArray(valor)) return valor;
        if (tipo === 'objeto' && valor && typeof valor === 'object' && !Array.isArray(valor)) return valor;
    } catch (e) {}
    return padrao;
}

function carregarResumos() {
    // 1. Resumo do Estoque
    const estoqueSalvo = lerSeguro('meuEstoqueCasa', [], 'array');
    const faltando = estoqueSalvo.filter(function(i) { return i.quantidade <= i.minimo; }).length;
    const badgeEstoque = document.getElementById('resumoEstoque');
    
    if (badgeEstoque) {
        badgeEstoque.classList.remove('badge-alert');
        if (estoqueSalvo.length === 0) {
            badgeEstoque.textContent = 'Nenhum item cadastrado';
        } else if (faltando > 0) {
            badgeEstoque.textContent = estoqueSalvo.length + ' itens • ' + faltando + ' precisando repor';
            badgeEstoque.classList.add('badge-alert');
        } else {
            badgeEstoque.textContent = estoqueSalvo.length + ' itens • Tudo em dia';
        }
    }

    // 2. Resumo do Mercado
    const listaMercado = lerSeguro('nrskListaMercado', [], 'array');
    const pendentes = listaMercado.filter(function(i) { return i.status === 'pendente'; }).length;
    const badgeMercado = document.getElementById('resumoMercado');
    
    if (badgeMercado) {
        if (listaMercado.length === 0) {
            badgeMercado.textContent = 'Lista vazia';
        } else {
            badgeMercado.textContent = pendentes + ' pendente(s) de ' + listaMercado.length + ' item(ns)';
        }
    }

    // 3. Resumo das Contas da Casa
    const contasSalvas = lerSeguro('nrskContasCasa', [], 'array');
    const contasPendentes = contasSalvas.filter(function(c) { return !c.paga; }).length;
    const badgeContas = document.getElementById('resumoContas');
    
    if (badgeContas) {
        badgeContas.classList.remove('badge-alert');
        if (contasSalvas.length === 0) {
            badgeContas.textContent = 'Nenhuma conta lançada';
        } else if (contasPendentes > 0) {
            badgeContas.textContent = contasPendentes + ' conta(s) pendente(s)';
            badgeContas.classList.add('badge-alert');
        } else {
            badgeContas.textContent = 'Tudo em dia';
        }
    }

    // 4. Resumo das Tarefas
    const tarefasSalvas = lerSeguro('nrskTarefasCasa', [], 'array');
    const tarefasPendentes = tarefasSalvas.filter(function(t) { return !t.feita; }).length;
    const badgeTarefas = document.getElementById('resumoTarefas');
    
    if (badgeTarefas) {
        badgeTarefas.classList.remove('badge-alert');
        if (tarefasSalvas.length === 0) {
            badgeTarefas.textContent = 'Nenhuma tarefa';
        } else if (tarefasPendentes > 0) {
            badgeTarefas.textContent = tarefasPendentes + ' tarefa(s) pendente(s)';
            badgeTarefas.classList.add('badge-alert');
        } else {
            badgeTarefas.textContent = 'Tudo concluído';
        }
    }
}

function carregarResumoFinancas() {
    const b = document.getElementById('resumoFinancas'); if (!b) return;
    let f = null, contas = [];
    f = lerSeguro('nrskFinancas', null, 'objeto');
    contas = lerSeguro('nrskContasCasa', [], 'array');
    const pend = contas.filter(function(c) { return !c.paga; }).length;
    const soma = function(l) { return (l || []).reduce(function(s, x) { return s + (Number(x.valor) || 0); }, 0); };
    let valorAtivos = 0;
    if (f && Array.isArray(f.ativos)) {
        valorAtivos = f.ativos.reduce(function(totalAtivos, ativo) {
            let quantidade = Number(ativo.posicaoInicial && ativo.posicaoInicial.quantidade) || 0;
            (Array.isArray(f.operacoesInvestimento) ? f.operacoesInvestimento : []).filter(function(o) { return o.ativoId === ativo.id; })
                .slice().sort(function(a, b) { return String(a.data).localeCompare(String(b.data)) || a.id - b.id; }).forEach(function(o) {
                    if (o.tipo === 'compra') quantidade += Number(o.quantidade) || 0;
                    else if (o.tipo === 'venda') quantidade = Math.max(0, quantidade - (Number(o.quantidade) || 0));
                });
            return totalAtivos + quantidade * (Number(ativo.cotacaoAtual) || 0) * (Number(ativo.cambioAtual) || 1);
        }, 0);
    }
    const total = f ? (Number(f.saldo) || 0) + (Number(f.especieBRL) || 0) + soma(f.caixinhas) + (Number(f.investimentos) || 0) + valorAtivos : 0;
    const privado = typeof nrskPrivacidadeAtiva === 'function' && nrskPrivacidadeAtiva();
    b.classList.remove('badge-alert');
    if (pend > 0) { b.textContent = pend + ' conta(s) pendente(s)'; b.classList.add('badge-alert'); }
    else if (total) b.textContent = privado ? 'Patrimônio: R$ •••••' : 'Patrimônio: R$ ' + total.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    else b.textContent = 'Nada cadastrado ainda';
}
carregarResumoFinancas();
const btnPrivacidadeHome = document.getElementById('btnPrivacidadeHome');
function atualizarBotaoPrivacidadeHome() {
    if (!btnPrivacidadeHome) return;
    const ativo = typeof nrskPrivacidadeAtiva === 'function' && nrskPrivacidadeAtiva();
    btnPrivacidadeHome.setAttribute('aria-pressed', String(ativo));
    btnPrivacidadeHome.title = ativo ? 'Mostrar valores financeiros' : 'Ocultar valores financeiros';
    const lbl = btnPrivacidadeHome.querySelector('span');
    if (lbl) lbl.textContent = ativo ? 'Mostrar valores' : 'Ocultar valores';
}
if (btnPrivacidadeHome) {
    atualizarBotaoPrivacidadeHome();
    btnPrivacidadeHome.addEventListener('click', function() {
        if (typeof nrskAlternarPrivacidade === 'function') nrskAlternarPrivacidade();
        atualizarBotaoPrivacidadeHome();
        carregarResumoFinancas();
    });
}

function carregarResumoHorta() {
    const b = document.getElementById('resumoHorta'); if (!b) return;
    const hz = lerSeguro('nrskHorta', null, 'objeto');
    const ativas = hz && Array.isArray(hz.culturas) ? hz.culturas.filter(function(c) { return c.status !== 'colhida'; }) : [];
    const mes = new Date().getFullYear() + '-' + String(new Date().getMonth() + 1).padStart(2, '0');
    const colher = ativas.filter(function(c) { return c.colheita && c.colheita <= mes; }).length;
    b.classList.remove('badge-alert');
    if (colher > 0) { b.textContent = colher + ' para colher'; b.classList.add('badge-alert'); }
    else b.textContent = ativas.length ? ativas.length + ' cultura(s) ativa(s)' : 'Nenhuma cultura ainda';
}
carregarResumoHorta();

function carregarResumoNotas() {
    const b = document.getElementById('resumoNotas'); if (!b) return;
    const n = lerSeguro('nrskNotas', [], 'array');
    b.textContent = Array.isArray(n) && n.length ? n.length + (n.length === 1 ? ' nota' : ' notas') : 'Nenhuma nota ainda';
}
carregarResumoNotas();

function carregarResumoVeiculos() {
    const b = document.getElementById('resumoVeiculos'); if (!b) return;
    const d = lerSeguro('nrskVeiculos', null, 'objeto');
    const veiculos = d && Array.isArray(d.veiculos) ? d.veiculos : [];
    const problemas = d && Array.isArray(d.problemas) ? d.problemas.filter(function(p) { return p.status !== 'consertado'; }).length : 0;
    const docs = d && Array.isArray(d.documentos) ? d.documentos.filter(function(x) { return !x.pago; }).length : 0;
    b.classList.remove('badge-alert');
    if (!veiculos.length) b.textContent = 'Nenhum veículo ainda';
    else if (problemas > 0) { b.textContent = problemas + ' problema(s) em aberto'; b.classList.add('badge-alert'); }
    else if (docs > 0) { b.textContent = docs + ' documento(s) a pagar'; b.classList.add('badge-alert'); }
    else b.textContent = veiculos.length + ' veículo(s) em dia';
}
carregarResumoVeiculos();

function carregarResumoSaude() {
    const b = document.getElementById('resumoSaude'); if (!b) return;
    const d = lerSeguro('nrskSaude', null, 'objeto');
    const hoje = new Date().toISOString().slice(0, 10);
    const consultas = d && Array.isArray(d.consultas) ? d.consultas.filter(function(c) { return !c.feita && c.data >= hoje; }).length : 0;
    const medicamentos = d && Array.isArray(d.medicamentos) ? d.medicamentos.length : 0;
    b.classList.remove('badge-alert');
    if (consultas > 0) { b.textContent = consultas + ' consulta(s)/exame(s) próximo(s)'; b.classList.add('badge-alert'); }
    else if (medicamentos > 0) b.textContent = medicamentos + ' medicamento(s) em uso';
    else b.textContent = 'Nada cadastrado ainda';
}
carregarResumoSaude();

const CHAVES_BACKUP = ['meuEstoqueCasa', 'nrskListaMercado', 'nrskContasCasa', 'nrskTarefasCasa', 'nrskFinancas', 'nrskHorta', 'nrskNotas', 'nrskVeiculos', 'nrskSaude', 'nrskConfig'];
const CHAVES_LISTA = ['meuEstoqueCasa', 'nrskListaMercado', 'nrskContasCasa', 'nrskTarefasCasa', 'nrskNotas'];

function validarJsonSeguro(valor, profundidade) {
    if (profundidade > 40) return false;
    if (valor === null || typeof valor === 'string' || typeof valor === 'boolean') return true;
    if (typeof valor === 'number') return isFinite(valor);
    if (Array.isArray(valor)) return valor.every(function(v) { return validarJsonSeguro(v, profundidade + 1); });
    if (typeof valor !== 'object') return false;
    return Object.keys(valor).every(function(k) {
        return k !== '__proto__' && k !== 'prototype' && k !== 'constructor' && validarJsonSeguro(valor[k], profundidade + 1);
    });
}

function tipoDeChaveValido(chave, valor) {
    if (CHAVES_LISTA.indexOf(chave) >= 0) {
        try {
            const lista = nrskValidarListaBackup(valor);
            const validar = {
                meuEstoqueCasa: function(i) { return Number.isSafeInteger(i.id) && typeof i.nome === 'string' && isFinite(Number(i.quantidade)) && Number(i.quantidade) >= 0 && isFinite(Number(i.minimo)) && Number(i.minimo) >= 0; },
                nrskListaMercado: function(i) { return Number.isSafeInteger(i.id) && typeof i.nome === 'string' && i.nome.trim() !== '' && isFinite(Number(i.qtd)) && Number(i.qtd) > 0 && isFinite(Number(i.preco || 0)) && ['pendente', 'pego', 'faltou'].indexOf(i.status) >= 0; },
                nrskContasCasa: function(i) { return Number.isSafeInteger(i.id) && typeof i.nome === 'string' && typeof i.categoria === 'string' && isFinite(Number(i.valor)) && Number(i.valor) >= 0 && /^\d{4}-\d{2}-\d{2}$/.test(i.vencimento || '') && typeof i.paga === 'boolean'; },
                nrskTarefasCasa: function(i) { return Number.isSafeInteger(i.id) && typeof i.titulo === 'string' && typeof i.categoria === 'string' && ['alta', 'media', 'baixa'].indexOf(i.prioridade) >= 0 && typeof i.feita === 'boolean'; },
                nrskNotas: function(i) { return Number.isSafeInteger(i.id) && ['nota', 'lista'].indexOf(i.tipo) >= 0 && typeof i.titulo === 'string' && typeof i.texto === 'string' && (i.itens === undefined || (Array.isArray(i.itens) && i.itens.every(function(x) { return Number.isSafeInteger(x.id) && typeof x.txt === 'string' && typeof x.feito === 'boolean'; }))); }
            }[chave];
            return lista.every(validar);
        } catch (e) { return false; }
    }
    try {
        nrskValidarObjetoBackup(valor);
        if (chave === 'nrskVeiculos') {
            return ['veiculos', 'abastecimentos', 'manutencoes', 'problemas', 'documentos'].every(function(k) {
                return valor[k] === undefined || (Array.isArray(valor[k]) && valor[k].every(function(x) { return x && Number.isSafeInteger(x.id); }));
            }) && (valor.veiculos || []).every(function(v) { return typeof v.nome === 'string' && v.nome.trim() !== ''; });
        }
        if (chave === 'nrskSaude') {
            if (valor.ficha !== undefined && (!valor.ficha || typeof valor.ficha !== 'object' || Array.isArray(valor.ficha))) return false;
            return ['medicamentos', 'consultas', 'registros', 'kits', 'kit'].every(function(k) {
                return valor[k] === undefined || (Array.isArray(valor[k]) && valor[k].every(function(x) { return x && Number.isSafeInteger(x.id); }));
            });
        }
        if (chave === 'nrskHorta') {
            return Array.isArray(valor.culturas) && valor.culturas.every(function(c) {
                return c && Number.isSafeInteger(c.id) && typeof c.nome === 'string' && typeof (c.plantio || '') === 'string' && (c.registros === undefined || (Array.isArray(c.registros) && c.registros.every(function(x) { return x && Number.isSafeInteger(x.id) && typeof x.tipo === 'string'; }))) && (c.fotos === undefined || (Array.isArray(c.fotos) && c.fotos.every(function(x) { return x && Number.isSafeInteger(x.id) && typeof (x.data || '') === 'string' && typeof (x.legenda || '') === 'string'; })));
            });
        }
        if (chave === 'nrskFinancas') {
            const a = ['caixinhas', 'recebimentos', 'assinaturas', 'gastos', 'entradas', 'historico'];
            if (valor.especieBRL !== undefined && (!isFinite(Number(valor.especieBRL)) || Number(valor.especieBRL) < 0)) return false;
            if (valor.cartoes !== undefined && (!Array.isArray(valor.cartoes) || !valor.cartoes.every(function(c) { return c && Number.isSafeInteger(c.id) && typeof c.nome === 'string' && isFinite(Number(c.limite)) && Number(c.limite) >= 0 && Number.isInteger(Number(c.diaFechamento)) && Number.isInteger(Number(c.diaVencimento)); }))) return false;
            if (valor.comprasCartao !== undefined && (!Array.isArray(valor.comprasCartao) || !valor.comprasCartao.every(function(c) { return c && Number.isSafeInteger(c.id) && Number.isSafeInteger(c.cartaoId) && typeof c.desc === 'string' && isFinite(Number(c.valorTotal)) && Number(c.valorTotal) > 0 && Number.isInteger(Number(c.parcelas)) && /^\d{4}-\d{2}-\d{2}$/.test(c.data || ''); }))) return false;
            if (valor.pagamentosFatura !== undefined && (!Array.isArray(valor.pagamentosFatura) || !valor.pagamentosFatura.every(function(c) { return c && Number.isSafeInteger(c.id) && Number.isSafeInteger(c.cartaoId) && /^\d{4}-\d{2}$/.test(c.mesReferencia || '') && isFinite(Number(c.valor)) && Number(c.valor) > 0; }))) return false;
            if (a.some(function(k) { return valor[k] !== undefined && !Array.isArray(valor[k]); })) return false;
            if (valor.moedas !== undefined && (!valor.moedas || typeof valor.moedas !== 'object' || Array.isArray(valor.moedas) || !Object.keys(valor.moedas).every(function(k) { return /^[A-Z]{3}$/.test(k) && isFinite(Number(valor.moedas[k])) && Number(valor.moedas[k]) >= 0; }))) return false;
            if (valor.salario !== undefined && (!valor.salario || typeof valor.salario !== 'object' || (valor.salario.valor !== undefined && !isFinite(Number(valor.salario.valor))) || (valor.salario.dia !== undefined && !isFinite(Number(valor.salario.dia))))) return false;
            const regValido = function(x, desc) { return x && Number.isSafeInteger(x.id) && typeof x[desc] === 'string' && isFinite(Number(x.valor)) && Number(x.valor) >= 0; };
            const formatosAtivos = ['acao', 'fii', 'etf', 'fundo', 'renda-fixa', 'cripto', 'internacional', 'outro'];
            const ativos = valor.ativos === undefined ? [] : valor.ativos;
            const operacoes = valor.operacoesInvestimento === undefined ? [] : valor.operacoesInvestimento;
            if (!Array.isArray(ativos) || !ativos.every(function(x) {
                return x && Number.isSafeInteger(x.id) && typeof x.nome === 'string' && x.nome.trim() !== '' && formatosAtivos.indexOf(x.tipo) >= 0 &&
                    typeof (x.ticker || '') === 'string' && /^[A-Z]{3}$/.test(x.moeda || 'BRL') && isFinite(Number(x.cotacaoAtual)) && Number(x.cotacaoAtual) >= 0 &&
                    isFinite(Number(x.cambioAtual)) && Number(x.cambioAtual) > 0 &&
                    (x.posicaoInicial === undefined || (!!x.posicaoInicial && isFinite(Number(x.posicaoInicial.quantidade)) && Number(x.posicaoInicial.quantidade) >= 0 && isFinite(Number(x.posicaoInicial.custoTotal)) && Number(x.posicaoInicial.custoTotal) >= 0)) &&
                    (x.atualizadoEm === undefined || !x.atualizadoEm || /^\d{4}-\d{2}-\d{2}$/.test(x.atualizadoEm)) &&
                    (x.indexador === undefined || (typeof x.indexador === 'string' && x.indexador.length <= 40)) &&
                    (x.taxaAnual === undefined || (isFinite(Number(x.taxaAnual)) && Number(x.taxaAnual) >= 0)) &&
                    (x.vencimento === undefined || !x.vencimento || /^\d{4}-\d{2}-\d{2}$/.test(x.vencimento)) &&
                    (x.rendimentoCDI === undefined || (isFinite(Number(x.rendimentoCDI)) && Number(x.rendimentoCDI) >= 0)) &&
                    (x.saldoAtualFundo === undefined || (isFinite(Number(x.saldoAtualFundo)) && Number(x.saldoAtualFundo) >= 0));
            })) return false;
            if (!Array.isArray(operacoes) || !operacoes.every(function(x) {
                if (!x || !Number.isSafeInteger(x.id) || !Number.isSafeInteger(x.ativoId) || ['compra', 'venda', 'provento'].indexOf(x.tipo) < 0 ||
                    !/^\d{4}-\d{2}-\d{2}$/.test(x.data || '') || !isFinite(Number(x.cambio)) || Number(x.cambio) <= 0 ||
                    !isFinite(Number(x.taxas || 0)) || Number(x.taxas || 0) < 0 || !isFinite(Number(x.valorCaixa)) ||
                    (x.observacao !== undefined && (typeof x.observacao !== 'string' || x.observacao.length > 120)) ||
                    (x.vinculadoCaixa !== undefined && typeof x.vinculadoCaixa !== 'boolean') ||
                    (x.resultado !== undefined && !isFinite(Number(x.resultado)))) return false;
                if (x.tipo === 'provento') return isFinite(Number(x.valor)) && Number(x.valor) > 0;
                return isFinite(Number(x.quantidade)) && Number(x.quantidade) > 0 && isFinite(Number(x.preco)) && Number(x.preco) > 0 &&
                    (x.resultado === undefined || isFinite(Number(x.resultado)));
            }) || operacoes.some(function(x) { return !ativos.some(function(a) { return a.id === x.ativoId; }); })) return false;
            for (let i = 0; i < ativos.length; i++) {
                let quantidade = Number(ativos[i].posicaoInicial && ativos[i].posicaoInicial.quantidade) || 0;
                const lista = operacoes.filter(function(o) { return o.ativoId === ativos[i].id; }).slice()
                    .sort(function(x, y) { return String(x.data).localeCompare(String(y.data)) || x.id - y.id; });
                for (let j = 0; j < lista.length; j++) {
                    if (lista[j].tipo === 'compra') quantidade += Number(lista[j].quantidade);
                    else if (lista[j].tipo === 'venda') {
                        if (ativos[i].tipo !== 'fundo' && Number(lista[j].quantidade) > quantidade + 0.00000001) return false;
                        quantidade = Math.max(0, quantidade - Number(lista[j].quantidade));
                    }
                }
            }
            const formato = {
                caixinhas: function(x) { return regValido(x, 'nome'); },
                recebimentos: function(x) { return regValido(x, 'desc') && typeof x.data === 'string' && typeof x.recebido === 'boolean'; },
                assinaturas: function(x) { return regValido(x, 'nome') && isFinite(Number(x.dia)); },
                gastos: function(x) { return regValido(x, 'desc') && typeof x.data === 'string'; },
                entradas: function(x) { return regValido(x, 'desc') && typeof x.data === 'string'; },
                historico: function(x) { return x && Number.isSafeInteger(x.id) && ['entrada', 'saida', 'transferencia'].indexOf(x.tipo) >= 0 && typeof x.desc === 'string' && isFinite(Number(x.valor)); }
            };
            return ['saldo', 'investimentos'].every(function(k) { return valor[k] === undefined || isFinite(Number(valor[k])); }) && a.every(function(k) { return (valor[k] || []).every(formato[k]); });
        }
        return true;
    } catch (e) { return false; }
}

function baixarJson(conteudo, nome) {
    const blob = new Blob([conteudo], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = nome;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(function() { URL.revokeObjectURL(url); }, 1000);
}

async function criarArquivoBackupGeral() {
    const dados = {};
    CHAVES_BACKUP.forEach(function(k) {
        const raw = localStorage.getItem(k);
        if (raw === null) {
            dados[k] = CHAVES_LISTA.indexOf(k) >= 0 ? [] : (k === 'nrskHorta' ? { regiao: 'SE', culturas: [] } : {});
            return;
        }
        const valor = JSON.parse(raw);
        if (!tipoDeChaveValido(k, valor) || !validarJsonSeguro(valor, 0)) throw new Error('Os dados de ' + k + ' estão inválidos. Restaure uma cópia antes de exportar.');
        dados[k] = valor;
    });
    const fotos = window.nrskArmazenamento ? await window.nrskArmazenamento.exportarFotos() : [];
    const idsFotos = new Set(fotos.map(function(f) { return String(f.id); }));
    const faltantes = (dados.nrskHorta.culturas || []).flatMap(function(c) { return c.fotos || []; })
        .filter(function(f) { return !idsFotos.has(String(f.id)); });
    if (faltantes.length) throw new Error('Há foto(s) da horta que não estão disponíveis no armazenamento. O backup não foi criado para evitar uma cópia incompleta.');
    if (fotos.some(function(f) { return !/^data:image\/(jpeg|png|webp);base64,/i.test(f.dataUrl) || f.dataUrl.length > 12000000; })) {
        throw new Error('Uma das fotos não pode ser exportada ou excede o limite suportado de 12 MB.');
    }
    const pacote = { sistema: 'NORSK SV', formato: 'NRSK-SV-BACKUP', versao: 2, dataBackup: new Date().toISOString(), dados: dados, fotos: fotos };
    const conteudo = JSON.stringify(pacote, null, 2);
    if (new Blob([conteudo]).size > 100 * 1024 * 1024) throw new Error('O backup excederia 100 MB. Remova algumas fotos da horta e tente novamente.');
    const dia = new Date().toISOString().slice(0, 10);
    const nome = 'backup_geral_nrsk_sv_' + dia + '.json';
    const arquivo = typeof File === 'function' ? new File([conteudo], nome, { type: 'application/json' }) : null;
    return { arquivo: arquivo, conteudo: conteudo, nome: nome };
}

async function salvarBackupGeral() {
    try {
        const backup = await criarArquivoBackupGeral();
        const capacitor = window.Capacitor;
        const plugins = window.nrskCapPlugin ? { Filesystem: window.nrskCapPlugin('Filesystem') } : (capacitor && capacitor.Plugins);
        if (capacitor && capacitor.isNativePlatform && capacitor.isNativePlatform() && plugins && plugins.Filesystem) {
            const base64 = btoa(unescape(encodeURIComponent(backup.conteudo)));
            await plugins.Filesystem.writeFile({ path: backup.nome, data: base64, directory: 'DOCUMENTS', recursive: true });
            if (typeof nrskRegistrarBackup === 'function') nrskRegistrarBackup();
            nrskToast('Backup salvo na pasta Documentos do aparelho: ' + backup.nome, 'sucesso');
            return;
        }
        baixarJson(backup.conteudo, backup.nome);
        if (typeof nrskRegistrarBackup === 'function') nrskRegistrarBackup();
        nrskToast('Backup gerado! Escolha onde salvar o arquivo ' + backup.nome + '.', 'sucesso');
    } catch (err) {
        nrskToast(err.message || 'Não foi possível salvar o backup.', 'erro');
    }
}

async function compartilharBackupGeral() {
    try {
        const backup = await criarArquivoBackupGeral();
        const capacitor = window.Capacitor;
        const plugins = window.nrskCapPlugin ? {
            Filesystem: window.nrskCapPlugin('Filesystem'),
            Share: window.nrskCapPlugin('Share')
        } : (capacitor && capacitor.Plugins);
        if (capacitor && capacitor.isNativePlatform && capacitor.isNativePlatform() && plugins && plugins.Filesystem && plugins.Share) {
            const base64 = btoa(unescape(encodeURIComponent(backup.conteudo)));
            const salvo = await plugins.Filesystem.writeFile({ path: backup.nome, data: base64, directory: 'CACHE', recursive: true });
            await plugins.Share.share({
                title: 'Backup do NORSK SV',
                text: 'Backup geral dos dados do NORSK SV.',
                files: [salvo.uri],
                dialogTitle: 'Compartilhar backup'
            });
            if (typeof nrskRegistrarBackup === 'function') nrskRegistrarBackup();
            return;
        }
        if (backup.arquivo && navigator.share && navigator.canShare && navigator.canShare({ files: [backup.arquivo] })) {
            try {
                await navigator.share({ files: [backup.arquivo], title: 'Backup do NORSK SV', text: 'Backup geral dos dados do NORSK SV.' });
                if (typeof nrskRegistrarBackup === 'function') nrskRegistrarBackup();
                return;
            } catch (erroCompartilhamento) {
                if (erroCompartilhamento && erroCompartilhamento.name === 'AbortError') return;
            }
        }
        baixarJson(backup.conteudo, backup.nome);
        if (typeof nrskRegistrarBackup === 'function') nrskRegistrarBackup();
        nrskToast('Backup gerado! Compartilhamento direto indisponível neste aparelho, escolha onde salvar o arquivo.', 'aviso');
    } catch (err) {
        nrskToast(err.message || 'Não foi possível preparar o backup para compartilhamento.', 'erro');
    }
}

function normalizarBackupGeral(dados) {
    if (!dados || typeof dados !== 'object' || Array.isArray(dados)) throw new Error('O arquivo selecionado não contém um backup válido.');
    const novos = dados.formato === 'NRSK-SV-BACKUP' && Number(dados.versao) === 2;
    const antigo = dados.sistema === 'NORSK SV' || dados.sistema === 'NRSK SV';
    if (!novos && !antigo) throw new Error('Selecione um backup geral do NORSK SV.');

    let origem;
    let substituirDados = novos;
    if (novos) origem = dados.dados;
    else {
        origem = {};
        const mapa = { estoque: 'meuEstoqueCasa', mercado: 'nrskListaMercado', contas: 'nrskContasCasa', tarefas: 'nrskTarefasCasa', financas: 'nrskFinancas', horta: 'nrskHorta', notas: 'nrskNotas' };
        Object.keys(mapa).forEach(function(k) {
            if (Object.prototype.hasOwnProperty.call(dados, k)) {
                const valor = dados[k];
                if (valor === null && (k === 'financas' || k === 'horta')) origem[mapa[k]] = k === 'financas' ? {} : { regiao: 'SE', culturas: [] };
                else origem[mapa[k]] = valor;
            }
        });
        if (!Object.keys(origem).length) throw new Error('O backup antigo está vazio ou incompleto.');
        const chavesAntigas = ['estoque', 'mercado', 'contas', 'tarefas', 'financas', 'horta', 'notas'];
        substituirDados = chavesAntigas.every(function(k) { return Object.prototype.hasOwnProperty.call(dados, k); });
        if (substituirDados) origem.nrskConfig = lerSeguro('nrskConfig', {}, 'objeto');
    }

    if (!origem || typeof origem !== 'object' || Array.isArray(origem)) throw new Error('A estrutura dos dados do backup é inválida.');
    const validados = {};
    Object.keys(origem).forEach(function(k) {
        if (CHAVES_BACKUP.indexOf(k) < 0) return;
        if (!tipoDeChaveValido(k, origem[k]) || !validarJsonSeguro(origem[k], 0)) throw new Error('Os dados de ' + k + ' estão em formato inválido.');
        validados[k] = origem[k];
    });
    const chavesObrigatorias = CHAVES_BACKUP.filter(function(k) { return k !== 'nrskVeiculos' && k !== 'nrskSaude'; });
    if (novos && chavesObrigatorias.some(function(k) { return !Object.prototype.hasOwnProperty.call(validados, k); })) throw new Error('O backup não contém todos os módulos e configurações.');
    if (!Object.keys(validados).length) throw new Error('O backup não contém dados reconhecidos.');

    let fotos = [];
    const temFotos = novos || Object.prototype.hasOwnProperty.call(dados, 'fotos');
    if (temFotos) {
        fotos = dados.fotos;
        if (!Array.isArray(fotos)) throw new Error('A lista de fotos do backup está inválida.');
        fotos = fotos.map(function(f) {
            if (!f || (typeof f.id !== 'string' && typeof f.id !== 'number') || !/^[a-zA-Z0-9_-]{1,120}$/.test(String(f.id)) || typeof f.dataUrl !== 'string' || !/^data:image\/(jpeg|png|webp);base64,/i.test(f.dataUrl) || f.dataUrl.length > 12000000) {
                throw new Error('Uma foto do backup está inválida ou excede o limite permitido.');
            }
            return { id: String(f.id), dataUrl: f.dataUrl };
        });
    }
    return { dados: validados, fotos: fotos, substituirFotos: temFotos, substituirDados: substituirDados, novoFormato: novos, dataBackup: dados.dataBackup || '' };
}

const MODULOS_BACKUP = [
    { chave: 'meuEstoqueCasa', nome: 'Estoque' },
    { chave: 'nrskListaMercado', nome: 'Mercado (lista de compras)' },
    { chave: 'nrskFinancas', nome: 'Finanças (saldo, investimentos, cartões e espécie)' },
    { chave: 'nrskContasCasa', nome: 'Contas da casa' },
    { chave: 'nrskTarefasCasa', nome: 'Tarefas' },
    { chave: 'nrskHorta', nome: 'Horta (com fotos)' },
    { chave: 'nrskNotas', nome: 'Notas' },
    { chave: 'nrskVeiculos', nome: 'Veículos' },
    { chave: 'nrskSaude', nome: 'Saúde' },
    { chave: 'nrskConfig', nome: 'Configurações' }
];

function resumoModuloBackup(chave, valor) {
    if (Array.isArray(valor)) return valor.length + (valor.length === 1 ? ' registro' : ' registros');
    if (chave === 'nrskHorta') return ((valor && valor.culturas) || []).length + ' cultura(s)';
    if (chave === 'nrskVeiculos') return ((valor && valor.veiculos) || []).length + ' veículo(s)';
    if (chave === 'nrskSaude') return ((valor && valor.medicamentos) || []).length + ' medicamento(s)';
    return 'dados do módulo';
}

async function escolherModulosBackup(pacote) {
    const presentes = MODULOS_BACKUP.filter(function(m) { return Object.prototype.hasOwnProperty.call(pacote.dados, m.chave); });
    if (!presentes.length) return [];
    const quando = pacote.dataBackup ? ' Backup de ' + new Date(pacote.dataBackup).toLocaleString('pt-BR') + '.' : '';
    const escolha = await nrskDialogCampos({
        titulo: 'O que você quer importar?',
        mensagem: 'Marque só os módulos que devem vir deste backup. Os desmarcados ficam como estão neste aparelho, sem apagar nada.' + quando,
        okTexto: 'Importar marcados',
        campos: presentes.map(function(m) {
            return { nome: m.chave, label: m.nome + ' — ' + resumoModuloBackup(m.chave, pacote.dados[m.chave]), tipo: 'checkbox', valorInicial: true };
        })
    });
    if (!escolha) return null;
    return presentes.filter(function(m) { return escolha[m.chave]; }).map(function(m) { return m.chave; });
}

function importarBackupGeral(event) {
    const arquivo = event.target.files && event.target.files.item(0);
    if (!arquivo) return;
    if (arquivo.size > 100 * 1024 * 1024) {
        nrskToast('O arquivo excede 100 MB. Escolha um backup menor.', 'erro');
        event.target.value = '';
        return;
    }
    const leitor = new FileReader();
    leitor.onload = async function(e) {
        try {
            const pacote = normalizarBackupGeral(JSON.parse(e.target.result));
            const escolhidas = await escolherModulosBackup(pacote);
            if (escolhidas === null) return;
            if (!escolhidas.length) { nrskToast('Nenhum módulo marcado: nada foi importado.', 'aviso'); return; }
            const nomes = MODULOS_BACKUP.filter(function(m) { return escolhidas.indexOf(m.chave) >= 0; }).map(function(m) { return m.nome; }).join(', ');
            if (!(await nrskConfirmar('Importar apenas: ' + nomes + '? Os outros módulos deste aparelho não serão alterados. Uma cópia de segurança atual será criada antes.', { titulo: 'Importar backup', okTexto: 'Importar', perigo: true }))) return;
            if (!window.nrskArmazenamento) throw new Error('O armazenamento local do app não está disponível.');
            const dadosSelecionados = {};
            escolhidas.forEach(function(k) { dadosSelecionados[k] = pacote.dados[k]; });
            const importarFotos = escolhidas.indexOf('nrskHorta') >= 0 && pacote.substituirFotos;
            await window.nrskArmazenamento.restaurarPacote(dadosSelecionados, importarFotos ? pacote.fotos : [], importarFotos, false);
            nrskToast('Importação concluída: ' + nomes + '. Atualizando…', 'sucesso');
            setTimeout(function() { location.reload(); }, 600);
        } catch (err) {
            nrskToast(err.message || 'Não foi possível restaurar o backup. Seus dados atuais foram preservados.', 'erro');
        } finally {
            event.target.value = '';
        }
    };
    leitor.onerror = function() { nrskToast('Não foi possível ler o arquivo selecionado.', 'erro'); event.target.value = ''; };
    leitor.readAsText(arquivo);
}

carregarResumos();


// ---------- Ficha de emergência (botão em destaque na página inicial) ----------
(function() {
    const btn = document.getElementById('btnFichaEmergencia');
    if (!btn) return;
    btn.addEventListener('click', function() {
        const dados = lerSeguro('nrskSaude', null, 'objeto');
        const f = (dados && dados.ficha) || {};
        const campos = [
            ['nome', 'Nome completo'], ['nascimento', 'Data de nascimento'], ['sangue', 'Tipo sanguíneo'],
            ['patologias', 'Patologias / doenças crônicas'], ['alergias', 'Alergias'],
            ['medicacoes', 'Medicações de uso contínuo/controlado'], ['telefones', 'Telefones de emergência'],
            ['familiares', 'Familiares próximos'], ['plano', 'Plano de saúde / SUS'], ['obs', 'Outras informações']
        ].filter(function(c) { return String(f[c[0]] || '').trim() !== ''; });
        const fundo = document.createElement('div'); fundo.className = 'ficha-modal-fundo';
        fundo.setAttribute('role', 'dialog'); fundo.setAttribute('aria-modal', 'true');
        const caixa = document.createElement('div'); caixa.className = 'ficha-modal';
        let html = '<h2>🚨 Ficha de emergência</h2>';
        if (!campos.length) {
            html += '<p style="margin-top:10px">A ficha ainda não foi preenchida. Abra o módulo Saúde e toque em “✏️ Preencher / atualizar” na ficha de emergência.</p>';
        } else {
            html += '<div class="ficha-dados">' + campos.map(function(c) {
                let valor = f[c[0]];
                if (c[0] === 'nascimento') {
                    const p = String(valor).split('-');
                    if (p.length === 3) {
                        valor = p[2] + '/' + p[1] + '/' + p[0];
                        const n = new Date(f.nascimento + 'T12:00:00'), hoje = new Date();
                        let idade = hoje.getFullYear() - n.getFullYear();
                        if (hoje.getMonth() < n.getMonth() || (hoje.getMonth() === n.getMonth() && hoje.getDate() < n.getDate())) idade--;
                        if (idade >= 0 && idade < 130) valor += ' (' + idade + ' anos)';
                    }
                }
                return '<div class="ficha-campo"><span>' + esc(c[1]) + '</span>' +
                    (c[0] === 'sangue' ? '<p class="ficha-sangue">🩸 ' + esc(valor) + '</p>' : '<p>' + esc(valor) + '</p>') + '</div>';
            }).join('') + '</div>';
        }
        html += '<div class="ficha-modal-botoes"><a href="saude/index.html">✏️ Editar no módulo Saúde</a><button type="button" id="fichaFechar">Fechar</button></div>';
        caixa.innerHTML = html;
        fundo.appendChild(caixa);
        document.body.appendChild(fundo);
        const fechar = function() { fundo.remove(); document.removeEventListener('keydown', aoTeclar); };
        const aoTeclar = function(e) { if (e.key === 'Escape') fechar(); };
        document.addEventListener('keydown', aoTeclar);
        fundo.addEventListener('click', function(e) { if (e.target === fundo) fechar(); });
        caixa.querySelector('#fichaFechar').addEventListener('click', fechar);
    });
})();


// ---------- Grade de ícones: prévia do módulo (hover no PC, segurar no celular) ----------
(function() {
    const cartoes = document.querySelectorAll('.dashboard-grid .module-card');
    if (!cartoes.length) return;
    let fundo = null, temporizador = null, segurarTimer = null, suprimirClique = false;

    // Severidade do alerta de cada módulo: 'vermelho' (urgente/vencido), 'amarelo' (atenção/perto) ou ''
    function diasAte(iso) {
        if (!iso) return null;
        const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
        const d = new Date(String(iso).slice(0, 10) + 'T00:00:00');
        return isNaN(d) ? null : Math.round((d - hoje) / 86400000);
    }
    function pior(atual, novoNivel) {
        if (atual === 'vermelho' || novoNivel === 'vermelho') return 'vermelho';
        return atual || novoNivel || '';
    }
    function severidadeModulo(href) {
        let nivel = '';
        try {
            if (href.indexOf('estoque/') >= 0) {
                lerSeguro('meuEstoqueCasa', [], 'array').forEach(function(i) {
                    if (Number(i.quantidade) <= Number(i.minimo)) nivel = pior(nivel, 'amarelo');
                    (i.lotes || []).forEach(function(l) {
                        const d = diasAte(l.validade);
                        if (d === null || !(Number(l.qtd) > 0)) return;
                        if (d < 0) nivel = pior(nivel, 'vermelho');
                        else if (d <= 30) nivel = pior(nivel, 'amarelo');
                    });
                    const d = diasAte(i.validade);
                    if (d !== null) { if (d < 0) nivel = pior(nivel, 'vermelho'); else if (d <= 30) nivel = pior(nivel, 'amarelo'); }
                });
            } else if (href.indexOf('tarefas/') >= 0) {
                lerSeguro('nrskTarefasCasa', [], 'array').forEach(function(t) {
                    if (t.feita) return;
                    const d = diasAte(t.data);
                    if (d === null) return;
                    if (d < 0) nivel = pior(nivel, 'vermelho');
                    else if (d <= 1) nivel = pior(nivel, 'amarelo');
                });
            } else if (href.indexOf('financas/') >= 0) {
                lerSeguro('nrskContasCasa', [], 'array').forEach(function(c) {
                    if (c.paga) return;
                    const d = diasAte(c.vencimento);
                    if (d === null) return;
                    if (d < 0) nivel = pior(nivel, 'vermelho');
                    else if (d <= 3) nivel = pior(nivel, 'amarelo');
                });
            } else if (href.indexOf('horta/') >= 0) {
                const hz = lerSeguro('nrskHorta', null, 'objeto');
                const mesAtual = new Date().getFullYear() + '-' + String(new Date().getMonth() + 1).padStart(2, '0');
                ((hz && hz.culturas) || []).forEach(function(c) {
                    if (c.status === 'colhida' || !c.colheita) return;
                    if (c.colheita < mesAtual) nivel = pior(nivel, 'vermelho');
                    else if (c.colheita === mesAtual) nivel = pior(nivel, 'amarelo');
                });
            } else if (href.indexOf('veiculos/') >= 0) {
                const d = lerSeguro('nrskVeiculos', null, 'objeto') || {};
                (d.problemas || []).forEach(function(p) {
                    if (p.status === 'consertado') return;
                    nivel = pior(nivel, p.prioridade === 'alta' ? 'vermelho' : 'amarelo');
                });
                (d.documentos || []).forEach(function(doc) {
                    if (doc.pago) return;
                    const dias = diasAte(doc.vencimento);
                    if (dias === null) return;
                    if (dias < 0) nivel = pior(nivel, 'vermelho');
                    else if (dias <= 30) nivel = pior(nivel, 'amarelo');
                });
                const kmPorVeiculo = {};
                (d.veiculos || []).forEach(function(v) { kmPorVeiculo[v.id] = Number(v.kmAtual) || 0; });
                (d.manutencoes || []).forEach(function(m) {
                    const dias = diasAte(m.proximaData);
                    if (dias !== null) { if (dias < 0) nivel = pior(nivel, 'vermelho'); else if (dias <= 30) nivel = pior(nivel, 'amarelo'); }
                    if (m.proximaKm && kmPorVeiculo[m.veiculoId] !== undefined) {
                        const faltam = Number(m.proximaKm) - kmPorVeiculo[m.veiculoId];
                        if (faltam <= 0) nivel = pior(nivel, 'vermelho');
                        else if (faltam <= 500) nivel = pior(nivel, 'amarelo');
                    }
                });
            } else if (href.indexOf('saude/') >= 0) {
                const d = lerSeguro('nrskSaude', null, 'objeto') || {};
                const mesAtual = new Date().getFullYear() + '-' + String(new Date().getMonth() + 1).padStart(2, '0');
                const validadeNivel = function(mesAno) {
                    if (!mesAno) return '';
                    if (mesAno < mesAtual) return 'vermelho';
                    const p = String(mesAno).split('-'), a = mesAtual.split('-');
                    return ((+p[0] - +a[0]) * 12 + (+p[1] - +a[1])) <= 2 ? 'amarelo' : '';
                };
                (d.medicamentos || []).forEach(function(m) {
                    nivel = pior(nivel, validadeNivel(m.validade));
                    if (Number(m.porDia) > 0 && m.estoque !== '' && m.estoque !== undefined && m.estoque !== null) {
                        const dias = Math.floor(Number(m.estoque) / Number(m.porDia));
                        if (dias <= 0) nivel = pior(nivel, 'vermelho');
                        else if (dias <= 7) nivel = pior(nivel, 'amarelo');
                    }
                });
                (d.consultas || []).forEach(function(c) {
                    if (c.feita) return;
                    const dias = diasAte(c.data);
                    if (dias === null) return;
                    if (dias < 0) nivel = pior(nivel, 'vermelho');
                    else if (dias <= 7) nivel = pior(nivel, 'amarelo');
                });
                (d.kit || []).forEach(function(k) { nivel = pior(nivel, validadeNivel(k.validade)); });
            }
        } catch (e) {}
        return nivel;
    }
    function marcarAlertas() {
        cartoes.forEach(function(card) {
            const nivel = severidadeModulo(card.getAttribute('href') || '');
            card.classList.toggle('alerta-vermelho', nivel === 'vermelho');
            card.classList.toggle('alerta-amarelo', nivel === 'amarelo');
            card.classList.remove('tem-alerta');
            const titulo = card.querySelector('.module-info h2');
            if (titulo) card.setAttribute('aria-label', titulo.textContent + (nivel ? ' (alerta ' + nivel + ')' : ''));
        });
    }
    marcarAlertas();
    setTimeout(marcarAlertas, 800);

    function fecharPrevia() {
        clearTimeout(temporizador);
        if (!fundo) return;
        const atual = fundo; fundo = null;
        atual.classList.remove('visivel');
        setTimeout(function() { atual.remove(); }, 260);
    }
    function abrirPrevia(card) {
        fecharPrevia();
        const icone = card.querySelector('.module-icon');
        const info = card.querySelector('.module-info');
        fundo = document.createElement('div'); fundo.className = 'modulo-previa-fundo';
        const caixa = document.createElement('div'); caixa.className = 'modulo-previa';
        if (icone) caixa.appendChild(icone.cloneNode(true));
        if (info) {
            const copia = info.cloneNode(true);
            copia.querySelectorAll('[id]').forEach(function(el) { el.removeAttribute('id'); });
            while (copia.firstChild) caixa.appendChild(copia.firstChild);
        }
        const dica = document.createElement('p'); dica.className = 'previa-dica';
        dica.textContent = 'Toque/clique no ícone para abrir o módulo.';
        caixa.appendChild(dica);
        fundo.appendChild(caixa);
        document.body.appendChild(fundo);
        requestAnimationFrame(function() { if (fundo) fundo.classList.add('visivel'); });
        fundo.addEventListener('pointerdown', fecharPrevia);
    }

    const temMouse = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    cartoes.forEach(function(card) {
        if (temMouse) {
            card.addEventListener('mouseenter', function() {
                clearTimeout(temporizador);
                temporizador = setTimeout(function() { abrirPrevia(card); }, 450);
            });
            card.addEventListener('mouseleave', fecharPrevia);
        }
        card.addEventListener('pointerdown', function(e) {
            if (e.pointerType === 'mouse') return;
            clearTimeout(segurarTimer);
            segurarTimer = setTimeout(function() { suprimirClique = true; abrirPrevia(card); }, 450);
        });
        ['pointerup', 'pointercancel', 'pointerleave'].forEach(function(ev) {
            card.addEventListener(ev, function() { clearTimeout(segurarTimer); });
        });
        card.addEventListener('contextmenu', function(e) { if (suprimirClique) e.preventDefault(); });
        card.addEventListener('click', function(e) {
            if (suprimirClique) { e.preventDefault(); suprimirClique = false; }
        });
    });
    document.addEventListener('keydown', function(e) { if (e.key === 'Escape') fecharPrevia(); });
})();
