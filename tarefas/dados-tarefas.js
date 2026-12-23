function lerTarefasSalvas() {
    try {
        const raw = localStorage.getItem('nrskTarefasCasa');
        if (raw === null) return [];
        return validarBackupTarefas(JSON.parse(raw));
    } catch (e) { nrskSinalizarFalhaModulo('nrskTarefasCasa'); return []; }
}
let listaTarefas = lerTarefasSalvas();

function salvarTarefas() {
    localStorage.setItem('nrskTarefasCasa', JSON.stringify(listaTarefas));
}

function formatarDataBR(dataStr) {
    if (!dataStr) return '';
    const p = dataStr.split('-');
    return p[2] + '/' + p[1] + '/' + p[0];
}

function exportarBackupTarefas() {
    nrskBaixarJson(listaTarefas, 'tarefas_nrsk_sv_' + hojeISO() + '.json');
}

function validarBackupTarefas(dados) {
    const lista = nrskValidarListaBackup(dados);
    if (!lista.every(function(t) { return typeof t.titulo === 'string' && typeof t.categoria === 'string' && ['alta', 'media', 'baixa'].indexOf(t.prioridade) >= 0 && typeof t.feita === 'boolean'; })) {
        throw new Error('O arquivo não contém uma lista de tarefas válida.');
    }
    return lista;
}

async function importarBackupTarefas(event, callback) {
    const arquivo = event.target.files.item(0);
    if (!arquivo) return;
    const anterior = listaTarefas;
    try {
        const dados = validarBackupTarefas(await nrskLerJsonArquivo(arquivo, 50 * 1024 * 1024));
        if (!(await nrskConfirmar('Substituir a lista atual pelas ' + dados.length + ' tarefa(s) deste backup?', { titulo: 'Restaurar tarefas', okTexto: 'Substituir', perigo: true }))) return;
        await nrskPrepararRestauracao(['nrskTarefasCasa']);
        listaTarefas = dados;
        try { salvarTarefas(); } catch (e) { listaTarefas = anterior; throw new Error('Não foi possível salvar a restauração. Os dados atuais foram mantidos.'); }
        callback();
        nrskToast('Tarefas restauradas com sucesso!', 'sucesso');
    } catch (err) { nrskToast(err.message || 'Não foi possível restaurar as tarefas.', 'erro'); }
    finally { event.target.value = ''; }
}

function gerarPdfTarefas(tarefasFiltradas, ehHistorico) {
    if (tarefasFiltradas.length === 0) return nrskToast('Nenhuma tarefa nesta aba para gerar PDF.', 'aviso');
    const janela = window.open('', '_blank');
    if (!janela) return nrskToast('O navegador bloqueou a janela do PDF. Permita pop-ups para este app e tente novamente.', 'erro');
    const tituloRelatorio = ehHistorico ? 'Histórico de Tarefas Concluídas' : 'Tarefas Pendentes';

    const linhas = tarefasFiltradas.map(function(t) {
        const prazo = t.data ? formatarDataBR(t.data) + (t.hora ? ' às ' + t.hora : '') : 'Sem prazo';
        const statusCol = t.feita ? ('Concluída' + (t.concluidaEm ? ' em ' + t.concluidaEm : '')) : 'Pendente';
        return '<tr><td>' + esc(t.titulo) + '</td><td>' + esc(t.categoria) + '</td><td>' + esc(String(t.prioridade || 'baixa').toUpperCase()) + '</td><td>' + esc(prazo) + '</td><td>' + esc(statusCol) + '</td></tr>';
    }).join('');

    janela.document.write(
        '<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"><title>' + tituloRelatorio + '</title>' +
        '<style>body{font-family:Arial;padding:20px}table{width:100%;border-collapse:collapse;margin-top:15px}th,td{border:1px solid #ccc;padding:8px;text-align:left}th{background:#2d4c3e;color:#fff}</style></head><body>' +
        '<h2>NORSK SV — ' + tituloRelatorio + '</h2>' +
        '<table><thead><tr><th>Tarefa</th><th>Categoria</th><th>Prioridade</th><th>Prazo</th><th>Status / Conclusão</th></tr></thead><tbody>' + linhas + '</tbody></table></body></html>'
    );
    janela.document.close();
    janela.focus();
    setTimeout(function() { janela.print(); }, 250);
}
