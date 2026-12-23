function lerContasSalvas() {
    try {
        const bruto = localStorage.getItem('nrskContasCasa');
        if (bruto === null) return [];
        const d = validarBackupContas(JSON.parse(bruto));
        return d;
    } catch (e) { nrskSinalizarFalhaModulo('nrskContasCasa'); return []; }
}
let listaContas = lerContasSalvas();

function salvarContas() {
    localStorage.setItem('nrskContasCasa', JSON.stringify(listaContas));
}

function formatarMoeda(valor) {
    return (valor || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function formatarDataBR(dataStr) {
    if (!dataStr) return '-';
    const p = dataStr.split('-');
    return p[2] + '/' + p[1] + '/' + p[0];
}

function diasAteVencimento(dataStr) {
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    const p = dataStr.split('-');
    const venc = new Date(p[0], p[1] - 1, p[2]);
    venc.setHours(0, 0, 0, 0);
    return Math.ceil((venc - hoje) / (1000 * 60 * 60 * 24));
}

function avancarUmMes(dataStr, diaPreferido) {
    const p = dataStr.split('-');
    let ano = parseInt(p[0], 10);
    let mes = parseInt(p[1], 10);
    const diaOriginal = Number.isInteger(Number(diaPreferido)) && Number(diaPreferido) >= 1 && Number(diaPreferido) <= 31 ? Number(diaPreferido) : parseInt(p[2], 10);

    mes += 1;
    if (mes > 12) {
        mes = 1;
        ano += 1;
    }
    const ultimoDia = new Date(ano, mes, 0).getDate();
    const dia = Math.min(diaOriginal, ultimoDia);
    return ano + '-' + String(mes).padStart(2, '0') + '-' + String(dia).padStart(2, '0');
}

function exportarBackupContas() {
    nrskBaixarJson(listaContas, 'contas_nrsk_sv_' + hojeISO() + '.json');
}

function validarBackupContas(dados) {
    const lista = nrskValidarListaBackup(dados);
    if (!lista.every(function(c) { return Number.isSafeInteger(c.id) && typeof c.nome === 'string' && typeof c.categoria === 'string' && isFinite(Number(c.valor)) && Number(c.valor) >= 0 && /^\d{4}-\d{2}-\d{2}$/.test(c.vencimento || '') && typeof c.paga === 'boolean'; })) {
        throw new Error('O arquivo não contém uma lista de contas válida.');
    }
    return lista;
}

async function importarBackupContas(event, callback) {
    const arquivo = event.target.files.item(0);
    if (!arquivo) return;
    const anterior = listaContas;
    try {
        const dados = validarBackupContas(await nrskLerJsonArquivo(arquivo, 50 * 1024 * 1024));
        if (!(await nrskConfirmar('Substituir as contas atuais pelas ' + dados.length + ' conta(s) deste backup?', { titulo: 'Restaurar contas', okTexto: 'Substituir', perigo: true }))) return;
        await nrskPrepararRestauracao(['nrskContasCasa']);
        listaContas = dados;
        try { salvarContas(); } catch (e) { listaContas = anterior; throw new Error('Não foi possível salvar a restauração. Os dados atuais foram mantidos.'); }
        callback();
        nrskToast('Contas restauradas com sucesso!', 'sucesso');
    } catch (err) { nrskToast(err.message || 'Não foi possível restaurar as contas.', 'erro'); }
    finally { event.target.value = ''; }
}

function gerarPdfContas(contasFiltradas) {
    if (contasFiltradas.length === 0) return nrskToast('Nenhuma conta para gerar PDF.', 'aviso');
    const janela = window.open('', '_blank');
    if (!janela) return nrskToast('O navegador bloqueou a janela do PDF. Permita pop-ups para este app e tente de novo.', 'erro');
    const total = contasFiltradas.reduce(function(s, c) { return s + c.valor; }, 0);

    const linhas = contasFiltradas.map(function(c) {
        return '<tr><td>' + esc(c.nome) + '</td><td>' + esc(c.categoria) + '</td><td>' + formatarDataBR(c.vencimento) + '</td><td><strong>' + formatarMoeda(c.valor) + '</strong></td><td>' + (c.paga ? 'Paga' : 'Pendente') + '</td></tr>';
    }).join('');

    janela.document.write(
        '<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"><title>Relatório de Contas</title>' +
        '<style>body{font-family:Arial;padding:20px}table{width:100%;border-collapse:collapse;margin-top:15px}th,td{border:1px solid #ccc;padding:8px;text-align:left}th{background:#2d4c3e;color:#fff}</style></head><body>' +
        '<h2>NORSK SV — Relatório de Contas (' + formatarMoeda(total) + ')</h2>' +
        '<table><thead><tr><th>Conta</th><th>Categoria</th><th>Vencimento</th><th>Valor</th><th>Status</th></tr></thead><tbody>' + linhas + '</tbody></table></body></html>'
    );
    janela.document.close();
    janela.focus();
    setTimeout(function() { janela.print(); }, 250);
}
