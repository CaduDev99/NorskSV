let estoque = JSON.parse(localStorage.getItem('meuEstoqueCasa')) || [];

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
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(estoque));
    const link = document.createElement('a');
    link.setAttribute("href", dataStr);
    link.setAttribute("download", "backup_estoque_nrsk_sv.json");
    document.body.appendChild(link);
    link.click();
    link.remove();
}

function itemEstoqueValido(i) {
    return i && typeof i.nome === 'string' && isFinite(i.quantidade) && isFinite(i.minimo);
}

function importarDados(event, callbackSucesso) {
    const arquivo = event.target.files.item(0);
    if (!arquivo) return;
    const leitor = new FileReader();
    leitor.onload = function(e) {
        try {
            const dados = JSON.parse(e.target.result);
            if (!Array.isArray(dados) || !dados.every(itemEstoqueValido)) {
                alert('Arquivo inválido: não parece um backup de estoque do NORSK SV.');
                return;
            }
            if (!confirm('Isso vai substituir TODO o estoque atual por ' + dados.length + ' item(ns) do backup. Continuar?')) return;
            estoque = dados;
            estoque.forEach(function(i) { garantirLotes(i); sincronizarLotes(i); });
            salvarNoNavegador();
            if (callbackSucesso) callbackSucesso();
            alert('Backup restaurado com sucesso!');
        } catch (err) {
            alert('Erro ao ler o arquivo de backup.');
        }
    };
    leitor.readAsText(arquivo);
    event.target.value = '';
}

function gerarPDF(itensParaRelatorio) {
    if (itensParaRelatorio.length === 0) return alert('Nenhum item na lista atual para gerar PDF.');

    const dataEmissao = new Date().toLocaleDateString('pt-BR');
    const janelaPrint = window.open('', '_blank');
    if (!janelaPrint) return alert('O navegador bloqueou a janela do PDF. Permita pop-ups para este app e tente de novo.');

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
            '<td>' + formatarDataBR(item.dataArmazenamento) + '</td>' +
            '<td>' + formatarDataBR(item.dataValidade) + '</td>' +
            '<td>' + status + '</td>' +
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
