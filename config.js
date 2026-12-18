// Configurações globais: tema claro/escuro, notificações e avisos (estoque, contas, tarefas)
(function() {
    var raiz = document.currentScript.src.replace(/config\.js.*$/, '');
    var html = document.documentElement;
    window.nrskCapPlugin = window.nrskCapPlugin || function(nome) {
        var c = window.Capacitor;
        if (!c) return null;
        if (c.Plugins && c.Plugins[nome]) return c.Plugins[nome];
        if (typeof c.registerPlugin !== 'function') return null;
        c.__nrskPlugins = c.__nrskPlugins || {};
        if (!c.__nrskPlugins[nome]) c.__nrskPlugins[nome] = c.registerPlugin(nome);
        return c.__nrskPlugins[nome];
    };
    var ultimoSomNotificacao = 0;
    function tocarSomNotificacao() {
        if (!/Electron/i.test(navigator.userAgent)) return;
        var agora = Date.now();
        if (agora - ultimoSomNotificacao < 1500) return;
        ultimoSomNotificacao = agora;
        try {
            var som = new Audio(new URL('assets/notification-sound.mp3', new URL(raiz, document.baseURI)).href);
            som.volume = 0.8;
            som.play().catch(function() {});
        } catch (e) {}
    }
    function ler(k) { try { return JSON.parse(localStorage.getItem(k)) || []; } catch (e) { return []; } }
    function cfg() { try { return JSON.parse(localStorage.getItem('nrskConfig')) || {}; } catch (e) { return {}; } }
    function salvarCfg(c) { localStorage.setItem('nrskConfig', JSON.stringify(c)); }

    function aplicarTema(t) {
        html.setAttribute('data-tema', t);
        var m = document.querySelector('meta[name="theme-color"]');
        if (m) m.setAttribute('content', t === 'claro' ? '#f2f5f3' : '#1e2421');
    }
    aplicarTema(cfg().tema || 'escuro');

    var css = document.createElement('style');
    css.textContent =
        ':root[data-tema="claro"]{--bg-color:#f2f5f3;--card-bg:#ffffff;--input-bg:#e8eeea;--text-main:#1b2420;--text-muted:#55625b;--border:#cdd7d1;color-scheme:light}\n' +
        ':root[data-tema="escuro"]{color-scheme:dark}\n' +
        'FIXBTN { color:#fff }\n' +
        ':root[data-tema="claro"] .module-card:hover{background-color:#e1eae4}\n' +
        
        '#btnConfigHome{font-size:1.45rem;line-height:1;padding:5px 14px}\n' +
        '#nrsk-cfg-btn{position:absolute;right:14px;top:calc(14px + env(safe-area-inset-top,0px));z-index:9998;width:46px;height:46px;border-radius:50%;border:2px solid var(--text-main);background:var(--accent);color:#fff;font-size:22px;cursor:pointer;box-shadow:0 3px 12px rgba(0,0,0,.45)}\n' +
        '#nrsk-cfg{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:9999;width:290px;max-width:calc(100% - 24px);background:var(--card-bg);color:var(--text-main);border:1px solid var(--border);border-radius:12px;padding:14px;display:none;box-shadow:0 4px 16px rgba(0,0,0,.35);font-family:inherit}\n' +
        '#nrsk-cfg label{display:block;font-size:13px;color:var(--text-muted);margin:10px 0 4px}\n' +
        '#nrsk-cfg button,#nrsk-cfg input,#nrsk-cfg select{width:100%;box-sizing:border-box;padding:9px;border-radius:8px;border:1px solid var(--border);background:var(--input-bg);color:var(--text-main);font-size:14px;cursor:pointer}\n' +
        '#nrsk-avisos{position:fixed;left:12px;right:12px;top:calc(70px + env(safe-area-inset-top,0px));z-index:9999;display:flex;flex-direction:column;gap:8px;max-width:420px;margin:0 auto;pointer-events:none}\n' +
        '#nrsk-avisos a{pointer-events:auto;display:block;background:var(--card-bg);color:var(--text-main);border:1px solid var(--border);border-left:5px solid var(--warning);border-radius:10px;padding:10px 12px;font-size:14px;text-decoration:none;box-shadow:0 3px 12px rgba(0,0,0,.35)}\n' +
        '#nrsk-avisos a.urgente{border-left-color:#c0392b}';
    css.textContent = css.textContent.replace('FIXBTN', ":root[data-tema=\"claro\"] .backup-actions button:hover,\n:root[data-tema=\"claro\"] .badge-alta,\n:root[data-tema=\"claro\"] .badge-baixa,\n:root[data-tema=\"claro\"] .badge-extra,\n:root[data-tema=\"claro\"] .badge-late,\n:root[data-tema=\"claro\"] .badge-low,\n:root[data-tema=\"claro\"] .badge-media,\n:root[data-tema=\"claro\"] .badge-ok,\n:root[data-tema=\"claro\"] .badge-out,\n:root[data-tema=\"claro\"] .badge-warn,\n:root[data-tema=\"claro\"] .btn-add,\n:root[data-tema=\"claro\"] .btn-add:hover,\n:root[data-tema=\"claro\"] .btn-back:hover,\n:root[data-tema=\"claro\"] .btn-clear-history:hover,\n:root[data-tema=\"claro\"] .btn-finish,\n:root[data-tema=\"claro\"] .btn-finish:hover,\n:root[data-tema=\"claro\"] .btn-status.active-faltou,\n:root[data-tema=\"claro\"] .edit-banner,\n:root[data-tema=\"claro\"] .mode-btn.active,\n:root[data-tema=\"claro\"] .module-badge,\n:root[data-tema=\"claro\"] .module-badge.badge-alert,\n:root[data-tema=\"claro\"] .qty-btn:hover,\n:root[data-tema=\"claro\"] .tab-btn.active,\n:root[data-tema=\"claro\"] button.btn-add,\n:root[data-tema=\"claro\"] button.btn-add:hover");
    css.textContent += ".nrsk-footer{margin:36px auto 0;padding:16px 12px 28px;border-top:1px solid var(--border);text-align:center;color:var(--text-muted);font-size:12px;line-height:1.55;max-width:900px}.nrsk-footer p{margin:2px 0}\n";
    css.textContent += "\n.nrsk-add-btn{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;box-sizing:border-box;padding:12px;margin:10px 0;border:2px dashed var(--accent);border-radius:8px;background:transparent;color:var(--text-main);font-size:15px;font-weight:600;cursor:pointer;font-family:inherit}\n.nrsk-add-btn .mais{font-size:1.5rem;line-height:1;color:var(--accent)}\n.nrsk-add-btn:hover{background:var(--primary);color:#fff}\n.nrsk-add-btn:hover .mais{color:#fff}\n:root[data-tema=\"claro\"] .mode-btn.active, :root[data-tema=\"claro\"] .mode-btn.active strong, :root[data-tema=\"claro\"] .mode-btn.active small,\n:root[data-tema=\"claro\"] .tab-btn.active, :root[data-tema=\"claro\"] .tab-btn.active span, :root[data-tema=\"claro\"] .mode-btn.active .mode-icon { color:#fff }\n:root[data-tema=\"claro\"] .mode-btn:not(.active):hover { background-color:#e1eae4 }\n@media (max-width:640px){\n  .summary-grid{display:grid!important;grid-template-columns:1fr 1fr!important;gap:8px!important}\n  .summary-grid>.summary-card:last-child:nth-child(odd){grid-column:1/-1}\n  .summary-card{padding:10px 12px!important;min-width:0}\n  .summary-card strong{font-size:1.02rem!important;overflow-wrap:anywhere}\n  .summary-card span{font-size:.72rem!important}\n  .saldo-edit{gap:6px}\n  .saldo-edit input{width:100%;min-width:0;flex:1 1 100%;padding:8px;font-size:14px}\n  .saldo-edit button{padding:8px 10px;font-size:13px}\n}\n";
    css.textContent += ":root[data-tema=\"claro\"] .total-highlight,\n:root[data-tema=\"claro\"] .shop-card.status-pego,\n:root[data-tema=\"claro\"] .shop-card.status-pego .shop-title,\n:root[data-tema=\"claro\"] .diff-box.diff-ok,\n:root[data-tema=\"claro\"] .summary-card.card-paid strong,\n:root[data-tema=\"claro\"] .summary-card.card-paid,\n:root[data-tema=\"claro\"] .bill-card.status-paga,\n:root[data-tema=\"claro\"] .positivo { color:#1b6b43 }\n:root[data-tema=\"claro\"] .negativo { color:#b02a24 }\n:root[data-tema=\"claro\"] .diff-box.diff-alert { color:#8a5a00 }\n:root[data-tema=\"claro\"] .shop-card.status-pego { background-color:#e3f1e9 }\n";
    css.textContent += ":root[data-tema=\"claro\"] .btn-status.active-pego, :root[data-tema=\"claro\"] .btn-pay.paid { color:#fff }\n";
    css.textContent += "\n.backup-actions{display:flex;flex-wrap:wrap;align-items:center;gap:8px}\n.backup-actions button,.backup-actions a.btn-back{display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:9px 15px;border-radius:999px;border:1px solid var(--border);background:var(--card-bg);color:var(--text-main);font-family:inherit;font-size:13px;font-weight:600;line-height:1.2;text-decoration:none;cursor:pointer;box-shadow:0 1px 3px rgba(0,0,0,.25);transition:background .15s,border-color .15s,transform .15s}\n.backup-actions button:hover,.backup-actions a.btn-back:hover{background:var(--primary);border-color:var(--accent);color:#fff;transform:translateY(-1px)}\n.backup-actions a.btn-back{border-color:var(--accent)}\n.backup-actions #btnConfigHome,.backup-actions #btnAjuda{width:40px;height:40px;padding:0;border-radius:50%;font-size:18px}\n.ajuda-modal{display:none;position:fixed;inset:0;background:rgba(0,0,0,.78);z-index:10000;align-items:flex-start;justify-content:center;overflow:auto;padding:14px}\n.ajuda-box{background:var(--card-bg);color:var(--text-main);border:1px solid var(--border);border-radius:10px;padding:16px;max-width:640px;width:100%}\n.ajuda-box h2{margin:10px 0 4px;font-size:1.2rem}.ajuda-box h4{margin:16px 0 6px;font-size:.95rem}.ajuda-box ul{padding-left:20px}.ajuda-box li{font-size:.92rem;line-height:1.5;margin-bottom:6px}\n.ajuda-box .ajuda-fechar{padding:9px 16px;border-radius:999px;border:1px solid var(--accent);background:var(--primary);color:#fff;font-family:inherit;font-weight:600;cursor:pointer}\n";
    css.textContent += "@media (max-width:480px){.backup-actions{gap:6px}.backup-actions button,.backup-actions a.btn-back{padding:8px 12px;font-size:12.5px}.backup-actions #btnConfigHome,.backup-actions #btnAjuda{width:38px;height:38px;font-size:17px}}\n";
    css.textContent += "\n/* Barra de ferramentas no mesmo padrão visual do painel de Finanças. */\n.backup-actions button,.backup-actions a.btn-back{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:40px;padding:8px 13px;border:1px solid rgba(108,196,151,.2);border-radius:10px;background:linear-gradient(145deg,#2b3530,#222a26);color:#dce5df;font-family:inherit;font-size:11px;font-weight:650;line-height:1.2;text-decoration:none;box-shadow:0 5px 15px rgba(0,0,0,.14);transition:transform .16s ease,border-color .16s ease,background .16s ease}\n.backup-actions button:hover,.backup-actions a.btn-back:hover{transform:translateY(-1px);border-color:rgba(108,196,151,.58);background:linear-gradient(145deg,#30463a,#26342c);color:#fff}\n.backup-actions .finance-tool-icon{width:16px;height:16px;flex:none;fill:none;stroke:#9fceb2;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}\n.backup-actions #btnConfigHome.finance-config-button{width:auto;height:auto;min-height:40px;padding:8px 13px;border-radius:10px;font-size:11px}\n.backup-actions #btnAjuda.finance-help-button{width:auto;height:auto;min-height:38px;padding:5px 11px 5px 6px;border:1px solid var(--border);border-radius:999px;background:rgba(74,120,98,.12);color:#dce5df;font:inherit;font-size:11px;font-weight:650;box-shadow:none}\n.backup-actions #btnAjuda.finance-help-button:hover{transform:none;border-color:#6cc497;background:rgba(74,120,98,.25)}\n.backup-actions #btnAjuda.finance-help-button span{display:grid;place-items:center;width:25px;height:25px;border:1px solid rgba(108,196,151,.45);border-radius:50%;background:#2d4c3e;color:#bfe5cd;font-family:Georgia,serif;font-size:17px;font-weight:700;line-height:1}\n.backup-actions #btnAjuda.finance-help-button b{font-size:11px;white-space:nowrap}\n@media(max-width:480px){.backup-actions{gap:7px}.backup-actions button,.backup-actions a.btn-back{min-height:39px;padding:8px 9px;font-size:10px}.backup-actions #btnConfigHome.finance-config-button{width:auto;height:auto;padding:8px 9px;font-size:10px}.backup-actions #btnAjuda.finance-help-button{width:auto;height:auto;padding:5px 9px 5px 5px;font-size:10px}}\n";
    css.textContent += "#nrsk-cfg{width:min(390px,calc(100% - 24px));max-height:88vh;overflow:auto}\n@media(max-width:700px){.backup-actions{gap:5px}.backup-actions .finance-tool-button{width:40px;height:40px;min-height:40px;flex:none;padding:0;gap:0;border-radius:11px}.backup-actions .finance-tool-button .tool-label,.backup-actions #btnConfigHome .tool-label,.backup-actions #btnAjuda.finance-help-button b{display:none}.backup-actions .finance-tool-button .finance-tool-icon{width:20px;height:20px}.backup-actions #btnConfigHome.finance-config-button{width:40px;height:40px;min-height:40px;padding:0;border-radius:11px}.backup-actions #btnAjuda.finance-help-button{width:40px;height:40px;min-height:40px;padding:0;justify-content:center;border-radius:50%}.backup-actions #btnAjuda.finance-help-button span{width:27px;height:27px}.fin-topbar .finance-help-button{width:40px;height:40px;padding:0;justify-content:center;border-radius:50%}.fin-topbar .finance-help-button b{display:none}}\n";
    css.textContent += `
:root[data-tema="claro"] {
  --bg-color:#f2f5f3; --card-bg:#fff; --input-bg:#fff; --text-main:#18231d; --text-muted:#526258;
  --primary:#315b46; --primary-hover:#3d6c53; --accent:#3d785c; --warning:#80570d; --border:#c5d1ca;
  --surface-raised:#fff; --surface-soft:#e8efea; --outline-soft:rgba(39,76,55,.15); --green-glow:rgba(61,120,92,.18);
}
:root[data-tema="claro"] body { color:var(--text-main); }
:root[data-tema="claro"] .module-card,
:root[data-tema="claro"] .summary-card,
:root[data-tema="claro"] .form-card,
:root[data-tema="claro"] .extra-card,
:root[data-tema="claro"] .item-card,
:root[data-tema="claro"] .cult-card,
:root[data-tema="claro"] .guia-card,
:root[data-tema="claro"] .nota-card,
:root[data-tema="claro"] .task-card,
:root[data-tema="claro"] .shop-card,
:root[data-tema="claro"] .plan-item,
:root[data-tema="claro"] .bill-card,
:root[data-tema="claro"] .chart-box,
:root[data-tema="claro"] .lotes-box { color:var(--text-main); background:linear-gradient(145deg,#fff,#f5f8f6); border-color:var(--border); }
:root[data-tema="claro"] .module-card:hover,
:root[data-tema="claro"] .item-card:hover,
:root[data-tema="claro"] .cult-card:hover,
:root[data-tema="claro"] .guia-card:hover,
:root[data-tema="claro"] .nota-card:hover { background:#eaf2ed; }
:root[data-tema="claro"] input:not([type="checkbox"]):not([type="radio"]),
:root[data-tema="claro"] select,
:root[data-tema="claro"] textarea { color:#18231d; background:#fff; border-color:#b8c9be; }
:root[data-tema="claro"] .modal-box,
:root[data-tema="claro"] .planta-box,
:root[data-tema="claro"] .nota-box,
:root[data-tema="claro"] .ajuda-box,
:root[data-tema="claro"] #nrsk-cfg { color:#18231d; background:#fff; border-color:#c5d1ca; }
:root[data-tema="claro"] .finance-tool-button,
:root[data-tema="claro"] .weather-refresh,
:root[data-tema="claro"] .weather-settings-link,
:root[data-tema="claro"] .nrsk-weather-settings button { color:#20372a; background:linear-gradient(145deg,#fff,#edf3ef); border-color:#c2d3c8; }
:root[data-tema="claro"] .finance-tool-button:hover,
:root[data-tema="claro"] .weather-refresh:hover,
:root[data-tema="claro"] .weather-settings-link:hover { color:#fff; background:#315b46; }
:root[data-tema="claro"] .finance-tool-icon { stroke:#315b46; }
:root[data-tema="claro"] .weather-eyebrow,
:root[data-tema="claro"] .weather-now-label { color:#426d53; }
:root[data-tema="claro"] .weather-location-name,
:root[data-tema="claro"] .weather-day-name,
:root[data-tema="claro"] .weather-day-condition,
:root[data-tema="claro"] .weather-forecast-heading > p,
:root[data-tema="claro"] .weather-footer { color:#526258; }
:root[data-tema="claro"] .weather-day-card { color:#18231d; background:#fff; border-color:#d4ded8; }
:root[data-tema="claro"] .weather-day-card:first-child { background:#e8f1eb; }
:root[data-tema="claro"] .weather-day-temps { color:#18231d; }
:root[data-tema="claro"] .weather-day-rain { color:#22647a; }
:root[data-tema="claro"] .weather-footer a { color:#315b46; }
:root[data-tema="claro"] .weather-chevron { color:#315b46; background:#e8f1eb; border-color:#b8cdbf; }
:root[data-tema="claro"] .nrsk-weather-settings { background:#edf4ef; }
:root[data-tema="claro"] .nrsk-weather-settings .nrsk-weather-config-status { color:#315b46; }
:root[data-tema="claro"] .fin-sidebar { color:#e5eee8; }
`;
    css.textContent += `
:root[data-tema="claro"] .finance-help-button,
:root[data-tema="claro"] .header-help-button,
:root[data-tema="claro"] .fin-sidebar .fin-nav-link,
:root[data-tema="claro"] .fin-sidebar .fin-brand { color:#f4f8f5 !important; }
:root[data-tema="claro"] .fin-sidebar .fin-brand strong { color:#a4d7b7 !important; }
:root[data-tema="claro"] .fin-sidebar .fin-nav-link.active,
:root[data-tema="claro"] .fin-sidebar .fin-nav-link:hover { color:#fff !important; }
:root[data-tema="claro"] .fin-sidebar .fin-nav button { color:#f1f6f2 !important; }
:root[data-tema="claro"] .fin-sidebar .fin-nav button.active,
:root[data-tema="claro"] .fin-sidebar .fin-nav button:hover { color:#fff !important; }
:root[data-tema="claro"] .fin-sidebar .fin-nav-label,
:root[data-tema="claro"] .fin-sidebar .fin-sidebar-bottom { color:#bdcfc3 !important; }
:root[data-tema="claro"] .finance-help-button,
:root[data-tema="claro"] .header-help-button,
:root[data-tema="claro"] #btnAjuda.finance-help-button { background:#e7f0ea !important; color:#20372a !important; border-color:#acc5b5 !important; }
:root[data-tema="claro"] .finance-help-button span,
:root[data-tema="claro"] #btnAjuda.finance-help-button span { background:#d4e7da !important; color:#214c33 !important; border-color:#8eaf9a !important; }
:root[data-tema="claro"] .finance-help-button b,
:root[data-tema="claro"] #btnAjuda.finance-help-button b { color:#20372a !important; }
:root[data-tema="claro"] .finance-tools .finance-tool-button,
:root[data-tema="claro"] .backup-actions .finance-tool-button { background:#f7faf8 !important; color:#20372a !important; border-color:#b9cfc1 !important; }
:root[data-tema="claro"] .finance-tools .finance-tool-button:hover,
:root[data-tema="claro"] .backup-actions .finance-tool-button:hover { background:#e5f0e9 !important; color:#173b27 !important; border-color:#6d9e7f !important; }
:root[data-tema="claro"] .finance-tools .finance-tool-icon,
:root[data-tema="claro"] .backup-actions .finance-tool-icon { stroke:#285b3b !important; }
:root[data-tema="claro"] #nrsk-cfg-btn { background:#e6f0e9 !important; color:#214b32 !important; border-color:#91b59d !important; }
:root[data-tema="claro"] .backup-actions button.finance-config-button,
:root[data-tema="claro"] .backup-actions #btnConfigHome.finance-config-button { background:#f7faf8 !important; color:#20372a !important; border:1px solid #b9cfc1 !important; border-radius:10px !important; box-shadow:0 5px 15px rgba(30,70,45,.10) !important; }
:root[data-tema="claro"] .backup-actions button.finance-config-button:hover,
:root[data-tema="claro"] .backup-actions #btnConfigHome.finance-config-button:hover { background:#e5f0e9 !important; color:#173b27 !important; border-color:#6d9e7f !important; }
:root[data-tema="claro"] .backup-actions button.finance-config-button .finance-tool-icon,
:root[data-tema="claro"] #nrsk-cfg-btn .finance-tool-icon { width:20px; height:20px; stroke:#285b3b !important; }
:root[data-tema="claro"] #nrsk-cfg-btn { display:grid; place-items:center; width:42px; height:42px; border-width:1px; border-radius:11px; background:#f7faf8 !important; color:#214b32 !important; border-color:#b9cfc1 !important; box-shadow:0 5px 15px rgba(30,70,45,.14) !important; }
:root[data-tema="claro"] .initial-balance-toggle { background:linear-gradient(145deg,#f7faf8,#e7f0ea) !important; color:#20372a !important; border-color:#a9c3b2 !important; box-shadow:0 8px 22px rgba(30,70,45,.10) !important; }
:root[data-tema="claro"] .initial-balance-toggle:hover { background:linear-gradient(145deg,#e5f0e9,#d9e9df) !important; border-color:#6d9e7f !important; color:#173b27 !important; }
:root[data-tema="claro"] .fin-main .field-label { color:#20372a !important; }
:root[data-tema="claro"] .fin-main .field-wrap small { color:#526258 !important; }
:root[data-tema="claro"] .fin-main .btn-lancar { color:#20372a !important; background:linear-gradient(145deg,#f7faf8,#e5f0e9) !important; border:1px solid #a9c3b2 !important; box-shadow:0 6px 18px rgba(30,70,45,.08) !important; }
:root[data-tema="claro"] .fin-main .btn-lancar:hover { color:#fff !important; background:#315b46 !important; border-color:#315b46 !important; }
:root[data-tema="claro"] input[type="checkbox"] { appearance:none; -webkit-appearance:none; display:inline-grid; place-content:center; flex:none; border:1px solid #8fa99a; border-radius:5px; background:#fff; accent-color:#315b46; }
:root[data-tema="claro"] input[type="checkbox"]::after { content:""; width:10px; height:6px; border:solid #fff; border-width:0 0 2px 2px; transform:rotate(-45deg) scale(0); transform-origin:center; transition:transform .12s ease; }
:root[data-tema="claro"] input[type="checkbox"]:checked { border-color:#315b46; background:#315b46; }
:root[data-tema="claro"] input[type="checkbox"]:checked::after { transform:rotate(-45deg) scale(1); }
:root[data-tema="claro"] #aba-investimentos .panel-card,
:root[data-tema="claro"] #aba-investimentos .summary-card,
:root[data-tema="claro"] #aba-investimentos .asset-card,
:root[data-tema="claro"] #aba-investimentos .initial-position-grid { color:#18231d !important; background:#fff !important; border-color:#c5d5cb !important; }
:root[data-tema="claro"] #aba-investimentos .invest-summary-grid .featured-card { background:linear-gradient(145deg,#e8f2eb,#f8fbf9) !important; border-left-color:#3d785c !important; }
:root[data-tema="claro"] #aba-investimentos .panel-card h2,
:root[data-tema="claro"] #aba-investimentos .summary-card span,
:root[data-tema="claro"] #aba-investimentos .summary-card strong,
:root[data-tema="claro"] #aba-investimentos .summary-card small,
:root[data-tema="claro"] #aba-investimentos .asset-card h3,
:root[data-tema="claro"] #aba-investimentos .asset-metrics strong,
:root[data-tema="claro"] #aba-investimentos .operation-description strong { color:#18231d !important; }
:root[data-tema="claro"] #aba-investimentos .section-subtitle,
:root[data-tema="claro"] #aba-investimentos .asset-metrics small,
:root[data-tema="claro"] #aba-investimentos .field-wrap small,
:root[data-tema="claro"] #aba-investimentos .asset-footer,
:root[data-tema="claro"] #aba-investimentos .operation-description small,
:root[data-tema="claro"] #aba-investimentos .allocation-row small { color:#526258 !important; }
:root[data-tema="claro"] #aba-investimentos .asset-ticker { color:#285b3b !important; }
:root[data-tema="claro"] #aba-investimentos .field-label { color:#20372a !important; }
:root[data-tema="claro"] #aba-investimentos .asset-type { color:#34483c !important; background:#edf3ef !important; }
:root[data-tema="claro"] #aba-investimentos .asset-terms span { color:#634812 !important; background:#f7efd9 !important; }
:root[data-tema="claro"] #aba-investimentos .asset-footer,
:root[data-tema="claro"] #aba-investimentos .operation-row { border-color:#d6e0da !important; }
:root[data-tema="claro"] #aba-investimentos .allocation-track { background:#e7eee9 !important; }
:root[data-tema="claro"] #aba-investimentos .finance-form-toggle,
:root[data-tema="claro"] #aba-investimentos .btn-small { color:#20372a !important; background:#f7faf8 !important; border-color:#aec5b6 !important; }
:root[data-tema="claro"] #aba-investimentos .finance-form-toggle:hover,
:root[data-tema="claro"] #aba-investimentos .btn-small:hover { color:#173b27 !important; background:#e5f0e9 !important; border-color:#6d9e7f !important; }
:root[data-tema="claro"] #aba-investimentos .market-status,
:root[data-tema="claro"] #aba-investimentos .count-pill { color:#234d35 !important; background:#e7f0ea !important; border-color:#b7cdbf !important; }
:root[data-tema="claro"] #aba-investimentos .finance-form-status { color:#244c35 !important; background:#edf5ef !important; border-color:#c0d8c7 !important; }
:root[data-tema="claro"] #aba-investimentos .operation-result.positivo,
:root[data-tema="claro"] #aba-investimentos .asset-metrics .positivo { color:#1b6b43 !important; }
:root[data-tema="claro"] #aba-investimentos .operation-result.negativo,
:root[data-tema="claro"] #aba-investimentos .asset-metrics .negativo { color:#b02a24 !important; }
:root[data-tema="claro"] #aba-investimentos .operation-icon { color:#285b3b !important; background:#e7f0ea !important; }
:root[data-tema="claro"] #aba-investimentos .operation-icon.venda { color:#704f13 !important; background:#f7efd9 !important; }
:root[data-tema="claro"] .add-currency-card { color:#20372a !important; background:linear-gradient(145deg,#fff,#edf3ef) !important; border-color:#9bb9a5 !important; }
:root[data-tema="claro"] .add-currency-card strong,
:root[data-tema="claro"] .add-currency-card small { color:#20372a !important; }
:root[data-tema="claro"] .add-currency-card .add-currency-icon { color:#1c613c !important; background:#e4f1e8 !important; border-color:#75a688 !important; box-shadow:0 2px 8px rgba(31,84,52,.12); }
:root[data-tema="claro"] .btn-mais { color:#1c613c !important; background:#f8fbf9 !important; border-color:#83a991 !important; box-shadow:0 2px 7px rgba(31,84,52,.12); font-weight:800; }
:root[data-tema="claro"] .btn-mais:hover { color:#fff !important; background:#315b46 !important; border-color:#315b46 !important; }
:root[data-tema="claro"] .weather-current-card { color:#18231d !important; background:#fff !important; border-color:#cbd8d0 !important; box-shadow:0 8px 25px rgba(30,70,45,.08) !important; }
:root[data-tema="claro"] .weather-current-temp strong { color:#163b28 !important; }
:root[data-tema="claro"] .weather-current-temp span { color:#42664f !important; }
:root[data-tema="claro"] .weather-condition,
:root[data-tema="claro"] .weather-feels { color:#46574d !important; }
:root[data-tema="claro"] .weather-metric { color:#24382b !important; background:#eef4f0 !important; border-color:#d1ddd5 !important; }
:root[data-tema="claro"] .weather-metric > span,
:root[data-tema="claro"] .weather-metric small { color:#526258 !important; }
:root[data-tema="claro"] .weather-metric strong { color:#173f2b !important; }
:root[data-tema="claro"] .weather-icon-large { filter:drop-shadow(0 4px 5px rgba(32,70,42,.12)); }
:root[data-tema="claro"] .fin-topbar .finance-help-button { background:#e7f0ea !important; color:#20372a !important; }
`;
    document.head.appendChild(css);

    // ---------- Avisos ----------
    function isoDia(offset) {
        var d = new Date(); d.setDate(d.getDate() + offset);
        return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    }
    function diasAte(iso) {
        if (!iso) return null;
        var p = iso.split('-'); var h = new Date(); h.setHours(0, 0, 0, 0);
        return Math.round((new Date(+p[0], +p[1] - 1, +p[2]) - h) / 86400000);
    }
    function coletar() {
        var av = [], mudar = function(i) { return String(i); };
        ler('meuEstoqueCasa').forEach(function(i) {
            var d = diasAte(i.dataValidade);
            if (d !== null && d < 0) av.push({ k: 'v' + i.id, t: '⛔ Vencido: ' + i.nome, u: 1, p: 'estoque/index.html' });
            else if (d !== null && d <= 7) av.push({ k: 'v' + i.id, t: '⏳ ' + i.nome + ' vence ' + (d === 0 ? 'HOJE' : 'em ' + d + ' dia(s)'), u: d <= 1, p: 'estoque/index.html' });
            if (Number(i.quantidade) <= Number(i.minimo)) av.push({ k: 'f' + i.id, t: '📉 Em falta: ' + i.nome + ' (' + i.quantidade + ' ' + (i.unidade || 'un') + ')', p: 'estoque/index.html' });
        });
        ler('nrskContasCasa').forEach(function(c) {
            if (c.paga) return;
            var d = diasAte(c.vencimento);
            if (d === null) return;
            if (d < 0) av.push({ k: 'c' + c.id, t: '🔴 Conta atrasada: ' + c.nome, u: 1, p: 'financas/index.html#contas' });
            else if (d === 0) av.push({ k: 'c' + c.id, t: '🔴 Conta vence HOJE: ' + c.nome, u: 1, p: 'financas/index.html#contas' });
            else if (d <= 3) av.push({ k: 'c' + c.id, t: '💳 Conta vence em ' + d + ' dia(s): ' + c.nome, p: 'financas/index.html#contas' });
        });
        var fin; try { fin = JSON.parse(localStorage.getItem('nrskFinancas')) || {}; } catch (e) { fin = {}; }
        var dHoje = new Date().getDate(), dAmanha = new Date(Date.now() + 86400000).getDate();
        (fin.assinaturas || []).forEach(function(a) {
            if (a.ativa === false) return;
            if (+a.dia === dHoje) av.push({ k: 'a' + a.id, t: '📺 Assinatura cobra HOJE: ' + a.nome, p: 'financas/index.html' });
            else if (+a.dia === dAmanha) av.push({ k: 'a' + a.id, t: '📺 Assinatura cobra amanhã: ' + a.nome, p: 'financas/index.html' });
        });
        (fin.recebimentos || []).forEach(function(r) {
            if (!r.recebido && r.data === isoDia(0)) av.push({ k: 'r' + r.id, t: '💰 Você deve receber hoje: ' + r.desc, p: 'financas/index.html' });
        });
        var tarefas = ler('nrskTarefasCasa').filter(function(t) { return !t.feita; });
        var hoje = isoDia(0), agora = new Date();
        tarefas.filter(function(t) { return t.data === hoje; }).forEach(function(t) {
            av.push({ k: 't' + t.id, t: '✅ Tarefa de hoje' + (t.hora ? ' às ' + t.hora : '') + ': ' + t.titulo, p: 'tarefas/index.html' });
        });
        var horaLembrete = cfg().horaLembrete || '20:00';
        var amanha = tarefas.filter(function(t) { return t.data === isoDia(1); });
        if (amanha.length && (agora.getHours() * 60 + agora.getMinutes()) >= (+horaLembrete.split(':')[0] * 60 + +horaLembrete.split(':')[1])) {
            av.push({ k: 'amanha', t: '🌙 Amanhã você tem ' + amanha.length + ' tarefa(s). Toque para ver.', p: 'tarefas/index.html' });
        }
        return av;
    }
    function agendarAvisosNativos() {
        var c = window.Capacitor;
        var nativo = window.nrskCapPlugin('LocalNotifications');
        if (!c || !c.isNativePlatform || !c.isNativePlatform() || !nativo) return;
        Promise.resolve(nativo.checkPermissions()).then(function(permissao) {
            if (!permissao || permissao.display !== 'granted') return;
            return nativo.createChannel({ id: 'norsk-sv-alertas', name: 'Avisos do NORSK SV', description: 'Validades, contas e tarefas', importance: 4, sound: 'notification_sound.mp3', vibration: true, visibility: 1 }).then(function() {
                var agora = new Date();
                var agenda = [];
                var chaveIds = 'nrskAvisosNativosAgendados';
                function urlApp(pagina) { return new URL(pagina, new URL(raiz, document.baseURI)).href; }
                function dataHora(iso, hora) {
                    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(iso || ''))) return null;
                    var partes = (hora || '09:00').split(':');
                    var d = new Date(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10), +(partes[0] || 9), +(partes[1] || 0), 0, 0);
                    return isNaN(d.getTime()) ? null : d;
                }
                function incluir(chave, texto, iso, hora, pagina) {
                    var quando = dataHora(iso, hora);
                    if (!quando || quando <= agora || quando.getTime() - agora.getTime() > 60 * 86400000) return;
                    var id = 17;
                    String(chave).split('').forEach(function(letra) { id = (id * 31 + letra.charCodeAt(0)) & 0x7fffffff; });
                    agenda.push({ id: id || 17, title: 'NORSK SV', body: texto, schedule: { at: quando }, channelId: 'norsk-sv-alertas', smallIcon: 'ic_stat_norsk', iconColor: '#6cc497', extra: { url: urlApp(pagina) } });
                }
                var tarefas = ler('nrskTarefasCasa');
                var horaLembrete = cfg().horaLembrete || '20:00';
                tarefas.forEach(function(t) {
                    if (t.feita || !t.data) return;
                    incluir('tarefa:' + t.id, 'Tarefa' + (t.hora ? ' às ' + t.hora : '') + ': ' + t.titulo, t.data, t.hora || '09:00', 'tarefas/index.html');
                    var v = dataHora(t.data, horaLembrete);
                    if (v) { v.setDate(v.getDate() - 1); if (v > agora) incluir('lembrete-tarefa:' + t.id, 'Amanhã: ' + t.titulo, v.toISOString().slice(0, 10), horaLembrete, 'tarefas/index.html'); }
                });
                ler('meuEstoqueCasa').forEach(function(i) {
                    if (!i.dataValidade) return;
                    var aviso = dataHora(i.dataValidade, '09:00');
                    if (!aviso) return;
                    aviso.setDate(aviso.getDate() - 7);
                    incluir('validade:' + i.id, i.nome + ' vence em até 7 dias.', aviso.toISOString().slice(0, 10), '09:00', 'estoque/index.html');
                });
                ler('nrskContasCasa').forEach(function(conta) {
                    if (conta.paga || !conta.vencimento) return;
                    var aviso = dataHora(conta.vencimento, '09:00');
                    if (!aviso) return;
                    aviso.setDate(aviso.getDate() - 3);
                    incluir('conta:' + conta.id, 'A conta ' + conta.nome + ' vence em até 3 dias.', aviso.toISOString().slice(0, 10), '09:00', 'financas/index.html#contas');
                });
                agenda = agenda.slice(0, 60);
                var anteriores = [];
                try { anteriores = JSON.parse(localStorage.getItem(chaveIds) || '[]'); } catch (e) {}
                var cancelar = anteriores.filter(function(id) { return Number.isInteger(id); }).map(function(id) { return { id: id }; });
                var cancelamento = cancelar.length ? nativo.cancel({ notifications: cancelar }).catch(function() {}) : Promise.resolve();
                return cancelamento.then(function() {
                    if (agenda.length) return nativo.schedule({ notifications: agenda }).then(function() { localStorage.setItem(chaveIds, JSON.stringify(agenda.map(function(a) { return a.id; }))); });
                    localStorage.removeItem(chaveIds);
                });
            });
        }).catch(function() {});
    }
    function notificarSistema(a) {
        var capacitor = window.Capacitor;
        var nativo = window.nrskCapPlugin('LocalNotifications');
        if (capacitor && capacitor.isNativePlatform && capacitor.isNativePlatform() && nativo) {
            var id = 1;
            for (var i = 0; i < String(a.k).length; i++) id = (id * 31 + String(a.k).charCodeAt(i)) & 0x7fffffff;
            nativo.schedule({ notifications: [{
                id: id || 1,
                title: 'NORSK SV',
                body: a.t,
                schedule: { at: new Date(Date.now() + 1000), allowWhileIdle: true },
                channelId: 'norsk-sv-alertas',
                smallIcon: 'ic_stat_norsk',
                iconColor: '#6cc497',
                extra: { url: new URL(a.p, new URL(raiz, document.baseURI)).href }
            }] }).catch(function() {});
            return;
        }
        tocarSomNotificacao();
        if (!('Notification' in window) || Notification.permission !== 'granted') return;
        var opts = { body: 'NORSK SV', icon: raiz + 'assets/icon-192.png', tag: a.k, data: { url: raiz + a.p } };
        if (navigator.serviceWorker && navigator.serviceWorker.ready) navigator.serviceWorker.ready.then(function(r) { r.showNotification(a.t, opts); }).catch(function() {});
        else try { new Notification(a.t, opts); } catch (e) {}
    }
    function verificar() {
        var vistos; try { vistos = JSON.parse(localStorage.getItem('nrskAvisosVistos')) || {}; } catch (e) { vistos = {}; }
        var hoje = isoDia(0), novos = [];
        Object.keys(vistos).forEach(function(k) { if (vistos[k] !== hoje) delete vistos[k]; });
        coletar().forEach(function(a) { if (vistos[a.k] !== hoje) { vistos[a.k] = hoje; novos.push(a); } });
        novos.sort(function(a, b) { return (b.u ? 1 : 0) - (a.u ? 1 : 0); });
        localStorage.setItem('nrskAvisosVistos', JSON.stringify(vistos));
        if (!novos.length) return novos;
        var box = document.getElementById('nrsk-avisos');
        if (!box) { box = document.createElement('div'); box.id = 'nrsk-avisos'; document.body.appendChild(box); }
        novos.slice(0, 8).forEach(function(a) {
            var el = document.createElement('a'); el.href = raiz + a.p; el.className = 'aviso' + (a.u ? ' urgente' : ''); el.textContent = a.t;
            box.appendChild(el); setTimeout(function() { el.remove(); }, 12000);
            notificarSistema(a);
        });
        if (novos.length > 8) notificarSistema({ k: 'mais', t: '+' + (novos.length - 8) + ' avisos no NORSK SV', p: 'index.html' });
        return novos;
    }

    // ---------- Painel de configurações ----------
    function montarPainel() {
        var btn = document.createElement('button'); btn.id = 'nrsk-cfg-btn'; btn.type = 'button'; btn.title = 'Configurações'; btn.setAttribute('aria-label', 'Configurações');
        var iconeCfgFlutuante = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        iconeCfgFlutuante.setAttribute('viewBox', '0 0 24 24'); iconeCfgFlutuante.setAttribute('class', 'finance-tool-icon'); iconeCfgFlutuante.setAttribute('aria-hidden', 'true');
        [['line',{x1:'4',y1:'6',x2:'20',y2:'6'}],['line',{x1:'4',y1:'12',x2:'20',y2:'12'}],['line',{x1:'4',y1:'18',x2:'20',y2:'18'}],['circle',{cx:'9',cy:'6',r:'2'}],['circle',{cx:'15',cy:'12',r:'2'}],['circle',{cx:'11',cy:'18',r:'2'}]].forEach(function(item) {
            var formaCfgFlutuante = document.createElementNS('http://www.w3.org/2000/svg', item[0]);
            Object.keys(item[1]).forEach(function(k) { formaCfgFlutuante.setAttribute(k, item[1][k]); }); iconeCfgFlutuante.appendChild(formaCfgFlutuante);
        });
        btn.appendChild(iconeCfgFlutuante);
        var p = document.createElement('div'); p.id = 'nrsk-cfg';
        var bt = document.createElement('button'); bt.type = 'button';
        function rotuloTema() { bt.textContent = html.getAttribute('data-tema') === 'claro' ? '🌙 Mudar para tema escuro' : '☀️ Mudar para tema claro'; }
        rotuloTema();
        bt.onclick = function() { var t = html.getAttribute('data-tema') === 'claro' ? 'escuro' : 'claro'; aplicarTema(t); var c = cfg(); c.tema = t; salvarCfg(c); rotuloTema(); };
        var bn = document.createElement('button'); bn.type = 'button'; bn.style.marginTop = '8px';
        function rotuloNotif() {
            var capacitor = window.Capacitor;
            var nativo = window.nrskCapPlugin('LocalNotifications');
            if (capacitor && capacitor.isNativePlatform && capacitor.isNativePlatform() && nativo && nativo.checkPermissions) {
                nativo.checkPermissions().then(function(p) { bn.textContent = p.display === 'granted' ? '🔔 Notificações ativadas' : '🔔 Ativar notificações'; }).catch(function() { bn.textContent = '🔔 Ativar notificações'; });
                return;
            }
            bn.textContent = !('Notification' in window) ? '🔕 Notificações indisponíveis' : (Notification.permission === 'granted' ? '🔔 Notificações ativadas' : '🔔 Ativar notificações');
        }
        rotuloNotif();
        bn.onclick = function() {
            var capacitor = window.Capacitor;
            var nativo = window.nrskCapPlugin('LocalNotifications');
            if (capacitor && capacitor.isNativePlatform && capacitor.isNativePlatform() && nativo) {
                nativo.requestPermissions().then(function() {
                    if (nativo.createChannel) return nativo.createChannel({ id: 'norsk-sv-alertas', name: 'Avisos do NORSK SV', description: 'Validades, contas e tarefas', importance: 4, sound: 'notification_sound.mp3', vibration: true, visibility: 1 });
                }).then(function() { rotuloNotif(); agendarAvisosNativos(); verificar(); }).catch(function() { rotuloNotif(); });
                return;
            }
            if ('Notification' in window) Notification.requestPermission().then(function() { rotuloNotif(); verificar(); });
        };
        var lb = document.createElement('label'); lb.textContent = 'Lembrete das tarefas de amanhã (a partir de):';
        var hr = document.createElement('input'); hr.type = 'time'; hr.value = cfg().horaLembrete || '20:00';
        hr.onchange = function() { var c = cfg(); c.horaLembrete = hr.value || '20:00'; salvarCfg(c); };
        var lc = document.createElement('label'); lc.textContent = 'Cópias automáticas dos dados (7 dias):';
        var sel = document.createElement('select');
        var br = document.createElement('button'); br.type = 'button'; br.style.marginTop = '8px'; br.textContent = '🕑 Restaurar a cópia escolhida';
        var st = document.createElement('p'); st.style.cssText = 'font-size:12px;color:var(--text-muted);margin-top:8px';
        function atualizarCopias() {
            if (!window.nrskArmazenamento) return;
            window.nrskArmazenamento.listarCopias().then(function(l) {
                sel.textContent = '';
                if (!l.length) { var o = document.createElement('option'); o.textContent = 'Nenhuma cópia ainda'; sel.appendChild(o); }
                l.forEach(function(d) { var o = document.createElement('option'); o.value = d; o.textContent = d.split('-').reverse().join('/'); sel.appendChild(o); });
            });
            window.nrskArmazenamento.persistido().then(function(ok) { st.textContent = ok ? '💾 Armazenamento protegido pelo navegador.' : '💾 Os dados também são espelhados em um segundo local do navegador.'; });
        }
        br.onclick = function() {
            if (!sel.value || !confirm('Substituir os dados atuais pela cópia de ' + sel.options[sel.selectedIndex].text + '?')) return;
            window.nrskArmazenamento.restaurarCopia(sel.value).then(function(resultado) {
                if (!resultado || !resultado.ok) return alert('Não foi possível restaurar esta cópia. Os dados atuais foram mantidos.');
                if (resultado.fotosFaltando) alert('Os dados foram restaurados, mas ' + resultado.fotosFaltando + ' foto(s) não estão nesta cópia antiga.');
                location.reload();
            }).catch(function() { alert('Falha ao restaurar a cópia. Os dados atuais foram mantidos.'); });
        };
        [bt, bn, lb, hr, lc, sel, br, st].forEach(function(e) { p.appendChild(e); });
        var alternar = function() { p.style.display = p.style.display === 'block' ? 'none' : 'block'; if (p.style.display === 'block') atualizarCopias(); };
        btn.onclick = alternar;
        document.addEventListener('pointerdown', function(evento) {
            if (p.style.display === 'block' && !p.contains(evento.target) && !btn.contains(evento.target)) p.style.display = 'none';
        });
        document.addEventListener('keydown', function(evento) {
            if (evento.key === 'Escape' && p.style.display === 'block') p.style.display = 'none';
        });
        var fechar = document.createElement('button'); fechar.type = 'button'; fechar.textContent = 'Fechar'; fechar.style.marginTop = '12px'; fechar.onclick = alternar; p.appendChild(fechar);
        document.body.appendChild(p);
        var linhaHome = document.querySelector('.backup-actions');
        if (!linhaHome) document.body.appendChild(btn); // só aparece flutuante se a página não tiver a linha de botões
        if (linhaHome) {
            var bh = document.createElement('button'); bh.type = 'button'; bh.id = 'btnConfigHome';
            var ferramentasFinancas = linhaHome.classList.contains('finance-tools');
            if (ferramentasFinancas) {
                bh.className = 'finance-config-button';
                var svgCfg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
                svgCfg.setAttribute('viewBox', '0 0 24 24'); svgCfg.setAttribute('class', 'finance-tool-icon'); svgCfg.setAttribute('aria-hidden', 'true');
                [['line',{x1:'4',y1:'6',x2:'20',y2:'6'}],['line',{x1:'4',y1:'12',x2:'20',y2:'12'}],['line',{x1:'4',y1:'18',x2:'20',y2:'18'}],['circle',{cx:'9',cy:'6',r:'2'}],['circle',{cx:'15',cy:'12',r:'2'}],['circle',{cx:'11',cy:'18',r:'2'}]].forEach(function(item) {
                    var forma = document.createElementNS('http://www.w3.org/2000/svg', item[0]);
                    Object.keys(item[1]).forEach(function(k) { forma.setAttribute(k, item[1][k]); }); svgCfg.appendChild(forma);
                });
                var cfgLabelFin = document.createElement('span'); cfgLabelFin.className = 'tool-label'; cfgLabelFin.textContent = 'Configurações';
                bh.appendChild(svgCfg); bh.appendChild(cfgLabelFin);
            } else {
                bh.className = 'finance-config-button';
                var iconCfg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
                iconCfg.setAttribute('viewBox', '0 0 24 24'); iconCfg.setAttribute('class', 'finance-tool-icon'); iconCfg.setAttribute('aria-hidden', 'true');
                [['line',{x1:'4',y1:'6',x2:'20',y2:'6'}],['line',{x1:'4',y1:'12',x2:'20',y2:'12'}],['line',{x1:'4',y1:'18',x2:'20',y2:'18'}],['circle',{cx:'9',cy:'6',r:'2'}],['circle',{cx:'15',cy:'12',r:'2'}],['circle',{cx:'11',cy:'18',r:'2'}]].forEach(function(item) {
                    var formaCfg = document.createElementNS('http://www.w3.org/2000/svg', item[0]);
                    Object.keys(item[1]).forEach(function(k) { formaCfg.setAttribute(k, item[1][k]); }); iconCfg.appendChild(formaCfg);
                });
                var cfgLabelHome = document.createElement('span'); cfgLabelHome.className = 'tool-label'; cfgLabelHome.textContent = 'Configurações';
                bh.appendChild(iconCfg); bh.appendChild(cfgLabelHome);
            }
            bh.title = 'Configurações (tema e avisos)'; bh.setAttribute('aria-label', 'Configurações'); bh.onclick = alternar;
            linhaHome.appendChild(bh);
        }
    }

    // ---------- Botão "voltar" do celular: dentro de um módulo, volta para a tela inicial ----------
    function voltarComBotaoDoCelular() {
        var rel = location.href.slice(raiz.length);
        if (location.href.indexOf(raiz) !== 0) return;
        var ehModulo = /^(estoque|mercado|financas|horta|notas|tarefas)\//.test(rel);
        var hrefBase = location.href;
        history.pushState({ nrsk: 1 }, '', location.href);
        window.addEventListener('popstate', function() {
            if (location.href !== hrefBase) return; // mudança só de #âncora: não é o botão voltar
            var abertos = [].filter.call(document.querySelectorAll('.modal-overlay'), function(m) { return getComputedStyle(m).display !== 'none'; });
            if (abertos.length) {
                abertos.forEach(function(m) { m.style.display = 'none'; });
                history.pushState({ nrsk: 1 }, '', location.href);
                return;
            }
            if (!ehModulo) { history.back(); return; } // tela inicial: o voltar sai do app normalmente
            if (document.referrer && document.referrer.indexOf(raiz) === 0) history.back();
            else location.replace(raiz + 'index.html');
        });
    }
    voltarComBotaoDoCelular();

    // ---------- Formulários recolhidos: só aparecem ao tocar no "＋" ----------
    function recolherFormularios() {
        var alvos = [
            ['itemForm', 'Adicionar item ao estoque'], ['formPlanejar', 'Adicionar item à lista'], ['formExtra', 'Pegou algo fora da lista?'],
            ['formTarefa', 'Nova tarefa'], ['formConta', 'Nova conta'], ['formCultura', 'Nova cultura']
        ];
        window.nrskFormularios = {};
        alvos.forEach(function(a) {
            var f = document.getElementById(a[0]); if (!f) return;
            var cx = f.closest('.form-card, .extra-card') || f;
            var b = document.createElement('button'); b.type = 'button'; b.className = 'nrsk-add-btn';
            function rotulo(aberto) {
                b.textContent = '';
                var m = document.createElement('span'); m.className = 'mais'; m.textContent = aberto ? '✕' : '＋';
                b.appendChild(m); b.appendChild(document.createTextNode(aberto ? 'Fechar' : a[1]));
            }
            function abrir() {
                cx.style.display = ''; rotulo(true);
                setTimeout(function() { var i = f.querySelector('input:not([type=hidden])'); if (i) i.focus(); if (cx.scrollIntoView) cx.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, 50);
            }
            function fechar() { cx.style.display = 'none'; rotulo(false); }
            b.onclick = function() { if (cx.style.display === 'none') abrir(); else fechar(); };
            f.addEventListener('submit', function() { setTimeout(fechar, 0); });
            cx.parentNode.insertBefore(b, cx);
            fechar();
            window.nrskFormularios[a[0]] = { abrir: abrir, fechar: fechar };
        });
        // editar um item do estoque abre o formulário já preenchido
        if (typeof window.iniciarEdicao === 'function' && window.nrskFormularios.itemForm) {
            var original = window.iniciarEdicao;
            window.iniciarEdicao = function() { window.nrskFormularios.itemForm.abrir(); return original.apply(this, arguments); };
        }
    }


    // ---------- Ajuda (ℹ️): guia de uso de cada tela ----------
    var AJUDA = {
        home: ['Como usar o NORSK SV', [
            ['Visão geral', ['A tela inicial reúne os módulos. Toque em um cartão para abrir.', 'O selo de cada cartão mostra um resumo: itens em falta, contas pendentes, culturas para colher, número de notas…']],
            ['Previsão do tempo', ['Escolha a cidade em ⚙️ Configurações ou permita usar a localização do aparelho. O painel mostra as condições atuais. Toque em “Previsão para 15 dias” para abrir ou recolher a lista; a previsão precisa de internet.']],
            ['Botões do topo', ['↗️ Compartilhar backup: prepara um arquivo com os dados do app e abre as opções de envio; se o compartilhamento não estiver disponível, baixa o arquivo.', '⬆️ Carregar backup: seleciona um arquivo de backup e substitui os dados atuais (pede confirmação).', '⚙️ Configurações: tema claro/escuro, notificações, hora do lembrete das tarefas e cópias automáticas.', 'ℹ️ Ajuda: abre este guia em qualquer tela.']],
            ['Avisos', ['Ative as notificações em ⚙️ para receber alertas de validade, itens em falta, contas e tarefas. O Android agenda avisos locais para tarefas, validades e contas; no Windows o toque toca quando um aviso aparece com o app aberto.']],
            ['Seus dados', ['Tudo fica salvo neste aparelho e funciona sem internet. Faça backups de vez em quando; o app também guarda uma cópia automática por dia (veja em ⚙️).']]]],
        estoque: ['Como usar o Estoque', [
            ['Cadastrar itens', ['Toque em “＋ Adicionar item ao estoque” e preencha nome, categoria, onde está guardado, quantidade, unidade, estoque mínimo e datas.', 'O estoque mínimo é o que gera o aviso de “em falta”.']],
            ['Quantidades', ['Use − e + para consumir ou repor. Ao consumir, sai primeiro o lote que vence antes.', '✏️ edita o item e 🗑️ exclui. Deslize para os lados no celular para alternar entre as seções com abas.']],
            ['Lotes e validades', ['📦 Lotes mostra cada compra separada, com a sua validade. Você pode adicionar lotes, ajustar a validade ou excluir.', 'Compras vindas do Mercado entram como um lote novo: preencha a validade depois.']],
            ['Alertas', ['Os cartões do topo mostram o total guardado, os itens a repor e os vencidos ou vencendo (próximos 60 dias).']],
            ['Relatório e backup', ['📄 Salvar PDF gera um relatório. Backup e Carregar backup cuidam só dos dados do estoque.']]]],
        mercado: ['Como usar o Mercado', [
            ['1. Montar Lista', ['Adicione nome, quantidade, unidade e marca opcional. “Puxar faltantes” coloca na lista itens que estão abaixo do mínimo no estoque. Use “Backup da lista” para salvar uma cópia. Deslize para os lados no celular para ir ao Modo Mercado.']],
            ['2. Modo Mercado', ['No mercado, toque em ✅ Peguei e informe a marca, a quantidade e o preço de cada item. O total aparece no rodapé.', 'Pegou algo que não estava na lista? Use “Pegou algo fora da lista?” e “Adicionar ao Carrinho”.']],
            ['Finalizar a compra', ['Toque em “✅ Finalizar Compra”, digite o valor cobrado no caixa e confira a diferença. “📄 Gerar PDF” e “⬇️ Salvar Backup” guardam o comprovante.', 'Com “📦 Enviar Itens Pegos para o Estoque”, os itens entram como lote novo (somando se já existirem; kg↔g e L↔ml são convertidos).', 'A compra também vira um gasto em Finanças e é descontada da conta corrente.', 'Itens já enviados não são enviados de novo.']]]],
        financas: ['Como usar as Finanças', [
            ['Seus valores atuais', ['Em Visão geral, abra “Configurar finanças” para informar separadamente a conta corrente, o dólar, o euro e outras moedas cadastradas. Salvar esses valores define o ponto de partida de hoje, sem criar histórico. Contas pendentes vêm das contas da casa; o valor da carteira é calculado pelos ativos e reservas.', 'Em Investimentos, abra “Configurar investimentos” para registrar cada posição atual com tipo, quantidade, preço médio, cotação e câmbio. Nada é descontado da conta nem lançado como compra. Confira os ativos e finalize para atualizar a carteira da visão geral. Você pode editar a configuração antes de registrar novas operações.', 'Depois de finalizar, as compras, vendas e os proventos novos passam a atualizar o caixa e o histórico. Cotações e câmbio são manuais; moedas estrangeiras permanecem separadas e não são convertidas automaticamente para reais.']],
            ['Resumo do mês', ['Entradas, saídas e o valor previsto na conta corrente no fim do mês. Compras e vendas de investimentos aparecem como transferências, sem inflar receitas ou gastos; o lucro/prejuízo realizado é mostrado à parte.']],
            ['Lançar ou cadastrar', ['Gasto: desconta da conta corrente. Entrada: soma, e você informa a forma (Pix, transferência, dividendos…).', 'A receber: agende um valor e marque como recebido quando cair. Assinatura: cobrança mensal. Salário também é configurado aqui. Caixinhas e reservas ficam em Investimentos.', 'No celular, deslize para alternar entre Visão geral e Investimentos. 🧹 Limpar dados apaga só o que você marcar.']],
            ['Histórico', ['Mostra entradas, saídas e transferências. As operações de investimento podem ser removidas na lista de operações, com reversão da movimentação correspondente no saldo.']],
            ['Contas da casa', ['As contas e o saldo ficam na mesma visão. Cadastre contas fixas (repetem todo mês) ou avulsas. Ao marcar como paga, o valor sai da conta corrente; se desmarcar, volta.']]]],
        horta: ['Como usar a Horta', [
            ['Minhas culturas', ['Toque em “＋ Nova cultura”: nome, local, quantidade, data do plantio e mês previsto da colheita (o app sugere pelo ciclo da planta).', 'Marque ✅ Colhi quando terminar; dá para reabrir depois.']],
            ['Registros', ['📋 Registros guarda o que você fez: rega, adubação, poda, produtos aplicados, transplante, pragas e observações.']],
            ['Evolução em fotos', ['📷 Evolução guarda fotos com data e legenda. Escolha da galeria ou use a câmera. Tire uma por mês para ver o crescimento. Toque na foto para ampliar.']],
            ['Guia de plantio', ['Escolha Hortaliças, Temperos ou Ervas medicinais, selecione a região e pesquise. “Só o que dá para plantar este mês” filtra a lista.', 'Toque no nome da planta para abrir a ficha com instruções e imagem de referência. A imagem precisa de internet.', 'No celular, deslize para alternar entre Minhas culturas e Guia de plantio.']],
            ['Atenção', ['O guia é uma referência geral. Ervas medicinais: uso tradicional, que não substitui orientação de um profissional de saúde.']]]],
        tarefas: ['Como usar as Tarefas', [
            ['Criar tarefas', ['Toque em “＋ Nova tarefa”, informe título, categoria, prioridade, data e hora e confirme em “+ Adicionar Tarefa”.']],
            ['Acompanhar', ['Marque como feita quando concluir. “📋 Pendentes” mostra o que falta e “✅ Histórico Concluídas” o que já foi feito; “🧹 Limpar Histórico” esvazia a lista de concluídas.', '📄 PDF, ⬇️ Backup e ⬆️ Carregar backup cuidam só das tarefas.']],
            ['Lembretes', ['Tarefas do dia aparecem nos avisos. Escolha a hora do lembrete de amanhã em ⚙️ Configurações. No celular, deslize entre Pendentes e Histórico Concluídas.']]]],
        notas: ['Como usar o Bloco de Notas', [
            ['Criar', ['“＋ Nova nota” abre um texto livre. “＋ Nova lista” cria uma lista com itens para marcar (compras, tarefas, checklist).']],
            ['Editar', ['Toque numa nota para abrir. Tudo é salvo automaticamente enquanto você escreve.', 'Na lista: digite o item e aperte Enter, marque com o quadradinho e use “Remover itens marcados” para limpar.']],
            ['Organizar', ['📌 fixa a nota no topo. As bolinhas coloridas marcam a cor. Use a busca e o filtro para encontrar notas e listas; no celular, deslize entre Tudo, Só notas e Só listas.', '🗑️ exclui a nota. Notas vazias são descartadas sozinhas.']]]]
    };
    function paginaAtual() {
        var m = location.pathname.match(/\/(estoque|mercado|financas|horta|tarefas|notas)\//);
        return m ? m[1] : 'home';
    }
    function montarAjuda() {
        // Finanças tem guias separados para Visão geral e Investimentos.
        if (paginaAtual() === 'financas') return;
        var linha = document.querySelector('.backup-actions'); if (!linha) return;
        var dados = AJUDA[paginaAtual()]; if (!dados) return;
        var b = document.createElement('button'); b.type = 'button'; b.id = 'btnAjuda'; b.className = 'finance-help-button'; b.title = 'Como usar esta página'; b.setAttribute('aria-label', 'Como usar esta página');
        var info = document.createElement('span'); info.setAttribute('aria-hidden', 'true'); info.textContent = 'i';
        var infoLabel = document.createElement('b'); infoLabel.textContent = 'Como usar';
        b.appendChild(info); b.appendChild(infoLabel);
        var o = document.createElement('div'); o.id = 'ajudaModal'; o.className = 'modal-overlay ajuda-modal';
        var box = document.createElement('div'); box.className = 'ajuda-box'; o.appendChild(box);
        var fechar = document.createElement('button'); fechar.type = 'button'; fechar.className = 'ajuda-fechar'; fechar.textContent = '✕ Fechar';
        var t = document.createElement('h2'); t.textContent = dados[0]; box.appendChild(fechar); box.appendChild(t);
        dados[1].forEach(function(sec) {
            var h = document.createElement('h4'); h.textContent = sec[0]; var ul = document.createElement('ul');
            sec[1].forEach(function(i) { var li = document.createElement('li'); li.textContent = i; ul.appendChild(li); });
            box.appendChild(h); box.appendChild(ul);
        });
        var fecharModal = function() { o.style.display = 'none'; };
        fechar.onclick = fecharModal; o.addEventListener('click', function(e) { if (e.target === o) fecharModal(); });
        b.onclick = function() { o.style.display = 'flex'; o.scrollTop = 0; };
        document.body.appendChild(o); linha.appendChild(b);
    }
    function estilizarBotoesBackup() {
        var botoes = [
            ['btnCompartilharBackup', 'Compartilhar backup', 'share'], ['btnRestaurarGeral', 'Carregar backup', 'upload'],
            ['btnExportar', 'Backup', 'download'], ['btnImportar', 'Carregar backup', 'upload'],
            ['btnExportarTarefas', 'Backup', 'download'], ['btnImportarTarefas', 'Carregar backup', 'upload'],
            ['btnRestaurarLista', 'Carregar backup', 'upload'],
            ['btnSalvarListaPlanejada', 'Backup da lista', 'download'], ['btnBaixarJsonCompra', 'Backup da compra', 'download'],
            ['btnPdf', 'Salvar PDF', 'pdf'], ['btnPdfTarefas', 'Salvar PDF', 'pdf'],
            ['btnPuxarEstoque', 'Puxar faltantes', 'pull'], ['btnLimparLista', 'Limpar', 'clear']
        ];
        function icone(tipo) {
            var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
            svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('class', 'finance-tool-icon'); svg.setAttribute('aria-hidden', 'true');
            var formas = {
                download: [['path',{d:'M4 5h16v14H4zM8 9h8'}],['path',{d:'M12 11v6m-3-3 3 3 3-3'}]],
                share: [['circle',{cx:'18',cy:'5',r:'3'}],['circle',{cx:'6',cy:'12',r:'3'}],['circle',{cx:'18',cy:'19',r:'3'}],['path',{d:'m8.7 10.7 6.6-4.4m-6.6 7 6.6 4.4'}]],
                upload: [['path',{d:'M4 5h16v14H4zM8 9h8'}],['path',{d:'M12 17v-6m-3 3 3-3 3 3'}]],
                pdf: [['path',{d:'M7 3h8l5 5v13H7z'}],['path',{d:'M15 3v6h5M10 14h7M10 17h5'}]],
                pull: [['path',{d:'M4 12h13M12 7l5 5-5 5'}],['path',{d:'M20 5v14'}]],
                clear: [['path',{d:'M4 7h16M10 11v6m4-6v6M6 7l1 14h10l1-14M9 7V4h6v3'}]],
                back: [['path',{d:'M19 12H5m7 7-7-7 7-7'}]]
            }[tipo] || [];
            formas.forEach(function(def) { var forma = document.createElementNS('http://www.w3.org/2000/svg', def[0]); Object.keys(def[1]).forEach(function(k) { forma.setAttribute(k, def[1][k]); }); svg.appendChild(forma); });
            return svg;
        }
        botoes.forEach(function(item) {
            var b = document.getElementById(item[0]); if (!b) return;
            var label = document.createElement('span'); label.className = 'tool-label'; label.textContent = item[1];
            b.classList.add('finance-tool-button'); b.setAttribute('aria-label', item[1]); b.title = item[1];
            b.replaceChildren(icone(item[2]), label);
        });
        document.querySelectorAll('.backup-actions a.btn-back').forEach(function(a) {
            var label = document.createElement('span'); label.className = 'tool-label'; label.textContent = 'Voltar';
            a.classList.add('finance-tool-button'); a.setAttribute('aria-label', 'Voltar à página inicial'); a.title = 'Voltar à página inicial';
            a.replaceChildren(icone('back'), label);
        });
    }

    // ---------- Rodapé: direitos autorais e marca ----------
    // Troque o símbolo para '™' enquanto a marca não estiver registrada no INPI; use '®' depois do registro.
    var MARCA = { nome: 'NORSK SV', simbolo: '®' };
    function montarRodape() {
        var f = document.createElement('footer'); f.className = 'nrsk-footer';
        var a = document.createElement('p'); a.textContent = '© ' + new Date().getFullYear() + ' ' + MARCA.nome + MARCA.simbolo + ' — Central de Gestão e Armazenamento. Todos os direitos reservados.';
        f.appendChild(a);
        var destino = document.querySelector('.fin-main') || document.body;
        destino.appendChild(f);
    }

    function mostrarAvisosRecuperacao() {
        var registros = [];
        try { registros = JSON.parse(sessionStorage.getItem('nrskFalhaRecuperacao') || '[]'); } catch (e) {}
        if (!Array.isArray(registros)) registros = [];
        (window.nrskFalhasModulo || []).forEach(function(k) { registros.push({ chave: k, recuperado: false, leitura: true }); });
        if (!registros.length) return;
        var nomes = {
            meuEstoqueCasa: 'Estoque', nrskListaMercado: 'Mercado', nrskContasCasa: 'Contas', nrskTarefasCasa: 'Tarefas',
            nrskFinancas: 'Finanças', nrskHorta: 'Horta', nrskNotas: 'Notas', nrskConfig: 'Configurações'
        };
        var box = document.getElementById('nrsk-avisos');
        if (!box) { box = document.createElement('div'); box.id = 'nrsk-avisos'; document.body.appendChild(box); }
        registros.forEach(function(r) {
            var el = document.createElement('div');
            el.className = 'aviso urgente';
            el.style.cssText = 'pointer-events:auto;background:var(--card-bg);color:var(--text-main);border:1px solid var(--border);border-left:5px solid #c0392b;border-radius:10px;padding:10px 12px;font-size:14px;box-shadow:0 3px 12px rgba(0,0,0,.35)';
            el.textContent = r.recuperado
                ? 'Uma cópia de ' + (nomes[r.chave] || 'um módulo') + ' foi recuperada. Confira os dados e gere um novo backup.'
                : (r.leitura
                    ? 'Há registros inválidos em ' + (nomes[r.chave] || 'um módulo') + '. Confira uma cópia em ⚙️ antes de continuar editando.'
                    : (r.copia === 'dados originais mantidos'
                        ? 'Os dados de ' + (nomes[r.chave] || 'um módulo') + ' estão inválidos. O conteúdo original foi mantido sem alterações porque não foi possível criar uma cópia interna.'
                        : 'Não foi possível recuperar automaticamente ' + (nomes[r.chave] || 'um módulo') + '. O conteúdo anterior foi preservado em uma cópia interna. Use ⚙️ para restaurar uma cópia diária.'));
            box.appendChild(el);
        });
        try { sessionStorage.removeItem('nrskFalhaRecuperacao'); } catch (e) {}
    }

    window.nrskAvisos = { verificar: verificar, coletar: coletar };
    document.addEventListener('DOMContentLoaded', function() {
        montarPainel(); montarAjuda(); estilizarBotoesBackup(); recolherFormularios(); montarRodape(); verificar(); mostrarAvisosRecuperacao();
        agendarAvisosNativos();
        var pluginNotif = window.nrskCapPlugin('LocalNotifications');
        if (window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform() && pluginNotif) {
            pluginNotif.addListener('localNotificationActionPerformed', function(evento) {
                var destino = evento && evento.notification && evento.notification.extra && evento.notification.extra.url;
                if (destino) window.location.assign(destino);
            }).catch(function() {});
        }
        setInterval(verificar, 15 * 60 * 1000);
        document.addEventListener('visibilitychange', function() { if (!document.hidden) verificar(); });
    });
    try {
        var setItemOriginal = Storage.prototype.setItem;
        Storage.prototype.setItem = function(chave, valor) {
            var retorno = setItemOriginal.call(this, chave, valor);
            if (this === window.localStorage && ['nrskTarefasCasa', 'meuEstoqueCasa', 'nrskContasCasa', 'nrskConfig'].indexOf(String(chave)) >= 0) {
                clearTimeout(window.__nrskAgendaTimeout);
                window.__nrskAgendaTimeout = setTimeout(agendarAvisosNativos, 700);
            }
            return retorno;
        };
    } catch (e) {}
})();
