'use strict';

/* =========================================================================
   Sistema de Triagem — Associação Marta (frontend)
   Comunica-se SOMENTE com a API (/api). Nunca acessa o banco diretamente.
   ========================================================================= */

const API = '/api';
const TOKEN_KEY = 'am_token';
const INATIVIDADE_MS = 15 * 60 * 1000; // auto-logout após 15 min sem uso

let filtroRisco = 'todos';
let filtroStatus = 'todos';
let casosCache = [];
let inatividadeTimer = null;

/* ---------- Utilidades ---------- */

function $(id) { return document.getElementById(id); }

// Proteção XSS: insere texto via textContent (nunca innerHTML com dado do usuário).
function el(tag, className, texto) {
  const e = document.createElement(tag);
  if (className) e.className = className;
  if (texto != null) e.textContent = texto;
  return e;
}

function getToken() { return sessionStorage.getItem(TOKEN_KEY); }

function toast(msg, tipo) {
  const t = $('toast');
  t.textContent = msg;
  t.className = 'toast show' + (tipo ? ' ' + tipo : '');
  setTimeout(() => { t.className = 'toast'; }, 3200);
}

async function apiFetch(path, options = {}) {
  const headers = Object.assign({ 'Content-Type': 'application/json' }, options.headers || {});
  const token = getToken();
  if (token) headers['Authorization'] = 'Bearer ' + token;

  const resp = await fetch(API + path, Object.assign({}, options, { headers }));

  // Token expirado/invalidado durante a sessão administrativa.
  if (resp.status === 401 && token) {
    doLogout();
    toast('Sessão expirada. Faça login novamente.', 'erro');
    throw new Error('nao-autorizado');
  }
  return resp;
}

/* ---------- Navegação ---------- */

function showTab(tab) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.querySelectorAll('.nav-tab').forEach(b => b.classList.remove('active'));
  $('view-' + tab).classList.add('active');
  $('tab-' + tab).classList.add('active');
}

/* ---------- Formulário (público) ---------- */

function valor(id) { return parseInt($(id).value, 10) || 0; }

async function enviarTriagem() {
  if (!$('f-consent').checked) {
    toast('É necessário aceitar o termo de consentimento (LGPD).', 'erro');
    return;
  }

  const emailRaw = $('f-email').value.trim();
  const payload = {
    nome: $('f-nome').value.trim() || null,
    telefone: $('f-telefone').value.trim() || null,
    email: emailRaw || null,
    descricao: $('f-descricao').value.trim() || null,
    violenciaFisica: valor('f-fisica') > 0,
    ameaca: valor('f-ameaca') > 0,
    conviveAgressor: valor('f-convivio') > 0,
    dependentes: valor('f-dep') > 0,
    dependenciaFinanceira: valor('f-renda') > 0
  };

  const btn = $('btn-enviar');
  btn.disabled = true;
  btn.textContent = 'Enviando...';

  try {
    const resp = await apiFetch('/triagem', { method: 'POST', body: JSON.stringify(payload) });
    if (!resp.ok) {
      toast('Não foi possível enviar. Tente novamente.', 'erro');
      return;
    }
    const dados = await resp.json();
    mostrarResultado(dados.nivelRisco, dados.pontuacao);
  } catch (e) {
    toast('Falha de conexão com o servidor.', 'erro');
  } finally {
    btn.disabled = false;
    btn.textContent = '📤 Enviar formulário com segurança';
  }
}

function mostrarResultado(nivel, pontos) {
  const box = $('result-box');
  box.className = 'result-box ' + nivel;
  box.style.display = 'block';
  $('result-pts').textContent = 'Pontuação: ' + pontos + ' pts';

  let label, title, desc;
  if (nivel === 'alto') {
    label = '🔴 Risco Alto';
    title = 'Atendimento prioritário imediato';
    desc = 'Seu caso foi classificado como urgente. A equipe da Associação Marta será notificada para adotar as medidas protetivas necessárias. Não fique sozinha — entraremos em contato em breve.';
  } else if (nivel === 'medio') {
    label = '🟡 Risco Médio';
    title = 'Atendimento em breve';
    desc = 'Seu caso foi registrado com atenção. Nossa equipe irá analisar sua situação e entrar em contato para oferecer o suporte adequado, seja jurídico, psicológico ou social.';
  } else {
    label = '🟢 Risco Baixo';
    title = 'Caso registrado com sucesso';
    desc = 'Seu formulário foi recebido e registrado. Nossa equipe entrará em contato para acolhimento e orientação. Lembre-se: você pode retornar sempre que precisar.';
  }
  $('result-label').textContent = label;
  $('result-title').textContent = title;
  $('result-desc').textContent = desc;
  box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function resetForm() {
  ['f-nome', 'f-telefone', 'f-email', 'f-descricao'].forEach(id => { $(id).value = ''; });
  ['f-idade', 'f-fisica', 'f-ameaca', 'f-convivio', 'f-recorr', 'f-dep', 'f-renda']
    .forEach(id => { $(id).selectedIndex = 0; });
  $('f-consent').checked = false;
  $('result-box').style.display = 'none';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ---------- Login / sessão administrativa ---------- */

async function doLogin() {
  const email = $('l-user').value.trim();
  const senha = $('l-pass').value;
  const err = $('login-err');
  const btn = $('btn-login');

  if (!email || !senha) {
    err.textContent = '❌ Informe e-mail e senha';
    err.style.display = 'block';
    return;
  }

  btn.disabled = true;
  btn.textContent = 'Entrando...';

  try {
    const resp = await fetch(API + '/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, senha })
    });

    if (resp.status === 429) {
      err.textContent = '❌ Muitas tentativas. Aguarde 1 minuto.';
      err.style.display = 'block';
      return;
    }
    if (!resp.ok) {
      err.textContent = '❌ Credenciais inválidas';
      err.style.display = 'block';
      return;
    }

    const dados = await resp.json();
    sessionStorage.setItem(TOKEN_KEY, dados.token);
    err.style.display = 'none';
    $('l-pass').value = '';
    abrirPainel();
  } catch (e) {
    err.textContent = '❌ Falha de conexão';
    err.style.display = 'block';
  } finally {
    btn.disabled = false;
    btn.textContent = 'Entrar';
  }
}

function abrirPainel() {
  $('login-view').style.display = 'none';
  $('panel-view').classList.add('active');
  $('panel-view').style.display = 'block';
  $('panel-data').textContent = new Date().toLocaleDateString('pt-BR',
    { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' });
  iniciarMonitorInatividade();
  carregarCasos();
}

function doLogout() {
  sessionStorage.removeItem(TOKEN_KEY);
  pararMonitorInatividade();
  $('panel-view').classList.remove('active');
  $('panel-view').style.display = 'none';
  $('login-view').style.display = 'flex';
  $('l-user').value = '';
  $('l-pass').value = '';
  casosCache = [];
}

/* Auto-logout por inatividade (segurança em estações compartilhadas). */
function resetInatividade() {
  if (!getToken()) return;
  clearTimeout(inatividadeTimer);
  inatividadeTimer = setTimeout(() => {
    doLogout();
    toast('Sessão encerrada por inatividade.', 'erro');
  }, INATIVIDADE_MS);
}
function iniciarMonitorInatividade() {
  ['click', 'keydown', 'mousemove', 'scroll'].forEach(ev =>
    document.addEventListener(ev, resetInatividade, { passive: true }));
  resetInatividade();
}
function pararMonitorInatividade() {
  clearTimeout(inatividadeTimer);
  ['click', 'keydown', 'mousemove', 'scroll'].forEach(ev =>
    document.removeEventListener(ev, resetInatividade));
}

/* ---------- Casos (painel) ---------- */

const STATUS_LABEL = { pendente: 'Pendente', em_atendimento: 'Em atendimento', finalizado: 'Finalizado' };

async function carregarCasos() {
  try {
    const resp = await apiFetch('/casos?pageSize=100');
    if (!resp.ok) { toast('Erro ao carregar casos.', 'erro'); return; }
    const dados = await resp.json();
    casosCache = dados.dados || [];
    renderCasos();
  } catch (e) {
    if (e.message !== 'nao-autorizado') toast('Falha ao carregar casos.', 'erro');
  }
}

function iniciais(nome) {
  const partes = (nome || '?').trim().split(/\s+/);
  if (partes.length >= 2) return (partes[0][0] + partes[1][0]).toUpperCase();
  return partes[0].slice(0, 2).toUpperCase();
}

function montarDetalhe(c) {
  const flags = [];
  if (c.violenciaFisica) flags.push('Agressão física');
  if (c.ameaca) flags.push('Ameaça grave');
  if (c.conviveAgressor) flags.push('Convive c/ agressor');
  if (c.dependentes) flags.push('Dependentes');
  if (c.dependenciaFinanceira) flags.push('Dep. financeira');
  let txt = flags.length ? flags.join(' · ') : 'Sem fatores de risco assinalados';
  if (c.telefone) txt += ' · ☎ ' + c.telefone;
  return txt;
}

function renderCasos() {
  // Estatísticas sobre o conjunto completo.
  $('cnt-alto').textContent = casosCache.filter(c => c.nivelRisco === 'alto').length;
  $('cnt-medio').textContent = casosCache.filter(c => c.nivelRisco === 'medio').length;
  $('cnt-baixo').textContent = casosCache.filter(c => c.nivelRisco === 'baixo').length;

  let lista = casosCache.slice();
  if (filtroRisco !== 'todos') lista = lista.filter(c => c.nivelRisco === filtroRisco);
  if (filtroStatus !== 'todos') lista = lista.filter(c => c.status === filtroStatus);

  const container = $('case-list');
  container.textContent = '';

  if (!lista.length) {
    container.appendChild(el('div', 'empty-state', 'Nenhum caso nesta categoria.'));
    return;
  }

  lista.forEach(c => {
    const card = el('div', 'case-card ' + c.nivelRisco);

    card.appendChild(el('div', 'case-avatar', iniciais(c.nome)));

    const info = el('div', 'case-info');
    info.appendChild(el('div', 'case-name', c.nome || 'Anônima'));
    info.appendChild(el('div', 'case-detail', montarDetalhe(c)));
    card.appendChild(info);

    const nivelTxt = c.nivelRisco === 'alto' ? 'Alto' : c.nivelRisco === 'medio' ? 'Médio' : 'Baixo';
    card.appendChild(el('span', 'case-badge badge-' + c.nivelRisco, nivelTxt));
    card.appendChild(el('span', 'case-pts', c.pontuacao + ' pts'));

    // Seletor de status (atualização via API).
    const sel = el('select', 'case-status');
    ['pendente', 'em_atendimento', 'finalizado'].forEach(s => {
      const opt = el('option', null, STATUS_LABEL[s]);
      opt.value = s;
      if (c.status === s) opt.selected = true;
      sel.appendChild(opt);
    });
    sel.addEventListener('change', () => atualizarStatus(c.id, sel.value, c));
    card.appendChild(sel);

    container.appendChild(card);
  });
}

async function atualizarStatus(id, status, caso) {
  try {
    const resp = await apiFetch('/casos/' + encodeURIComponent(id), {
      method: 'PUT',
      body: JSON.stringify({ status })
    });
    if (!resp.ok) { toast('Não foi possível atualizar o status.', 'erro'); return; }
    caso.status = status;
    toast('Status atualizado para "' + STATUS_LABEL[status] + '".', 'ok');
    renderCasos();
  } catch (e) {
    if (e.message !== 'nao-autorizado') toast('Falha ao atualizar status.', 'erro');
  }
}

/* ---------- Filtros ---------- */

function ativarFiltro(container, botao) {
  container.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  botao.classList.add('active');
}

/* ---------- Ligações de eventos (sem inline handlers → CSP estrito) ---------- */

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.nav-tab').forEach(btn =>
    btn.addEventListener('click', () => showTab(btn.dataset.tab)));

  $('btn-enviar').addEventListener('click', enviarTriagem);
  $('btn-reset').addEventListener('click', resetForm);

  $('btn-login').addEventListener('click', doLogin);
  $('l-pass').addEventListener('keydown', e => { if (e.key === 'Enter') doLogin(); });
  $('l-user').addEventListener('keydown', e => { if (e.key === 'Enter') doLogin(); });
  $('btn-logout').addEventListener('click', doLogout);

  $('filtro-risco').querySelectorAll('.filter-btn').forEach(btn =>
    btn.addEventListener('click', () => {
      filtroRisco = btn.dataset.risco;
      ativarFiltro($('filtro-risco'), btn);
      renderCasos();
    }));

  $('filtro-status').querySelectorAll('.filter-btn').forEach(btn =>
    btn.addEventListener('click', () => {
      filtroStatus = btn.dataset.status;
      ativarFiltro($('filtro-status'), btn);
      renderCasos();
    }));
});
