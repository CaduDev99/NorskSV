// Persistência local, cópias automáticas e recuperação de dados do NORSK SV.
(function() {
    var CHAVES = ['meuEstoqueCasa', 'nrskListaMercado', 'nrskContasCasa', 'nrskTarefasCasa', 'nrskFinancas', 'nrskHorta', 'nrskNotas', 'nrskConfig'];
    var CHAVES_ARRAY = ['meuEstoqueCasa', 'nrskListaMercado', 'nrskContasCasa', 'nrskTarefasCasa', 'nrskNotas'];
    var nativoSet = Storage.prototype.setItem;
    var dbP = null;
    var timerCopia = null;
    var inicioCarregamento = Date.now();
    var exibirTelaInicial = true;
    try {
        if (window.name === 'norsk-sv-sessao-aberta' || sessionStorage.getItem('nrskSplashVisto') === '1') exibirTelaInicial = false;
        else {
            window.name = 'norsk-sv-sessao-aberta';
            sessionStorage.setItem('nrskSplashVisto', '1');
        }
    } catch (e) {}
    function finalizarCarregamento() {
        if (!exibirTelaInicial) return;
        var raiz = document.documentElement;
        if (!raiz.classList.contains('nrsk-verificando-dados')) return;
        var espera = Math.max(0, 720 - (Date.now() - inicioCarregamento));
        setTimeout(function() {
            raiz.classList.remove('nrsk-verificando-dados');
            raiz.classList.add('nrsk-carregamento-saindo');
            setTimeout(function() { raiz.classList.remove('nrsk-carregamento-saindo'); }, 260);
        }, espera);
    }

    // Evita que a pessoa edite dados enquanto a recuperação automática está em andamento.
    try {
        if (exibirTelaInicial) {
        document.documentElement.classList.add('nrsk-verificando-dados');
        var telaRecuperacao = document.createElement('style');
        var logoCarregamento = /\/(estoque|mercado|financas|horta|tarefas|notas|contas|manual)\//.test(location.pathname) ? '../assets/logo.png' : 'assets/logo.png';
        telaRecuperacao.textContent = `:root.nrsk-verificando-dados,:root.nrsk-carregamento-saindo{background:#1e2421}:root.nrsk-verificando-dados body{visibility:hidden}:root.nrsk-verificando-dados:before,:root.nrsk-carregamento-saindo:before{content:"NORSK SV";position:fixed;inset:0;z-index:2147483646;display:grid;place-items:center;padding-top:40px;background-image:radial-gradient(ellipse at 50% 42%,rgba(74,120,98,.2),transparent 48%),url("${logoCarregamento}");background-repeat:no-repeat;background-size:auto,136px 136px;background-position:center,center calc(50% - 52px);color:#dce8e0;font:700 18px Arial,sans-serif;letter-spacing:3px;opacity:1;animation:nrsk-logo-flutua 3s ease-in-out infinite}:root.nrsk-verificando-dados:after,:root.nrsk-carregamento-saindo:after{content:"";position:fixed;z-index:2147483647;top:calc(50% + 54px);left:calc(50% - 12px);box-sizing:border-box;width:24px;height:24px;border:2px solid rgba(108,196,151,.2);border-top-color:#6cc497;border-right-color:#9cddb5;border-radius:50%;animation:nrsk-carregando .8s linear infinite;opacity:1}:root.nrsk-carregamento-saindo:before,:root.nrsk-carregamento-saindo:after{opacity:0;transition:opacity .24s ease}@keyframes nrsk-carregando{to{transform:rotate(360deg)}}@keyframes nrsk-logo-flutua{0%,100%{background-position:center,center calc(50% - 52px)}50%{background-position:center,center calc(50% - 57px)}}@media(prefers-reduced-motion:reduce){:root.nrsk-verificando-dados:before,:root.nrsk-verificando-dados:after,:root.nrsk-carregamento-saindo:before,:root.nrsk-carregamento-saindo:after{animation:none}:root.nrsk-carregamento-saindo:before,:root.nrsk-carregamento-saindo:after{transition:none}}`;
        document.head.appendChild(telaRecuperacao);
        }
    } catch (e) {}

    function db() {
        if (!window.indexedDB) return Promise.resolve(null);
        if (!dbP) dbP = new Promise(function(ok) {
            try {
                var r = indexedDB.open('nrskSV', 1);
                r.onupgradeneeded = function() {
                    if (!r.result.objectStoreNames.contains('kv')) r.result.createObjectStore('kv');
                };
                r.onsuccess = function() { ok(r.result); };
                r.onerror = r.onblocked = function() { ok(null); };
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
    function ler(k) { return req('readonly', function(s) { return s.get(k); }); }
    function chaves() { return req('readonly', function(s) { return s.getAllKeys(); }).then(function(v) { return v || []; }); }
    function hoje() {
        var d = new Date();
        return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    }
    function padrao(k) {
        if (CHAVES_ARRAY.indexOf(k) >= 0) return '[]';
        if (k === 'nrskHorta') return JSON.stringify({ regiao: 'SE', culturas: [] });
        if (k === 'nrskFinancas') return JSON.stringify({ saldo: 0, moedas: { USD: 0, EUR: 0 }, caixinhas: [], investimentos: 0, ativos: [], operacoesInvestimento: [], salario: { valor: 0, dia: 5, ultimoMes: '' }, recebimentos: [], assinaturas: [], gastos: [], entradas: [], historico: [], especieBRL: 0, cartoes: [], comprasCartao: [], pagamentosFatura: [] });
        return '{}';
    }
    function valorValido(k, valor) {
        if (typeof valor !== 'string') return false;
        try {
            var d = JSON.parse(valor);
            function seguro(v, nivel) {
                if (nivel > 40) return false;
                if (v === null || typeof v === 'boolean') return true;
                if (typeof v === 'string') return v.length <= 5000000;
                if (typeof v === 'number') return isFinite(v);
                if (Array.isArray(v)) return v.length <= 50000 && v.every(function(x) { return seguro(x, nivel + 1); });
                if (!v || typeof v !== 'object') return false;
                return Object.keys(v).every(function(chave) {
                    if (chave === '__proto__' || chave === 'prototype' || chave === 'constructor') return false;
                    if (chave === 'id' && (!Number.isSafeInteger(v[chave]) || v[chave] < 0)) return false;
                    return seguro(v[chave], nivel + 1);
                });
            }
            if (CHAVES_ARRAY.indexOf(k) >= 0) return Array.isArray(d) && d.every(function(item) { return !!item && typeof item === 'object' && !Array.isArray(item) && seguro(item, 0); });
            return !!d && typeof d === 'object' && !Array.isArray(d) && seguro(d, 0);
        } catch (e) { return false; }
    }
    function armazenarCorrompido(k, valor) {
        if (valor === null || valor === undefined) return Promise.resolve();
        return guardar('corrompido-' + k + '-' + Date.now(), String(valor)).then(function(resultado) { return resultado !== null && resultado !== undefined; });
    }
    function sinalizarRecuperacao(k, recuperado, copia) {
        try {
            var lista = JSON.parse(sessionStorage.getItem('nrskFalhaRecuperacao') || '[]');
            if (!Array.isArray(lista)) lista = [];
            lista.push({ chave: k, recuperado: !!recuperado, copia: copia || '' });
            sessionStorage.setItem('nrskFalhaRecuperacao', JSON.stringify(lista));
        } catch (e) {}
    }

    // Mantém uma segunda cópia das chaves principais no IndexedDB.
    Storage.prototype.setItem = function(k, v) {
        nativoSet.call(this, k, v);
        if (this === window.localStorage && CHAVES.indexOf(k) >= 0) {
            guardar(k, String(v));
            if (timerCopia) clearTimeout(timerCopia);
            timerCopia = setTimeout(function() { fotografar(); }, 400);
        }
    };

    function chavesFoto(ids) {
        return (ids || []).map(function(id) { return 'foto-' + String(id); });
    }
    function dadosAtuais() {
        var dados = {};
        CHAVES.forEach(function(k) {
            var v = localStorage.getItem(k);
            if (v !== null) dados[k] = v;
        });
        return dados;
    }
    function referenciasAtuais() {
        var refs = [];
        try {
            var h = JSON.parse(localStorage.getItem('nrskHorta'));
            (h && Array.isArray(h.culturas) ? h.culturas : []).forEach(function(c) {
                (c && Array.isArray(c.fotos) ? c.fotos : []).forEach(function(f) { if (f && f.id != null) refs.push(String(f.id)); });
            });
        } catch (e) {}
        return refs;
    }
    function copiarPara(chave, incluirVazio) {
        return Promise.all([chaves(), Promise.resolve(dadosAtuais())]).then(function(r) {
            var fotos = r[0].filter(function(k) { return String(k).indexOf('foto-') === 0; }).map(function(k) { return String(k).slice(5); });
            var dados = r[1];
            if (!incluirVazio && !Object.keys(dados).length && !fotos.length) return false;
            return guardar(chave, JSON.stringify({ formato: 'NRSK-SNAPSHOT', versao: 2, criadoEm: new Date().toISOString(), data: dados, fotos: fotos })).then(function(resultado) { return resultado !== null && resultado !== undefined; });
        });
    }
    function lerSnapshot(valor) {
        if (!valor) return null;
        try {
            var d = JSON.parse(valor);
            if (d && d.formato === 'NRSK-SNAPSHOT' && d.data && typeof d.data === 'object') return { data: d.data, fotos: Array.isArray(d.fotos) ? d.fotos.map(String) : [], criadoEm: d.criadoEm || '', substituir: true };
            // Compatibilidade com as cópias automáticas da versão anterior.
            if (d && typeof d === 'object' && !Array.isArray(d)) return { data: d, fotos: [], criadoEm: '', substituir: false };
        } catch (e) {}
        return null;
    }
    function buscarDadoEmCopias(k) {
        return chaves().then(function(ks) {
            var copias = ks.filter(function(chave) { return String(chave).indexOf('copia-') === 0; });
            return Promise.all(copias.map(function(chave) {
                return ler(chave).then(function(txt) { return { chave: String(chave), snapshot: lerSnapshot(txt) }; });
            })).then(function(registros) {
                registros = registros.filter(function(r) { return r.snapshot; }).sort(function(a, b) {
                    return String(b.snapshot.criadoEm || b.chave).localeCompare(String(a.snapshot.criadoEm || a.chave));
                });
                for (var i = 0; i < registros.length; i++) {
                    var valor = registros[i].snapshot.data[k];
                    if (valorValido(k, valor)) return { valor: valor, copia: registros[i].chave };
                }
                return null;
            });
        });
    }
    function referenciasEmCopias() {
        return chaves().then(function(ks) {
            var copias = ks.filter(function(k) { return String(k).indexOf('copia-') === 0; });
            return Promise.all(copias.map(ler)).then(function(valores) {
                var refs = [];
                valores.forEach(function(v) { var s = lerSnapshot(v); if (s) refs = refs.concat(s.fotos); });
                return refs;
            });
        });
    }
    function limparFotosOrfas() {
        return Promise.all([chaves(), referenciasEmCopias()]).then(function(r) {
            var ks = r[0], protegidas = r[1].concat(referenciasAtuais());
            return Promise.all(ks.filter(function(k) {
                if (String(k).indexOf('foto-') !== 0) return false;
                var id = String(k).slice(5);
                // As fotos de referência do guia não fazem parte da lista de culturas.
                return id.indexOf('ref-') !== 0 && protegidas.indexOf(id) < 0;
            }).map(function(k) { return req('readwrite', function(s) { return s.delete(k); }); }));
        });
    }
    function limparCopias() {
        return chaves().then(function(ks) {
            var diarias = ks.filter(function(k) { return /^copia-\d{4}-\d{2}-\d{2}$/.test(String(k)); }).map(String).sort();
            var manuais = ks.filter(function(k) { return String(k).indexOf('copia-manual-') === 0; }).map(String).sort();
            var remover = diarias.slice(0, Math.max(0, diarias.length - 7)).concat(manuais.slice(0, Math.max(0, manuais.length - 3)));
            return Promise.all(remover.map(function(k) { return req('readwrite', function(s) { return s.delete(k); }); })).then(limparFotosOrfas);
        });
    }
    function fotografar() {
        var chave = 'copia-' + hoje();
        // Atualiza a cópia do dia após cada lote de alterações, para guardar o estado mais recente.
        return copiarPara(chave).then(function(ok) { return ok ? limparCopias().then(function() { return true; }) : false; });
    }

    function restaurarDados(dados, substituir) {
        var operacoes = [];
        if (substituir) CHAVES.forEach(function(k) {
            if (Object.prototype.hasOwnProperty.call(dados || {}, k)) return;
            try { localStorage.removeItem(k); } catch (e) {}
            operacoes.push(req('readwrite', function(s) { return s.delete(k); }));
        });
        Object.keys(dados || {}).forEach(function(k) {
            if (CHAVES.indexOf(k) >= 0 && typeof dados[k] === 'string') {
                nativoSet.call(localStorage, k, dados[k]);
                operacoes.push(guardar(k, dados[k]));
            }
        });
        return Promise.all(operacoes);
    }

    window.nrskArmazenamento = {
        chavesDados: CHAVES.slice(),
        listarCopias: function() {
            return chaves().then(function(ks) {
                return ks.filter(function(k) { return /^copia-\d{4}-\d{2}-\d{2}$/.test(String(k)); }).map(function(k) { return String(k).slice(6); }).sort().reverse();
            });
        },
        restaurarCopia: function(data) {
            return ler('copia-' + data).then(function(txt) {
                var copia = lerSnapshot(txt);
                if (!copia) return false;
                return window.nrskArmazenamento.criarPontoRestauracao().then(function(ponto) {
                    if (!ponto && Object.keys(dadosAtuais()).length) throw new Error('Não foi possível criar uma cópia dos dados atuais. A restauração foi cancelada.');
                    return restaurarDados(copia.data, copia.substituir).then(function() {
                        return Promise.all(copia.fotos.map(function(id) { return ler('foto-' + id); }));
                    }).then(function(fotos) {
                        return { ok: true, fotosFaltando: fotos.filter(function(f) { return !f; }).length };
                    }).catch(function(err) {
                        if (!ponto) throw err;
                        return window.nrskArmazenamento.restaurarPonto(ponto).then(function() { throw err; });
                    });
                });
            });
        },
        criarPontoRestauracao: function() {
            var chave = 'copia-manual-' + new Date().toISOString().replace(/[:.]/g, '-');
            return copiarPara(chave, true).then(function(ok) { return ok ? limparCopias().then(function() { return chave; }) : null; });
        },
        exportarFotos: function() {
            return chaves().then(function(ks) {
                var fotos = ks.filter(function(k) { return String(k).indexOf('foto-') === 0; });
                return Promise.all(fotos.map(function(k) { return ler(k).then(function(dataUrl) { return dataUrl ? { id: String(k).slice(5), dataUrl: dataUrl } : null; }); })).then(function(v) { return v.filter(Boolean); });
            });
        },
        importarFotos: function(fotos) {
            if (!fotos || !fotos.length) return Promise.resolve(true);
            return db().then(function(d) {
                if (!d) throw new Error('O armazenamento local de fotos não está disponível.');
                return Promise.all(fotos.map(function(f) {
                    return ler('foto-' + String(f.id)).then(function(atual) {
                        if (atual && atual !== f.dataUrl) throw new Error('O backup contém uma foto com identificador já usado neste aparelho. Seus dados atuais foram mantidos.');
                        return req('readwrite', function(s) { return s.put(f.dataUrl, 'foto-' + String(f.id)); });
                    });
                })).then(function(resultados) {
                    if (resultados.some(function(v) { return v === null || v === undefined; })) throw new Error('Não foi possível salvar todas as fotos do backup.');
                    return true;
                });
            });
        },
        restaurarPacote: function(dados, fotos, substituirFotos, substituirDados) {
            return this.criarPontoRestauracao().then(function(chave) {
                if (!chave && Object.keys(dadosAtuais()).length) throw new Error('Não foi possível criar uma cópia local antes da restauração. Seus dados atuais foram preservados.');
                return restaurarDados(dados, !!substituirDados).then(function() {
                    return substituirFotos ? window.nrskArmazenamento.importarFotos(fotos || []) : true;
                }).then(function() { return limparFotosOrfas(); }).then(function() { return { ponto: chave }; }).catch(function(err) {
                    if (!chave) throw err;
                    return window.nrskArmazenamento.restaurarPonto(chave).then(limparFotosOrfas).then(function() { throw err; });
                });
            });
        },
        restaurarPonto: function(chave) {
            return ler(chave).then(function(txt) {
                var copia = lerSnapshot(txt);
                if (!copia) return false;
                return restaurarDados(copia.data, true).then(function() {
                    return Promise.all(copia.fotos.map(function(id) { return ler('foto-' + id); }));
                }).then(function() { return true; });
            });
        },
        disponivel: function() { return db().then(function(d) { return !!d; }); },
        salvarFoto: function(id, dataUrl) {
            return guardar('foto-' + String(id), dataUrl).then(function(resultado) {
                if (resultado === null || resultado === undefined) throw new Error('Não foi possível gravar a foto neste aparelho.');
                return true;
            });
        },
        lerFoto: function(id) { return ler('foto-' + String(id)); },
        apagarFoto: function(id) {
            var chave = 'foto-' + String(id), identificador = String(id);
            return referenciasEmCopias().then(function(refs) {
                if (refs.indexOf(identificador) >= 0) return true;
                return req('readwrite', function(s) { return s.delete(chave); });
            });
        },
        persistido: function() {
            return (navigator.storage && navigator.storage.persisted) ? navigator.storage.persisted().catch(function() { return false; }) : Promise.resolve(false);
        }
    };

    function restaurarFaltantes() {
        return Promise.all(CHAVES.map(function(k) {
            var atual = null;
            try { atual = localStorage.getItem(k); } catch (e) { return false; }
            if (atual !== null && valorValido(k, atual)) return false;
            return ler(k).then(function(copia) {
                if (valorValido(k, copia)) {
                    return armazenarCorrompido(k, atual).then(function(arquivado) {
                        if (atual !== null && !arquivado) { sinalizarRecuperacao(k, false, 'dados originais mantidos'); return false; }
                        nativoSet.call(localStorage, k, copia);
                        sinalizarRecuperacao(k, true, 'espelho local');
                        return true;
                    });
                }
                return buscarDadoEmCopias(k).then(function(snapshot) {
                    if (snapshot) {
                        return armazenarCorrompido(k, atual).then(function(arquivado) {
                            if (atual !== null && !arquivado) { sinalizarRecuperacao(k, false, 'dados originais mantidos'); return false; }
                            nativoSet.call(localStorage, k, snapshot.valor);
                            return guardar(k, snapshot.valor).then(function() {
                                sinalizarRecuperacao(k, true, snapshot.copia);
                                return true;
                            });
                        });
                    }
                    if (atual === null) return false;
                    return armazenarCorrompido(k, atual).then(function(arquivado) {
                        if (!arquivado) { sinalizarRecuperacao(k, false, 'dados originais mantidos'); return false; }
                        var seguro = padrao(k);
                        nativoSet.call(localStorage, k, seguro);
                        return guardar(k, seguro).then(function() {
                            sinalizarRecuperacao(k, false, 'cópia original guardada');
                            return true;
                        });
                    });
                });
            });
        })).then(function(r) { return r.some(Boolean); });
    }

    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function() {});
    restaurarFaltantes().then(function(restaurou) {
        if (restaurou && !sessionStorage.getItem('nrskRestaurou')) {
            sessionStorage.setItem('nrskRestaurou', '1');
            location.reload();
            return;
        }
        sessionStorage.removeItem('nrskRestaurou');
        CHAVES.forEach(function(k) { var v = localStorage.getItem(k); if (v !== null && valorValido(k, v)) guardar(k, v); });
        fotografar().then(finalizarCarregamento);
    }).catch(finalizarCarregamento);
})();
