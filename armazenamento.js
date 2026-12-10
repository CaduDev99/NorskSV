// Armazenamento robusto: espelha os dados no IndexedDB, restaura se o navegador apagar o localStorage,
// guarda cópias automáticas diárias (7 dias) e pede armazenamento persistente.
(function() {
    var CHAVES = ['meuEstoqueCasa', 'nrskListaMercado', 'nrskContasCasa', 'nrskTarefasCasa', 'nrskFinancas', 'nrskHorta', 'nrskNotas', 'nrskConfig'];
    var nativoSet = Storage.prototype.setItem;
    var dbP = null;

    function db() {
        if (!window.indexedDB) return Promise.resolve(null);
        if (!dbP) dbP = new Promise(function(ok) {
            try {
                var r = indexedDB.open('nrskSV', 1);
                r.onupgradeneeded = function() { r.result.createObjectStore('kv'); };
                r.onsuccess = function() { ok(r.result); };
                r.onerror = function() { ok(null); };
            } catch (e) { ok(null); }
        });
        return dbP;
    }
    function req(modo, fn) {
        return db().then(function(d) {
            if (!d) return null;
            return new Promise(function(ok) {
                try {
                    var tx = d.transaction('kv', modo), r = fn(tx.objectStore('kv'));
                    tx.oncomplete = function() { ok(r ? r.result : null); };
                    tx.onerror = tx.onabort = function() { ok(null); };
                } catch (e) { ok(null); }
            });
        });
    }
    function guardar(k, v) { return req('readwrite', function(s) { return s.put(v, k); }); }
    function hoje() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }

    // toda gravação nos dados do app é espelhada no IndexedDB
    Storage.prototype.setItem = function(k, v) {
        nativoSet.call(this, k, v);
        if (this === window.localStorage && CHAVES.indexOf(k) >= 0) guardar(k, String(v));
    };

    function restaurarFaltantes() {
        return Promise.all(CHAVES.map(function(k) {
            if (localStorage.getItem(k) !== null) return null;
            return req('readonly', function(s) { return s.get(k); }).then(function(v) {
                if (v === null || v === undefined) return false;
                nativoSet.call(localStorage, k, v); return true;
            });
        })).then(function(r) { return r.some(Boolean); });
    }

    function limparCopias() {
        req('readonly', function(s) { return s.getAllKeys(); }).then(function(ks) {
            (ks || []).filter(function(k) { return String(k).indexOf('copia-') === 0; }).sort().slice(0, -7).forEach(function(k) {
                req('readwrite', function(s) { return s.delete(k); });
            });
        });
    }
    function fotografar() {
        var dados = {}, tem = false;
        CHAVES.forEach(function(k) { var v = localStorage.getItem(k); if (v !== null) { dados[k] = v; tem = true; } });
        if (!tem) return;
        var chave = 'copia-' + hoje();
        req('readonly', function(s) { return s.get(chave); }).then(function(ja) {
            if (ja) return;
            req('readwrite', function(s) { return s.put(JSON.stringify(dados), chave); }).then(limparCopias);
        });
    }

    window.nrskArmazenamento = {
        listarCopias: function() {
            return req('readonly', function(s) { return s.getAllKeys(); }).then(function(ks) {
                return (ks || []).filter(function(k) { return String(k).indexOf('copia-') === 0; }).sort().reverse().map(function(k) { return String(k).slice(6); });
            });
        },
        restaurarCopia: function(data) {
            return req('readonly', function(s) { return s.get('copia-' + data); }).then(function(txt) {
                if (!txt) return false;
                var dados = JSON.parse(txt);
                Object.keys(dados).forEach(function(k) { nativoSet.call(localStorage, k, dados[k]); guardar(k, dados[k]); });
                return true;
            });
        },
        disponivel: function() { return db().then(function(d) { return !!d; }); },
        salvarFoto: function(id, dataUrl) { return guardar('foto-' + id, dataUrl); },
        lerFoto: function(id) { return req('readonly', function(s) { return s.get('foto-' + id); }); },
        apagarFoto: function(id) { return req('readwrite', function(s) { return s.delete('foto-' + id); }); },
        persistido: function() {
            return (navigator.storage && navigator.storage.persisted) ? navigator.storage.persisted() : Promise.resolve(false);
        }
    };

    if (navigator.storage && navigator.storage.persist) { try { navigator.storage.persist(); } catch (e) {} }
    restaurarFaltantes().then(function(restaurou) {
        if (restaurou && !sessionStorage.getItem('nrskRestaurou')) { sessionStorage.setItem('nrskRestaurou', '1'); location.reload(); return; }
        CHAVES.forEach(function(k) { var v = localStorage.getItem(k); if (v !== null) guardar(k, v); });
        fotografar();
    });
})();
