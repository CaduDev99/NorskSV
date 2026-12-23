function lerEstoqueSalvo() {
    try {
        const raw = localStorage.getItem('meuEstoqueCasa');
        if (raw === null) return [];
        const d = JSON.parse(raw);
        if (Array.isArray(d) && d.every(itemEstoqueValido)) return d;
    } catch (e) {}
    nrskSinalizarFalhaModulo('meuEstoqueCasa');
    return [];
}
let estoque = lerEstoqueSalvo();

function salvarNoNavegador() {
    localStorage.setItem('meuEstoqueCasa', JSON.stringify(estoque));
}

function formatarDataBR(dataStr) {
    if (!dataStr) return '-';
    const p = dataStr.split('-');
    if (p.length !== 3) return dataStr;
    return p[2] + '/' + p[1] + '/' + p[0];
}

function verificarValidade(dataValidadeStr) {
    if (!dataValidadeStr) return null;
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    const p = dataValidadeStr.split('-');
    if (p.length !== 3) return null;
    const validade = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
    validade.setHours(0, 0, 0, 0);
    return Math.round((validade - hoje) / (1000 * 60 * 60 * 24));
}

function exportarDados() {
    nrskBaixarJson(estoque, 'backup_estoque_nrsk_sv_' + hojeISO() + '.json');
}

function itemEstoqueValido(i) {
    if (!i || typeof i.nome !== 'string' || !i.nome.trim() || !Number.isSafeInteger(i.id) || !isFinite(Number(i.quantidade)) || Number(i.quantidade) < 0 || !isFinite(Number(i.minimo)) || Number(i.minimo) < 0) return false;
    if (i.lotes !== undefined && (!Array.isArray(i.lotes) || !i.lotes.every(function(l) { return l && Number.isSafeInteger(l.id) && isFinite(Number(l.qtd)) && Number(l.qtd) >= 0 && (l.validade === undefined || typeof l.validade === 'string'); }))) return false;
    try { nrskValidarListaBackup([i]); return true; } catch (e) { return false; }
}

async function importarDados(event, callbackSucesso) {
    const arquivo = event.target.files.item(0);
    if (!arquivo) return;
    const anterior = estoque;
    try {
        const dados = await nrskLerJsonArquivo(arquivo, 50 * 1024 * 1024);
        if (!Array.isArray(dados) || !dados.every(itemEstoqueValido)) throw new Error('O arquivo não parece um backup de estoque válido do NORSK SV.');
        if (!(await nrskConfirmar('Isso vai substituir TODO o estoque atual por ' + dados.length + ' item(ns) do backup. Continuar?', { titulo: 'Restaurar estoque', okTexto: 'Substituir', perigo: true }))) return;
        await nrskPrepararRestauracao(['meuEstoqueCasa']);
        estoque = dados.map(function(i) { i.quantidade = Number(i.quantidade); i.minimo = Number(i.minimo); return i; });
        estoque.forEach(function(i) { garantirLotes(i); sincronizarLotes(i); });
        try { salvarNoNavegador(); } catch (e) { estoque = anterior; throw new Error('Não foi possível salvar a restauração. Os dados atuais foram mantidos.'); }
        if (callbackSucesso) callbackSucesso();
        nrskToast('Backup restaurado com sucesso!', 'sucesso');
    } catch (err) { nrskToast(err.message || 'Não foi possível restaurar o estoque.', 'erro'); }
    finally { event.target.value = ''; }
}

function gerarPDF(itensParaRelatorio) {
    if (itensParaRelatorio.length === 0) return nrskToast('Nenhum item na lista atual para gerar PDF.', 'aviso');

    const dataEmissao = new Date().toLocaleDateString('pt-BR');
    const janelaPrint = window.open('', '_blank');
    if (!janelaPrint) return nrskToast('O navegador bloqueou a janela do PDF. Permita pop-ups para este app e tente de novo.', 'erro');

    const linhas = itensParaRelatorio.map(function(item) {
        const unidade = item.unidade || 'un';
        let status = item.quantidade === 0 ? 'ACABOU' : (item.quantidade <= item.minimo ? 'BAIXO' : 'Em dia');
        const dias = verificarValidade(item.dataValidade);
        if (dias !== null && dias < 0) status += ' / VENCIDO';
        else if (dias !== null && dias <= 60) status += ' / VENCE EM BREVE';

        return '<tr>' +
            '<td>' + esc(item.nome) + '</td>' +
            '<td>' + esc(item.categoria) + '</td>' +
            '<td>' + esc(item.local || '-') + '</td>' +
            '<td><strong>' + item.quantidade + ' ' + esc(unidade) + '</strong></td>' +
            '<td>' + esc(formatarDataBR(item.dataArmazenamento)) + '</td>' +
            '<td>' + esc(formatarDataBR(item.dataValidade)) + '</td>' +
            '<td>' + esc(status) + '</td>' +
        '</tr>';
    }).join('');

    janelaPrint.document.write(
        '<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"><title>Estoque NORSK SV</title>' +
        '<style>body{font-family:Arial;padding:20px}table{width:100%;border-collapse:collapse;margin-top:15px;font-size:12px}th,td{border:1px solid #ccc;padding:7px;text-align:left}th{background:#2d4c3e;color:#fff}</style></head><body>' +
        '<h2>NORSK SV — Relatório de Estoque (' + dataEmissao + ')</h2>' +
        '<table><thead><tr><th>Item</th><th>Categoria</th><th>Local</th><th>Qtd</th><th>Armazenado</th><th>Validade</th><th>Status</th></tr></thead><tbody>' + linhas + '</tbody></table></body></html>'
    );
    janelaPrint.document.close();
    janelaPrint.focus();
    setTimeout(function() { janelaPrint.print(); }, 250);
}
