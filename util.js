// Utilitarios compartilhados (carregar antes dos scripts de cada modulo)
function esc(texto) {
    return String(texto == null ? '' : texto).replace(/[&<>"']/g, function(c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
}

function novoId() {
    return Date.now() * 1000 + Math.floor(Math.random() * 1000);
}

function normalizarNome(nome) {
    return String(nome || '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

// Converte quantidade entre unidades compativeis. Retorna null se incompativeis.
function converterQtd(qtd, de, para) {
    if (de === para) return qtd;
    const fatores = { 'kg>g': 1000, 'g>kg': 0.001, 'L>ml': 1000, 'ml>L': 0.001 };
    const f = fatores[de + '>' + para];
    return f === undefined ? null : qtd * f;
}
