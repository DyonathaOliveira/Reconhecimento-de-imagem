/**
 * TaskFlow — Vanilla JS To-Do App
 * Persistence: localStorage (simulates db.json → { users: [], todos: [] })
 */

// ─── DB ───────────────────────────────────────────────────────────────────────

const DB_KEY = 'taskflow_db';

function getDB() {
  const raw = localStorage.getItem(DB_KEY);
  if (raw) return JSON.parse(raw);
  const initial = { users: [], todos: [] };
  localStorage.setItem(DB_KEY, JSON.stringify(initial));
  return initial;
}

function saveDB(db) {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
}

function getCurrentUser() {
  const raw = localStorage.getItem('currentUser');
  return raw ? JSON.parse(raw) : null;
}

function setCurrentUser(user) {
  localStorage.setItem('currentUser', JSON.stringify(user));
}

function clearCurrentUser() {
  localStorage.removeItem('currentUser');
}

// ─── UI helpers ───────────────────────────────────────────────────────────────

function $(id) { return document.getElementById(id); }

function showError(elId, msg) {
  const el = $(elId);
  if (!el) return;
  el.querySelector('span').textContent = msg;
  el.classList.add('visible');
  // mark previous sibling input/select/textarea
  const prev = el.previousElementSibling;
  const field = prev?.tagName === 'DIV' ? prev.querySelector('input,select,textarea') : prev;
  if (field) field.classList.add('error');
}

function clearError(elId) {
  const el = $(elId);
  if (!el) return;
  el.classList.remove('visible');
  const prev = el.previousElementSibling;
  const field = prev?.tagName === 'DIV' ? prev.querySelector('input,select,textarea') : prev;
  if (field) field.classList.remove('error');
}

function clearAllErrors(...ids) { ids.forEach(clearError); }

function shakeCard(card) {
  card.classList.remove('shake');
  void card.offsetWidth;
  card.classList.add('shake');
}

// ─── Navigation ───────────────────────────────────────────────────────────────

function showLogin() {
  $('login-card').style.display = 'block';
  $('register-card').style.display = 'none';
  $('auth-wrapper').style.display = 'flex';
  $('app-wrapper').style.display = 'none';
  clearAllErrors('login-email-err', 'login-pw-err', 'login-global-err');
  $('login-form').reset();
}

function showRegister() {
  $('register-card').style.display = 'block';
  $('login-card').style.display = 'none';
  $('auth-wrapper').style.display = 'flex';
  $('app-wrapper').style.display = 'none';
  clearAllErrors('reg-name-err', 'reg-email-err', 'reg-pw-err', 'reg-global-err');
  $('reg-success').classList.remove('visible');
  $('register-form').reset();
}

function showApp(user) {
  $('auth-wrapper').style.display = 'none';
  $('app-wrapper').style.display = 'flex';
  $('user-display-name').textContent = user.name;
  $('user-avatar').textContent = user.name.charAt(0).toUpperCase();
  $('header-greeting').textContent = `Olá, ${user.name}! Veja suas tarefas abaixo.`;
  renderTodos();
}

// ─── Auth ─────────────────────────────────────────────────────────────────────

function handleLogin(e) {
  e.preventDefault();
  clearAllErrors('login-email-err', 'login-pw-err', 'login-global-err');

  const email = $('login-email').value.trim();
  const password = $('login-password').value;
  let valid = true;

  if (!email) {
    showError('login-email-err', 'O e-mail é obrigatório.');
    valid = false;
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showError('login-email-err', 'Informe um e-mail válido.');
    valid = false;
  }

  if (!password) {
    showError('login-pw-err', 'A senha é obrigatória.');
    valid = false;
  }

  if (!valid) { shakeCard($('login-card')); return; }

  const db = getDB();
  const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());

  if (!user) {
    showError('login-global-err', 'E-mail não encontrado. Crie uma conta.');
    shakeCard($('login-card'));
    return;
  }
  if (user.password !== password) {
    showError('login-global-err', 'Senha incorreta. Tente novamente.');
    shakeCard($('login-card'));
    return;
  }

  setCurrentUser({ id: user.id, name: user.name, email: user.email });
  showApp({ name: user.name });
}

function handleRegister(e) {
  e.preventDefault();
  clearAllErrors('reg-name-err', 'reg-email-err', 'reg-pw-err', 'reg-global-err');
  $('reg-success').classList.remove('visible');

  const name     = $('reg-name').value.trim();
  const email    = $('reg-email').value.trim();
  const password = $('reg-password').value;
  let valid = true;

  if (!name)     { showError('reg-name-err', 'O nome é obrigatório.'); valid = false; }
  if (!email)    { showError('reg-email-err', 'O e-mail é obrigatório.'); valid = false; }
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showError('reg-email-err', 'Informe um e-mail válido.'); valid = false; }
  if (!password) { showError('reg-pw-err', 'A senha é obrigatória.'); valid = false; }
  else if (password.length < 6) { showError('reg-pw-err', 'Mínimo 6 caracteres.'); valid = false; }

  if (!valid) { shakeCard($('register-card')); return; }

  const db = getDB();
  if (db.users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
    showError('reg-global-err', 'Este e-mail já está cadastrado.');
    shakeCard($('register-card'));
    return;
  }

  const newUser = {
    id: crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(),
    name, email, password,
    createdAt: new Date().toISOString(),
  };
  db.users.push(newUser);
  saveDB(db);

  $('reg-success').classList.add('visible');
  $('register-submit').disabled = true;

  setTimeout(() => {
    setCurrentUser({ id: newUser.id, name: newUser.name, email: newUser.email });
    showApp({ name: newUser.name });
  }, 1400);
}

function handleLogout() {
  clearCurrentUser();
  showLogin();
}

// ─── Password toggle ──────────────────────────────────────────────────────────

function togglePassword(inputId, btnId) {
  const input = $(inputId);
  const isHidden = input.type === 'password';
  input.type = isHidden ? 'text' : 'password';
  $(btnId).style.color = isHidden ? '#38bdf8' : '#64748b';
}

// ─── Todos ────────────────────────────────────────────────────────────────────

let currentFilter = 'all';
let currentType   = 'all';

function getUserTodos() {
  const user = getCurrentUser();
  if (!user) return [];
  const db = getDB();
  // filter by userId (e-mail used as userId for display clarity)
  return db.todos.filter(t => t.userId === user.email);
}

function addTodo(title, type, description) {
  const user = getCurrentUser();
  if (!user) return;
  const db = getDB();
  db.todos.push({
    id: Date.now().toString(),
    userId: user.email,           // filtrado por e-mail do usuário logado
    title: title.trim(),
    type,
    description: description.trim(),
    done: false,
    createdAt: new Date().toISOString(),
  });
  saveDB(db);
}

function completeTodo(id) {
  const db = getDB();
  const todo = db.todos.find(t => t.id === id);
  if (todo) { todo.done = true; saveDB(db); }
}

function deleteTodo(id) {
  const db = getDB();
  db.todos = db.todos.filter(t => t.id !== id);
  saveDB(db);
}

// ─── Render ───────────────────────────────────────────────────────────────────

const TYPE_BADGE = {
  Trabalho: 'badge badge-trabalho',
  Pessoal:  'badge badge-pessoal',
  Estudos:  'badge badge-estudos',
};

const TYPE_ICON = {
  Trabalho: '💼',
  Pessoal:  '🏠',
  Estudos:  '📚',
};

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function updateStats(todos) {
  const done = todos.filter(t => t.done).length;
  $('stat-total').textContent   = todos.length;
  $('stat-done').textContent    = done;
  $('stat-pending').textContent = todos.length - done;
}

function renderTodos() {
  const all = getUserTodos();
  updateStats(all);

  // status filter
  let filtered = all;
  if (currentFilter === 'pending') filtered = all.filter(t => !t.done);
  if (currentFilter === 'done')    filtered = all.filter(t => t.done);

  // type filter
  if (currentType !== 'all') filtered = filtered.filter(t => t.type === currentType);

  // sort: pending first, done last
  filtered = [
    ...filtered.filter(t => !t.done),
    ...filtered.filter(t => t.done),
  ];

  const list  = $('todo-list');
  const empty = $('empty-state');
  list.innerHTML = '';

  if (filtered.length === 0) {
    empty.style.display = 'flex';
    const msgs = {
      all: 'Nenhuma tarefa cadastrada ainda.',
      pending: 'Sem tarefas pendentes. Tudo feito! 🎉',
      done: 'Nenhuma tarefa concluída ainda.',
    };
    $('empty-msg').textContent = msgs[currentFilter] || 'Nenhuma tarefa encontrada.';
    return;
  }

  empty.style.display = 'none';

  filtered.forEach(todo => {
    const card = document.createElement('div');
    card.className = 'task-card' + (todo.done ? ' done' : '');
    card.dataset.id = todo.id;

    const descHtml = todo.description
      ? `<p class="task-desc" style="font-size:13px;color:#64748b;margin-top:6px;line-height:1.5;">${escapeHtml(todo.description)}</p>`
      : '';

    card.innerHTML = `
      <div style="padding:16px 18px;">
        <div style="display:flex;align-items:flex-start;gap:12px;">
          <div style="flex:1;min-width:0;">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
              <span class="${TYPE_BADGE[todo.type] || 'badge badge-trabalho'}">${TYPE_ICON[todo.type] || ''} ${escapeHtml(todo.type)}</span>
              ${todo.done ? '<span style="font-size:11px;color:#34d399;font-weight:600;">✓ Concluída</span>' : ''}
            </div>
            <p class="task-title" style="font-size:15px;font-weight:600;color:#e2e8f0;word-break:break-word;">${escapeHtml(todo.title)}</p>
            ${descHtml}
          </div>
          <div style="display:flex;flex-direction:column;gap:6px;flex-shrink:0;">
            ${!todo.done ? `<button class="btn-complete btn-success" data-id="${todo.id}" title="Marcar como concluída">✓ Concluir</button>` : ''}
            <button class="btn-delete" data-id="${todo.id}" style="background:transparent;border:1px solid rgba(248,113,113,0.2);color:#f87171;font-size:12px;padding:6px 10px;border-radius:7px;cursor:pointer;transition:all .2s;white-space:nowrap;" title="Excluir tarefa">
              🗑 Excluir
            </button>
          </div>
        </div>
      </div>
    `;

    // Concluir
    const btnComplete = card.querySelector('.btn-complete');
    if (btnComplete) {
      btnComplete.addEventListener('click', () => {
        completeTodo(todo.id);
        renderTodos();
      });
    }

    // Excluir
    card.querySelector('.btn-delete').addEventListener('click', () => {
      card.style.opacity = '0';
      card.style.transform = 'translateX(20px)';
      card.style.transition = 'opacity .2s, transform .2s';
      setTimeout(() => { deleteTodo(todo.id); renderTodos(); }, 200);
    });

    // Hover no delete
    card.querySelector('.btn-delete').addEventListener('mouseenter', function() {
      this.style.background = 'rgba(248,113,113,0.1)';
      this.style.borderColor = 'rgba(248,113,113,0.5)';
    });
    card.querySelector('.btn-delete').addEventListener('mouseleave', function() {
      this.style.background = 'transparent';
      this.style.borderColor = 'rgba(248,113,113,0.2)';
    });

    list.appendChild(card);
  });
}

// ─── Add todo ─────────────────────────────────────────────────────────────────

function handleAddTodo(e) {
  e.preventDefault();
  clearError('todo-title-err');
  $('add-todo-err').classList.remove('visible');
  $('todo-title').classList.remove('error');

  const title = $('todo-title').value.trim();
  const type  = $('todo-type').value;
  const desc  = $('todo-desc').value.trim();

  if (!title) {
    showError('todo-title-err', 'O título da tarefa é obrigatório.');
    $('todo-title').focus();
    return;
  }

  addTodo(title, type, desc);
  $('add-todo-form').reset();
  $('todo-type').value = 'Trabalho';
  $('todo-title').focus();
  renderTodos();
}

// ─── Filters ─────────────────────────────────────────────────────────────────

function bindFilters() {
  // status filters
  document.querySelectorAll('[data-filter]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-filter]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentFilter = btn.dataset.filter;
      renderTodos();
    });
  });

  // type filters
  document.querySelectorAll('[data-type]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-type]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentType = btn.dataset.type;
      renderTodos();
    });
  });
}

// ─── Init ─────────────────────────────────────────────────────────────────────

function init() {
  $('go-register').addEventListener('click', showRegister);
  $('go-login').addEventListener('click', showLogin);
  $('logout-btn').addEventListener('click', handleLogout);

  $('login-form').addEventListener('submit', handleLogin);
  $('register-form').addEventListener('submit', handleRegister);

  $('login-toggle-pw').addEventListener('click', () => togglePassword('login-password', 'login-toggle-pw'));
  $('reg-toggle-pw').addEventListener('click',   () => togglePassword('reg-password',   'reg-toggle-pw'));

  $('add-todo-form').addEventListener('submit', handleAddTodo);
  bindFilters();

  const user = getCurrentUser();
  user ? showApp(user) : showLogin();
}

document.addEventListener('DOMContentLoaded', init);
