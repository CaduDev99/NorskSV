(function() {
    const ICONS = {
        home: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3 10.5 12 3l9 7.5"></path><path d="M5.5 9.5V20h13V9.5"></path><path d="M9.5 20v-5.5h5V20"></path></svg>',
        estoque: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"></path><path d="m3.3 7 8.7 5 8.7-5"></path><path d="M12 22V12"></path></svg>',
        mercado: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="9" cy="20" r="1.4"></circle><circle cx="18" cy="20" r="1.4"></circle><path d="M2.5 3.5h2.8l2.2 11a2 2 0 0 0 2 1.6h8.7a2 2 0 0 0 1.95-1.56l1.35-6.54H6.1"></path></svg>',
        tarefas: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="3.5" y="3.5" width="17" height="17" rx="3.5"></rect><path d="m8.2 12.3 2.6 2.6 5.2-5.4"></path></svg>',
        financas: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="2" y="5.5" width="20" height="13" rx="2.5"></rect><path d="M12 8.2v7.6"></path><path d="M14.2 10c0-.9-.98-1.5-2.2-1.5s-2.2.6-2.2 1.5c0 .95.98 1.35 2.2 1.6s2.2.65 2.2 1.6c0 .9-.98 1.5-2.2 1.5s-2.2-.6-2.2-1.5"></path><path d="M5.5 12h.01M18.5 12h.01"></path></svg>',
        horta: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 21V11"></path><path d="M12 13c0-4.4 3.1-8 7.5-8 0 4.4-3.1 8-7.5 8Z"></path><path d="M12 16c0-3.7-2.6-6.5-6.5-6.5 0 3.7 2.6 6.5 6.5 6.5Z"></path><path d="M7 21h10"></path></svg>',
        notas: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M14.5 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8.5Z"></path><path d="M14 3v5.5h6"></path><path d="M8.5 13h7M8.5 17h5"></path></svg>',
        veiculos: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 16 6.6 9.5A2 2 0 0 1 8.55 8h6.9a2 2 0 0 1 1.95 1.5L19 16"></path><path d="M4 16h16a1 1 0 0 1 1 1v2h-2.5"></path><path d="M3 19h2.5"></path><circle cx="7.5" cy="19" r="1.8"></circle><circle cx="16.5" cy="19" r="1.8"></circle><path d="M9.3 19h5.4"></path></svg>',
        saude: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 20.5S4 15.5 4 9.8A4.6 4.6 0 0 1 12 6a4.6 4.6 0 0 1 8 3.8c0 5.7-8 10.7-8 10.7Z"></path><path d="M7 12h3l1.5-3 2 5L15 12h2"></path></svg>',
        manual: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M2 5.5A2.5 2.5 0 0 1 4.5 3H12v17H4.5A2.5 2.5 0 0 0 2 22Z"></path><path d="M22 5.5A2.5 2.5 0 0 0 19.5 3H12v17h7.5a2.5 2.5 0 0 1 2.5 2Z"></path></svg>'
    };
    const links = [
        { label: 'Início', href: 'index.html', icon: ICONS.home, bottom: true },
        { label: 'Estoque', href: 'estoque/index.html', icon: ICONS.estoque, bottom: true },
        { label: 'Mercado', href: 'mercado/index.html', icon: ICONS.mercado, bottom: true },
        { label: 'Tarefas', href: 'tarefas/index.html', icon: ICONS.tarefas, bottom: true },
        { label: 'Finanças', href: 'financas/index.html', icon: ICONS.financas, bottom: true },
        { label: 'Horta', href: 'horta/index.html', icon: ICONS.horta },
        { label: 'Notas', href: 'notas/index.html', icon: ICONS.notas },
        { label: 'Veículos', href: 'veiculos/index.html', icon: ICONS.veiculos },
        { label: 'Saúde', href: 'saude/index.html', icon: ICONS.saude },
        { label: 'Manual', href: 'manual/index.html', icon: ICONS.manual }
    ];
    const current = location.pathname.replace(/\\/g, '/').replace(/^\//, '');
    const pathParts = current.split('/').filter(Boolean);
    const moduleFolders = ['mercado', 'estoque', 'horta', 'notas', 'tarefas', 'financas', 'contas', 'manual', 'veiculos', 'saude'];
    const rootPath = !moduleFolders.some(function(folder) { return pathParts.indexOf(folder) !== -1; });
    const shell = document.createElement('div');
    shell.className = 'fin-shell';
    if (rootPath) shell.classList.add('home-shell');
    const sidebar = document.createElement('aside');
    sidebar.className = 'fin-sidebar';
    sidebar.setAttribute('aria-label', 'Navegação principal');
    const mobileBar = document.createElement('div'); mobileBar.className = 'fin-mobile-bar';
    const brand = document.createElement('a'); brand.className = 'fin-brand'; brand.href = (rootPath ? 'index.html' : '../index.html');
    brand.innerHTML = '<img src="' + (rootPath ? 'assets/logo.png' : '../assets/logo.png') + '" alt=""><span>NORSK <strong>SV</strong></span>';
    const toggle = document.createElement('button'); toggle.type = 'button'; toggle.className = 'fin-mobile-toggle';
    toggle.setAttribute('aria-label', 'Abrir menu'); toggle.setAttribute('aria-expanded', 'false'); toggle.setAttribute('aria-controls', 'nrsk-main-nav');
    toggle.innerHTML = '<span></span><span></span><span></span>';
    mobileBar.appendChild(toggle); mobileBar.appendChild(brand); sidebar.appendChild(mobileBar);
    const label = document.createElement('div'); label.className = 'fin-nav-label'; label.textContent = 'NAVEGAÇÃO'; sidebar.appendChild(label);
    const backdrop = document.createElement('button'); backdrop.type = 'button'; backdrop.className = 'fin-menu-backdrop'; backdrop.setAttribute('aria-label', 'Fechar menu'); sidebar.appendChild(backdrop);
    const nav = document.createElement('nav');
    nav.className = 'fin-nav'; nav.id = 'nrsk-main-nav'; nav.setAttribute('aria-label', 'Páginas');
    const bottomNav = document.createElement('nav');
    bottomNav.className = 'nrsk-bottom-nav';
    bottomNav.setAttribute('aria-label', 'Atalhos principais');
    links.forEach(function(item, i) {
        const href = (rootPath ? '' : '../') + item.href;
        const active = rootPath ? i === 0 : current.indexOf(item.href) !== -1;
        const a = document.createElement('a');
        a.href = href;
        a.className = 'fin-nav-link';
        if (active) { a.classList.add('active'); a.setAttribute('aria-current', 'page'); }
        const icon = document.createElement('span');
        icon.className = 'nav-icon'; icon.setAttribute('aria-hidden', 'true'); icon.innerHTML = item.icon;
        a.appendChild(icon); a.appendChild(document.createTextNode(item.label)); nav.appendChild(a);
        if (item.bottom) {
            const ba = document.createElement('a');
            ba.href = href;
            ba.className = 'nrsk-bottom-link' + (active ? ' active' : '');
            if (active) ba.setAttribute('aria-current', 'page');
            const bi = document.createElement('span');
            bi.className = 'nrsk-bottom-icon'; bi.setAttribute('aria-hidden', 'true'); bi.innerHTML = item.icon;
            const bl = document.createElement('span');
            bl.textContent = item.label;
            ba.appendChild(bi); ba.appendChild(bl);
            bottomNav.appendChild(ba);
        }
    });
    sidebar.appendChild(nav);
    const foot = document.createElement('div');
    foot.className = 'fin-sidebar-bottom';
    foot.innerHTML = '<span class="status-dot"></span><div><span>Dados salvos neste dispositivo</span><small class="nrsk-backup-hint" style="display:block;margin-top:3px;opacity:.8"></small></div>';
    sidebar.appendChild(foot);
    if (typeof nrskAtualizarBadgeBackup === 'function') nrskAtualizarBadgeBackup();
    function fecharMenu() {
        sidebar.classList.remove('menu-aberto');
        toggle.setAttribute('aria-expanded', 'false'); toggle.setAttribute('aria-label', 'Abrir menu');
        nav.toggleAttribute('inert', window.matchMedia('(max-width: 700px)').matches);
    }
    const mobileMenu = window.matchMedia('(max-width: 700px)');
    nav.toggleAttribute('inert', mobileMenu.matches);
    toggle.addEventListener('click', function() {
        const abrir = !sidebar.classList.contains('menu-aberto');
        sidebar.classList.toggle('menu-aberto', abrir);
        toggle.setAttribute('aria-expanded', String(abrir)); toggle.setAttribute('aria-label', abrir ? 'Fechar menu' : 'Abrir menu');
        nav.toggleAttribute('inert', !abrir && mobileMenu.matches);
    });
    backdrop.addEventListener('click', fecharMenu);
    mobileMenu.addEventListener('change', function(e) { if (e.matches) fecharMenu(); else { nav.removeAttribute('inert'); sidebar.classList.remove('menu-aberto'); toggle.setAttribute('aria-expanded', 'false'); } });
    document.addEventListener('keydown', function(e) { if (e.key === 'Escape' && sidebar.classList.contains('menu-aberto')) { fecharMenu(); toggle.focus(); } });
    const main = document.createElement(document.querySelector('main') ? 'div' : 'main');
    main.className = 'fin-main';
    Array.prototype.slice.call(document.body.childNodes).forEach(function(node) {
        if (node.nodeType === 1 && node.tagName === 'SCRIPT' && node.src.indexOf('modern-layout.js') !== -1) return;
        main.appendChild(node);
    });
    shell.appendChild(sidebar); shell.appendChild(main);
    document.body.appendChild(shell);
    document.body.appendChild(bottomNav);
})();
