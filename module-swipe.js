(function() {
    'use strict';
    var path = location.pathname.toLowerCase();
    var byId = function(id) { return document.getElementById(id); };
    var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
    var DUR_SLIDE = 300;
    var DUR_SNAP = 230;

    var config = null;
    if (/\/mercado\//.test(path)) {
        config = {
            tabs: [byId('tabPlanejar'), byId('tabComprar')],
            panels: [byId('secaoPlanejar'), byId('secaoComprar')],
            tabbar: document.querySelector('.mode-switcher'),
            active: function() { return byId('tabComprar') && byId('tabComprar').classList.contains('active') ? 1 : 0; }
        };
    } else if (/\/horta\//.test(path)) {
        config = {
            tabs: [byId('tabCulturas'), byId('tabGuia')],
            panels: [byId('aba-culturas'), byId('aba-guia')],
            tabbar: document.querySelector('.fin-tabs'),
            active: function() { return byId('tabGuia') && byId('tabGuia').classList.contains('active') ? 1 : 0; }
        };
    } else if (/\/financas\//.test(path)) {
        config = {
            tabs: [byId('tabGeral'), byId('tabInvestimentos')],
            panels: [byId('aba-geral'), byId('aba-investimentos')],
            tabbar: document.querySelector('.fin-tabs'),
            active: function() { return byId('tabInvestimentos') && byId('tabInvestimentos').classList.contains('active') ? 1 : 0; }
        };
    } else if (/\/tarefas\//.test(path)) {
        config = {
            tabs: [byId('tabPendentes'), byId('tabHistorico')],
            panels: [byId('listaTarefas')],
            tabbar: document.querySelector('.tabs-bar'),
            singlePanel: true,
            active: function() { return byId('tabHistorico') && byId('tabHistorico').classList.contains('active') ? 1 : 0; }
        };
    } else if (/\/notas\//.test(path)) {
        var filtro = byId('notasFiltro');
        if (filtro) {
            config = {
                tabs: [],
                panels: [byId('listaNotas')],
                singlePanel: true,
                active: function() { return Math.max(0, Array.prototype.findIndex.call(filtro.options, function(o) { return o.value === filtro.value; })); },
                go: function(index) {
                    filtro.selectedIndex = index;
                    filtro.dispatchEvent(new Event('change', { bubbles: true }));
                },
                count: function() { return filtro.options.length; }
            };
        }
    }
    if (!config) return;

    var totalTabs = function() { return config.count ? config.count() : config.tabs.length; };
    var hasDualPanels = !config.singlePanel && config.panels.length >= 2 && config.panels[0] && config.panels[1];

    // ---- Indicador deslizante (pill) suave na barra de abas ----
    var tabbar = config.tabbar;
    var pill = null;
    function atualizarPill(instantaneo) {
        if (!tabbar || !pill || !config.tabs.length) return;
        var idx = config.active();
        var btn = config.tabs[idx];
        if (!btn) return;
        if (instantaneo) pill.style.transition = 'none';
        else pill.style.transition = 'transform ' + DUR_SLIDE + 'ms ' + EASE + ', width ' + DUR_SLIDE + 'ms ' + EASE;
        pill.style.width = btn.offsetWidth + 'px';
        pill.style.height = btn.offsetHeight + 'px';
        pill.style.transform = 'translate3d(' + btn.offsetLeft + 'px, ' + btn.offsetTop + 'px, 0)';
        if (instantaneo) { void pill.offsetWidth; pill.style.transition = ''; }
    }
    if (tabbar && config.tabs.length >= 2) {
        tabbar.classList.add('nrsk-tabbar-slide');
        pill = document.createElement('span');
        pill.className = 'nrsk-tab-pill';
        pill.setAttribute('aria-hidden', 'true');
        tabbar.insertBefore(pill, tabbar.firstChild);
        requestAnimationFrame(function() { atualizarPill(true); });
        window.addEventListener('resize', function() { atualizarPill(true); });
        window.addEventListener('load', function() { atualizarPill(true); });
    }
    window.nrskSyncTabPill = function() { atualizarPill(false); };

    // ---- Utilitários de palco / limpeza para deslize duplo real ----
    var animando = false;
    var ignorarClick = false;
    var stageEl = null;

    function prepararStage(pA, pB) {
        var pai = pA.parentNode;
        if (!pai) return null;
        stageEl = pai;
        if (getComputedStyle(pai).position === 'static') pai.dataset.nrskPos = '1', pai.style.position = 'relative';
        pai.classList.add('nrsk-pager-active');
        // Medir altura e manter pA no fluxo, pB posicionado por cima lado a lado
        var topOffset = pA.offsetTop;
        var width = pA.getBoundingClientRect().width || pai.getBoundingClientRect().width || window.innerWidth;
        pA.style.willChange = 'transform, opacity';
        pB.style.willChange = 'transform, opacity';
        pB.style.display = 'block';
        pB.style.position = 'absolute';
        pB.style.top = topOffset + 'px';
        pB.style.left = pA.offsetLeft + 'px';
        pB.style.width = width + 'px';
        pB.style.zIndex = '2';
        pA.style.zIndex = '1';
        return { width: width, topOffset: topOffset };
    }

    function limparEstilosPanel(p) {
        if (!p) return;
        p.style.transform = '';
        p.style.transition = '';
        p.style.opacity = '';
        p.style.willChange = '';
        p.style.position = '';
        p.style.top = '';
        p.style.left = '';
        p.style.width = '';
        p.style.zIndex = '';
    }

    function finalizarStage(pA, pB) {
        limparEstilosPanel(pA);
        limparEstilosPanel(pB);
        if (stageEl) {
            stageEl.classList.remove('nrsk-pager-active');
            if (stageEl.dataset.nrskPos) { stageEl.style.position = ''; delete stageEl.dataset.nrskPos; }
            stageEl = null;
        }
    }

    function dispararTrocaSemAnimar(toIdx) {
        ignorarClick = true;
        try {
            if (config.go) config.go(toIdx);
            else if (config.tabs[toIdx]) config.tabs[toIdx].click();
        } finally {
            ignorarClick = false;
        }
        atualizarPill(false);
    }

    // ---- Transição animada dupla (clique ou commit de toque) ----
    function animarDuplo(fromIdx, toIdx, largura, startOffsetPx, startFromOpacity, startToOpacity, onDone) {
        var pA = config.panels[fromIdx];
        var pB = config.panels[toIdx];
        if (!pA || !pB || fromIdx === toIdx) { if (onDone) onDone(); return; }
        if (reducedMotion) {
            dispararTrocaSemAnimar(toIdx);
            if (onDone) onDone();
            return;
        }
        animando = true;
        var dir = toIdx > fromIdx ? 1 : -1;
        var info = startOffsetPx === null ? prepararStage(pA, pB) : { width: largura };
        var W = (info && info.width) || window.innerWidth;

        if (startOffsetPx === null) {
            pA.style.transition = 'none';
            pB.style.transition = 'none';
            pA.style.transform = 'translate3d(0, 0, 0)';
            pA.style.opacity = '1';
            pB.style.transform = 'translate3d(' + (dir * W) + 'px, 0, 0)';
            pB.style.opacity = '0.55';
            void pB.offsetWidth;
        }

        // Move a pill imediatamente para acompanhar a transição
        var btnTo = config.tabs[toIdx];
        if (tabbar && pill && btnTo) {
            pill.style.transition = 'transform ' + DUR_SLIDE + 'ms ' + EASE + ', width ' + DUR_SLIDE + 'ms ' + EASE;
            pill.style.width = btnTo.offsetWidth + 'px';
            pill.style.height = btnTo.offsetHeight + 'px';
            pill.style.transform = 'translate3d(' + btnTo.offsetLeft + 'px, ' + btnTo.offsetTop + 'px, 0)';
        }

        var trans = 'transform ' + DUR_SLIDE + 'ms ' + EASE + ', opacity ' + DUR_SLIDE + 'ms ' + EASE;
        pA.style.transition = trans;
        pB.style.transition = trans;
        pA.style.transform = 'translate3d(' + (-dir * W * 0.92) + 'px, 0, 0)';
        pA.style.opacity = '0.25';
        pB.style.transform = 'translate3d(0, 0, 0)';
        pB.style.opacity = '1';

        var encerrado = false;
        function concluir() {
            if (encerrado) return;
            encerrado = true;
            pB.removeEventListener('transitionend', aoFim);
            finalizarStage(pA, pB);
            dispararTrocaSemAnimar(toIdx);
            animando = false;
            if (onDone) onDone();
        }
        function aoFim(ev) {
            if (ev.target === pB && ev.propertyName === 'transform') concluir();
        }
        pB.addEventListener('transitionend', aoFim);
        setTimeout(concluir, DUR_SLIDE + 70);
    }

    // ---- Transição para painel único (Tarefas / Notas) ----
    function animarUnico(dir, aplicar) {
        var panel = config.panels[0];
        if (!panel || reducedMotion) { aplicar(); atualizarPill(false); return; }
        animando = true;
        var outX = dir < 0 ? -36 : 36;
        var inX = -outX;
        panel.style.willChange = 'transform, opacity';
        panel.style.transition = 'transform 140ms ease-in, opacity 140ms ease-in';
        panel.style.transform = 'translate3d(' + outX + 'px, 0, 0)';
        panel.style.opacity = '0';
        setTimeout(function() {
            aplicar();
            atualizarPill(false);
            panel.style.transition = 'none';
            panel.style.transform = 'translate3d(' + inX + 'px, 0, 0)';
            panel.style.opacity = '0';
            void panel.offsetWidth;
            panel.style.transition = 'transform 280ms ' + EASE + ', opacity 240ms ' + EASE;
            panel.style.transform = 'translate3d(0, 0, 0)';
            panel.style.opacity = '1';
            setTimeout(function() {
                limparEstilosPanel(panel);
                animando = false;
            }, 300);
        }, 145);
    }

    // ---- Intercepta cliques nas abas para deslize suave também no toque/clique ----
    if (config.tabs.length >= 2) {
        config.tabs.forEach(function(tab, idx) {
            if (!tab) return;
            tab.addEventListener('click', function(ev) {
                if (ignorarClick) return;
                var cur = config.active();
                if (idx === cur) { atualizarPill(false); return; }
                if (animando) { ev.preventDefault(); ev.stopImmediatePropagation(); return; }
                if (hasDualPanels && !reducedMotion) {
                    ev.preventDefault();
                    ev.stopImmediatePropagation();
                    animarDuplo(cur, idx, null, null, null, null);
                } else if (config.singlePanel && !reducedMotion) {
                    ev.preventDefault();
                    ev.stopImmediatePropagation();
                    animarUnico(idx > cur ? -1 : 1, function() { dispararTrocaSemAnimar(idx); });
                } else {
                    setTimeout(function() { atualizarPill(false); }, 0);
                }
            }, true);
        });
    }

    // ---- Deslize interativo acompanhando o dedo (1:1) ----
    var area = byId('financas-main') || document.querySelector('.fin-main') || document.querySelector('main') || document.body;
    var gesture = null;

    function isMobile() { return window.matchMedia('(max-width: 700px)').matches; }

    area.addEventListener('touchstart', function(ev) {
        if (animando || !isMobile() || ev.touches.length !== 1) return;
        var t = ev.touches[0];
        if (t.clientX < 18) return; // deixa o gesto nativo de voltar do Android livre
        if (ev.target.closest('button, a, input, select, textarea, [contenteditable="true"], .modal-overlay, .finance-help-overlay, .nrsk-modal-backdrop, .nrsk-pin-lock, .horizontal-scroll, .chart-box svg')) return;
        gesture = {
            startX: t.clientX,
            startY: t.clientY,
            lastX: t.clientX,
            lastT: Date.now(),
            lock: null,
            curIdx: config.active(),
            targetIdx: -1,
            width: 0,
            prepared: false,
            dx: 0
        };
    }, { passive: true });

    area.addEventListener('touchmove', function(ev) {
        if (!gesture || ev.touches.length !== 1) return;
        var t = ev.touches[0];
        var dx = t.clientX - gesture.startX;
        var dy = t.clientY - gesture.startY;

        if (!gesture.lock) {
            if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
            if (Math.abs(dx) > Math.abs(dy) * 1.15) gesture.lock = 'x';
            else { gesture.lock = 'y'; return; }
        }
        if (gesture.lock !== 'x') return;

        gesture.dx = dx;
        gesture.lastX = t.clientX;
        gesture.lastT = Date.now();
        var dir = dx < 0 ? 1 : -1;
        var nextIdx = gesture.curIdx + dir;
        var valid = nextIdx >= 0 && nextIdx < totalTabs();

        if (hasDualPanels && !reducedMotion) {
            var pA = config.panels[gesture.curIdx];
            if (valid) {
                var pB = config.panels[nextIdx];
                if (!gesture.prepared || gesture.targetIdx !== nextIdx) {
                    if (gesture.prepared && gesture.targetIdx >= 0 && gesture.targetIdx !== nextIdx) {
                        var oldB = config.panels[gesture.targetIdx];
                        if (oldB) { limparEstilosPanel(oldB); oldB.style.display = 'none'; }
                    }
                    var info = prepararStage(pA, pB);
                    gesture.width = (info && info.width) || window.innerWidth;
                    gesture.targetIdx = nextIdx;
                    gesture.prepared = true;
                }
                var W = gesture.width;
                var pct = Math.min(1, Math.abs(dx) / W);
                pA.style.transition = 'none';
                pB.style.transition = 'none';
                pA.style.transform = 'translate3d(' + dx + 'px, 0, 0)';
                pA.style.opacity = String(1 - pct * 0.22);
                pB.style.transform = 'translate3d(' + (dx + dir * W) + 'px, 0, 0)';
                pB.style.opacity = String(0.65 + pct * 0.35);
            } else {
                // Efeito elástico sutil nas bordas
                if (gesture.prepared && gesture.targetIdx >= 0) {
                    var prevB = config.panels[gesture.targetIdx];
                    if (prevB) { limparEstilosPanel(prevB); prevB.style.display = 'none'; }
                    gesture.prepared = false;
                    gesture.targetIdx = -1;
                }
                var rubber = Math.sign(dx) * Math.min(44, Math.pow(Math.abs(dx), 0.78) * 1.15);
                pA.style.transition = 'none';
                pA.style.transform = 'translate3d(' + rubber + 'px, 0, 0)';
            }
            ev.preventDefault();
        } else if (config.singlePanel && !reducedMotion) {
            var sp = config.panels[0];
            if (sp) {
                var lim = valid ? Math.max(-72, Math.min(72, dx * 0.42)) : Math.sign(dx) * Math.min(34, Math.abs(dx) * 0.25);
                sp.style.transition = 'none';
                sp.style.transform = 'translate3d(' + lim + 'px, 0, 0)';
                sp.style.opacity = String(valid ? Math.max(0.7, 1 - Math.abs(dx) / 500) : 1);
            }
            if (Math.abs(dx) > 12) ev.preventDefault();
        }
    }, { passive: false });

    function encerrarGesto() {
        if (!gesture) return;
        var g = gesture;
        gesture = null;
        if (g.lock !== 'x') return;

        var dx = g.dx;
        var dt = Math.max(1, Date.now() - g.lastT + 16);
        var vx = dx / Math.max(80, dt);
        var dir = dx < 0 ? 1 : -1;
        var nextIdx = g.curIdx + dir;
        var valid = nextIdx >= 0 && nextIdx < totalTabs();
        var W = g.width || window.innerWidth;
        var passou = valid && (Math.abs(dx) > W * 0.22 || (Math.abs(dx) > 36 && Math.abs(vx) > 0.25));

        if (hasDualPanels && !reducedMotion) {
            var pA = config.panels[g.curIdx];
            if (g.prepared && g.targetIdx >= 0) {
                var pB = config.panels[g.targetIdx];
                if (passou) {
                    animarDuplo(g.curIdx, g.targetIdx, W, dx, null, null);
                } else {
                    // Volta suavemente para a aba atual
                    animando = true;
                    var snap = 'transform ' + DUR_SNAP + 'ms ' + EASE + ', opacity ' + DUR_SNAP + 'ms ' + EASE;
                    pA.style.transition = snap;
                    pB.style.transition = snap;
                    pA.style.transform = 'translate3d(0, 0, 0)';
                    pA.style.opacity = '1';
                    pB.style.transform = 'translate3d(' + (dir * W) + 'px, 0, 0)';
                    pB.style.opacity = '0.55';
                    setTimeout(function() {
                        finalizarStage(pA, pB);
                        pB.style.display = 'none';
                        animando = false;
                    }, DUR_SNAP + 30);
                }
            } else {
                pA.style.transition = 'transform ' + DUR_SNAP + 'ms ' + EASE;
                pA.style.transform = 'translate3d(0, 0, 0)';
                setTimeout(function() { limparEstilosPanel(pA); }, DUR_SNAP + 20);
            }
            return;
        }

        if (config.singlePanel) {
            var sp = config.panels[0];
            if (passou) {
                animarUnico(dx < 0 ? -1 : 1, function() { dispararTrocaSemAnimar(nextIdx); });
            } else if (sp) {
                sp.style.transition = 'transform ' + DUR_SNAP + 'ms ' + EASE + ', opacity ' + DUR_SNAP + 'ms ' + EASE;
                sp.style.transform = 'translate3d(0, 0, 0)';
                sp.style.opacity = '1';
                setTimeout(function() { limparEstilosPanel(sp); }, DUR_SNAP + 20);
            }
        }
    }

    area.addEventListener('touchend', encerrarGesto, { passive: true });
    area.addEventListener('touchcancel', encerrarGesto, { passive: true });
})();
