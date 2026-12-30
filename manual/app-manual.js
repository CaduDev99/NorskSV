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
        veiculos: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 16 6.6 9.5A2 2 0 0 1 8.55 8h6.9a2 2 0 0 1 1.95 1.5L19 16"></path><path d="M4 16h16a1 1 0 0 1 1 1v2h-2.5"></path><path d="M3 19h2.5"></path><circle cx="7.5" cy="19" r="1.8"></circle><circle cx="16.5" cy="19" r="1.8"></circle><path d="M9.3 19h5.4"></path></svg>',
        saude: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5S4 15.5 4 9.8A4.6 4.6 0 0 1 12 6a4.6 4.6 0 0 1 8 3.8c0 5.7-8 10.7-8 10.7Z"></path><path d="M7 12h3l1.5-3 2 5L15 12h2"></path></svg>',
        config: '<svg viewBox="0 0 24 24" aria-hidden="true"><line x1="4" y1="6" x2="20" y2="6"></line><line x1="4" y1="12" x2="20" y2="12"></line><line x1="4" y1="18" x2="20" y2="18"></line><circle cx="9" cy="6" r="2"></circle><circle cx="15" cy="12" r="2"></circle><circle cx="11" cy="18" r="2"></circle></svg>'
    };

    var modulos = [
        {
            id: 'inicio',
            nome: 'Página inicial e navegação',
            resumo: 'Guia completo: barra inferior, selos dinâmicos, clima, privacidade e backup geral.',
            intro: 'A página inicial é o painel central do NORSK SV. Ela reúne os atalhos para os 7 módulos, exibe a previsão do tempo da sua região, mostra selos com o que pede atenção agora e oferece o backup geral de todo o aplicativo.',
            nota: 'O aplicativo foi construído para funcionar 100% offline: seus dados ficam salvos no próprio aparelho (com espelho automático no IndexedDB) e a fonte Inter está embutida localmente. Apenas a previsão do tempo e as fotos de referência online da Horta precisam de internet.',
            secoes: [
                {
                    titulo: '1. Como navegar no computador e no celular',
                    itens: [
                        'No computador, o menu lateral esquerdo é unificado em todas as páginas (inclusive em Finanças) e mostra no rodapé há quanto tempo foi feito o último backup manual (“hoje”, “ontem” ou “há X dias”).',
                        'No celular (telas até 700 px), aparece uma barra inferior fixa com acesso direto aos 5 módulos principais: Início, Estoque, Mercado, Tarefas e Finanças.',
                        'O botão de três linhas (☰) no topo abre o menu completo em formato gaveta, dando acesso também à Horta, ao Bloco de Notas e a este Manual. Toque fora do menu ou pressione Esc para fechar.',
                        'Nos módulos com duas abas (Mercado, Finanças e Horta), ou listas filtráveis (Tarefas e Notas), você pode deslizar o dedo para os lados acompanhando a animação nativa para trocar de aba sem precisar alcançar o topo.',
                        'O botão “voltar” do celular fecha primeiro qualquer janela/modal aberto; dentro de um módulo, volta para a tela inicial.'
                    ]
                },
                {
                    titulo: '2. O que significa o selo de cada cartão',
                    definicoes: [
                        ['Controle de Estoque', 'Mostra o total de itens cadastrados e destaca em alerta quantos estão com quantidade menor ou igual ao mínimo (“precisando repor”).'],
                        ['Lista de Mercado', 'Exibe quantos itens ainda estão pendentes em relação ao total da lista atual.'],
                        ['Tarefas & Agenda', 'Mostra quantas tarefas ainda não foram concluídas (ou “Tudo concluído”).'],
                        ['Finanças', 'Se houver contas da casa pendentes, destaca o alerta de pendências; caso contrário, exibe seu Patrimônio total em reais (ou “R$ •••••” se o modo privacidade estiver ativo).'],
                        ['Horta', 'Destaca em alerta quantas culturas já chegaram ou passaram do mês previsto de colheita; se não houver, mostra o número de culturas ativas.'],
                        ['Bloco de Notas', 'Exibe a quantidade total de notas e listas salvas.']
                    ]
                },
                {
                    titulo: '3. Modo privacidade (Ocultar valores)',
                    itens: [
                        'Toque em “Ocultar valores” no topo da página inicial (ou “Ocultar” em Finanças) para ativar o modo privacidade.',
                        'O selo de patrimônio na Home, todos os saldos, moedas, contas, ativos, valores de alocação e o detalhe do gráfico em Finanças passam a exibir “R$ •••••”.',
                        'A preferência fica salva no aparelho (nrskPrivacidade) e permanece sincronizada entre a Home e Finanças até você tocar novamente em “Mostrar”.'
                    ]
                },
                {
                    titulo: '4. Previsão do tempo local (Open-Meteo)',
                    passos: [
                        'Toque em “⚙ Configurar cidade” (ou abra ⚙️ Configurações) e role até a seção “Previsão do tempo”.',
                        'Para definir manualmente: digite cidade/estado/CEP, toque em “Buscar cidade” (retorna até 8 opções), selecione a correta e clique em “Usar cidade selecionada”.',
                        'Para usar o GPS do aparelho: toque em “⌖ Usar minha localização”. Se falhar, o app informa exatamente o motivo — falta de HTTPS, permissão negada (código 1), GPS desligado/indisponível (código 2) ou tempo esgotado após 20 segundos (código 3).',
                        'Depois de configurada, toque em “Previsão para 15 dias” para expandir ou recolher os próximos dias e no ícone de recarregar para forçar atualização.'
                    ],
                    itens: [
                        'A previsão fica guardada em cache local por 30 minutos para economizar dados. Se você ficar sem internet depois disso, o app exibe a última previsão salva com aviso de que está offline.',
                        'Exibe agora: temperatura, sensação térmica, umidade, chance de chuva e volume previsto (mm hoje), além de máxima/mínima e chuva para cada um dos 15 dias.'
                    ]
                },
                {
                    titulo: '5. Backup geral e compartilhamento',
                    itens: [
                        '“Salvar backup” grava o arquivo no aparelho (no Android, na pasta Documentos; no Windows, você escolhe onde salvar) e “Compartilhar backup” envia o mesmo arquivo pelos aplicativos disponíveis. O backup reúne TODOS os módulos (Estoque, Mercado, Contas, Tarefas, Finanças, Horta, Notas e Configurações) + todas as fotos da Horta em um único arquivo .json (formato NRSK-SV-BACKUP, versão 2, até 100 MB).',
                        'No Android instalado, abre diretamente a folha nativa de compartilhamento (WhatsApp, Drive, e-mail etc.). No navegador/Windows, usa compartilhamento nativo se disponível ou faz o download automático.',
                        'Cada foto da Horta incluída no backup é validada (JPEG/PNG/WEBP, até 12 MB cada). Se alguma foto estiver ausente no armazenamento, o app bloqueia a exportação para não gerar um backup incompleto.',
                        'Ao exportar com sucesso, o indicador “Último backup” na barra lateral é atualizado na hora.'
                    ]
                },
                {
                    titulo: '6. Restaurar um backup geral com segurança',
                    passos: [
                        'Toque em “Carregar backup” na página inicial e selecione o arquivo .json (até 100 MB).',
                        'O app valida automaticamente o formato, os tipos de campo, a consistência das operações de investimento e todas as fotos antes de alterar qualquer dado.',
                        'Aceita tanto backups novos (NRSK-SV-BACKUP v2) quanto backups de versões antigas do NORSK SV.',
                        'Na janela “O que você quer importar?”, marque só os módulos que devem vir do backup (ex.: só Mercado, ou só Finanças): os desmarcados ficam como estão neste aparelho, sem apagar nada. Antes de importar, o NORSK SV cria automaticamente uma cópia de segurança do estado atual e recarrega a tela ao concluir.'
                    ]
                },
                {
                    titulo: '7. Barra de ferramentas, ajuda e toasts',
                    itens: [
                        'No celular, os botões de ferramentas no topo viram ícones compactos de 40×40 px para economizar espaço; no computador exibem ícone + rótulo.',
                        'O botão “i” (Como usar) abre um guia rápido da tela atual em qualquer módulo e tem link direto para este Manual completo.',
                        'Todas as confirmações, alertas e avisos de ação usam modais e toasts próprios do app — nunca pop-ups nativos do navegador.'
                    ]
                }
            ]
        },
        {
            id: 'estoque',
            nome: 'Estoque',
            resumo: 'Guia completo: cadastro, lotes FIFO, conversão de unidades, alertas e relatórios.',
            intro: 'O Estoque controla produtos de curto e longo prazo da sua casa, registrando onde cada item está guardado, a quantidade atual, o nível mínimo desejado e o controle separado por lotes e datas de validade.',
            nota: 'Método PEPS/FIFO automático: sempre que você consome um item com vários lotes, o aplicativo baixa primeiro o lote com a data de validade mais próxima (ou o lote armazenado há mais tempo, se não houver validade cadastrada).',
            secoes: [
                {
                    titulo: '1. Como cadastrar e editar um item',
                    passos: [
                        'Toque em “＋ Adicionar item ao estoque” para abrir o formulário recolhível.',
                        'Preencha Item (nome), Categoria (Alimentos, Limpeza, Higiene, Ferramentas/Casa ou Outros) e Onde está guardado (opcional — ex.: Despensa, Garrafa PET, Prateleira 2).',
                        'Informe Qtd Atual, Unidade (un, kg, g, L, ml, pct ou cx), Qtd Mínima (que aciona os alertas de reposição) e as datas opcionais de armazenamento e validade.',
                        'Toque em “Adicionar ao Estoque”. O item é criado já com o seu primeiro lote interno.'
                    ],
                    itens: [
                        'Para corrigir qualquer dado, toque em ✏️ no cartão: o formulário abre automaticamente no topo em modo de edição (banner destacado) e oferece “Cancelar edição”.',
                        'Regra importante para múltiplos lotes: se o item tiver 2 ou mais lotes, os campos de quantidade e datas ficam bloqueados no formulário principal para evitar divergências — gerencie essas informações dentro de “📦 Lotes”.',
                        'Ao tocar em 🗑️, o app pede confirmação antes de excluir o item e todos os seus lotes.'
                    ]
                },
                {
                    titulo: '2. Controles rápidos (− / +) e passo automático',
                    itens: [
                        'Os botões − e + ajustam a quantidade imediatamente sem precisar abrir a edição.',
                        'Passo automático: para kg e L, cada toque soma ou tira 0,5. Para un, g, ml, pct e cx, cada toque soma ou tira 1.',
                        'Ao diminuir (−), o app consome automaticamente do lote que vence primeiro (FIFO). Ao aumentar (+), soma no lote mais novo (ou cria um lote sem validade se estava zerado).'
                    ]
                },
                {
                    titulo: '3. Gerenciar lotes e validades',
                    itens: [
                        'Toque em “📦 Lotes (N)” no cartão do item para expandir o painel de lotes.',
                        'Cada lote mostra quantidade, campo de data de validade editável direto na linha, data de entrada, selo de situação (ok, vence em Xd, vencido há Xd ou sem validade) e botão de excluir.',
                        'Na parte inferior do painel, digite Qtd + Validade opcional e toque em “＋ Lote” para registrar uma nova entrada.',
                        'Lotes com a mesma validade e mesma data de entrada são somados automaticamente no mesmo registro para manter a lista limpa.',
                        'Toda vez que você altera um lote, a quantidade total do item e a validade principal exibida no cartão são recalculadas automaticamente (sempre destacando a validade mais próxima).'
                    ]
                },
                {
                    titulo: '4. Integração com o módulo Mercado',
                    itens: [
                        'Quando você envia uma compra finalizada no Mercado para o Estoque, o app compara o nome (ignorando acentos e maiúsculas/minúsculas).',
                        'Se o item já existir em unidade compatível (kg ↔ g ou L ↔ ml), a quantidade é convertida e adicionada como um novo lote.',
                        'Se não existir (ou a unidade for incompatível), um novo item é criado na categoria “Alimentos” com estoque mínimo 1 — revise categoria, mínimo e preencha a data de validade depois.'
                    ]
                },
                {
                    titulo: '5. O que significa cada cartão e selo',
                    definicoes: [
                        ['Reserva Sólida / Líquida', 'Soma todos os itens em kg e g (convertidos para kg) e todos os itens em L e ml (convertidos para L).'],
                        ['Precisam Repor', 'Quantidade de itens com quantidade atual menor ou igual à quantidade mínima (inclui itens zerados).'],
                        ['Vencidos / Vencendo (60d)', 'Conta itens cuja validade mais próxima já venceu, vence hoje ou vence nos próximos 60 dias.'],
                        ['Acabou! / Estoque Baixo / Em dia', 'Selo colorido no cartão conforme a quantidade atual em relação ao mínimo definido.'],
                        ['Vencido / Vence hoje / Vence em Xd', 'Selo extra de validade. Qualquer item vencido ou que vence hoje recebe destaque de alerta vermelho.']
                    ]
                },
                {
                    titulo: '6. Busca, filtros e ordenação PEPS',
                    itens: [
                        'A busca procura tanto pelo nome do item quanto pelo local onde está guardado (ex.: digite “PET” ou “Balde”).',
                        'Filtre por Categoria e por Status (Todos, Precisa comprar ou Vencendo em 60 dias).',
                        'Opções de ordenação: “Mais recentes”, “PEPS: Vence primeiro” (itens sem validade vão para o fim), “PEPS: Mais antigo” (pela data de armazenamento) e “A – Z”.'
                    ]
                },
                {
                    titulo: '7. Relatório PDF e backup do Estoque',
                    itens: [
                        '“Salvar PDF” gera uma tabela pronta para impressão/PDF apenas com os itens que estão passando pelos filtros atuais (mostrando item, categoria, local, quantidade, datas e status).',
                        'Se o navegador bloquear pop-ups, o app avisa para liberar e tentar novamente.',
                        '“Backup” baixa um .json exclusivo do Estoque (backup_estoque_nrsk_sv_AAAA-MM-DD.json).',
                        '“Carregar backup” aceita arquivos até 50 MB / 50.000 itens, valida cada item e seus lotes, cria cópia segura antes de substituir e mantém os dados antigos se a gravação falhar.'
                    ]
                }
            ]
        },
        {
            id: 'mercado',
            nome: 'Mercado',
            resumo: 'Guia completo: lista inteligente, cálculo por base de preço, corredores e histórico.',
            intro: 'O Mercado acompanha você do planejamento em casa até o caixa. Ele possui duas abas — “1. Montar Lista” e “2. Modo Mercado” — com deslize suave acompanhando o dedo no celular e indicador deslizante na aba ativa.',
            nota: 'Recálculo instantâneo: no Modo Mercado, o subtotal de cada cartão e o total fixo no topo são atualizados em tempo real enquanto você digita a quantidade ou o preço, exibindo a fórmula exata aplicada.',
            secoes: [
                {
                    titulo: '1. Montar Lista (planejamento em casa)',
                    itens: [
                        'Toque em “＋ Adicionar item à lista” e informe nome, marca preferida (opcional), quantidade e unidade (un, kg, g, L, ml, pct ou cx).',
                        '“Puxar faltantes” lê automaticamente seu Estoque e traz todos os itens com quantidade menor ou igual ao mínimo, sugerindo comprar mínimo − atual (no mínimo 1). Itens já pendentes na lista não são duplicados.',
                        'Removeu um item sem querer? Um toast aparece por alguns segundos com o botão “Desfazer”, restaurando o item na posição original.',
                        '“Limpar” apaga toda a lista após confirmação no modal do app.'
                    ]
                },
                {
                    titulo: '2. Modo Mercado e status dos itens',
                    itens: [
                        'O resumo fixo no topo acompanha você ao rolar a lista, mostrando “Pegos / Total” e o “Total no Carrinho” (soma somente os itens marcados como Peguei).',
                        'Os itens são ordenados automaticamente para manter o foco: Pendentes no topo, Pegos logo abaixo e Não tinha no final (riscados).',
                        'Dica prática: ao digitar um preço maior que zero e confirmar em um item Pendente, ele muda sozinho para “✅ Peguei”!',
                        'Pegou algo fora do planejado? Toque em “＋ Pegou algo fora da lista?” para adicionar o produto já marcado como Peguei (com selo “Extra”).'
                    ]
                },
                {
                    titulo: '3. Como funciona a base de cálculo do preço',
                    definicoes: [
                        ['R$/un (ou pct, cx)', 'Multiplica quantidade × preço digitado. Ex.: 4 un × R$ 3,50 = R$ 14,00.'],
                        ['R$/kg', 'Ideal para itens pesados. Se a unidade for g, converte automaticamente para kg. Ex.: 500 g × R$ 20,00/kg = R$ 10,00.'],
                        ['R$/100g', 'Ideal para queijos, frios e granel. Se a unidade for kg, converte para g primeiro. Ex.: 250 g × R$ 4,00/100g = R$ 10,00.'],
                        ['R$/L', 'Ideal para bebidas e limpeza. Se a unidade for ml, converte para L. Ex.: 500 ml × R$ 8,00/L = R$ 4,00.'],
                        ['R$/100ml', 'Ideal para frascos pequenos vendidos por 100 ml. Converte L ↔ ml automaticamente.'],
                        ['Total', 'Ignora a multiplicação e usa exatamente o valor digitado como subtotal final daquele item.']
                    ]
                },
                {
                    titulo: '4. Agrupamento opcional por corredor/seção',
                    itens: [
                        'Toque em “Agrupar por corredor” no topo da aba Modo Mercado para organizar a lista na ordem das seções: Hortifrúti, Carnes, Laticínios, Padaria, Mercearia, Bebidas, Limpeza, Higiene e Outros.',
                        'O app detecta automaticamente o corredor pelas palavras do nome do produto (ex.: “banana” → Hortifrúti, “frango” → Carnes, “leite” → Laticínios, “detergente” → Limpeza).',
                        'Não concordou com a sugestão? Altere no seletor de corredor do próprio cartão — sua escolha fica salva.',
                        'A preferência de agrupar ou não também permanece salva para as próximas compras.'
                    ]
                },
                {
                    titulo: '5. Histórico do último preço pago (↑ / ↓ / =)',
                    itens: [
                        'Sempre que você envia os itens pegos para o Estoque, o app salva o último preço pago de cada produto (junto com a data e a base de preço usada).',
                        'Nas compras seguintes, se o item tiver o mesmo tipo de preço, aparece ao lado da fórmula: “Últ.: R$ X,XX” com a variação percentual — subiu (↑ em vermelho), baixou (↓ em verde) ou igual (= quando a diferença é menor que 0,5%).',
                        'Antes de digitar o preço atual, o cartão ainda mostra o último valor pago para você já saber se está em promoção.'
                    ]
                },
                {
                    titulo: '6. Conferência de caixa, PDF e integração completa',
                    passos: [
                        'Toque em “✅ Finalizar Compra” para abrir a janela de Conferência de Caixa.',
                        'Digite quanto o caixa cobrou: o app compara com o total da lista e informa se bateu exato ou quanto foi cobrado a mais/a menos.',
                        'Use “📄 Gerar PDF” para salvar o comprovante da compra ou “⬇️ Salvar Backup (.json)” para guardar a lista.',
                        'Toque em “📦 Enviar Itens Pegos para o Estoque” para concluir o ciclo inteiro de uma só vez.'
                    ],
                    itens: [
                        'O envio para o Estoque: (1) soma itens existentes convertendo kg↔g e L↔ml quando compatíveis, criando um novo lote; (2) grava o histórico de preços; (3) lança automaticamente um gasto em Finanças com categoria “Mercado” (usando o valor do caixa se você digitou, ou o total da lista); e (4) marca os itens como enviados para nunca duplicar.',
                        'Ao final, o app pergunta se você deseja remover da lista os itens já enviados.'
                    ]
                },
                {
                    titulo: '7. Backup da lista planejada e restauração',
                    itens: [
                        'Na aba Montar Lista, “Salvar / Backup da Lista” abre o mesmo modal no modo planejamento (permitindo gerar PDF da lista ou baixar .json).',
                        '“Carregar backup” no topo aceita arquivos até 50 MB / 50.000 itens, valida id, qtd, preco, status, tipoPreco e corredor, e cria cópia segura antes de substituir.'
                    ]
                }
            ]
        },
        {
            id: 'tarefas',
            nome: 'Tarefas & Agenda',
            resumo: 'Guia completo: prioridades, prazos, histórico concluído, lembretes e PDF.',
            intro: 'Organize compromissos, trabalho, afazeres da casa e manutenções. São três abas: “📋 Pendentes”, “✅ Histórico Concluídas” e “🗓️ Agenda” — o calendário mensal dos compromissos com data.',
            secoes: [
                {
                    titulo: '1. Como criar uma nova tarefa',
                    passos: [
                        'Toque em “＋ Nova tarefa” para expandir o formulário.',
                        'Digite o título (ex.: “Trocar vela do filtro”, “Reunião”).',
                        'Escolha a categoria (Casa, Trabalho, Manutenção, Compromisso ou Pessoal) e a prioridade (Alta, Média ou Baixa).',
                        'Data e horário são opcionais — se preenchidos, passam a gerar avisos automáticos e lembretes.'
                    ]
                },
                {
                    titulo: '2. Ordenação automática e prioridades',
                    definicoes: [
                        ['Alta (vermelho)', 'Aparece sempre no topo da aba Pendentes.'],
                        ['Média (amarelo)', 'Fica logo abaixo das tarefas de prioridade alta (é o padrão ao criar uma nova).'],
                        ['Baixa (verde)', 'Fica no final da aba Pendentes.'],
                        ['Histórico Concluídas', 'Ordenado das tarefas mais recentes para as mais antigas.']
                    ]
                },
                {
                    titulo: '3. Concluir, reabrir e limpar o histórico',
                    itens: [
                        'Toque na caixinha (ou em qualquer parte esquerda do cartão) para concluir: o app registra automaticamente a data e a hora exatas (DD/MM/AAAA às HH:MM) e move a tarefa para o Histórico Concluídas.',
                        'Se concluiu por engano, vá ao Histórico e desmarque: o registro de conclusão é limpo e a tarefa volta para Pendentes.',
                        'Na aba Histórico Concluídas aparece o botão “🧹 Limpar Histórico”, que apaga somente as tarefas concluídas (pedindo confirmação no modal do app).',
                        'O botão 🗑️ remove individualmente qualquer tarefa (pendente ou concluída) após confirmação.'
                    ]
                },
                {
                    titulo: '4. Filtros, PDF e backup próprio',
                    itens: [
                        'Use o seletor de categoria para filtrar a lista visível em qualquer uma das duas abas.',
                        '“Salvar PDF” exporta a tabela da aba ativa (Pendentes ou Histórico Concluídas) respeitando o filtro de categoria selecionado.',
                        '“Backup” baixa um .json somente das tarefas (tarefas_nrsk_sv_AAAA-MM-DD.json). “Carregar backup” valida até 50 MB / 50.000 tarefas e cria cópia segura antes de substituir.'
                    ]
                },
                {
                    titulo: '5. Agenda: o calendário dos compromissos',
                    itens: [
                        'Na aba “🗓️ Agenda”, o calendário do mês mostra pontinhos nos dias que têm tarefas: vermelho para prioridade alta, amarelo para as demais e verde para as já concluídas. Use ◀ ▶ para trocar de mês e “Hoje” para voltar.',
                        'Toque em um dia para ver os compromissos dele logo abaixo do calendário — e a data do formulário já fica preenchida com esse dia, para você agendar algo novo sem digitar a data.',
                        'Abaixo aparece também a lista dos próximos 14 dias, com tudo que está pendente e tem data, em ordem cronológica.',
                        'Compromisso é qualquer tarefa com data (categoria Compromisso, consulta, manutenção programada…). Sem data, a tarefa fica só na lista de Pendentes.'
                    ]
                },
                {
                    titulo: '6. Como funcionam os avisos e lembretes de tarefas',
                    itens: [
                        'Tarefas marcadas para HOJE entram automaticamente nos avisos do app (com o horário, se informado).',
                        'Lembrete da véspera: em ⚙️ Configurações, você define a partir de que horário (padrão: 20:00) quer ser avisado sobre as tarefas de AMANHÃ.',
                        'No Android, se as notificações estiverem autorizadas, o app agenda avisos locais no horário da tarefa (ou 09:00 se só tiver data) e também na véspera no horário escolhido.'
                    ]
                }
            ]
        },
        {
            id: 'financas',
            nome: 'Finanças & Investimentos',
            resumo: 'Guia completo: saldos, moedas, projeção, contas, primeira configuração e carteira.',
            intro: 'Finanças agora usa o menu lateral unificado do NORSK SV e organiza tudo em duas abas internas: “Visão geral” e “Investimentos”. No celular, arraste o dedo para os lados para deslizar suavemente entre elas.',
            nota: 'Regra de ouro para começar do zero: nunca use “＋ Somar” ou compras normais para cadastrar o dinheiro e os investimentos que você JÁ possuía antes do app. Use “= Definir” na Conta corrente e o card “Primeira configuração” em Investimentos — assim seu saldo inicial e suas receitas do mês ficam 100% reais.',
            secoes: [
                {
                    titulo: '1. Como funcionam os botões da Conta corrente',
                    definicoes: [
                        ['= Definir', 'Substitui o saldo diretamente pelo valor digitado. NÃO cria entrada nem gasto no histórico — ideal para ajustar o saldo real no primeiro uso.'],
                        ['＋ Somar', 'Registra uma ENTRADA (“Depósito / ajuste”), soma na conta corrente, entra no histórico e aumenta as Entradas do mês.'],
                        ['− Tirar', 'Registra um GASTO (“Retirada / ajuste”), desconta da conta corrente, entra no histórico e aumenta as Saídas do mês.']
                    ]
                },
                {
                    titulo: '2. Moedas estrangeiras (cartões separados)',
                    itens: [
                        'Dólar (USD) e Euro (EUR) aparecem sempre como cartões fixos. Você pode clicar em “Adicionar moeda” para incluir GBP, CAD, AUD, CHF, JPY, CNY, MXN, ARS, CLP, UYU ou PYG.',
                        'Cada cartão tem os mesmos três controles (＋ Somar, − Tirar e = Definir) na própria moeda. Moedas extras (fora USD/EUR) podem ser removidas.',
                        'Importante: saldos em moeda estrangeira NÃO são convertidos automaticamente para reais e NÃO entram no cartão “Patrimônio total (em reais)”.'
                    ]
                },
                {
                    titulo: '3. O que significa cada indicador da Visão geral',
                    definicoes: [
                        ['Carteira de investimentos', 'Soma todos os ativos detalhados (quantidade × cotação × câmbio), eventual saldo inicial legado e o total das Caixinhas e reservas.'],
                        ['Entradas do mês', 'Salário cadastrado + valores “A receber” com data no mês + entradas registradas no mês. Compras e vendas de ativos NÃO entram aqui.'],
                        ['Saídas do mês', 'Contas da casa com vencimento no mês + assinaturas ativas + gastos registrados no mês (incluindo compras vindas do Mercado).'],
                        ['Previsto no fim do mês', 'Saldo atual + salário (se ainda não recebido no mês) + “A receber” pendentes do mês − contas pendentes do mês − assinaturas ativas que ainda vão cobrar neste mês.'],
                        ['Lucros realizados + dividendos', 'Soma apenas o resultado líquido de vendas e os dividendos/proventos recebidos no mês (não mistura valorização aberta).'],
                        ['Patrimônio total (em reais)', 'Conta corrente + Carteira de investimentos (já incluindo as caixinhas e reservas).']
                    ]
                },
                {
                    titulo: '4. Lançar ou cadastrar (painel recolhível)',
                    definicoes: [
                        ['💸 Gasto', 'Desconta imediatamente da conta corrente, entra nas Saídas do mês e no histórico. Compras enviadas pelo Mercado aparecem aqui automaticamente com categoria “Mercado”.'],
                        ['💵 Entrada', 'Soma na conta corrente na hora, com origem e forma (Pix, Transferência, Dinheiro, Dividendos, Rendimento ou Outro).'],
                        ['🤝 A receber', 'Agenda dinheiro futuro (freelance, reembolso etc.). Enquanto pendente, NÃO muda o saldo atual — só entra na projeção do fim do mês. Ao tocar em “Marcar recebido”, soma na conta corrente.'],
                        ['📺 Assinatura', 'Cadastro de cobrança mensal recorrente (ex.: streaming, academia). Use o botão Ativa/Pausada: assinaturas pausadas não entram nas Saídas nem na projeção.'],
                        ['💼 Salário', 'Configure o valor e o dia de pagamento. Clique em “Recebi este mês” quando cair: o app credita na conta corrente e trava para evitar duplo lançamento no mesmo mês.'],
                        ['🧹 Limpar dados', 'Permite apagar apenas o que você marcar (ou tudo com “Marcar tudo”). Ao limpar “Investimentos”, o app reverte apenas operações ligadas ao caixa e remove entradas/gastos/histórico vinculados a elas.']
                    ]
                },
                {
                    titulo: '5. Contas da casa',
                    itens: [
                        'Cadastre contas como “Fixa (Mensal)” ou “Avulsa (Única)” com categoria, valor e data de vencimento.',
                        'Ao marcar uma conta como PAGA, o valor sai da conta corrente automaticamente e aparece no histórico. Se desmarcar, o valor volta ao saldo.',
                        'Se a conta for fixa, ao marcar como paga o app pergunta se você deseja lançar automaticamente a fatura do próximo mês (mantendo o dia de vencimento preferido).',
                        'A lista fica compacta até você tocar em “Ver contas e histórico”, onde pode filtrar por mês e status. Os totais “Previsto”, “Pago” e “Falta Pagar” somam as contas exibidas pelo filtro.'
                    ]
                },
                {
                    titulo: '6. Gráfico interativo, Histórico e Privacidade',
                    itens: [
                        'No gráfico “Entradas e saídas (últimos 6 meses)”, toque em qualquer barra ou mês (no computador também funciona com Tab + Enter) para abrir o resumo exato de Entradas, Saídas e Saldo logo abaixo.',
                        'O “Histórico de movimentações” guarda até 500 registros e exibe os 40 mais recentes, com filtro por Tudo, Só entradas, Só saídas ou Só transferências.',
                        'Excluir um gasto ou entrada direto no histórico desfaz automaticamente o efeito na conta corrente.',
                        'Transferências (compras/vendas de ativos e depósitos/resgates em caixinhas) usam o ícone ⇄ e NÃO inflam receitas nem despesas.',
                        'O botão “Ocultar” no cabeçalho mascara todos os valores financeiros e o detalhe do gráfico como “R$ •••••”.'
                    ]
                },
                {
                    titulo: '7. Investimentos: primeira configuração (sem descontar do caixa)',
                    passos: [
                        'Se você já tem ações, FIIs, renda fixa ou reservas, abra a aba Investimentos e use o card “Primeira configuração”.',
                        '“＋ Ativo que já tenho”: abre o cadastro com “Já tenho este ativo” marcado. Informe quantidade atual, total aplicado (R$) e cotação atual. Em BRL, se deixar a cotação em branco, o app usa o custo médio. Em moeda estrangeira, cotação e câmbio são obrigatórios. Não desconta nada da conta corrente.',
                        '“＋ Compra antiga (sem caixa)”: abre uma operação com “Não movimentar a conta corrente” marcado. Serve para lançar compras ou vendas feitas antes de começar a usar o app.',
                        '“＋ Caixinha existente”: cria uma reserva marcando “Já tenho esse valor guardado” para somá-la ao patrimônio sem retirar dinheiro da conta corrente.'
                    ]
                },
                {
                    titulo: '8. Cadastrar ativos e atualizar cotações',
                    itens: [
                        'Tipos suportados: Ação, FII, ETF, Fundo de investimento, Renda fixa, Criptoativo, Outro ativo internacional e Outro.',
                        'Moedas disponíveis: BRL, USD, EUR, GBP, CAD, CHF e JPY. O código (ticker) é opcional, sem espaços e não pode se repetir.',
                        'Ao escolher “Renda fixa”, aparecem campos extras opcionais: Indexador (Prefixado, CDI, IPCA, Selic, TR, Poupança, Outro), Taxa anual (%) e Data de vencimento.',
                        'No cartão de cada ativo em “Meus ativos”, você vê quantidade, valor atual em R$ (e na moeda original, se estrangeiro), custo médio por unidade, resultado aberto e data da última atualização.',
                        'Botão “Atualizar cotação”: abre um modal único pedindo o preço unitário — e, para ativos em moeda estrangeira, já solicita também a taxa de câmbio (quanto vale 1 unidade em R$).',
                        'Botão “Excluir” no ativo só aparece enquanto não houver operações registradas para ele.'
                    ]
                },
                {
                    titulo: '9. Registrar operações (compra, venda e dividendos)',
                    itens: [
                        'Escolha o ativo e o tipo: Compra, Venda ou Dividendo/provento recebido. Os campos se renumeram e mostram prévia do cálculo automaticamente.',
                        'Modo de preenchimento (compra/venda): informe “Pela quantidade de cotas” ou “Pelo valor total”. No modo valor total, o app divide pelo preço unitário e mostra a sobra não utilizada.',
                        'Regra de cotas inteiras: para Ação, FII e ETF em BRL, o cálculo por valor total arredonda para cotas inteiras. Para fundos, renda fixa, cripto e ativos internacionais, aceita até 8 casas decimais.',
                        'Custos (R$): corretagem e taxas aumentam o custo médio na compra e diminuem o valor líquido na venda.',
                        'Validação de venda: o app impede vender mais do que a posição disponível naquela data e calcula o lucro/prejuízo líquido com base no custo médio até aquele momento.',
                        'Os 3 destinos para Dividendos/proventos: (a) “Sacar/transferir para a conta corrente” → soma o líquido no saldo; (b) “Usar em outra coisa” → lança rendimento + gasto vinculado, sem mudar o saldo; (c) “Reinvestir em um ativo” → calcula quantas unidades do ativo de destino o líquido compra, vincula as duas operações e deixa qualquer sobra na conta corrente.'
                    ]
                },
                {
                    titulo: '10. Operações recentes e Caixinhas/reservas',
                    itens: [
                        '“Operações recentes” mostra as 30 operações mais novas com lucro/prejuízo, transferência ou destino do dividendo. Excluir uma operação reverte automaticamente o impacto no saldo e no histórico.',
                        'Se um dividendo foi reinvestido, excluir qualquer uma das duas pontas remove e reverte o par inteiro. Se existir venda posterior dependente, o app orienta a excluir a venda primeiro.',
                        'Em “Caixinhas e reservas”: “＋ Guardar” transfere da conta corrente para a reserva (exige saldo disponível) e “↗ Resgatar” devolve à conta corrente. Excluir uma caixinha com saldo positivo devolve o dinheiro automaticamente para a conta corrente.'
                    ]
                },
                {
                    titulo: '11. PDF, backup e validação de integridade',
                    itens: [
                        '“PDF de finanças”: gera um relatório completo para impressão/PDF reunindo panorama, contas da casa e carteira de investimentos.',
                        '“Backup das finanças”: salva Finanças e contas da casa juntos (formato próprio NORSK SV), atualiza o indicador “Último backup” no menu e recusa gerar backup se houver falha de leitura em alguma chave.',
                        '“Carregar backup”: aceita backup de Finanças, backup geral do app ou backup legado apenas de contas (preservando saldo e investimentos). Sempre valida todas as operações e cria uma cópia segura antes de substituir seus dados.'
                    ]
                }
            ]
        },
        {
            id: 'horta',
            nome: 'Horta',
            resumo: 'Guia completo: culturas, colheita sugerida, registros, fotos e guia por região.',
            intro: 'Acompanhe tudo o que você planta e consulte um guia regional completo de Hortaliças, Temperos, Ervas medicinais e Frutas. No celular, arraste o dedo para os lados para deslizar entre “Minhas culturas” e “Guia de plantio”.',
            nota: 'O guia de plantio é uma referência geral e aproximada — microclima, altitude e variedade podem alterar os resultados. As informações sobre ervas medicinais refletem uso tradicional e não substituem orientação de um profissional de saúde.',
            secoes: [
                {
                    titulo: '1. Cadastrar e acompanhar culturas',
                    passos: [
                        'Toque em “＋ Nova cultura” para abrir o formulário.',
                        'Digite o nome (há sugestões automáticas do guia), local (ex.: canteiro 1, vaso, quintal), quantidade (ex.: 12 pés) e data do plantio.',
                        'Se o nome estiver no guia, o app preenche sozinho o “Mês previsto da colheita” somando o ciclo mínimo da planta à data de plantio. Você pode editar esse mês manualmente se quiser.',
                        'Use os dois filtros lado a lado — situação (Ativas, Já colhidas ou Todas) e categoria (Hortaliças, Temperos, Ervas medicinais, Frutas ou Outras) — e acompanhe os 3 cartões de resumo no topo. A categoria é reconhecida automaticamente pelo nome; se a planta não estiver no guia, escolha a categoria no formulário.'
                    ]
                },
                {
                    titulo: '2. O que significa cada status de colheita',
                    definicoes: [
                        ['Colheita em Mês/Ano (X meses)', 'Cultura em desenvolvimento, ainda antes do mês previsto.'],
                        ['🧺 Colher este mês', 'Chegou o mês previsto para colheita (também destaca o cartão da Horta na Home!).'],
                        ['⚠️ Colheita atrasada', 'O mês previsto já passou e a cultura ainda não foi marcada como colhida.'],
                        ['✅ Colhida em DD/MM/AAAA', 'Marcada como colhida pelo botão “✅ Colhi” (também cria um registro automático de Colheita). Use “↩️ Reabrir” se precisar voltar a ativa.']
                    ]
                },
                {
                    titulo: '3. Registros de manejo',
                    itens: [
                        'Toque em “📋 Registros” em qualquer cultura para abrir o histórico de cuidados daquela planta.',
                        'Tipos disponíveis: Rega, Adubação, Poda, Aplicação de produto, Transplante, Controle de pragas e Observação.',
                        'Cada registro aceita data, produto/adubo utilizado (opcional) e observações livres, e pode ser excluído individualmente.'
                    ]
                },
                {
                    titulo: '4. Evolução em fotos (câmera e galeria)',
                    itens: [
                        'Toque em “📷 Evolução” para ver o histórico de fotos da cultura: foto à esquerda, legenda, data e os ícones de ação (✏️ editar, 🔁 trocar foto, 🗑️ excluir).',
                        'Para registrar uma nova, toque no botão ＋ no topo do painel: confira a data (já vem a de hoje), escreva a legenda, escolha a foto em “📁 Da galeria / arquivo” ou “📷 Usar a câmera” (no celular abre a câmera traseira; no computador, a webcam) e toque em “💾 Salvar evolução”.',
                        'Cada evolução salva tem botões para ✏️ Editar (data e legenda), 🔁 Trocar foto e 🗑️ Excluir, caso você registre alguma errada.',
                        'Para economizar espaço e manter o app rápido, cada foto é redimensionada automaticamente (máximo 1000 px, JPEG) e salva no banco interno (IndexedDB), fora do limite pequeno de texto do navegador.',
                        'Toque em qualquer miniatura para abrir a foto em tela cheia. As fotos também entram automaticamente no backup geral do app.'
                    ]
                },
                {
                    titulo: '5. Guia de plantio e fichas completas',
                    itens: [
                        'Escolha entre 🥬 Hortaliças, 🌿 Temperos, 🍵 Ervas medicinais ou 🍓 Frutas e selecione sua região do Brasil (sua escolha fica salva).',
                        'Use a busca e marque “Só o que dá para plantar este mês” para planejar rapidamente o que semear agora.',
                        'A faixa de 12 meses (J–D) indica em verde os meses recomendados e destaca o mês atual com contorno.',
                        'Toque no nome da planta (ou em “📖 Ver guia da planta”) para abrir a ficha completa com família, espaçamento, vaso mínimo, solo, clima/luz, rega, pragas, plantas companheiras/incompatíveis, benefícios, usos e cuidados.',
                        'Toque em “＋ Plantar na minha horta” dentro da ficha: o app já muda para Minhas culturas, abre o formulário e preenche o nome e a colheita sugerida automaticamente.'
                    ]
                },
                {
                    titulo: '6. Imagens de referência nas fichas',
                    itens: [
                        'Ao abrir uma ficha, o app tenta primeiro carregar uma imagem local; se não existir, busca uma foto de referência na Wikimedia Commons (exibindo crédito e licença) junto com atalhos de busca.',
                        'Sem internet, a ficha continua funcionando 100% — apenas a imagem online exibe aviso de conexão indisponível.'
                    ]
                }
            ]
        },
        {
            id: 'notas',
            nome: 'Bloco de Notas',
            resumo: 'Guia completo: notas livres, listas marcáveis, auto-salvamento, cores e filtros.',
            intro: 'Guarde anotações rápidas, receitas, lembretes ou checklists. A grade exibe seus cartões com prévia imediata e, no celular, você pode deslizar para os lados para percorrer os filtros Tudo, Só notas e Só listas.',
            secoes: [
                {
                    titulo: '1. Notas livres vs Listas marcáveis',
                    definicoes: [
                        ['＋ Nova nota', 'Editor de texto livre. No cartão da grade, mostra até 220 caracteres de prévia e a data/hora da última edição.'],
                        ['＋ Nova lista', 'Checklist com caixinhas marcáveis. Na prévia do cartão, exibe os primeiros 5 itens (mais um contador se houver mais) e o resumo de concluídos (“X de Y concluído(s)”).']
                    ]
                },
                {
                    titulo: '2. Como usar listas rapidamente',
                    itens: [
                        'Digite um item no campo “Novo item” e pressione Enter (ou toque em ＋) para adicioná-lo e já continuar digitando o próximo.',
                        'Toque no texto de qualquer item já criado para editá-lo diretamente, marque a caixinha para riscá-lo como feito ou clique em ✕ para remover só aquele item.',
                        'Use “🧹 Remover itens marcados” para limpar de uma vez tudo que já foi concluído.'
                    ]
                },
                {
                    titulo: '3. Salvamento automático e proteção de rascunho',
                    itens: [
                        'Tudo é salvo automaticamente 250 ms após você parar de digitar — o rodapé do editor mostra “Salvo automaticamente • atualizada em ...”.',
                        'Ao fechar o editor, usar o botão voltar do celular ou sair da página, o app força um salvamento imediato.',
                        'Se você criar uma nota/lista e fechá-la completamente vazia (sem título, sem texto e sem itens), ela é descartada automaticamente para não poluir a grade.'
                    ]
                },
                {
                    titulo: '4. Fixar, colorir, buscar e excluir',
                    itens: [
                        'Toque em 📌 no topo do editor para fixar a nota sempre no começo da lista. Entre fixadas (e entre não fixadas), ficam ordenadas da mais recentemente editada para a mais antiga.',
                        'Escolha uma cor nas bolinhas do topo (Padrão, Verde, Amarelo, Vermelho ou Azul) para destacar visualmente por tema.',
                        'A busca ignora acentos e maiúsculas/minúsculas e procura no título, no texto e dentro de cada item das listas.',
                        'Ao tocar em 🗑️, se a nota tiver conteúdo, o app pede confirmação antes de excluir.'
                    ]
                }
            ]
        },
        {
            id: 'veiculos',
            nome: 'Veículos',
            resumo: 'Guia completo: abastecimentos e consumo, manutenções, problemas e consertos, IPVA e licenciamento.',
            intro: 'Controle carro, moto ou outro veículo: quilometragem, abastecimentos com consumo médio, manutenções programadas, problemas para consertar e documentos como IPVA e licenciamento. Os gastos podem cair direto nas Finanças.',
            secoes: [
                {
                    titulo: '1. Cadastrar e selecionar o veículo',
                    passos: [
                        'Toque em “＋ Cadastrar veículo” para abrir o formulário, preencha nome (ex.: “Gol 1.0”, “Moto CG 160”), placa, tipo, ano, quilometragem atual e combustível, e toque em “Salvar veículo”. Os formulários ficam recolhidos para a tela ficar limpa: para lançar abastecimento, manutenção, problema ou documento, toque em “＋ Registrar evento” e escolha o tipo.',
                        'Com mais de um veículo, use o seletor no topo (ou o botão “Selecionar” no cartão) para escolher de qual veículo são os registros abaixo. O outro seletor filtra as seções.',
                        'A quilometragem do veículo se atualiza sozinha ao registrar abastecimento ou manutenção com km maior. O botão “Atualizar km” corrige manualmente.'
                    ]
                },
                {
                    titulo: '2. Abastecimentos e consumo',
                    itens: [
                        'Registre data, km do hodômetro, litros e valor total. O aplicativo calcula o preço por litro e o consumo (km/L) desde o abastecimento anterior — para o consumo ficar certo, o ideal é encher o tanque.',
                        'Se deixar “Lançar gasto nas Finanças” marcado, o valor sai da conta corrente como gasto de Veículo. Excluir o abastecimento desfaz esse gasto e devolve o valor.'
                    ]
                },
                {
                    titulo: '3. Manutenções programadas',
                    itens: [
                        'Registre troca de óleo, revisão, pneus, freios etc. com data, km, valor e — o mais importante — a próxima quilometragem ou data (ex.: próximo óleo aos 85.000 km).',
                        'O cartão avisa quando está perto (faltam até 500 km ou 30 dias) e quando já venceu, para você não passar do ponto.'
                    ]
                },
                {
                    titulo: '4. Problemas e consertos',
                    itens: [
                        'Anote o problema assim que notar (ex.: “barulho na suspensão”), com a prioridade: alta para o que impede rodar, média para consertar logo, baixa para o que pode esperar.',
                        'Quando resolver, toque “✅ Foi consertado” e informe o custo: o problema sai da lista de abertos, fica no histórico com data e valor, e o gasto pode ir para as Finanças. Se voltar, “↩️ Reabrir problema”.'
                    ]
                },
                {
                    titulo: '5. IPVA, licenciamento e documentos',
                    itens: [
                        'Cadastre IPVA, licenciamento, seguro, multa etc. com ano, valor e vencimento. O cartão mostra quantos dias faltam e destaca os vencidos.',
                        'Ao pagar, toque “✅ Marcar como pago”: dá para lançar o gasto nas Finanças na hora. Desmarcar o pagamento desfaz o gasto lançado.'
                    ]
                }
            ]
        },
        {
            id: 'saude',
            nome: 'Saúde',
            resumo: 'Guia completo: medicamentos e estoque, consultas e exames, registros e kit de emergência.',
            intro: 'No topo fica a ficha de emergência com suas informações prioritárias. Abaixo, em abas: estoque de medicamentos em casa, consultas e exames, registros como pressão e peso, e o kit de primeiros socorros / APH com as validades. Os formulários ficam recolhidos atrás dos botões “＋”, para a tela ficar limpa.',
            nota: 'Este módulo é só um organizador pessoal: ele não substitui orientação médica. Nunca altere dose ou interrompa um tratamento por conta própria.',
            secoes: [
                {
                    titulo: '1. Ficha de emergência',
                    itens: [
                        'Preencha nome completo, data de nascimento, tipo sanguíneo, patologias/doenças crônicas (hipertensão, diabetes…), alergias, medicações de uso contínuo/controlado, telefones de emergência, familiares próximos e plano de saúde. Dá para atualizar quando quiser em “✏️ Preencher / atualizar”.',
                        'Na página inicial do aplicativo há um botão vermelho em destaque, “🚨 FICHA DE EMERGÊNCIA”: quem abrir o app numa emergência (familiar, socorrista, equipe do SAMU) toca ali e vê todas as informações prioritárias de uma vez, sem precisar procurar.',
                        'A ficha fica salva só neste aparelho e entra no backup geral (módulo Saúde) — guarde o arquivo de backup em local seguro.'
                    ]
                },
                {
                    titulo: '2. Estoque de medicamentos em casa',
                    itens: [
                        'Cadastre nome, dose, horários, quantos comprimidos você tem e quantos toma por dia: o aplicativo estima por quantos dias o estoque dura e avisa quando estiver acabando (7 dias ou menos) ou vencido.',
                        '“✅ Tomei uma dose” baixa um comprimido do estoque. “📦 Repor estoque” soma a caixa nova e atualiza a validade.'
                    ]
                },
                {
                    titulo: '3. Consultas e exames',
                    itens: [
                        'Agende com tipo, descrição, data, hora e local. A lista mostra o que está próximo (hoje, amanhã, em X dias) e destaca o que já passou sem ser marcado.',
                        'Ao realizar, toque “✅ Foi realizada” e anote o resultado ou a orientação (ex.: “retorno em 6 meses”), que fica guardado no histórico.'
                    ]
                },
                {
                    titulo: '4. Registros',
                    itens: [
                        'Anote pressão arterial, peso, glicemia, temperatura e treinos com data e observação, para acompanhar a evolução e mostrar ao médico se precisar.'
                    ]
                },
                {
                    titulo: '5. Kit de primeiros socorros / APH',
                    itens: [
                        'Primeiro cadastre cada bolsa ou caixa: nome (ex.: “Kit do carro”, “Mochila APH”), tipo (bolsa pequena, bolsa grande, mochila, caixa, armário…) e onde ela fica (porta-malas, banheiro, quarto).',
                        'Dentro de cada kit, “＋ Adicionar item” cadastra gaze, curativos, antisséptico, torniquete, medicamentos básicos etc., com quantidade e validade.',
                        'Itens vencidos ou vencendo em até 2 meses ficam destacados no kit. Ao trocar por um novo, “🔁 Renovar” atualiza a validade e a quantidade.'
                    ]
                }
            ]
        },
        {
            id: 'config',
            nome: 'Configurações, PIN e offline',
            resumo: 'Guia completo: tema claro/escuro, PIN local, notificações, cópias automáticas e segurança.',
            intro: 'O painel ⚙️ Configurações pode ser aberto em qualquer tela do NORSK SV. Toque fora dele ou pressione Esc para fechar.',
            nota: 'O PIN local protege o acesso rápido neste aparelho (salvo como hash SHA-256 com salt aleatório), mas NÃO criptografa arquivos .json de backup exportados. Guarde seus arquivos de backup em um local seguro.',
            secoes: [
                {
                    titulo: '1. Bloqueio opcional por PIN local',
                    passos: [
                        'Abra ⚙️ Configurações e toque em “🔒 Ativar PIN de acesso”.',
                        'Informe um código numérico de 4 a 8 dígitos e confirme no segundo campo.',
                        'Nas próximas aberturas do app, uma tela de bloqueio com teclado numérico (também funciona no teclado físico) solicita o PIN. Uma vez desbloqueado, você navega livremente entre os módulos durante a sessão.',
                        'Com o PIN ativo, aparecem no painel ⚙️ as opções “🔓 Desativar / trocar PIN” (que exige confirmar o PIN atual) e “🔒 Bloquear agora” (tranca imediatamente a sessão).'
                    ]
                },
                {
                    titulo: '2. Tema claro e tema escuro',
                    itens: [
                        'O primeiro botão do painel ⚙️ alterna entre tema escuro e tema claro e salva sua preferência no aparelho.',
                        'Os tokens e estilos do tema claro ficam centralizados em modern-ui.css, garantindo contraste consistente em cartões, botões, gráficos, modais, corredores do mercado, abas deslizantes e estados vazios.'
                    ]
                },
                {
                    titulo: '3. Notificações e horário de lembrete',
                    itens: [
                        'Toque em “🔔 Ativar notificações” para autorizar alertas do sistema.',
                        'Alertas monitorados automaticamente: itens vencidos ou vencendo em até 7 dias, itens abaixo do mínimo, contas atrasadas ou vencendo em até 3 dias, assinaturas cobrando hoje/amanhã, valores a receber hoje e tarefas do dia.',
                        'No Android instalado, os avisos locais são agendados automaticamente (até os próximos 60 alertas) com o toque NORSK SV incluído no app. No Windows, o aviso e o som tocam quando um alerta aparece com o app aberto.',
                        'O campo “Lembrete das tarefas de amanhã (a partir de)” define o horário (padrão 20:00) do aviso noturno com o resumo do dia seguinte.'
                    ]
                },
                {
                    titulo: '4. Como funcionam as cópias automáticas e a recuperação',
                    itens: [
                        'Dupla persistência: toda alteração nas chaves principais é salva no localStorage e espelhada automaticamente no banco interno IndexedDB (nrskSV).',
                        'O app guarda automaticamente 7 cópias diárias (uma por dia, sempre atualizada com o estado mais recente) e até 3 pontos internos de restauração.',
                        'Se algum módulo sofrer leitura inválida/corrompida, o app preserva o conteúdo original em uma cópia interna (corrompido-*), tenta recuperar automaticamente de uma cópia válida e exibe um banner vermelho de alerta no topo.',
                        'Para voltar para um dia anterior, escolha a data em “Cópias automáticas dos dados (7 dias)” dentro de ⚙️ e toque em “🕑 Restaurar a cópia escolhida”.',
                        'Fotos órfãs da Horta (não usadas em nenhuma cultura nem em nenhuma cópia guardada) são limpas automaticamente para economizar espaço.'
                    ]
                },
                {
                    titulo: '5. Previsão do tempo e uso 100% offline',
                    itens: [
                        'No mesmo painel ⚙️ você escolhe a cidade do clima ou ativa a localização do aparelho (com mensagens claras caso HTTPS, permissão ou GPS impeçam a leitura).',
                        'O aplicativo e a fonte tipográfica Inter (assets/fonts/InterVariable.woff2) funcionam completamente offline. Lembre-se apenas de fazer backups manuais externos de tempos em tempos — o rodapé do menu lateral mostra a data do último backup.'
                    ]
                }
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

    function textoSecao(s) {
        var partes = [s.titulo || ''];
        if (s.itens) partes = partes.concat(s.itens);
        if (s.passos) partes = partes.concat(s.passos);
        if (s.definicoes) partes = partes.concat(s.definicoes.map(function(d) { return d[0] + ' ' + d[1]; }));
        return partes.join(' ');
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
            h.textContent = secao.titulo;
            area.appendChild(h);

            if (secao.definicoes) {
                var dl = document.createElement('dl');
                dl.className = 'manual-dl';
                secao.definicoes.forEach(function(par) {
                    var dt = document.createElement('dt');
                    dt.textContent = par[0];
                    var dd = document.createElement('dd');
                    dd.textContent = par[1];
                    dl.appendChild(dt);
                    dl.appendChild(dd);
                });
                area.appendChild(dl);
            }

            if (secao.passos) {
                var ol = document.createElement('ol');
                secao.passos.forEach(function(item) {
                    var li = document.createElement('li');
                    li.textContent = item;
                    ol.appendChild(li);
                });
                area.appendChild(ol);
            }

            if (secao.itens) {
                var ul = document.createElement('ul');
                secao.itens.forEach(function(item) {
                    var li = document.createElement('li');
                    li.textContent = item;
                    ul.appendChild(li);
                });
                area.appendChild(ul);
            }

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
            var texto = [m.nome, m.resumo, m.intro, m.nota || ''].concat(m.secoes.map(textoSecao)).join(' ');
            return normalizar(texto).indexOf(q) !== -1;
        });

        if (!filtrados.length) {
            if (typeof nrskRenderEmptyState === 'function') {
                nrskRenderEmptyState(grade, {
                    icone: 'search',
                    titulo: 'Nenhum tópico encontrado',
                    texto: 'Tente buscar por palavras como “PIN”, “corredor”, “FIFO”, “dividendo”, “custo médio”, “caixinha”, “webcam” ou “privacidade”.',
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
