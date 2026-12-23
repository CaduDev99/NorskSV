(function() {
    'use strict';

    var ICONES = {
        inicio: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5"></path><path d="M5.5 9.5V20h13V9.5"></path><path d="M9.5 20v-5.5h5V20"></path></svg>',
        estoque: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"></path><path d="m3.3 7 8.7 5 8.7-5"></path><path d="M12 22V12"></path></svg>',
        mercado: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="20" r="1.4"></circle><circle cx="18" cy="20" r="1.4"></circle><path d="M2.5 3.5h2.8l2.2 11a2 2 0 0 0 2 1.6h8.7a2 2 0 0 0 1.95-1.56l1.35-6.54H6.1"></path></svg>',
        tarefas: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="3.5"></rect><path d="m8.2 12.3 2.6 2.6 5.2-5.4"></path></svg>',
        financas: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-3"></path><path d="M3 7h16a2 2 0 0 1 2 2v2h-4a2 2 0 0 0 0 4h4"></path><circle cx="17.2" cy="13" r=".7"></circle></svg>',
        horta: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21V11"></path><path d="M12 13c0-4.4 3.1-8 7.5-8 0 4.4-3.1 8-7.5 8Z"></path><path d="M12 16c0-3.7-2.6-6.5-6.5-6.5 0 3.7 2.6 6.5 6.5 6.5Z"></path><path d="M7 21h10"></path></svg>',
        notas: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8.5Z"></path><path d="M14 3v5.5h6"></path><path d="M8.5 13h7M8.5 17h5"></path></svg>',
        config: '<svg viewBox="0 0 24 24" aria-hidden="true"><line x1="4" y1="6" x2="20" y2="6"></line><line x1="4" y1="12" x2="20" y2="12"></line><line x1="4" y1="18" x2="20" y2="18"></line><circle cx="9" cy="6" r="2"></circle><circle cx="15" cy="12" r="2"></circle><circle cx="11" cy="18" r="2"></circle></svg>'
    };

    var modulos = [
        {
            id: 'inicio',
            nome: 'Página inicial e navegação',
            resumo: 'Barra inferior mobile, clima local, modo privacidade, backups e avisos.',
            intro: 'A página inicial reúne os atalhos para todos os módulos e resume o que precisa de atenção no seu dia a dia.',
            nota: 'O rodapé do menu lateral exibe há quanto tempo o último backup foi realizado. Tudo funciona 100% offline — incluindo a fonte Inter embutida no app.',
            secoes: [
                ['Navegar pelo aplicativo', [
                    'No computador, use o menu lateral unificado (presente em todos os módulos, inclusive em Finanças) ou os cartões da página inicial.',
                    'No celular, a barra inferior dá acesso direto a Início, Estoque, Mercado, Tarefas e Finanças. O botão de três linhas no topo abre o menu completo (com Horta, Notas e Manual).'
                ]],
                ['Modo privacidade', [
                    'Toque em “Ocultar valores” no topo da Home (ou “Ocultar” em Finanças) para mascarar saldos, contas, investimentos e detalhes do gráfico como R$ •••••.',
                    'A preferência fica salva e é compartilhada entre a Home e Finanças.'
                ]],
                ['Previsão do tempo', [
                    'Escolha sua cidade em ⚙️ Configurações ou permita usar a localização do aparelho. Toque em “Previsão para 15 dias” para expandir ou recolher os próximos dias.',
                    'No celular, caso a localização falhe, o app informa o motivo (permissão negada, GPS indisponível ou tempo esgotado). A previsão requer internet; os dados recentes ficam exibidos localmente.'
                ]],
                ['Backup, restauração e avisos', [
                    '“Compartilhar backup” gera uma cópia geral em JSON e abre as opções de compartilhamento ou download.',
                    '“Carregar backup” valida o conteúdo e cria automaticamente uma cópia segura antes de substituir seus dados.',
                    'Todos os avisos, confirmações e alertas de ação usam janelas e toasts próprios do NORSK SV (compatíveis com tema escuro e claro).'
                ]]
            ]
        },
        {
            id: 'estoque',
            nome: 'Estoque',
            resumo: 'Itens, quantidades, lotes com validade FIFO, alertas e relatórios.',
            intro: 'Use o Estoque para controlar produtos de curto e longo prazo, onde estão guardados, quanto resta e quando vencem.',
            nota: 'Ao consumir um item com mais de um lote, o aplicativo sempre baixa primeiro o lote com validade mais próxima (método PEPS/FIFO).',
            secoes: [
                ['Cadastrar e editar itens', [
                    'Toque em “＋ Adicionar item ao estoque” e informe nome, categoria, local (opcional), quantidade atual, unidade, estoque mínimo e datas.',
                    'O botão ✏️ abre o formulário já preenchido para edição; 🗑️ exclui após confirmação no modal do app.'
                ]],
                ['Atualizar quantidades e lotes', [
                    'Use − e + para consumir ou repor rapidamente.',
                    'Abra “📦 Lotes” no cartão para ver cada compra separada, adicionar novos lotes, ajustar datas de validade ou remover lotes.',
                    'Itens enviados a partir do Mercado entram automaticamente como lotes novos — complete a validade depois.'
                ]],
                ['Alertas, busca e filtros', [
                    'Os cartões do topo mostram o volume total (kg/L), os itens abaixo do mínimo e os vencidos ou vencendo nos próximos 60 dias.',
                    'Filtre por categoria e status, pesquise por nome ou local e ordene por validade mais próxima, mais antigo ou A–Z.'
                ]],
                ['Relatório e backup', [
                    '“Salvar PDF” gera um relatório da lista atual filtrada. “Backup” e “Carregar backup” salvam ou restauram apenas o Estoque.'
                ]]
            ]
        },
        {
            id: 'mercado',
            nome: 'Mercado',
            resumo: 'Cálculo por unidade/kg/100g/L, corredores, histórico de preços e desfazer.',
            intro: 'O Mercado possui duas abas: Montar Lista e Modo Mercado. No celular, deslize o dedo para os lados para alternar com animação fluida.',
            nota: 'O subtotal é recalculado em tempo real enquanto você digita a quantidade ou o preço, mostrando a fórmula aplicada no rodapé de cada cartão.',
            secoes: [
                ['1. Montar lista', [
                    'Adicione nome, marca preferida (opcional), quantidade e unidade. “Puxar faltantes” traz do Estoque tudo que está abaixo do mínimo.',
                    'Se remover um item por engano, toque em “Desfazer” no aviso rápido (toast) que aparece no canto da tela.'
                ]],
                ['2. Modo Mercado e base de preço', [
                    'Marque “Peguei” ou “Não tinha” e preencha marca, quantidade e preço. Seletor de base de preço aceita R$/un (ou pct/cx), R$/kg, R$/100g, R$/L, R$/100ml ou valor Total.',
                    'Pegou algo fora da lista? Use “＋ Pegou algo fora da lista?” para adicionar direto ao carrinho.'
                ]],
                ['Agrupamento por corredor', [
                    'Toque em “Agrupar por corredor” no Modo Mercado para organizar a compra em seções: Hortifrúti, Carnes, Laticínios, Padaria, Mercearia, Bebidas, Limpeza, Higiene e Outros.',
                    'O app sugere o corredor automaticamente pelo nome do item e você pode trocá-lo no seletor de cada cartão.'
                ]],
                ['Histórico do último preço pago', [
                    'Ao finalizar e enviar a compra, o último preço pago de cada item fica registrado no aparelho.',
                    'Nas próximas idas ao mercado, o cartão mostra o valor anterior e indica se o preço atual subiu (↑), baixou (↓) ou manteve (=) em percentual.'
                ]],
                ['Finalizar e enviar ao Estoque', [
                    'Toque em “✅ Finalizar Compra”, informe quanto deu no caixa para conferir a diferença e gere PDF ou backup (.json).',
                    '“📦 Enviar Itens Pegos para o Estoque” cria lotes novos (convertendo kg↔g e L↔ml quando compatíveis) e lança o gasto em Finanças automaticamente. Itens já enviados não são somados de novo.'
                ]]
            ]
        },
        {
            id: 'tarefas',
            nome: 'Tarefas & Agenda',
            resumo: 'Compromissos, prioridades, histórico concluído e lembretes diários.',
            intro: 'Organize afazeres da casa, trabalho e manutenções com prioridade, data e hora. No celular, deslize entre Pendentes e Histórico Concluídas.',
            secoes: [
                ['Criar tarefas', [
                    'Toque em “＋ Nova tarefa”, informe título, categoria, prioridade (alta, média ou baixa) e, se desejar, data e horário.'
                ]],
                ['Concluir e gerenciar histórico', [
                    'Marque a caixa de seleção para mover a tarefa ao Histórico Concluídas (com registro de data e hora). Você pode reabri-la quando quiser.',
                    'Use o filtro por categoria e o botão “🧹 Limpar Histórico” para remover apenas as concluídas.'
                ]],
                ['Lembretes, PDF e backup', [
                    'Defina em ⚙️ Configurações a partir de que horário deseja receber o lembrete das tarefas de amanhã.',
                    '“Salvar PDF”, “Backup” e “Carregar backup” cuidam exclusivamente do módulo de Tarefas.'
                ]]
            ]
        },
        {
            id: 'financas',
            nome: 'Finanças & Investimentos',
            resumo: 'Saldo, primeira configuração sem caixa, gráfico interativo, contas e carteira.',
            intro: 'Finanças agora usa o menu lateral unificado do app e divide o conteúdo em duas abas: Visão geral e Investimentos. No celular, deslize para os lados para trocar de aba.',
            nota: 'Vai começar a usar o app com investimentos ou reservas já existentes? Use “= Definir” na Conta corrente e o card “Primeira configuração” em Investimentos para não descontar do saldo nem criar receitas falsas.',
            secoes: [
                ['Visão geral: saldo, moedas e privacidade', [
                    'O cartão Conta corrente permite somar, tirar ou definir o valor real. Moedas estrangeiras ficam em cartões separados, sem conversão automática.',
                    'O botão “Ocultar” mascara todos os valores financeiros (incluindo o detalhe do gráfico) como R$ •••••.'
                ]],
                ['Gráfico interativo dos últimos 6 meses', [
                    'Toque em qualquer barra/mês do gráfico (ou use Tab + Enter) para exibir logo abaixo o total exato de entradas, saídas e o saldo daquele mês.'
                ]],
                ['Lançamentos e contas da casa', [
                    'Gastos descontam da conta corrente; entradas somam; “A receber” agenda valores futuros; assinaturas e salário ajudam a projetar o fim do mês.',
                    'Contas fixas ou avulsas ficam na mesma visão. Ao marcar como paga, o valor sai da conta corrente; ao desmarcar, volta. Abra “Ver contas e histórico” para filtrar e gerenciar.'
                ]],
                ['Investimentos e primeira configuração', [
                    'O card “Primeira configuração” traz atalhos para cadastrar ativo que já possui (posição inicial), compra/venda antiga (sem mexer no caixa) ou caixinha existente.',
                    'Para atualizar preço de ativos, use o modal único de cotação (que já pede o câmbio quando o ativo está em moeda estrangeira).',
                    'Compras, vendas e dividendos ficam vinculados corretamente; excluir uma operação reverte apenas os lançamentos dela.'
                ]],
                ['Caixinhas, PDF e backup', [
                    '“Guardar” transfere da conta corrente para a reserva; “Resgatar” devolve à conta — sem distorcer receitas nem despesas.',
                    'O PDF gera o panorama completo. O backup salva Finanças e contas da casa juntos, atualiza o lembrete de último backup e cria cópia segura antes de restaurar.'
                ]]
            ]
        },
        {
            id: 'horta',
            nome: 'Horta',
            resumo: 'Culturas, registros de manejo, evolução em fotos e guia por região.',
            intro: 'Acompanhe tudo o que você planta e consulte épocas de plantio. No celular, deslize entre Minhas culturas e Guia de plantio.',
            nota: 'O guia de plantio é uma referência geral. As informações sobre ervas medicinais são de uso tradicional e não substituem orientação de um profissional de saúde.',
            secoes: [
                ['Minhas culturas', [
                    'Toque em “＋ Nova cultura” para informar planta, local, quantidade, data de plantio e mês previsto de colheita (sugerido pelo ciclo da planta).',
                    'Marque “✅ Colhi” ao concluir; é possível reabrir quando quiser.'
                ]],
                ['Registros de manejo', [
                    'Em cada cultura, abra “📋 Registros” para anotar regas, adubações, podas, aplicações, transplantes, controle de pragas e observações.'
                ]],
                ['Evolução em fotos', [
                    'Em “📷 Evolução”, adicione fotos pela câmera ou galeria com data e legenda. Toque na miniatura para ampliar em tela cheia.'
                ]],
                ['Guia de plantio e fichas', [
                    'Escolha Hortaliças, Temperos ou Ervas medicinais, selecione sua região, busque por nome e ative “Só o que dá para plantar este mês”.',
                    'Toque no nome da planta para abrir a ficha completa. A imagem de referência da internet exige conexão.'
                ]]
            ]
        },
        {
            id: 'notas',
            nome: 'Bloco de Notas',
            resumo: 'Notas livres, listas marcáveis, busca, cores e salvamento automático.',
            intro: 'Guarde anotações rápidas e checklists do dia a dia. No celular, deslize para os lados para percorrer Tudo, Só notas e Só listas.',
            secoes: [
                ['Criar notas ou listas', [
                    '“＋ Nova nota” abre um texto livre. “＋ Nova lista” cria itens marcáveis (digite e aperte Enter para adicionar rápido).'
                ]],
                ['Edição automática e organização', [
                    'Tudo é salvo automaticamente enquanto você escreve. Use 📌 para fixar no topo, as bolinhas para escolher a cor e “Remover itens marcados” para limpar listas.',
                    'Notas completamente vazias são descartadas ao fechar.'
                ]],
                ['Buscar, filtrar e excluir', [
                    'A busca procura no título e no conteúdo (inclusive nos itens das listas). Excluir pede confirmação dentro do app.'
                ]]
            ]
        },
        {
            id: 'config',
            nome: 'Configurações, PIN e offline',
            resumo: 'Tema claro/escuro, PIN local, notificações, cópias automáticas e fonte offline.',
            intro: 'O botão ⚙️ Configurações está disponível em todas as páginas. Toque fora do painel ou pressione Esc para fechar.',
            nota: 'O PIN local protege o acesso rápido no aparelho usando hash SHA-256 com salt, mas não criptografa arquivos de backup exportados. Guarde seus backups em local seguro.',
            secoes: [
                ['Bloqueio opcional por PIN local', [
                    'Em ⚙️ Configurações, toque em “🔒 Ativar PIN de acesso” e defina um código numérico de 4 a 8 dígitos.',
                    'Quando ativo, o app pede o PIN ao abrir (com teclado numérico na tela) e permanece desbloqueado durante a sessão.',
                    'Você pode tocar em “Bloquear agora” ou em “Desativar / trocar PIN” a qualquer momento confirmando o PIN atual.'
                ]],
                ['Tema claro e escuro', [
                    'Os tokens e estilos do tema claro ficam centralizados e aplicados de forma consistente em todos os módulos e modais.'
                ]],
                ['Notificações e lembretes', [
                    'Autorize as notificações para receber alertas de validades, itens abaixo do mínimo, contas próximas do vencimento e tarefas.',
                    'No Android, os avisos são agendados localmente com o som do NORSK SV; no Windows, o som toca quando um aviso aparece com o app aberto.'
                ]],
                ['Cópias automáticas e uso offline', [
                    'O app mantém cópias automáticas dos últimos 7 dias e permite restaurar qualquer uma delas pelo painel ⚙️.',
                    'Além das cópias automáticas, gere backups manuais periodicamente (o menu lateral mostra a data do último backup).',
                    'A fonte Inter é embutida localmente em assets/fonts/ para manter o visual 100% consistente mesmo sem internet.'
                ]]
            ]
        }
    ];

    var lista = document.getElementById('manualLista');
    var detalhe = document.getElementById('manualDetalhe');
    var conteudo = document.getElementById('manualConteudo');
    var grade = document.getElementById('manualModulos');
    var busca = document.getElementById('manualBusca');

    function normalizar(t) {
        return String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    }

    function abrir(modulo) {
        conteudo.textContent = '';
        var titulo = document.createElement('h2');
        var icWrap = document.createElement('span');
        icWrap.className = 'manual-detail-icon';
        icWrap.innerHTML = ICONES[modulo.id] || '';
        titulo.appendChild(icWrap);
        titulo.appendChild(document.createTextNode(modulo.nome));
        conteudo.appendChild(titulo);

        var intro = document.createElement('p');
        intro.textContent = modulo.intro;
        conteudo.appendChild(intro);

        if (modulo.nota) {
            var nota = document.createElement('section');
            nota.className = 'manual-note';
            var pNota = document.createElement('p');
            pNota.textContent = modulo.nota;
            nota.appendChild(pNota);
            conteudo.appendChild(nota);
        }

        modulo.secoes.forEach(function(secao) {
            var area = document.createElement('section');
            var h = document.createElement('h3');
            h.textContent = secao[0];
            area.appendChild(h);
            var ul = document.createElement('ul');
            secao[1].forEach(function(item) {
                var li = document.createElement('li');
                li.textContent = item;
                ul.appendChild(li);
            });
            area.appendChild(ul);
            conteudo.appendChild(area);
        });

        lista.hidden = true;
        detalhe.hidden = false;
        detalhe.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    function renderizarGrade(termo) {
        var q = normalizar(termo);
        grade.textContent = '';
        var filtrados = modulos.filter(function(m) {
            if (!q) return true;
            var texto = [m.nome, m.resumo, m.intro, m.nota || ''].concat(
                m.secoes.map(function(s) { return s[0] + ' ' + s[1].join(' '); })
            ).join(' ');
            return normalizar(texto).indexOf(q) !== -1;
        });

        if (!filtrados.length) {
            if (typeof nrskRenderEmptyState === 'function') {
                nrskRenderEmptyState(grade, {
                    icone: 'search',
                    titulo: 'Nenhum tópico encontrado',
                    texto: 'Tente buscar por palavras como “PIN”, “corredor”, “backup”, “lote” ou “privacidade”.',
                    acaoTexto: 'Limpar busca',
                    onAcao: function() { if (busca) { busca.value = ''; renderizarGrade(''); busca.focus(); } }
                });
            }
            return;
        }

        filtrados.forEach(function(modulo) {
            var b = document.createElement('button');
            b.type = 'button';
            b.className = 'manual-module';
            var icon = document.createElement('span');
            icon.className = 'manual-icon';
            icon.innerHTML = ICONES[modulo.id] || '';
            var nome = document.createElement('strong');
            nome.textContent = modulo.nome;
            var resumo = document.createElement('small');
            resumo.textContent = modulo.resumo;
            b.appendChild(icon);
            b.appendChild(nome);
            b.appendChild(resumo);
            b.addEventListener('click', function() { abrir(modulo); });
            grade.appendChild(b);
        });
    }

    renderizarGrade('');
    if (busca) busca.addEventListener('input', function() { renderizarGrade(busca.value); });

    document.getElementById('manualVoltar').addEventListener('click', function() {
        detalhe.hidden = true;
        lista.hidden = false;
        lista.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
})();
