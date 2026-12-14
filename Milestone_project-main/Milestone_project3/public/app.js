const API = '/api/tasks';
const taskList = document.querySelector('#taskList');
const dialog = document.querySelector('#taskDialog');
const form = document.querySelector('#taskForm');
let tasks = [];
let toastTimer;

const $ = (selector) => document.querySelector(selector);
const escapeHtml = (value = '') => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);

function showToast(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
}

function formatDate(value) {
  if (!value) return '';
  return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(new Date(value));
}

function updateStats(stats) {
  $('#totalStat').textContent = stats.total ?? tasks.length;
  $('#pendingStat').textContent = stats.pending ?? 0;
  $('#progressStat').textContent = stats.inProgress ?? 0;
  $('#completedStat').textContent = stats.completed ?? 0;
  $('#sideCount').textContent = stats.total ?? tasks.length;
}

function renderTasks() {
  if (!tasks.length) {
    taskList.innerHTML = `<div class="empty-state"><div class="empty-icon">✳</div><strong>No tasks here yet</strong><p>Add a task or adjust your filters to see your work.</p><button class="primary-button" id="emptyAddButton">＋ Add your first task</button></div>`;
    $('#emptyAddButton')?.addEventListener('click', () => openDialog());
    return;
  }

  taskList.innerHTML = tasks.map((task) => {
    const statusClass = task.status === 'Completed' ? 'status-completed' : task.status === 'In Progress' ? 'status-progress' : 'status-pending';
    const priorityClass = `priority-${String(task.priority || 'Medium').toLowerCase()}`;
    const due = task.dueDate ? `<span class="due">Due ${escapeHtml(formatDate(task.dueDate))}</span>` : '';
    const description = task.description ? `<div class="task-description">${escapeHtml(task.description)}</div>` : '';
    return `<article class="task-card" data-id="${escapeHtml(task._id)}">
      <button class="check-button ${task.status === 'Completed' ? 'checked' : ''}" data-action="complete" aria-label="${task.status === 'Completed' ? 'Mark incomplete' : 'Mark completed'}">${task.status === 'Completed' ? '✓' : ''}</button>
      <div class="task-main"><div class="task-title">${escapeHtml(task.title)}</div>${description}<div class="task-meta"><span class="badge ${statusClass}">${escapeHtml(task.status)}</span><span class="badge ${priorityClass}">${escapeHtml(task.priority || 'Medium')} priority</span>${due}</div></div>
      <div class="task-actions"><button class="icon-button" data-action="edit" aria-label="Edit task" title="Edit">✎</button><button class="icon-button delete" data-action="delete" aria-label="Delete task" title="Delete">⌫</button></div>
    </article>`;
  }).join('');
}

async function api(path = '', options = {}) {
  const response = await fetch(`${API}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) }
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.errors?.[0] || body.message || 'Something went wrong.');
  return body;
}

async function loadTasks() {
  taskList.innerHTML = '<div class="empty-state"><strong>Loading your tasks…</strong><p>One moment.</p></div>';
  const params = new URLSearchParams();
  const search = $('#searchInput').value.trim();
  const status = $('#statusFilter').value;
  const priority = $('#priorityFilter').value;
  if (search) params.set('search', search);
  if (status) params.set('status', status);
  if (priority) params.set('priority', priority);
  params.set('sort', $('#sortSelect').value);

  try {
    const [list, summary] = await Promise.all([api(`?${params}`), api('/stats')]);
    tasks = list.data || [];
    updateStats(summary.data || {});
    renderTasks();
    $('#listSubtitle').textContent = `${list.count} ${list.count === 1 ? 'task' : 'tasks'} in this view.`;
  } catch (error) {
    taskList.innerHTML = `<div class="error-state"><strong>Couldn’t load tasks</strong><p>${escapeHtml(error.message)}<br>Make sure the API is running, then try again.</p><button class="secondary-button" id="retryButton">Try again</button></div>`;
    $('#retryButton')?.addEventListener('click', loadTasks);
  }
}

function openDialog(task = null) {
  form.reset();
  $('#taskId').value = task?._id || '';
  $('#dialogTitle').textContent = task ? 'Edit task' : 'Create a task';
  $('#saveTaskButton').textContent = task ? 'Save changes' : 'Create task';
  $('#titleInput').value = task?.title || '';
  $('#descriptionInput').value = task?.description || '';
  $('#formStatus').value = task?.status || 'Pending';
  $('#formPriority').value = task?.priority || 'Medium';
  $('#dueDateInput').value = task?.dueDate ? new Date(task.dueDate).toISOString().slice(0, 10) : '';
  dialog.showModal();
  $('#titleInput').focus();
}

$('#newTaskButton').addEventListener('click', () => openDialog());
$('#closeDialog').addEventListener('click', () => dialog.close());
$('#cancelDialog').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const id = $('#taskId').value;
  const payload = {
    title: $('#titleInput').value.trim(),
    description: $('#descriptionInput').value.trim(),
    status: $('#formStatus').value,
    priority: $('#formPriority').value,
    dueDate: $('#dueDateInput').value || null
  };
  try {
    await api(id ? `/${id}` : '', { method: id ? 'PATCH' : 'POST', body: JSON.stringify(payload) });
    dialog.close();
    showToast(id ? 'Task updated.' : 'Task created.');
    await loadTasks();
  } catch (error) { showToast(error.message); }
});

taskList.addEventListener('click', async (event) => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const card = button.closest('[data-id]');
  const task = tasks.find((item) => item._id === card?.dataset.id);
  if (!task) return;
  try {
    if (button.dataset.action === 'edit') return openDialog(task);
    if (button.dataset.action === 'complete') {
      await api(`/${task._id}`, { method: 'PATCH', body: JSON.stringify({ status: task.status === 'Completed' ? 'Pending' : 'Completed' }) });
      showToast(task.status === 'Completed' ? 'Task moved to To do.' : 'Task completed. Nice work!');
    }
    if (button.dataset.action === 'delete') {
      if (!window.confirm(`Delete “${task.title}”?`)) return;
      await api(`/${task._id}`, { method: 'DELETE' });
      showToast('Task deleted.');
    }
    await loadTasks();
  } catch (error) { showToast(error.message); }
});

let searchTimer;
$('#searchInput').addEventListener('input', () => { clearTimeout(searchTimer); searchTimer = setTimeout(loadTasks, 250); });
$('#statusFilter').addEventListener('change', loadTasks);
$('#priorityFilter').addEventListener('change', loadTasks);
$('#sortSelect').addEventListener('change', loadTasks);
$('#clearFilters').addEventListener('click', () => {
  $('#searchInput').value = '';
  $('#statusFilter').value = '';
  $('#priorityFilter').value = '';
  $('#sortSelect').value = 'latest';
  loadTasks();
});
$('#allTasksNav').addEventListener('click', () => {
  $('#statusFilter').value = '';
  loadTasks();
});
document.querySelectorAll('.nav-item[data-status]').forEach((button) => button.addEventListener('click', () => {
  $('#statusFilter').value = button.dataset.status;
  loadTasks();
}));

$('#todayLabel').textContent = new Intl.DateTimeFormat(undefined, { weekday: 'short', month: 'short', day: 'numeric' }).format(new Date());
loadTasks();
