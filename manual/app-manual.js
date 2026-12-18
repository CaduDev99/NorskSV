(function() {
    'use strict';
    var modulos = [
        { id:'inicio', icon:'🏠', nome:'Página inicial', resumo:'Navegação, clima, cópias de segurança e avisos.', intro:'A página inicial reúne os atalhos para todos os módulos e mostra um resumo do que precisa de atenção.', secoes:[
            ['Navegar pelo aplicativo',['Selecione um cartão na página inicial ou use o menu lateral. No celular, toque no botão de três linhas para abrir o menu e toque fora dele para fechar.']],
            ['Previsão do tempo',['Configure a cidade ou permita a localização nas Configurações. A previsão atual mostra temperatura, umidade e chuva. Toque em “Previsão para 15 dias” para expandir ou recolher os próximos dias. A previsão precisa de internet; os dados recentes podem permanecer salvos no aparelho.']],
            ['Backup e restauração',['“Compartilhar backup” cria uma cópia geral e abre as opções de compartilhamento do aparelho. “Carregar backup” escolhe um arquivo JSON e restaura os dados depois de validar o conteúdo e criar uma cópia de segurança local. Guarde o arquivo em um local seguro.']],
            ['Avisos',['Os avisos podem indicar itens vencendo ou abaixo do mínimo, contas próximas do vencimento e tarefas. Ative as notificações nas Configurações para autorizar os avisos do aparelho.']]
        ]},
        { id:'estoque', icon:'📦', nome:'Estoque', resumo:'Itens, quantidades, lotes, validades e reposição.', intro:'Use o Estoque para acompanhar produtos guardados, onde estão, quanto resta e quando vencem.', secoes:[
            ['Cadastrar um item',['Preencha nome e categoria. Local de armazenamento é opcional. Informe quantidade atual, unidade e quantidade mínima. As datas de armazenamento e validade ajudam no controle. Toque em “Adicionar item ao estoque”.']],
            ['Atualizar quantidades',['Use os controles de mais e menos no cartão do item. O botão de edição permite corrigir nome, categoria, unidade, local e demais campos; o botão de exclusão remove o registro.']],
            ['Lotes e validade',['Abra “Lotes” para registrar compras ou porções com quantidades e validades diferentes. Ao consumir, o aplicativo usa primeiro o lote com vencimento mais próximo. Itens enviados pelo Mercado entram como novos lotes; revise e informe a validade.']],
            ['Alertas e filtros',['Os cartões do topo resumem volume, itens abaixo do mínimo e itens vencidos ou vencendo. Use busca e filtros para localizar itens por categoria, situação ou validade.']],
            ['Relatório e cópia',['“Salvar PDF” gera um relatório do estoque. “Backup” salva os dados do módulo em JSON; “Carregar backup” substitui o estoque após confirmação.']]
        ]},
        { id:'mercado', icon:'🛒', nome:'Mercado', resumo:'Planeje a lista, registre a compra e envie itens ao estoque.', intro:'O Mercado tem dois modos. Deslize para os lados no celular ou toque nas abas para alternar entre o planejamento e a compra.', secoes:[
            ['1. Montar lista',['Adicione nome, quantidade, unidade e, se desejar, marca preferida. Edite ou remova itens antes de ir às compras. “Puxar faltantes” importa do Estoque os itens que chegaram ao mínimo.']],
            ['Guardar a lista',['Use “Salvar / Backup da Lista” para baixar uma cópia. “Carregar backup” restaura uma lista salva. “Limpar” remove os itens planejados depois de uma confirmação.']],
            ['2. Modo Mercado',['Ao encontrar um produto, marque “Peguei” e informe marca, quantidade e preço. Para um item não planejado, use “Pegou algo fora da lista?” e adicione-o ao carrinho. O total acompanha os itens marcados.']],
            ['Finalizar e conferir',['Toque em “Finalizar Compra”, informe o total cobrado no caixa e confira a diferença. Gere PDF ou backup do comprovante quando precisar.']],
            ['Enviar para o Estoque',['Depois de finalizar, “Enviar Itens Pegos para o Estoque” cria lotes novos para os produtos comprados e registra o gasto em Finanças. Cada compra só pode ser enviada uma vez. Confirme as unidades e complete as validades no Estoque.']]
        ]},
        { id:'tarefas', icon:'✅', nome:'Tarefas', resumo:'Organize compromissos e acompanhe o que foi concluído.', intro:'As tarefas podem ter categoria, prioridade, data e hora. Use as abas Pendentes e Histórico para separar o que falta do que já foi feito.', secoes:[
            ['Criar uma tarefa',['Toque em “Nova tarefa”, informe título, categoria, prioridade e, se necessário, data e hora. Confirme em “Adicionar Tarefa”.']],
            ['Acompanhar e concluir',['Use os filtros por categoria para reduzir a lista. Marque uma tarefa como feita para movê-la ao Histórico Concluídas. Reabra-a se precisar. O histórico pode ser limpo pelo botão correspondente.']],
            ['Alternar as abas',['No celular, deslize para a esquerda ou direita sobre a área da lista para alternar entre Pendentes e Histórico. Também é possível tocar diretamente nas abas.']],
            ['Lembretes e relatórios',['Escolha em Configurações o horário do lembrete para as tarefas de amanhã. “Salvar PDF”, “Backup” e “Carregar backup” cuidam dos dados de tarefas.']]
        ]},
        { id:'financas', icon:'💰', nome:'Finanças', resumo:'Conta corrente, lançamentos, contas, investimentos e reservas.', intro:'Finanças tem duas visões: Visão geral e Investimentos. No celular, deslize para os lados para alternar. Transferências entre caixa e carteira não são receitas nem despesas.', secoes:[
            ['Começar com os valores que já existem',['Em Visão geral, abra “Configurar finanças” e informe separadamente sua conta corrente, dólares, euros e demais moedas que já cadastrou. Isso define os saldos de hoje sem criar lançamentos no histórico. Contas pendentes são calculadas pelas contas da casa; o valor da carteira é calculado pelos investimentos e reservas.']],
            ['Cadastrar os investimentos existentes',['Em Investimentos, toque em “Configurar investimentos”. Adicione cada posição que já possui com nome, tipo, quantidade, preço médio e cotação atual; para ativos em outra moeda, informe também o câmbio. Essas posições não geram compras ou despesas e não alteram a conta corrente. Você pode editar os valores antes de finalizar.']],
            ['Finalizar a configuração inicial',['Quando conferir todos os ativos, toque em “Finalizar configuração”. A carteira da visão geral passa a mostrar o total dos ativos cadastrados. A partir daí, compras, vendas e proventos novos atualizam também o saldo e o histórico.']],
            ['Visão geral: caixa e moedas',['O cartão Conta corrente tem controles para somar, tirar ou definir o saldo. Moedas estrangeiras ficam em cartões separados e não são convertidas automaticamente para reais.']],
            ['Lançamentos do mês',['Gasto desconta do caixa. Entrada soma ao caixa. “A receber” agenda um valor e, quando recebido, entra no caixa. Assinaturas e salário ajudam a projetar o mês. Use o histórico para revisar lançamentos.']],
            ['Contas da casa',['Cadastre nome, categoria, valor, vencimento e se a conta se repete mensalmente. Ao marcar como paga, o valor sai do caixa; desmarcar devolve o valor. A lista e o histórico ficam recolhidos até tocar em “Ver contas e histórico”.']],
            ['Investimentos: ativos e operações',['Cadastre cada ativo com classe, moeda e cotação atual. Registre compras, vendas e proventos com data, quantidade, preço, câmbio e taxas quando aplicável. Compras e vendas alteram o caixa; proventos podem ir para o caixa, ser usados em outra coisa ou reinvestidos. Atualize cotações manualmente.']],
            ['Reservas e caixinhas',['“Adicionar nova caixinha” abre o cadastro. Guardar transfere do caixa para a reserva; resgatar faz o caminho inverso. Essas transferências não entram como receitas ou despesas.']],
            ['PDF, backup e histórico',['O PDF reúne o panorama, contas e investimentos. O backup salva Finanças e contas; restaurar cria uma cópia segura antes de substituir os dados. O histórico mostra entradas, saídas e transferências.']]
        ]},
        { id:'horta', icon:'🌱', nome:'Horta', resumo:'Culturas, registros de manejo, fotos e guia de plantio.', intro:'A Horta reúne o acompanhamento das culturas e o guia de plantio. Deslize para os lados no celular ou toque nas abas.', secoes:[
            ['Cadastrar e acompanhar culturas',['Em “Minhas culturas”, adicione planta, local, quantidade, data de plantio e mês previsto da colheita. O ciclo pode sugerir a colheita. Use o filtro para ver culturas ativas, colhidas ou todas. Marque Colhi quando terminar.']],
            ['Registros da cultura',['Abra uma cultura para registrar ações de manejo, como rega, adubação, poda, transplante, pragas ou observações. Os registros ficam ligados à cultura correspondente.']],
            ['Fotos de evolução',['Adicione imagens da câmera ou galeria para acompanhar o crescimento ao longo do tempo. A ficha do Guia de plantio mostra uma imagem de referência quando disponível e informa quando não consegue carregá-la sem internet.']],
            ['Guia de plantio',['Escolha Hortaliças, Temperos ou Ervas medicinais. Selecione região, pesquise pelo nome e use “Só o que dá para plantar este mês”. Toque numa planta para abrir a ficha com informações de cultivo e identificação.']]
        ]},
        { id:'notas', icon:'📝', nome:'Bloco de Notas', resumo:'Escreva notas ou crie listas de itens marcáveis.', intro:'O Bloco de Notas organiza textos livres e listas. Use a busca e o filtro para encontrar os registros.', secoes:[
            ['Criar notas ou listas',['“Nova nota” abre um texto livre. “Nova lista” cria itens que podem ser marcados, como uma lista de compras ou checklist.']],
            ['Editar e organizar',['Toque em um cartão para editar. Notas são salvas automaticamente. Em listas, digite um item e pressione Enter ou o botão de mais; marque o que concluiu e use “Remover itens marcados” para limpar.']],
            ['Buscar e filtrar',['Pesquise pelo título ou conteúdo. O filtro oferece Tudo, Só notas e Só listas. No celular, deslize para os lados para percorrer esses filtros.']],
            ['Fixar, colorir e excluir',['Use o alfinete para manter uma nota no topo, escolha uma cor pelos círculos e toque na lixeira para excluir. Notas vazias são descartadas.']]
        ]},
        { id:'config', icon:'⚙️', nome:'Configurações e dados', resumo:'Temas, notificações, cópias e restauração.', intro:'O botão de engrenagem abre as opções gerais em qualquer módulo. Toque fora do painel ou pressione Esc para fechá-lo.', secoes:[
            ['Tema claro e escuro',['Escolha o tema nas Configurações. A preferência é mantida neste aparelho.']],
            ['Notificações',['Ative a permissão para receber alertas. No Android, o aparelho agenda avisos de tarefas, validade de estoque e contas. O aplicativo usa o toque Norsk SV incluído no pacote. No Windows, o som toca enquanto o aplicativo está aberto quando um aviso aparece.']],
            ['Cópias automáticas e backup',['O aplicativo conserva cópias locais recentes. Além delas, use Compartilhar backup periodicamente para manter um arquivo fora do aparelho. A restauração substitui os dados correspondentes; confira o conteúdo e mantenha uma cópia antes de restaurar.']],
            ['Uso sem internet',['Estoque, listas, tarefas, notas e finanças ficam no aparelho e podem ser usados offline. A previsão do tempo e as imagens da internet precisam de conexão.']]
        ]}
    ];
    var lista = document.getElementById('manualLista');
    var detalhe = document.getElementById('manualDetalhe');
    var conteudo = document.getElementById('manualConteudo');
    var grade = document.getElementById('manualModulos');
    function abrir(modulo) {
        conteudo.textContent = '';
        var titulo = document.createElement('h2'); titulo.textContent = modulo.icon + ' ' + modulo.nome; conteudo.appendChild(titulo);
        var intro = document.createElement('p'); intro.textContent = modulo.intro; conteudo.appendChild(intro);
        modulo.secoes.forEach(function(secao) {
            var area = document.createElement('section');
            var h = document.createElement('h3'); h.textContent = secao[0]; area.appendChild(h);
            var ul = document.createElement('ul');
            secao[1].forEach(function(item) { var li = document.createElement('li'); li.textContent = item; ul.appendChild(li); });
            area.appendChild(ul); conteudo.appendChild(area);
        });
        lista.hidden = true; detalhe.hidden = false; detalhe.scrollIntoView({ behavior:'smooth', block:'start' });
    }
    modulos.forEach(function(modulo) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'manual-module';
        var icon = document.createElement('span'); icon.className = 'manual-icon'; icon.textContent = modulo.icon;
        var nome = document.createElement('strong'); nome.textContent = modulo.nome;
        var resumo = document.createElement('small'); resumo.textContent = modulo.resumo;
        b.appendChild(icon); b.appendChild(nome); b.appendChild(resumo); b.addEventListener('click', function() { abrir(modulo); }); grade.appendChild(b);
    });
    document.getElementById('manualVoltar').addEventListener('click', function() {
        detalhe.hidden = true; lista.hidden = false; lista.scrollIntoView({ behavior:'smooth', block:'start' });
    });
})();
