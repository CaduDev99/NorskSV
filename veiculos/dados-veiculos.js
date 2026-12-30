const CHAVE_VEICULOS = 'nrskVeiculos';

function veiculosPadrao() { return { veiculos: [], abastecimentos: [], manutencoes: [], problemas: [], documentos: [] }; }

function estruturaVeiculosValida(d) {
    if (!d || typeof d !== 'object' || Array.isArray(d)) return false;
    try { nrskValidarObjetoBackup(d); } catch (e) { return false; }
    const listas = ['veiculos', 'abastecimentos', 'manutencoes', 'problemas', 'documentos'];
    return listas.every(function(k) {
        return d[k] === undefined || (Array.isArray(d[k]) && d[k].every(function(x) { return x && Number.isSafeInteger(x.id); }));
    }) && (d.veiculos || []).every(function(v) { return typeof v.nome === 'string' && v.nome.trim() !== ''; });
}

function lerVeiculos() {
    try {
        const bruto = localStorage.getItem(CHAVE_VEICULOS);
        if (bruto === null) return veiculosPadrao();
        const d = JSON.parse(bruto);
        if (estruturaVeiculosValida(d)) {
            const p = veiculosPadrao();
            Object.keys(p).forEach(function(k) { if (Array.isArray(d[k])) p[k] = d[k]; });
            return p;
        }
    } catch (e) {}
    nrskSinalizarFalhaModulo(CHAVE_VEICULOS);
    return veiculosPadrao();
}
let dadosVeiculos = lerVeiculos();
function salvarVeiculos() { localStorage.setItem(CHAVE_VEICULOS, JSON.stringify(dadosVeiculos)); }

function brDataV(iso) { const p = String(iso || '').split('-'); return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : '-'; }
function dinheiroV(n) { return 'R$ ' + (Math.round(Number(n) * 100) / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
function kmFmt(n) { return Number(n || 0).toLocaleString('pt-BR', { maximumFractionDigits: 0 }) + ' km'; }

// Lança (ou não) o gasto nas Finanças e devolve o id do gasto criado
function lancarGastoVeiculo(desc, valor, data, categoria, lancar) {
    if (!lancar || !(Number(valor) > 0)) return null;
    const reg = registrarGasto({ desc: desc, valor: Number(valor), data: data || hojeISO(), categoria: categoria || 'Veículo', origem: 'veiculos' });
    return reg ? reg.id : null;
}
// Desfaz um gasto lançado por este módulo (excluir registro devolve o valor à conta)
function desfazerGastoVeiculo(gastoId) {
    if (!gastoId) return;
    let f; try { f = JSON.parse(localStorage.getItem('nrskFinancas')); } catch (e) { f = null; }
    if (!f || typeof f !== 'object') return;
    const gasto = (f.gastos || []).find(function(g) { return g.id === gastoId; });
    if (!gasto) return;
    f.gastos = f.gastos.filter(function(g) { return g.id !== gastoId; });
    f.historico = (f.historico || []).filter(function(h) { return h.ref !== 'gasto-' + gastoId; });
    f.saldo = Math.round(((Number(f.saldo) || 0) + Number(gasto.valor)) * 100) / 100;
    localStorage.setItem('nrskFinancas', JSON.stringify(f));
}

function exportarBackupVeiculos() {
    nrskBaixarJson(dadosVeiculos, 'veiculos_nrsk_sv_' + hojeISO() + '.json');
}
async function importarBackupVeiculos(event, callback) {
    const arquivo = event.target.files.item(0);
    if (!arquivo) return;
    const anterior = dadosVeiculos;
    try {
        const dados = await nrskLerJsonArquivo(arquivo, 50 * 1024 * 1024);
        if (!estruturaVeiculosValida(dados)) throw new Error('O arquivo não contém um backup de veículos válido.');
        if (!(await nrskConfirmar('Substituir os dados atuais de veículos pelos deste backup?', { titulo: 'Restaurar veículos', okTexto: 'Substituir', perigo: true }))) return;
        await nrskPrepararRestauracao([CHAVE_VEICULOS]);
        const p = veiculosPadrao();
        Object.keys(p).forEach(function(k) { if (Array.isArray(dados[k])) p[k] = dados[k]; });
        dadosVeiculos = p;
        try { salvarVeiculos(); } catch (e) { dadosVeiculos = anterior; throw new Error('Não foi possível salvar a restauração. Os dados atuais foram mantidos.'); }
        callback();
        nrskToast('Veículos restaurados com sucesso!', 'sucesso');
    } catch (err) { nrskToast(err.message || 'Não foi possível restaurar os veículos.', 'erro'); }
    finally { event.target.value = ''; }
}
