const $s = function(id) { return document.getElementById(id); };

document.querySelectorAll('.tab-saude').forEach(function(btn) {
    btn.addEventListener('click', function() {
        document.querySelectorAll('.tab-saude').forEach(function(b) { b.classList.toggle('active', b === btn); });
        ['medicamentos', 'consultas', 'registros', 'kit'].forEach(function(aba) {
            $s('aba-' + aba).style.display = aba === btn.dataset.aba ? '' : 'none';
        });
    });
});

document.querySelectorAll('[data-abrir]').forEach(function(btn) {
    btn.addEventListener('click', function() {
        const caixa = $s(btn.dataset.abrir);
        const abrir = !caixa.classList.contains('aberto');
        caixa.classList.toggle('aberto', abrir);
        btn.setAttribute('aria-expanded', String(abrir));
    });
});
function fecharCaixaS(id) { const c = $s(id); if (c) c.classList.remove('aberto'); }

function vazioS(box, texto) {
    const p = document.createElement('p'); p.className = 'painel-vazio'; p.textContent = texto; box.appendChild(p);
}
function renderResumoS() {
    $s('resMedicamentos').textContent = dadosSaude.medicamentos.length;
    $s('resConsultas').textContent = dadosSaude.consultas.filter(function(c) { return !c.feita && c.data >= hojeISO(); }).length;
    $s('resKit').textContent = dadosSaude.kit.filter(function(k) { return statusValidade(k.validade).k !== ''; }).length;
}

function renderMedicamentos() {
    const box = $s('listaMedicamentos'); box.innerHTML = '';
    if (!dadosSaude.medicamentos.length) return vazioS(box, 'Nenhum medicamento cadastrado. Cadastre os de uso contínuo com horários e estoque para saber quando comprar mais.');
    dadosSaude.medicamentos.slice().sort(function(a, b) { return String(a.nome).localeCompare(String(b.nome)); }).forEach(function(m) {
        const val = statusValidade(m.validade);
        let estoque = '', classe = val.k;
        if (Number(m.estoque) >= 0 && m.estoque !== '' && m.estoque !== undefined && m.estoque !== null) {
            estoque = '<span>📦 Estoque: ' + esc(m.estoque) + ' comprimido(s)</span>';
            if (Number(m.porDia) > 0) {
                const dias = Math.floor(Number(m.estoque) / Number(m.porDia));
                estoque += '<span>' + (dias <= 7 ? '⚠️ ' : '') + 'Dura cerca de ' + dias + ' dia(s)</span>';
                if (dias <= 7 && !classe) classe = 'alerta';
                if (dias <= 0) classe = 'atrasado';
            }
        }
        const card = document.createElement('div'); card.className = 'item-card ' + classe;
        card.innerHTML =
            '<div class="item-topo"><h3>💊 ' + esc(m.nome) + '</h3>' +
            (val.t ? '<span class="badge">' + esc(val.t) + '</span>' : '') + '</div>' +
            '<div class="item-meta">' +
            (m.dose ? '<span>💊 ' + esc(m.dose) + '</span>' : '') +
            (m.horarios ? '<span>🕘 ' + esc(m.horarios) + '</span>' : '') + estoque +
            (m.obs ? '<span>📝 ' + esc(m.obs) + '</span>' : '') + '</div>' +
            '<div class="item-botoes">' +
            '<button type="button" class="btn-small" onclick="tomarMedicamento(' + m.id + ')">✅ Tomei uma dose</button>' +
            '<button type="button" class="btn-small" onclick="reporMedicamento(' + m.id + ')">📦 Repor estoque</button>' +
            '<button type="button" class="btn-delete" onclick="removerRegistroS(\'medicamentos\', ' + m.id + ')" title="Excluir medicamento">🗑️</button></div>';
        box.appendChild(card);
    });
}
function tomarMedicamento(id) {
    const m = dadosSaude.medicamentos.find(function(x) { return x.id === id; }); if (!m) return;
    if (Number(m.estoque) > 0) {
        m.estoque = Math.max(0, Number(m.estoque) - 1);
        salvarSaude(); renderTudoS();
        nrskToast('Dose registrada. Restam ' + m.estoque + ' comprimido(s) de ' + m.nome + '.', 'sucesso');
    } else {
        nrskToast('Estoque zerado ou não informado para ' + m.nome + '. Use “Repor estoque”.', 'erro');
    }
}
async function reporMedicamento(id) {
    const m = dadosSaude.medicamentos.find(function(x) { return x.id === id; }); if (!m) return;
    const res = await nrskDialogCampos({
        titulo: 'Repor estoque — ' + m.nome, okTexto: 'Salvar',
        campos: [
            { nome: 'qtd', label: 'Comprimidos comprados (somar ao estoque)', tipo: 'number', min: '0', step: 'any', placeholder: 'Ex.: 30' },
            { nome: 'validade', label: 'Validade da nova caixa (mês/ano)', tipo: 'month', valorInicial: m.validade || '' }
        ]
    });
    if (!res) return;
    const qtd = Number(res.qtd);
    if (!isFinite(qtd) || qtd < 0) return nrskToast('Quantidade inválida.', 'erro');
    m.estoque = (Number(m.estoque) || 0) + qtd;
    if (res.validade) m.validade = res.validade;
    salvarSaude(); renderTudoS();
    nrskToast('Estoque de ' + m.nome + ' atualizado para ' + m.estoque + '.', 'sucesso');
}

function renderConsultas() {
    const box = $s('listaConsultas'); box.innerHTML = '';
    const lista = dadosSaude.consultas.slice().sort(function(a, b) {
        return (a.feita ? 1 : 0) - (b.feita ? 1 : 0) || String(a.data).localeCompare(String(b.data)) || String(a.hora || '').localeCompare(String(b.hora || ''));
    });
    if (!lista.length) return vazioS(box, 'Nenhuma consulta ou exame agendado.');
    lista.forEach(function(c) {
        const hoje = hojeISO();
        const dias = Math.round((new Date(c.data + 'T12:00:00') - new Date(hoje + 'T12:00:00')) / 86400000);
        const status = c.feita ? '✅ Realizada'
            : dias < 0 ? '⚠️ Passou há ' + Math.abs(dias) + ' dia(s)'
            : dias === 0 ? '🩺 É hoje' : dias === 1 ? '🗓️ Amanhã' : '🗓️ Em ' + dias + ' dia(s)';
        const card = document.createElement('div');
        card.className = 'item-card ' + (c.feita ? 'ok' : dias < 0 ? 'atrasado' : dias <= 7 ? 'alerta' : '');
        card.innerHTML =
            '<div class="item-topo"><h3>🩺 ' + esc(c.tipo) + ' — ' + esc(c.descricao) + '</h3>' +
            '<span class="badge">' + esc(status) + '</span></div>' +
            '<div class="item-meta"><span>📅 ' + brDataS(c.data) + (c.hora ? ' às ' + esc(c.hora) : '') + '</span>' +
            (c.local ? '<span>📍 ' + esc(c.local) + '</span>' : '') +
            (c.resultado ? '<span>📝 ' + esc(c.resultado) + '</span>' : '') + '</div>' +
            '<div class="item-botoes">' +
            (c.feita
                ? '<button type="button" class="btn-small" onclick="reabrirConsulta(' + c.id + ')">↩️ Reabrir</button>'
                : '<button type="button" class="btn-small" onclick="concluirConsulta(' + c.id + ')">✅ Foi realizada</button>') +
            '<button type="button" class="btn-delete" onclick="removerRegistroS(\'consultas\', ' + c.id + ')" title="Excluir">🗑️</button></div>';
        box.appendChild(card);
    });
}
async function concluirConsulta(id) {
    const c = dadosSaude.consultas.find(function(x) { return x.id === id; }); if (!c) return;
    const res = await nrskDialogCampos({
        titulo: 'Consulta realizada', okTexto: 'Salvar',
        mensagem: 'Anote o resultado ou a orientação recebida (opcional).',
        campos: [{ nome: 'resultado', label: 'Resultado / orientação', tipo: 'text', placeholder: 'Ex.: retorno em 6 meses', valorInicial: c.resultado || '' }]
    });
    if (!res) return;
    c.feita = true; c.resultado = String(res.resultado || '').trim();
    salvarSaude(); renderTudoS();
    nrskToast('Consulta marcada como realizada.', 'sucesso');
}
function reabrirConsulta(id) {
    const c = dadosSaude.consultas.find(function(x) { return x.id === id; }); if (!c) return;
    c.feita = false; salvarSaude(); renderTudoS();
}

function renderRegistros() {
    const box = $s('listaRegistros'); box.innerHTML = '';
    const lista = dadosSaude.registros.slice().sort(function(a, b) { return String(b.data).localeCompare(String(a.data)) || b.id - a.id; });
    if (!lista.length) return vazioS(box, 'Nenhum registro ainda. Anote pressão, peso, glicemia e treinos para acompanhar a evolução.');
    lista.forEach(function(r) {
        const card = document.createElement('div'); card.className = 'item-card';
        card.innerHTML =
            '<div class="item-topo"><h3>📈 ' + esc(r.tipo) + ': ' + esc(r.valor) + '</h3>' +
            '<button type="button" class="btn-delete" onclick="removerRegistroS(\'registros\', ' + r.id + ')" title="Excluir registro">🗑️</button></div>' +
            '<div class="item-meta"><span>📅 ' + brDataS(r.data) + '</span>' +
            (r.obs ? '<span>📝 ' + esc(r.obs) + '</span>' : '') + '</div>';
        box.appendChild(card);
    });
}

function renderKit() {
    const box = $s('listaKits'); box.innerHTML = '';
    if (!dadosSaude.kits.length) return vazioS(box, 'Nenhum kit cadastrado. Cadastre a bolsa/caixa (ex.: kit do carro, mochila APH, armário do banheiro) e depois os itens dentro dela.');
    dadosSaude.kits.forEach(function(bolsa) {
        const itens = dadosSaude.kit.filter(function(k) { return k.kitId === bolsa.id; })
            .slice().sort(function(a, b) { return String(a.validade || '9999').localeCompare(String(b.validade || '9999')) || String(a.item).localeCompare(String(b.item)); });
        const vencendo = itens.filter(function(k) { return statusValidade(k.validade).k !== ''; }).length;
        const card = document.createElement('div'); card.className = 'item-card' + (vencendo ? ' alerta' : '');
        card.innerHTML =
            '<div class="item-topo"><h3>🧰 ' + esc(bolsa.nome) + '</h3>' +
            (vencendo ? '<span class="badge">⚠️ ' + vencendo + ' item(ns) vencendo/vencido(s)</span>' : '<span class="badge">' + itens.length + ' item(ns)</span>') + '</div>' +
            '<div class="item-meta"><span>🎒 ' + esc(bolsa.tipo || 'Kit') + '</span>' +
            (bolsa.local ? '<span>📍 Fica em: ' + esc(bolsa.local) + '</span>' : '') + '</div>' +
            '<div class="kit-itens"></div>' +
            '<div class="item-botoes">' +
            '<button type="button" class="btn-small" onclick="adicionarItemKit(' + bolsa.id + ')">＋ Adicionar item</button>' +
            '<button type="button" class="btn-small" onclick="editarBolsaKit(' + bolsa.id + ')">✏️ Editar kit</button>' +
            '<button type="button" class="btn-delete" onclick="removerBolsaKit(' + bolsa.id + ')" title="Excluir kit">🗑️</button></div>';
        const listaItens = card.querySelector('.kit-itens');
        if (!itens.length) {
            const p = document.createElement('p'); p.className = 'painel-vazio';
            p.textContent = 'Kit vazio. Adicione gaze, curativos, antisséptico, torniquete, medicamentos básicos…';
            listaItens.appendChild(p);
        }
        itens.forEach(function(k) {
            const val = statusValidade(k.validade);
            const linha = document.createElement('div'); linha.className = 'kit-item ' + val.k;
            linha.innerHTML =
                '<div><strong>' + esc(k.item) + '</strong>' +
                '<div class="item-meta">' + (k.qtd ? '<span>📦 ' + esc(k.qtd) + '</span>' : '') +
                (val.t ? '<span>' + esc(val.t) + '</span>' : '') + '</div></div>' +
                '<div class="item-botoes" style="margin-top:0">' +
                '<button type="button" class="btn-small" onclick="renovarItemKit(' + k.id + ')">🔁 Renovar</button>' +
                '<button type="button" class="btn-delete" onclick="removerRegistroS(\'kit\', ' + k.id + ')" title="Excluir item">🗑️</button></div>';
            listaItens.appendChild(linha);
        });
        box.appendChild(card);
    });
}
async function adicionarItemKit(bolsaId) {
    const bolsa = dadosSaude.kits.find(function(x) { return x.id === bolsaId; }); if (!bolsa) return;
    const res = await nrskDialogCampos({
        titulo: 'Item em ' + bolsa.nome, okTexto: 'Adicionar item',
        campos: [
            { nome: 'item', label: 'Item', tipo: 'text', placeholder: 'Ex.: gaze estéril, torniquete, dipirona' },
            { nome: 'qtd', label: 'Quantidade', tipo: 'text', placeholder: 'Ex.: 10 un.' },
            { nome: 'validade', label: 'Validade (mês/ano)', tipo: 'month' }
        ]
    });
    if (!res || !String(res.item || '').trim()) return;
    dadosSaude.kit.push({ id: novoId(), kitId: bolsaId, item: String(res.item).trim(), qtd: String(res.qtd || '').trim(), validade: res.validade || '', local: '' });
    salvarSaude(); renderTudoS();
    nrskToast('Item adicionado a ' + bolsa.nome + '.', 'sucesso');
}
async function editarBolsaKit(id) {
    const bolsa = dadosSaude.kits.find(function(x) { return x.id === id; }); if (!bolsa) return;
    const res = await nrskDialogCampos({
        titulo: 'Editar kit', okTexto: 'Salvar',
        campos: [
            { nome: 'nome', label: 'Nome do kit', tipo: 'text', valorInicial: bolsa.nome },
            { nome: 'local', label: 'Onde fica', tipo: 'text', valorInicial: bolsa.local || '', placeholder: 'Ex.: porta-malas, banheiro' }
        ]
    });
    if (!res || !String(res.nome || '').trim()) return;
    bolsa.nome = String(res.nome).trim(); bolsa.local = String(res.local || '').trim();
    salvarSaude(); renderTudoS();
}
async function removerBolsaKit(id) {
    const bolsa = dadosSaude.kits.find(function(x) { return x.id === id; }); if (!bolsa) return;
    const qtd = dadosSaude.kit.filter(function(k) { return k.kitId === id; }).length;
    if (!(await nrskConfirmar('Excluir o kit "' + bolsa.nome + '"' + (qtd ? ' e os ' + qtd + ' item(ns) dentro dele' : '') + '?', { titulo: 'Excluir kit', okTexto: 'Excluir', perigo: true }))) return;
    dadosSaude.kits = dadosSaude.kits.filter(function(x) { return x.id !== id; });
    dadosSaude.kit = dadosSaude.kit.filter(function(k) { return k.kitId !== id; });
    salvarSaude(); renderTudoS();
    nrskToast('Kit excluído.', 'sucesso');
}
async function renovarItemKit(id) {
    const k = dadosSaude.kit.find(function(x) { return x.id === id; }); if (!k) return;
    const res = await nrskDialogCampos({
        titulo: 'Renovar — ' + k.item, okTexto: 'Salvar',
        campos: [
            { nome: 'validade', label: 'Nova validade (mês/ano)', tipo: 'month', valorInicial: k.validade || '' },
            { nome: 'qtd', label: 'Quantidade atual', tipo: 'text', valorInicial: k.qtd || '' }
        ]
    });
    if (!res) return;
    if (res.validade) k.validade = res.validade;
    k.qtd = String(res.qtd || '').trim();
    salvarSaude(); renderTudoS();
    nrskToast('Item do kit atualizado.', 'sucesso');
}

async function removerRegistroS(lista, id) {
    const nomes = { medicamentos: 'este medicamento', consultas: 'esta consulta/exame', registros: 'este registro', kit: 'este item do kit' };
    if (!(await nrskConfirmar('Excluir ' + nomes[lista] + '?', { titulo: 'Excluir', okTexto: 'Excluir', perigo: true }))) return;
    dadosSaude[lista] = dadosSaude[lista].filter(function(x) { return x.id !== id; });
    salvarSaude(); renderTudoS();
    nrskToast('Registro excluído.', 'sucesso');
}

function renderTudoS() { renderResumoS(); renderMedicamentos(); renderConsultas(); renderRegistros(); renderKit(); try { if ($s('fichaResumo') && typeof CAMPOS_FICHA !== 'undefined') renderFicha(); } catch (e) {} }

$s('formMedicamento').addEventListener('submit', function(e) {
    e.preventDefault();
    dadosSaude.medicamentos.push({
        id: novoId(), nome: $s('medNome').value.trim(), dose: $s('medDose').value.trim(),
        horarios: $s('medHorarios').value.trim(),
        estoque: $s('medEstoque').value === '' ? '' : Number($s('medEstoque').value),
        porDia: Number($s('medPorDia').value) || 0,
        validade: $s('medValidade').value, obs: $s('medObs').value.trim()
    });
    salvarSaude(); renderTudoS(); e.target.reset(); fecharCaixaS('caixaFormMedicamento');
    nrskToast('Medicamento cadastrado.', 'sucesso');
});
$s('formConsulta').addEventListener('submit', function(e) {
    e.preventDefault();
    dadosSaude.consultas.push({
        id: novoId(), tipo: $s('conTipo').value, descricao: $s('conDesc').value.trim(),
        data: $s('conData').value, hora: $s('conHora').value, local: $s('conLocal').value.trim(),
        feita: false, resultado: ''
    });
    salvarSaude(); renderTudoS(); e.target.reset(); $s('conData').value = hojeISO(); fecharCaixaS('caixaFormConsulta');
    nrskToast('Consulta/exame agendado.', 'sucesso');
});
$s('formRegistro').addEventListener('submit', function(e) {
    e.preventDefault();
    dadosSaude.registros.push({
        id: novoId(), tipo: $s('regTipo').value, valor: $s('regValor').value.trim(),
        data: $s('regData').value || hojeISO(), obs: $s('regObs').value.trim()
    });
    salvarSaude(); renderTudoS(); e.target.reset(); $s('regData').value = hojeISO(); fecharCaixaS('caixaFormRegistro');
    nrskToast('Registro salvo.', 'sucesso');
});
$s('formKitBolsa').addEventListener('submit', function(e) {
    e.preventDefault();
    dadosSaude.kits.push({
        id: novoId(), nome: $s('bolsaNome').value.trim(), tipo: $s('bolsaTipo').value,
        local: $s('bolsaLocal').value.trim()
    });
    salvarSaude(); renderTudoS(); e.target.reset(); fecharCaixaS('caixaFormKit');
    nrskToast('Kit cadastrado. Agora adicione os itens dentro dele.', 'sucesso');
});

$s('btnExportarSaude').addEventListener('click', exportarBackupSaude);
$s('btnImportarSaude').addEventListener('click', function() { $s('importSaudeFile').click(); });
$s('importSaudeFile').addEventListener('change', function(e) { importarBackupSaude(e, renderTudoS); });

$s('conData').value = hojeISO();
$s('regData').value = hojeISO();
renderTudoS();


// ---------- Ficha de emergência ----------
const CAMPOS_FICHA = [
    ['nome', 'Nome completo'], ['nascimento', 'Data de nascimento'], ['sangue', 'Tipo sanguíneo'],
    ['patologias', 'Patologias / doenças crônicas'], ['alergias', 'Alergias'],
    ['medicacoes', 'Medicações de uso contínuo/controlado'], ['telefones', 'Telefones de emergência'],
    ['familiares', 'Familiares próximos'], ['plano', 'Plano de saúde / SUS'], ['obs', 'Outras informações']
];
function idadeDe(iso) {
    if (!iso) return '';
    const n = new Date(iso + 'T12:00:00'), hoje = new Date();
    let idade = hoje.getFullYear() - n.getFullYear();
    if (hoje.getMonth() < n.getMonth() || (hoje.getMonth() === n.getMonth() && hoje.getDate() < n.getDate())) idade--;
    return idade >= 0 && idade < 130 ? ' (' + idade + ' anos)' : '';
}
function renderFicha() {
    const f = dadosSaude.ficha || {};
    const box = $s('fichaResumo'); box.innerHTML = '';
    const preenchidos = CAMPOS_FICHA.filter(function(c) { return String(f[c[0]] || '').trim() !== ''; });
    if (!preenchidos.length) {
        const p = document.createElement('p'); p.className = 'painel-vazio'; p.style.marginTop = '10px';
        p.textContent = 'Ficha ainda não preenchida. Clique em “Preencher / atualizar” para informar nome, tipo sanguíneo, patologias, alergias, medicações e telefones de emergência.';
        box.appendChild(p);
        return;
    }
    const grade = document.createElement('div'); grade.className = 'ficha-dados';
    preenchidos.forEach(function(c) {
        const valor = c[0] === 'nascimento' ? brDataS(f[c[0]]) + idadeDe(f[c[0]]) : f[c[0]];
        const div = document.createElement('div');
        div.className = 'ficha-campo' + (c[0] === 'sangue' ? ' destaque-sangue' : c[0] === 'alergias' ? ' critico' : c[0] === 'patologias' ? ' atencao' : '');
        div.innerHTML = '<span>' + esc(c[1]) + '</span>' +
            (c[0] === 'sangue' ? '<strong class="ficha-sangue">' + esc(valor) + '</strong>' : '<p>' + esc(valor) + '</p>');
        grade.appendChild(div);
    });
    box.appendChild(grade);
}
function preencherFormFicha() {
    const f = dadosSaude.ficha || {};
    $s('fichaNome').value = f.nome || '';
    $s('fichaNascimento').value = f.nascimento || '';
    $s('fichaSangue').value = f.sangue || '';
    $s('fichaPlano').value = f.plano || '';
    $s('fichaPatologias').value = f.patologias || '';
    $s('fichaAlergias').value = f.alergias || '';
    $s('fichaMedicacoes').value = f.medicacoes || '';
    $s('fichaTelefones').value = f.telefones || '';
    $s('fichaFamiliares').value = f.familiares || '';
    $s('fichaObs').value = f.obs || '';
}
$s('btnEditarFicha').addEventListener('click', function() {
    const caixa = $s('caixaFicha');
    const abrir = !caixa.classList.contains('aberto');
    if (abrir) preencherFormFicha();
    caixa.classList.toggle('aberto', abrir);
    this.setAttribute('aria-expanded', String(abrir));
});
$s('formFicha').addEventListener('submit', function(e) {
    e.preventDefault();
    dadosSaude.ficha = {
        nome: $s('fichaNome').value.trim(), nascimento: $s('fichaNascimento').value,
        sangue: $s('fichaSangue').value, plano: $s('fichaPlano').value.trim(),
        patologias: $s('fichaPatologias').value.trim(), alergias: $s('fichaAlergias').value.trim(),
        medicacoes: $s('fichaMedicacoes').value.trim(), telefones: $s('fichaTelefones').value.trim(),
        familiares: $s('fichaFamiliares').value.trim(), obs: $s('fichaObs').value.trim()
    };
    salvarSaude(); renderTudoS(); fecharCaixaS('caixaFicha');
    nrskToast('Ficha de emergência salva.', 'sucesso');
});
renderFicha();
