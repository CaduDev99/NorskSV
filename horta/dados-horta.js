const CHAVE_HORTA = 'nrskHorta';

function lerHorta() {
    try {
        const bruto = localStorage.getItem(CHAVE_HORTA);
        if (bruto === null) return { regiao: 'SE', culturas: [] };
        const d = JSON.parse(bruto);
        const culturasValidas = d && Array.isArray(d.culturas) && d.culturas.every(function(c) {
            return c && Number.isSafeInteger(c.id) && typeof c.nome === 'string' &&
                (c.registros === undefined || (Array.isArray(c.registros) && c.registros.every(function(r) { return r && Number.isSafeInteger(r.id) && typeof r.tipo === 'string'; }))) &&
                (c.fotos === undefined || (Array.isArray(c.fotos) && c.fotos.every(function(f) { return f && Number.isSafeInteger(f.id) && typeof (f.legenda || '') === 'string'; })));
        });
        if (culturasValidas) return { regiao: REGIOES[d.regiao] ? d.regiao : 'SE', culturas: d.culturas };
    } catch (e) {}
    nrskSinalizarFalhaModulo(CHAVE_HORTA);
    return { regiao: 'SE', culturas: [] };
}
let horta = lerHorta();
function salvarHorta() { localStorage.setItem(CHAVE_HORTA, JSON.stringify(horta)); }

function brData(iso) { const p = String(iso || '').split('-'); return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : '-'; }
function brMes(chave) { const p = String(chave || '').split('-'); return p.length === 2 ? MESES_NOME[+p[1] - 1] + '/' + p[0] : '-'; }
function mesAtualChave() { return hojeISO().slice(0, 7); }
function diffMeses(a, b) { const x = a.split('-'), y = b.split('-'); return (+y[0] - +x[0]) * 12 + (+y[1] - +x[1]); }

function somarDias(iso, dias) {
    const p = iso.split('-'), d = new Date(+p[0], +p[1] - 1, +p[2] + dias);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function diasDesde(iso) {
    const p = String(iso || '').split('-'); if (p.length !== 3) return null;
    const h = new Date(); h.setHours(0, 0, 0, 0);
    return Math.round((h - new Date(+p[0], +p[1] - 1, +p[2])) / 86400000);
}
function itemDoGuia(nome) {
    const k = normalizarNome(nome);
    return GUIA.find(function(g) { return normalizarNome(g.n) === k; }) || null;
}
// Sugestão de mês de colheita: data do plantio + ciclo mínimo do guia
function colheitaSugerida(nome, plantioIso) {
    const g = itemDoGuia(nome); if (!g || !plantioIso) return '';
    return somarDias(plantioIso, g.ciclo[0]).slice(0, 7);
}
function statusColheita(c) {
    if (c.status === 'colhida') return { t: '✅ Colhida' + (c.colhidaEm ? ' em ' + brData(c.colhidaEm) : ''), k: 'ok' };
    if (!c.colheita) return { t: 'Sem previsão de colheita', k: 'neutro' };
    const d = diffMeses(mesAtualChave(), c.colheita);
    if (d < 0) return { t: '⚠️ Colheita atrasada (' + brMes(c.colheita) + ')', k: 'atrasada' };
    if (d === 0) return { t: '🧺 Colher este mês', k: 'agora' };
    return { t: '🗓️ Colheita em ' + brMes(c.colheita) + ' (' + d + (d === 1 ? ' mês)' : ' meses)'), k: 'futuro' };
}
