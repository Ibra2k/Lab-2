
'use strict';

const tasks = [];

// Id counter for tasks
let nextId = 1;


const taskCounterEl = document.getElementById('taskCounter');
const priorityFilter = document.getElementById('priorityFilter');

const listTodo       = document.getElementById('list-todo');
const listInprogress = document.getElementById('list-inprogress');
const listDone       = document.getElementById('list-done');

const countTodo       = document.getElementById('count-todo');
const countInprogress = document.getElementById('count-inprogress');
const countDone       = document.getElementById('count-done');

const modalOverlay = document.getElementById('modalOverlay');
const modalHeading = document.getElementById('modalHeading');
const inputTitle   = document.getElementById('inputTitle');
const inputDesc    = document.getElementById('inputDesc');
const inputPriority = document.getElementById('inputPriority');
const inputDue     = document.getElementById('inputDue');
const btnSave      = document.getElementById('btnSave');
const btnCancel    = document.getElementById('btnCancel');
const modalClose   = document.getElementById('modalClose');

const clearDoneBtn = document.getElementById('clearDoneBtn');

const columnLists = {
  todo:       listTodo,
  inprogress: listInprogress,
  done:       listDone,
};

const columnCounts = {
  todo:       countTodo,
  inprogress: countInprogress,
  done:       countDone,
};

let activeColumn = 'todo';

let editingTaskId = null;


// Helper functions

// find task by id
function findTask(id) {
  return tasks.find(t => t.id === id);
}

function findCardEl(id) {
  return document.querySelector('[data-id="' + id + '"]');
}

// update counter
function updateCounters() {
  // Per-column badge counts
  Object.keys(columnLists).forEach(function (col) {
    const cards = columnLists[col].querySelectorAll('.task-card');
    columnCounts[col].textContent = cards.length;
  });

  const total = tasks.length;
  taskCounterEl.textContent = total === 1 ? '1 task' : total + ' tasks';
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr + 'T00:00:00'); // force local timezone
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

function isOverdue(dateStr) {
  if (!dateStr) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(dateStr + 'T00:00:00');
  return due < today;
}

// Create Task object card

function createTaskCard(taskObj) {
  const li = document.createElement('li');
  li.setAttribute('data-id', taskObj.id);
  li.classList.add('task-card');

  const currentFilter = priorityFilter.value;
  if (currentFilter !== 'all' && taskObj.priority !== currentFilter) {
    li.classList.add('is-hidden');
  }

  const titleSpan = document.createElement('span');
  titleSpan.classList.add('task-title');
  titleSpan.textContent = taskObj.title;
  titleSpan.setAttribute('title', 'Double-click to rename');
  li.appendChild(titleSpan);

  if (taskObj.desc) {
    const descP = document.createElement('p');
    descP.classList.add('task-desc');
    descP.textContent = taskObj.desc;
    li.appendChild(descP);
  }

  const meta = document.createElement('div');
  meta.classList.add('card-meta');

  const badge = document.createElement('span');
  badge.classList.add('priority-badge', taskObj.priority);
  const priorityLabels = {
		high: '🔴 High',
		medium: '🟡 Medium',
		low: '🟢 Low' 
	};

  badge.textContent = priorityLabels[taskObj.priority] || taskObj.priority;
  meta.appendChild(badge);

  if (taskObj.due) {
    const dueSpan = document.createElement('span');
    dueSpan.classList.add('task-due');
    if (isOverdue(taskObj.due)) {
      dueSpan.classList.add('overdue');
    }
    dueSpan.textContent = formatDate(taskObj.due);
    meta.appendChild(dueSpan);
  }

  li.appendChild(meta);

  /*  Edit and Delete Buttons*/
  const actions = document.createElement('div');
  actions.classList.add('card-actions');

  const editBtn = document.createElement('button');
  editBtn.classList.add('btn-action', 'edit');
  editBtn.setAttribute('data-action', 'edit');
  editBtn.setAttribute('data-id', taskObj.id);
  editBtn.textContent = 'Edit';
  actions.appendChild(editBtn);

  const deleteBtn = document.createElement('button');
  deleteBtn.classList.add('btn-action', 'delete');
  deleteBtn.setAttribute('data-action', 'delete');
  deleteBtn.setAttribute('data-id', taskObj.id);
  deleteBtn.textContent = 'Delete';
  actions.appendChild(deleteBtn);

  li.appendChild(actions);

  return li;
}



// Append a new task
function addTask(columnId, taskObj) {
  taskObj.id     = nextId++;
  taskObj.column = columnId;

  tasks.push(taskObj);

  const card = createTaskCard(taskObj);
  columnLists[columnId].appendChild(card);

  updateCounters();
}


// Delete Card
function deleteTask(taskId) {
  const card = findCardEl(taskId);
  if (!card) return;

  card.classList.add('fade-out');

  card.addEventListener('animationend', function () {
    card.remove();

    const idx = tasks.findIndex(t => t.id === taskId);
    if (idx !== -1) tasks.splice(idx, 1);

    updateCounters();
  }, { once: true }); 
}


// Edit Card Button
function editTask(taskId) {
  const task = findTask(taskId);
  if (!task) return;

  editingTaskId = taskId;

  modalHeading.textContent = 'Edit Task';

  inputTitle.value    = task.title;
  inputDesc.value     = task.desc;
  inputPriority.value = task.priority;
  inputDue.value      = task.due;

  openModal();
}


// Update each card
function updateTask(taskId, updatedData) {
  const task = findTask(taskId);
  if (!task) return;

  // new values into the task object
  task.title = updatedData.title;
  task.desc = updatedData.desc;
  task.priority = updatedData.priority;
  task.due = updatedData.due;

  // replace old
  const oldCard = findCardEl(taskId);
  if (!oldCard) return;

  const newCard = createTaskCard(task);
  oldCard.replaceWith(newCard);

  updateCounters();
}


// Modal 
function openModal() {
  modalOverlay.classList.remove('is-hidden');
  inputTitle.focus();
}

function closeModal() {
  modalOverlay.classList.add('is-hidden');
  editingTaskId = null;

  // Default form
  inputTitle.value = '';
  inputDesc.value = '';
  inputPriority.value = 'medium';
  inputDue.value = '';
  modalHeading.textContent = 'New Task';
}

// Create a new card object
function readFormValues() {
  return {
    title: inputTitle.value.trim(),
    desc: inputDesc.value.trim(),
    priority: inputPriority.value,
    due: inputDue.value,
  };
}


// Inline Editiing

function activateInlineEdit(titleSpan, taskId) {
  // if editing -> skip
  if (titleSpan.querySelector('input')) return;

  const currentText = titleSpan.textContent;

  const input = document.createElement('input');
  input.classList.add('title-edit-input');
  input.setAttribute('type', 'text');
  input.setAttribute('maxlength', '80');
  input.value = currentText;

  // Swap span text for the input
  titleSpan.textContent = '';
  titleSpan.appendChild(input);
  input.focus();
  input.select();

  // Update task data and DOM
  function commitEdit() {
    const newTitle = input.value.trim();
    const task = findTask(taskId);
    if (!task) return;

    task.title = newTitle || currentText; 

    titleSpan.textContent = task.title;
  }

  // Listen for Enter
  input.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      commitEdit();
    }
    if (e.key === 'Escape') {
      titleSpan.textContent = currentText;
    }
  });

  // blur function
  input.addEventListener('blur', commitEdit, { once: true });
}


// Delegation
function attachColumnListeners(listEl) {
  listEl.addEventListener('click', function (event) {
    const action = event.target.getAttribute('data-action');
    const idStr  = event.target.getAttribute('data-id');

    // Safety if click isnt on action
    if (!action || !idStr) return;

    const taskId = parseInt(idStr, 10);

    if (action === 'delete') { deleteTask(taskId); }
    if (action === 'edit')   { editTask(taskId);   }
  });

  listEl.addEventListener('dblclick', function (event) {
    const titleSpan = event.target.closest('.task-title');
    if (!titleSpan) return;

    const card   = titleSpan.closest('.task-card');
    if (!card) return;

    const taskId = parseInt(card.getAttribute('data-id'), 10);
    activateInlineEdit(titleSpan, taskId);
  });
}

attachColumnListeners(listTodo);
attachColumnListeners(listInprogress);
attachColumnListeners(listDone);

// Task button
document.querySelectorAll('.btn-add').forEach(function (btn) {
  btn.addEventListener('click', function () {
    activeColumn = btn.getAttribute('data-column');
    editingTaskId = null;
    modalHeading.textContent = 'New Task';
    openModal();
  });
});


// Save button
btnSave.addEventListener('click', function () {
  const data = readFormValues();


  if (!data.title) {
    inputTitle.focus();
    inputTitle.style.borderColor = 'var(--priority-high)';
    setTimeout(function () {
      inputTitle.style.borderColor = '';
    }, 1500);
    return;
  }

  if (editingTaskId !== null) {
    updateTask(editingTaskId, data);
  } else {
    addTask(activeColumn, data);
  }
  closeModal();
});

// Cancel button
btnCancel.addEventListener('click', closeModal);

modalClose.addEventListener('click', closeModal);

modalOverlay.addEventListener('click', function (event) {
  if (event.target === modalOverlay) {
    closeModal();
  }
});

document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape' && !modalOverlay.classList.contains('is-hidden')) {
    closeModal();
  }
});


// Priority Drop down filter

priorityFilter.addEventListener('change', function () {
  const selected = priorityFilter.value; 

  // Get ALL cards across every column
  const allCards = document.querySelectorAll('.task-card');

  allCards.forEach(function (card) {
    const taskId = parseInt(card.getAttribute('data-id'), 10);
    const task   = findTask(taskId);
    if (!task) return;

    // Hide if filter is active and this card's priority doesn't match
    const shouldHide = (selected !== 'all') && (task.priority !== selected);
    card.classList.toggle('is-hidden', shouldHide);
  });
});


// Clear done button and fade

clearDoneBtn.addEventListener('click', function () {
  // Get all task cards in the Done column
  const doneCards = listDone.querySelectorAll('.task-card');
  if (doneCards.length === 0) return;

  doneCards.forEach(function (card, index) {
    setTimeout(function () {
      card.classList.add('fade-out');

      card.addEventListener('animationend', function () {
        const taskId = parseInt(card.getAttribute('data-id'), 10);
        card.remove();

        // Remove from data
        const idx = tasks.findIndex(t => t.id === taskId);
        if (idx !== -1) tasks.splice(idx, 1);

        updateCounters();
      }, { once: true });

    }, index * 100);
  });
});



