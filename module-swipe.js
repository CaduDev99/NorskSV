(function() {
    'use strict';
    var path = location.pathname.toLowerCase();
    var config = null;
    var byId = function(id) { return document.getElementById(id); };
    if (/\/mercado\//.test(path)) {
        config = {
            tabs: [byId('tabPlanejar'), byId('tabComprar')],
            panels: [byId('secaoPlanejar'), byId('secaoComprar')],
            active: function() { return byId('tabComprar').classList.contains('active') ? 1 : 0; }
        };
    } else if (/\/horta\//.test(path)) {
        config = {
            tabs: [byId('tabCulturas'), byId('tabGuia')],
            panels: [byId('aba-culturas'), byId('aba-guia')],
            active: function() { return byId('tabGuia').classList.contains('active') ? 1 : 0; }
        };
    } else if (/\/tarefas\//.test(path)) {
        config = {
            tabs: [byId('tabPendentes'), byId('tabHistorico')],
            panels: [byId('listaTarefas')],
            active: function() { return byId('tabHistorico').classList.contains('active') ? 1 : 0; }
        };
    } else if (/\/notas\//.test(path)) {
        var filtro = byId('notasFiltro');
        config = {
            tabs: [], panels: [byId('listaNotas')],
            active: function() { return Math.max(0, Array.prototype.findIndex.call(filtro.options, function(o) { return o.value === filtro.value; })); },
            go: function(index) {
                filtro.selectedIndex = index;
                filtro.dispatchEvent(new Event('change', { bubbles: true }));
            },
            count: function() { return filtro.options.length; }
        };
    }
    function animar(direcao) {
        if (!config) return;
        var painel = config.panels.find(function(p) { return p && p.style.display !== 'none' && !p.hidden; }) || config.panels.find(Boolean);
        if (!painel) return;
        painel.classList.remove('nrsk-swipe-esquerda', 'nrsk-swipe-direita');
        void painel.offsetWidth;
        painel.classList.add(direcao < 0 ? 'nrsk-swipe-esquerda' : 'nrsk-swipe-direita');
        setTimeout(function() { painel.classList.remove('nrsk-swipe-esquerda', 'nrsk-swipe-direita'); }, 300);
    }
    if (config && config.tabs.length) {
        config.tabs.forEach(function(tab) {
            if (tab) tab.addEventListener('click', function() {
                var indice = config.active();
                animar(indice === 0 ? 1 : -1);
            });
        });
    }
    if (/\/financas\//.test(path)) {
        config = {
            tabs: [byId('tabGeral'), byId('tabInvestimentos')],
            panels: [byId('aba-geral'), byId('aba-investimentos')]
        };
        config.tabs.forEach(function(tab, index) {
            tab.addEventListener('click', function() { animar(index === 0 ? 1 : -1); });
        });
        return; // Finanças já possui seu próprio gesto de toque.
    }
    if (!config) return;
    var area = document.querySelector('.fin-main') || document.querySelector('main') || document.body;
    var inicio = null;
    area.addEventListener('touchstart', function(evento) {
        if (!window.matchMedia('(max-width: 700px)').matches || evento.touches.length !== 1) return;
        if (evento.target.closest('button, a, input, select, textarea, [contenteditable="true"], .modal-overlay, .finance-help-overlay, .horizontal-scroll')) { inicio = null; return; }
        inicio = { x: evento.touches[0].clientX, y: evento.touches[0].clientY };
    }, { passive: true });
    area.addEventListener('touchend', function(evento) {
        if (!inicio || !evento.changedTouches.length) return;
        var dx = evento.changedTouches[0].clientX - inicio.x;
        var dy = evento.changedTouches[0].clientY - inicio.y;
        inicio = null;
        if (Math.abs(dx) < 55 || Math.abs(dx) < Math.abs(dy) * 1.25) return;
        var total = config.count ? config.count() : config.tabs.length;
        var atual = config.active();
        var prox = dx < 0 ? Math.min(total - 1, atual + 1) : Math.max(0, atual - 1);
        if (prox === atual) return;
        var aplicar = config.go || function(i) { if (config.tabs[i]) config.tabs[i].click(); };
        aplicar(prox);
        if (config.go) animar(dx < 0 ? -1 : 1);
    }, { passive: true });
    area.addEventListener('touchcancel', function() { inicio = null; }, { passive: true });
})();
