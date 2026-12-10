const btnBackupGeral = document.getElementById('btnBackupGeral');
const btnRestaurarGeral = document.getElementById('btnRestaurarGeral');
const importGeralFile = document.getElementById('importGeralFile');

btnBackupGeral.addEventListener('click', exportarBackupGeral);
btnRestaurarGeral.addEventListener('click', function() { importGeralFile.click(); });
importGeralFile.addEventListener('change', importarBackupGeral);

function carregarResumos() {
    // 1. Resumo do Estoque
    const estoqueSalvo = JSON.parse(localStorage.getItem('meuEstoqueCasa')) || [];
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
    const listaMercado = JSON.parse(localStorage.getItem('nrskListaMercado')) || [];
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
    const contasSalvas = JSON.parse(localStorage.getItem('nrskContasCasa')) || [];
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
    const tarefasSalvas = JSON.parse(localStorage.getItem('nrskTarefasCasa')) || [];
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
    try { f = JSON.parse(localStorage.getItem('nrskFinancas')); } catch (e) {}
    try { contas = JSON.parse(localStorage.getItem('nrskContasCasa')) || []; } catch (e) {}
    const pend = contas.filter(function(c) { return !c.paga; }).length;
    const soma = function(l) { return (l || []).reduce(function(s, x) { return s + (Number(x.valor) || 0); }, 0); };
    const total = f ? (Number(f.saldo) || 0) + soma(f.caixinhas) + (Number(f.investimentos) || 0) : 0;
    b.classList.remove('badge-alert');
    if (pend > 0) { b.textContent = pend + ' conta(s) pendente(s)'; b.classList.add('badge-alert'); }
    else if (total) b.textContent = 'Patrimônio: R$ ' + total.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    else b.textContent = 'Nada cadastrado ainda';
}
carregarResumoFinancas();

function carregarResumoHorta() {
    const b = document.getElementById('resumoHorta'); if (!b) return;
    let hz = null; try { hz = JSON.parse(localStorage.getItem('nrskHorta')); } catch (e) {}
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
    let n = []; try { n = JSON.parse(localStorage.getItem('nrskNotas')) || []; } catch (e) {}
    b.textContent = Array.isArray(n) && n.length ? n.length + (n.length === 1 ? ' nota' : ' notas') : 'Nenhuma nota ainda';
}
carregarResumoNotas();

function exportarBackupGeral() {
    const pacoteCompleto = {
        sistema: 'NORSK SV',
        dataBackup: new Date().toISOString(),
        estoque: JSON.parse(localStorage.getItem('meuEstoqueCasa')) || [],
        mercado: JSON.parse(localStorage.getItem('nrskListaMercado')) || [],
        contas: JSON.parse(localStorage.getItem('nrskContasCasa')) || [],
        tarefas: JSON.parse(localStorage.getItem('nrskTarefasCasa')) || [],
        financas: JSON.parse(localStorage.getItem('nrskFinancas')) || null,
        horta: JSON.parse(localStorage.getItem('nrskHorta')) || null,
        notas: JSON.parse(localStorage.getItem('nrskNotas')) || []
    };

    const hoje = new Date();
    const dataNome = hoje.getFullYear() + '-' + String(hoje.getMonth() + 1).padStart(2, '0') + '-' + String(hoje.getDate()).padStart(2, '0');
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(pacoteCompleto));
    
    const link = document.createElement('a');
    link.setAttribute("href", dataStr);
    link.setAttribute("download", "backup_geral_nrsk_sv_" + dataNome + ".json");
    document.body.appendChild(link);
    link.click();
    link.remove();
}

function importarBackupGeral(event) {
    const arquivo = event.target.files.item(0);
    if (!arquivo) return;

    const leitor = new FileReader();
    leitor.onload = function(e) {
        try {
            const dados = JSON.parse(e.target.result);
            if (dados && (dados.sistema === 'NORSK SV' || dados.sistema === 'NRSK SV')) {
                if (!confirm('Isso vai substituir os dados atuais de Estoque, Mercado, Finanças (com Contas), Horta, Notas e Tarefas pelo backup selecionado. Deseja continuar?')) {
                    return;
                }
                if (Array.isArray(dados.estoque)) localStorage.setItem('meuEstoqueCasa', JSON.stringify(dados.estoque));
                if (Array.isArray(dados.mercado)) localStorage.setItem('nrskListaMercado', JSON.stringify(dados.mercado));
                if (Array.isArray(dados.contas)) localStorage.setItem('nrskContasCasa', JSON.stringify(dados.contas));
                if (Array.isArray(dados.tarefas)) localStorage.setItem('nrskTarefasCasa', JSON.stringify(dados.tarefas));
                if (dados.financas && typeof dados.financas === 'object' && !Array.isArray(dados.financas)) localStorage.setItem('nrskFinancas', JSON.stringify(dados.financas));
                if (dados.horta && typeof dados.horta === 'object' && !Array.isArray(dados.horta)) localStorage.setItem('nrskHorta', JSON.stringify(dados.horta));
                if (Array.isArray(dados.notas)) localStorage.setItem('nrskNotas', JSON.stringify(dados.notas));

                carregarResumos();
                carregarResumoFinancas();
                carregarResumoHorta();
                carregarResumoNotas();
                alert('Backup Geral restaurado com sucesso nos 6 módulos!');
            } else {
                alert('Arquivo inválido. Selecione um arquivo de Backup Geral do NORSK SV.');
            }
        } catch (err) {
            alert('Erro ao ler o arquivo de backup.');
        }
    };
    leitor.readAsText(arquivo);
    event.target.value = '';
}

carregarResumos();
