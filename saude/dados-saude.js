const CHAVE_SAUDE = 'nrskSaude';

function saudePadrao() { return { medicamentos: [], consultas: [], registros: [], kit: [] }; }

function estruturaSaudeValida(d) {
    if (!d || typeof d !== 'object' || Array.isArray(d)) return false;
    try { nrskValidarObjetoBackup(d); } catch (e) { return false; }
    return ['medicamentos', 'consultas', 'registros', 'kit'].every(function(k) {
        return d[k] === undefined || (Array.isArray(d[k]) && d[k].every(function(x) { return x && Number.isSafeInteger(x.id); }));
    });
}
function lerSaude() {
    try {
        const bruto = localStorage.getItem(CHAVE_SAUDE);
        if (bruto === null) return saudePadrao();
        const d = JSON.parse(bruto);
        if (estruturaSaudeValida(d)) {
            const p = saudePadrao();
            Object.keys(p).forEach(function(k) { if (Array.isArray(d[k])) p[k] = d[k]; });
            return p;
        }
    } catch (e) {}
    nrskSinalizarFalhaModulo(CHAVE_SAUDE);
    return saudePadrao();
}
let dadosSaude = lerSaude();
function salvarSaude() { localStorage.setItem(CHAVE_SAUDE, JSON.stringify(dadosSaude)); }

function brDataS(iso) { const p = String(iso || '').split('-'); return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : (p.length === 2 ? p[1] + '/' + p[0] : '-'); }
// validade AAAA-MM: vencido se o mês já passou
function statusValidade(mesAno) {
    if (!mesAno) return { t: '', k: '' };
    const atual = hojeISO().slice(0, 7);
    if (mesAno < atual) return { t: '⚠️ Vencido em ' + brDataS(mesAno), k: 'atrasado' };
    const p = mesAno.split('-'), a = atual.split('-');
    const meses = (+p[0] - +a[0]) * 12 + (+p[1] - +a[1]);
    if (meses <= 2) return { t: '🟡 Vence em ' + brDataS(mesAno), k: 'alerta' };
    return { t: 'Validade ' + brDataS(mesAno), k: '' };
}

function exportarBackupSaude() {
    nrskBaixarJson(dadosSaude, 'saude_nrsk_sv_' + hojeISO() + '.json');
}
async function importarBackupSaude(event, callback) {
    const arquivo = event.target.files.item(0);
    if (!arquivo) return;
    const anterior = dadosSaude;
    try {
        const dados = await nrskLerJsonArquivo(arquivo, 50 * 1024 * 1024);
        if (!estruturaSaudeValida(dados)) throw new Error('O arquivo não contém um backup de saúde válido.');
        if (!(await nrskConfirmar('Substituir os dados atuais de saúde pelos deste backup?', { titulo: 'Restaurar saúde', okTexto: 'Substituir', perigo: true }))) return;
        await nrskPrepararRestauracao([CHAVE_SAUDE]);
        const p = saudePadrao();
        Object.keys(p).forEach(function(k) { if (Array.isArray(dados[k])) p[k] = dados[k]; });
        dadosSaude = p;
        try { salvarSaude(); } catch (e) { dadosSaude = anterior; throw new Error('Não foi possível salvar a restauração. Os dados atuais foram mantidos.'); }
        callback();
        nrskToast('Saúde restaurada com sucesso!', 'sucesso');
    } catch (err) { nrskToast(err.message || 'Não foi possível restaurar a saúde.', 'erro'); }
    finally { event.target.value = ''; }
}
