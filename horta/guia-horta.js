// Guia geral de épocas de plantio por região (aproximado: varia com altitude, microclima e variedade).
const REGIOES = { N: 'Norte', NE: 'Nordeste', CO: 'Centro-Oeste', SE: 'Sudeste', S: 'Sul' };
const MESES_LETRA = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
const MESES_NOME = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

// m: meses de plantio por região. "3-9" = março a setembro; "8-4" = agosto a abril; "2-5,8-10" = duas janelas; "" = não indicado
const GUIA = [
    { n: 'Alface', cat: 'Folhosa', ciclo: [45, 60], dica: 'Gosta de solo úmido e sol da manhã. No calor forte, use sombrite e variedades resistentes.', m: { N: '5-9', NE: '4-9', CO: '3-9', SE: '3-9', S: '8-4' } },
    { n: 'Rúcula', cat: 'Folhosa', ciclo: [30, 45], dica: 'Ciclo rápido. Semeie direto e faça plantios escalonados a cada 15 dias.', m: { N: '5-9', NE: '4-9', CO: '3-9', SE: '2-10', S: '8-4' } },
    { n: 'Couve', cat: 'Folhosa', ciclo: [60, 90], dica: 'Rústica e produtiva: colha as folhas de baixo e ela segue produzindo por meses.', m: { N: '4-8', NE: '3-8', CO: '2-8', SE: '2-8', S: '1-12' } },
    { n: 'Espinafre', cat: 'Folhosa', ciclo: [45, 60], dica: 'Prefere clima ameno. No calor sobe para flor rápido.', m: { N: '5-8', NE: '4-7', CO: '3-7', SE: '3-8', S: '3-9' } },
    { n: 'Repolho', cat: 'Brássica', ciclo: [80, 110], dica: 'Pede solo rico em matéria orgânica e regas regulares. Atenção às lagartas.', m: { N: '5-7', NE: '3-7', CO: '2-6', SE: '2-7', S: '2-5,8-10' } },
    { n: 'Brócolis', cat: 'Brássica', ciclo: [90, 120], dica: 'Colha a cabeça central antes de abrir as flores; depois vêm os brotos laterais.', m: { N: '5-7', NE: '4-7', CO: '3-6', SE: '2-7', S: '2-5,8-10' } },
    { n: 'Couve-flor', cat: 'Brássica', ciclo: [90, 120], dica: 'Mais exigente com temperatura e água. Proteja a cabeça do sol forte.', m: { N: '5-7', NE: '4-7', CO: '3-6', SE: '3-6', S: '2-5' } },
    { n: 'Cenoura', cat: 'Raiz', ciclo: [90, 120], dica: 'Semeie direto em solo solto e sem pedras. Desbaste as mudas para dar espaço.', m: { N: '5-8', NE: '3-8', CO: '3-8', SE: '3-8', S: '8-3' } },
    { n: 'Beterraba', cat: 'Raiz', ciclo: [60, 80], dica: 'Cada semente gera várias mudas: faça o desbaste. Aproveite também as folhas.', m: { N: '5-8', NE: '3-8', CO: '3-8', SE: '3-8', S: '8-4' } },
    { n: 'Rabanete', cat: 'Raiz', ciclo: [25, 35], dica: 'O mais rápido da horta. Ótimo para começar e para ocupar espaço entre culturas lentas.', m: { N: '5-9', NE: '3-9', CO: '3-9', SE: '3-10', S: '2-11' } },
    { n: 'Cebola', cat: 'Bulbo', ciclo: [120, 150], dica: 'Prefere dias mais frescos no início e secos na colheita. Use variedades adaptadas à região.', m: { N: '5-6', NE: '3-6', CO: '3-5', SE: '3-5', S: '4-7' } },
    { n: 'Alho', cat: 'Bulbo', ciclo: [150, 180], dica: 'Pede clima mais frio para formar os bulbos. Use dentes-semente adequados à região.', m: { N: '', NE: '4-6', CO: '3-5', SE: '3-5', S: '5-8' } },
    { n: 'Tomate', cat: 'Fruto', ciclo: [90, 120], dica: 'Tutore, retire os brotos laterais e evite molhar as folhas para reduzir doenças.', m: { N: '5-8', NE: '4-8', CO: '3-8', SE: '8-2', S: '8-12' } },
    { n: 'Pimentão', cat: 'Fruto', ciclo: [100, 130], dica: 'Gosta de calor, sol pleno e adubação regular. Pimentas seguem o mesmo calendário.', m: { N: '5-8', NE: '4-9', CO: '8-2', SE: '8-2', S: '9-12' } },
    { n: 'Pepino', cat: 'Fruto', ciclo: [50, 70], dica: 'Cresce bem em tutor ou cerca. Precisa de rega constante.', m: { N: '5-9', NE: '3-9', CO: '8-3', SE: '8-3', S: '9-1' } },
    { n: 'Abóbora', cat: 'Fruto', ciclo: [90, 120], dica: 'Rasteira: precisa de bastante espaço. Boa para armazenar por meses depois de colhida.', m: { N: '5-8', NE: '3-6', CO: '8-1', SE: '8-1', S: '9-12' } },
    { n: 'Abobrinha', cat: 'Fruto', ciclo: [45, 60], dica: 'Produz rápido e muito. Colha jovem, com frequência, para estimular novos frutos.', m: { N: '5-9', NE: '3-9', CO: '2-10', SE: '8-4', S: '9-2' } },
    { n: 'Berinjela', cat: 'Fruto', ciclo: [100, 130], dica: 'Gosta de calor e sol pleno. Colha antes de a casca perder o brilho.', m: { N: '5-8', NE: '4-9', CO: '8-1', SE: '8-1', S: '9-12' } },
    { n: 'Quiabo', cat: 'Fruto', ciclo: [60, 80], dica: 'Adora calor. Colha os frutos novos, a cada 1 ou 2 dias.', m: { N: '1-12', NE: '10-3', CO: '9-2', SE: '9-2', S: '10-12' } },
    { n: 'Vagem', cat: 'Leguminosa', ciclo: [50, 70], dica: 'Fixa nitrogênio no solo, bom para alternar com folhosas e frutos.', m: { N: '5-8', NE: '3-8', CO: '2-9', SE: '8-4', S: '9-2' } },
    { n: 'Milho verde', cat: 'Cereal', ciclo: [90, 120], dica: 'Plante em blocos (não em uma linha só) para melhorar a polinização.', m: { N: '11-2', NE: '3-6', CO: '10-12', SE: '9-12', S: '8-12' } },
    { n: 'Mandioca', cat: 'Raiz', ciclo: [240, 540], dica: 'Cultura de ciclo longo e muito rústica. Plante manivas de plantas sadias.', m: { N: '11-3', NE: '3-6', CO: '9-11', SE: '8-11', S: '9-11' } },
    { n: 'Batata-doce', cat: 'Raiz', ciclo: [120, 150], dica: 'Rústica, aceita solos mais pobres. Cobre bem o chão e segura o mato.', m: { N: '1-12', NE: '3-6', CO: '9-2', SE: '9-3', S: '9-1' } },
    { n: 'Batata', cat: 'Tubérculo', ciclo: [90, 120], dica: 'Faça a amontoa (chegar terra no pé). Use batata-semente certificada.', m: { N: '', NE: '4-6', CO: '2-4', SE: '2-4,8-9', S: '8-10,1-2' } },
    { n: 'Salsa', cat: 'Tempero', ciclo: [60, 90], dica: 'Germinação lenta. Mantenha a semente úmida e tenha paciência.', m: { N: '5-9', NE: '3-9', CO: '3-10', SE: '3-10', S: '2-11' } },
    { n: 'Cebolinha', cat: 'Tempero', ciclo: [60, 80], dica: 'Perene na prática: corte rente e ela rebrota por muito tempo.', m: { N: '1-12', NE: '1-12', CO: '1-12', SE: '1-12', S: '1-12' } },
    { n: 'Coentro', cat: 'Tempero', ciclo: [35, 50], dica: 'No calor sobe para flor rápido. Semeie aos poucos, com frequência.', m: { N: '5-9', NE: '4-9', CO: '3-9', SE: '3-9', S: '3-10' } },
    { n: 'Manjericão', cat: 'Tempero', ciclo: [60, 90], dica: 'Gosta de calor e sol. Pince as pontas para ramificar e evitar floração.', m: { N: '1-12', NE: '1-12', CO: '8-3', SE: '8-3', S: '9-2' } },
    { n: 'Hortelã', cat: 'Tempero', ciclo: [60, 90], dica: 'Invasora: prefira vaso ou canteiro isolado. Multiplica fácil por estaca.', m: { N: '1-12', NE: '1-12', CO: '1-12', SE: '1-12', S: '1-12' } },
    { n: 'Morango', cat: 'Fruto', ciclo: [90, 120], dica: 'Plante mudas. Prefere clima ameno e cobertura do solo (mulching).', m: { N: '', NE: '4-6', CO: '4-6', SE: '3-6', S: '3-6' } }
];

function mesesDe(txt) {
    const s = new Set();
    String(txt || '').split(',').forEach(function(p) {
        if (!p) return;
        const ab = p.split('-').map(Number), a = ab[0], b = ab[1] || a;
        let i = a, guarda = 0;
        while (guarda++ < 13) { s.add(i); if (i === b) break; i = i % 12 + 1; }
    });
    return s;
}
