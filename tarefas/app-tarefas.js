const formTarefa = document.getElementById('formTarefa');
const filtroCatTarefa = document.getElementById('filtroCatTarefa');
const importTarefasFile = document.getElementById('importTarefasFile');

const tabPendentes = document.getElementById('tabPendentes');
const tabHistorico = document.getElementById('tabHistorico');
const btnLimparHistorico = document.getElementById('btnLimparHistorico');

let abaAtual = 'pendentes'; // 'pendentes', 'historico' ou 'agenda'
const tabAgenda = document.getElementById('tabAgenda');

function trocarAba(aba) {
    abaAtual = aba;
    tabPendentes.classList.toggle('active', aba === 'pendentes');
    tabHistorico.classList.toggle('active', aba === 'historico');
    tabAgenda.classList.toggle('active', aba === 'agenda');
    btnLimparHistorico.style.display = aba === 'historico' ? 'block' : 'none';
    document.getElementById('painelAgenda').style.display = aba === 'agenda' ? '' : 'none';
    document.getElementById('listaTarefas').style.display = aba === 'agenda' ? 'none' : '';
    renderizarTarefas();
}
tabPendentes.addEventListener('click', function() { trocarAba('pendentes'); });
tabHistorico.addEventListener('click', function() { trocarAba('historico'); });
tabAgenda.addEventListener('click', function() { trocarAba('agenda'); });

btnLimparHistorico.addEventListener('click', async function() {
    const temConcluidas = listaTarefas.some(function(t) { return t.feita; });
    if (!temConcluidas) return;
    if (await nrskConfirmar('Deseja apagar permanentemente todo o histórico de tarefas concluídas?', { titulo: 'Limpar histórico', okTexto: 'Apagar', perigo: true })) {
        listaTarefas = listaTarefas.filter(function(t) { return !t.feita; });
        salvarTarefas();
        renderizarTarefas();
        nrskToast('Histórico de tarefas limpo.', 'sucesso');
    }
});

formTarefa.addEventListener('submit', function(e) {
    e.preventDefault();
    listaTarefas.push({
        id: novoId(),
        titulo: document.getElementById('tarefaTitulo').value.trim(),
        categoria: document.getElementById('tarefaCategoria').value,
        prioridade: document.getElementById('tarefaPrioridade').value,
        data: document.getElementById('tarefaData').value,
        hora: document.getElementById('tarefaHora').value,
        feita: false,
        concluidaEm: ''
    });
    salvarTarefas();
    renderizarTarefas();
    formTarefa.reset();
    document.getElementById('tarefaPrioridade').value = 'media';
});

filtroCatTarefa.addEventListener('change', renderizarTarefas);
document.getElementById('btnPdfTarefas').addEventListener('click', function() {
    gerarPdfTarefas(obterTarefasFiltradas(), abaAtual === 'historico');
});
document.getElementById('btnExportarTarefas').addEventListener('click', exportarBackupTarefas);
document.getElementById('btnImportarTarefas').addEventListener('click', function() { importTarefasFile.click(); });
importTarefasFile.addEventListener('change', function(e) { importarBackupTarefas(e, renderizarTarefas); });

function alternarTarefa(id) {
    const tarefa = listaTarefas.find(function(t) { return t.id === id; });
    if (tarefa) {
        tarefa.feita = !tarefa.feita;
        if (tarefa.feita) {
            const agora = new Date();
            const dataBR = agora.toLocaleDateString('pt-BR');
            const horaBR = agora.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
            tarefa.concluidaEm = dataBR + ' às ' + horaBR;
        } else {
            tarefa.concluidaEm = '';
        }
        salvarTarefas();
        renderizarTarefas();
    }
}

async function removerTarefa(id) {
    if (await nrskConfirmar('Excluir esta tarefa?', { titulo: 'Excluir tarefa', okTexto: 'Excluir', perigo: true })) {
        listaTarefas = listaTarefas.filter(function(t) { return t.id !== id; });
        salvarTarefas();
        renderizarTarefas();
        nrskToast('Tarefa excluída.', 'sucesso');
    }
}

function obterTarefasFiltradas() {
    const catSel = filtroCatTarefa.value;
    const pesoPrio = { 'alta': 1, 'media': 2, 'baixa': 3 };

    return listaTarefas.filter(function(t) {
        const bateAba = (abaAtual === 'pendentes' && !t.feita) || (abaAtual === 'historico' && t.feita);
        const bateCat = catSel === 'Todas' || t.categoria === catSel;
        return bateAba && bateCat;
    }).sort(function(a, b) {
        if (abaAtual === 'historico') return b.id - a.id;
        return (pesoPrio[a.prioridade] || 2) - (pesoPrio[b.prioridade] || 2);
    });
}

function renderizarTarefas() {
    const container = document.getElementById('listaTarefas');
    const filtradas = obterTarefasFiltradas();
    
    document.getElementById('countPendentes').textContent = listaTarefas.filter(function(t) { return !t.feita; }).length;
    document.getElementById('countConcluidas').textContent = listaTarefas.filter(function(t) { return t.feita; }).length;
    if (abaAtual === 'agenda') { renderizarAgenda(); return; }

    container.innerHTML = '';

    if (filtradas.length === 0) {
        if (abaAtual === 'historico') {
            nrskRenderEmptyState(container, {
                icone: 'check',
                titulo: 'Nenhuma tarefa concluída ainda',
                texto: 'As tarefas marcadas como feitas aparecem aqui para consulta.'
            });
        } else {
            nrskRenderEmptyState(container, {
                icone: 'check',
                titulo: 'Tudo em dia por aqui',
                texto: 'Nenhuma tarefa pendente neste filtro. Crie um novo compromisso ou manutenção.',
                acaoTexto: '＋ Nova tarefa',
                onAcao: function() {
                    if (window.nrskFormularios && window.nrskFormularios.formTarefa) window.nrskFormularios.formTarefa.abrir();
                }
            });
        }
        return;
    }

    filtradas.forEach(function(t) {
        const badgeClass = t.prioridade === 'alta' ? 'badge-alta' : (t.prioridade === 'media' ? 'badge-media' : 'badge-baixa');
        const badgeLabel = t.prioridade === 'alta' ? 'Alta' : (t.prioridade === 'media' ? 'Média' : 'Baixa');
        const prazoHtml = t.data ? '<span>📅 Prazo: ' + formatarDataBR(t.data) + (t.hora ? ' às ' + t.hora : '') + '</span>' : '';
        const conclusaoHtml = (t.feita && t.concluidaEm) ? '<span>✅ Concluída em: <strong>' + t.concluidaEm + '</strong></span>' : '';

        const card = document.createElement('div');
        card.className = 'task-card prio-' + t.prioridade + (t.feita ? ' concluida' : '');
        card.innerHTML =
            '<div class="task-left" onclick="alternarTarefa(' + t.id + ')">' +
                '<input type="checkbox" ' + (t.feita ? 'checked' : '') + ' onclick="event.stopPropagation(); alternarTarefa(' + t.id + ')">' +
                '<div class="task-info">' +
                    '<h3>' + esc(t.titulo) + '</h3>' +
                    '<div class="task-meta">' +
                        '<span>📁 ' + esc(t.categoria) + '</span>' +
                        '<span class="badge ' + badgeClass + '">' + badgeLabel + '</span>' +
                        prazoHtml +
                        conclusaoHtml +
                    '</div>' +
                '</div>' +
            '</div>' +
            '<button type="button" class="btn-delete" onclick="removerTarefa(' + t.id + ')" title="Excluir">🗑️</button>';
        container.appendChild(card);
    });
}

renderizarTarefas();


// ---------- Agenda (calendário dos compromissos com data) ----------
const MESES_AGENDA = ['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
let agendaMes = hojeISO().slice(0, 7); // AAAA-MM
let agendaDiaSel = hojeISO();

function isoDe(ano, mes, dia) {
    return ano + '-' + String(mes).padStart(2, '0') + '-' + String(dia).padStart(2, '0');
}
function somarDiasISO(iso, dias) {
    const p = iso.split('-'), d = new Date(+p[0], +p[1] - 1, +p[2] + dias);
    return isoDe(d.getFullYear(), d.getMonth() + 1, d.getDate());
}
function tarefasDoDia(iso) {
    return listaTarefas.filter(function(t) { return t.data === iso; })
        .sort(function(a, b) { return String(a.hora || '99:99').localeCompare(String(b.hora || '99:99')) || a.id - b.id; });
}
function cardAgenda(t, mostrarData) {
    const badgeClass = t.prioridade === 'alta' ? 'badge-alta' : (t.prioridade === 'media' ? 'badge-media' : 'badge-baixa');
    const badgeLabel = t.prioridade === 'alta' ? 'Alta' : (t.prioridade === 'media' ? 'Média' : 'Baixa');
    const card = document.createElement('div');
    card.className = 'task-card prio-' + t.prioridade + (t.feita ? ' concluida' : '');
    card.innerHTML =
        '<div class="task-left" onclick="alternarTarefa(' + t.id + ')">' +
            '<input type="checkbox" ' + (t.feita ? 'checked' : '') + ' onclick="event.stopPropagation(); alternarTarefa(' + t.id + ')">' +
            '<div class="task-info"><h3>' + esc(t.titulo) + '</h3>' +
            '<div class="task-meta"><span>📁 ' + esc(t.categoria) + '</span>' +
            '<span class="badge ' + badgeClass + '">' + badgeLabel + '</span>' +
            (mostrarData ? '<span>📅 ' + formatarDataBR(t.data) + (t.hora ? ' às ' + esc(t.hora) : '') + '</span>' : (t.hora ? '<span>🕘 ' + esc(t.hora) + '</span>' : '')) +
            '</div></div></div>' +
        '<button type="button" class="btn-delete" onclick="removerTarefa(' + t.id + ')" title="Excluir">🗑️</button>';
    return card;
}
function renderizarAgenda() {
    const partes = agendaMes.split('-'), ano = +partes[0], mes = +partes[1];
    document.getElementById('agendaTituloMes').textContent = MESES_AGENDA[mes - 1] + ' de ' + ano;
    const grade = document.getElementById('agendaGrade'); grade.innerHTML = '';
    const primeiro = new Date(ano, mes - 1, 1);
    const inicio = somarDiasISO(isoDe(ano, mes, 1), -primeiro.getDay());
    for (let i = 0; i < 42; i++) {
        const iso = somarDiasISO(inicio, i);
        const doDia = tarefasDoDia(iso);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'agenda-dia' + (iso.slice(0, 7) !== agendaMes ? ' fora' : '') + (iso === hojeISO() ? ' hoje' : '') + (iso === agendaDiaSel ? ' selecionado' : '');
        btn.innerHTML = '<span class="agenda-num">' + (+iso.slice(8, 10)) + '</span>' +
            (doDia.length ? '<span class="agenda-pontos">' + doDia.slice(0, 5).map(function(t) {
                return '<span class="agenda-ponto' + (t.feita ? ' feita' : t.prioridade === 'alta' ? ' alta' : '') + '"></span>';
            }).join('') + '</span>' : '');
        btn.addEventListener('click', function() {
            agendaDiaSel = iso;
            agendaMes = iso.slice(0, 7);
            document.getElementById('tarefaData').value = iso;
            renderizarAgenda();
        });
        grade.appendChild(btn);
    }
    document.getElementById('agendaDiaTitulo').textContent = 'Compromissos de ' + formatarDataBR(agendaDiaSel) + (agendaDiaSel === hojeISO() ? ' (hoje)' : '');
    const boxDia = document.getElementById('agendaDia'); boxDia.innerHTML = '';
    const doDiaSel = tarefasDoDia(agendaDiaSel);
    if (!doDiaSel.length) {
        const p = document.createElement('p'); p.className = 'painel-vazio';
        p.textContent = 'Nada neste dia. Para agendar, preencha o formulário acima (a data já está selecionada) e toque em “+ Adicionar Tarefa”.';
        boxDia.appendChild(p);
    } else doDiaSel.forEach(function(t) { boxDia.appendChild(cardAgenda(t, false)); });

    const boxProx = document.getElementById('agendaProximos'); boxProx.innerHTML = '';
    const limite = somarDiasISO(hojeISO(), 14);
    const proximos = listaTarefas.filter(function(t) { return !t.feita && t.data && t.data >= hojeISO() && t.data <= limite; })
        .sort(function(a, b) { return String(a.data).localeCompare(String(b.data)) || String(a.hora || '').localeCompare(String(b.hora || '')); });
    if (!proximos.length) {
        const p = document.createElement('p'); p.className = 'painel-vazio';
        p.textContent = 'Nenhum compromisso pendente nos próximos 14 dias.';
        boxProx.appendChild(p);
    } else proximos.forEach(function(t) { boxProx.appendChild(cardAgenda(t, true)); });
}
document.getElementById('agendaMesAnterior').addEventListener('click', function() {
    const p = agendaMes.split('-'); let ano = +p[0], mes = +p[1] - 1;
    if (mes < 1) { mes = 12; ano--; }
    agendaMes = ano + '-' + String(mes).padStart(2, '0'); renderizarAgenda();
});
document.getElementById('agendaMesSeguinte').addEventListener('click', function() {
    const p = agendaMes.split('-'); let ano = +p[0], mes = +p[1] + 1;
    if (mes > 12) { mes = 1; ano++; }
    agendaMes = ano + '-' + String(mes).padStart(2, '0'); renderizarAgenda();
});
document.getElementById('agendaHoje').addEventListener('click', function() {
    agendaMes = hojeISO().slice(0, 7); agendaDiaSel = hojeISO(); renderizarAgenda();
});
