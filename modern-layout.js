(function() {
    const links = [
        { label: 'Início', href: 'index.html', icon: '⌂' },
        { label: 'Estoque', href: 'estoque/index.html', icon: '▤' },
        { label: 'Mercado', href: 'mercado/index.html', icon: '🛒' },
        { label: 'Tarefas', href: 'tarefas/index.html', icon: '✓' },
        { label: 'Finanças', href: 'financas/index.html', icon: '▦' },
        { label: 'Horta', href: 'horta/index.html', icon: '♧' },
        { label: 'Notas', href: 'notas/index.html', icon: '▧' },
        { label: 'Manual', href: 'manual/index.html', icon: '▤' }
    ];
    const current = location.pathname.replace(/\\/g, '/').replace(/^\//, '');
    const pathParts = current.split('/').filter(Boolean);
    const moduleFolders = ['mercado', 'estoque', 'horta', 'notas', 'tarefas', 'financas', 'contas', 'manual'];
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
    links.forEach(function(item, i) {
        const a = document.createElement('a');
        a.href = (rootPath ? '' : '../') + item.href;
        a.className = 'fin-nav-link';
        const active = rootPath ? i === 0 : current.indexOf(item.href) !== -1;
        if (active) { a.classList.add('active'); a.setAttribute('aria-current', 'page'); }
        const icon = document.createElement('span');
        icon.className = 'nav-icon'; icon.setAttribute('aria-hidden', 'true'); icon.textContent = item.icon;
        a.appendChild(icon); a.appendChild(document.createTextNode(item.label)); nav.appendChild(a);
    });
    sidebar.appendChild(nav);
    const foot = document.createElement('div');
    foot.className = 'fin-sidebar-bottom';
    foot.innerHTML = '<span class="status-dot"></span> Dados salvos neste dispositivo';
    sidebar.appendChild(foot);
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
})();
