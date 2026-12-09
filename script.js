const taskList = document.querySelector('.task-list');
const totalTaskCount = document.querySelector('#total-task-count');
const pendingTaskCount = document.querySelector('#pending-task-count');
const completedTaskCount = document.querySelector('#completed-task-count');
const allTasksNavCount = document.querySelector('#all-task-nav-count');
const pendingTaskNavCount = document.querySelector('#pending-task-nav-count');
const completedTaskNavCount = document.querySelector('#completed-task-nav-count');
const taskListCount = document.querySelector('#task-list-count');
const visibleTaskCount = document.querySelector('#visible-task-count');
const footerTotalTaskCount = document.querySelector('#footer-total-task-count');
const taskFilterLinks = document.querySelectorAll('[data-task-filter]');
const viewAllTasksLink = document.querySelector('.view-all-link');
const taskEmptyState = document.querySelector('#task-empty-state');
const taskDialog = document.querySelector('#task-dialog');
const taskForm = document.querySelector('#task-form');
const taskTitleInput = document.querySelector('#task-title');
const taskCategoryInput = document.querySelector('#task-category');
const taskDueDateInput = document.querySelector('#task-due-date');
const taskPriorityInput = document.querySelector('#task-priority');
const taskDialogTitle = document.querySelector('#task-dialog-title');
const taskDialogDescription = document.querySelector('#task-dialog-description');
const taskDialogSubmit = document.querySelector('#task-dialog-submit');
const openTaskDialogButton = document.querySelector('#open-task-dialog');
const deleteConfirmDialog = document.querySelector('#delete-confirm-dialog');
const deleteConfirmMessage = document.querySelector('#delete-confirm-message');
const cancelDeleteButton = document.querySelector('#cancel-delete-task');
const confirmDeleteButton = document.querySelector('#confirm-delete-task');
const todayDate = document.querySelector('#today-date');
const taskProgress = document.querySelector('#task-progress');
const taskProgressLabel = document.querySelector('#task-progress-label');

function createDateOffset(offset) {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + offset);
  const year = String(date.getFullYear()).padStart(4, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// This array is the single source of truth for task details and completion status.
const tasks = [
  { id: 'task-1', title: 'Finish homepage wireframes', category: 'design', dueDate: createDateOffset(0), priority: 'Medium', status: 'Pending' },
  { id: 'task-2', title: 'Review project proposal', category: 'work', dueDate: createDateOffset(0), priority: 'Medium', status: 'Pending' },
  { id: 'task-3', title: 'Buy groceries for the week', category: 'personal', dueDate: createDateOffset(0), priority: 'Medium', status: 'Pending' },
  { id: 'task-4', title: 'Morning meditation', category: 'wellness', dueDate: createDateOffset(0), priority: 'Medium', status: 'Completed' },
  { id: 'task-5', title: 'Send weekly update to the team', category: 'work', dueDate: createDateOffset(0), priority: 'Medium', status: 'Pending' },
  { id: 'task-6', title: 'Fix login form validation', category: 'coding', dueDate: createDateOffset(1), priority: 'High', status: 'Pending' },
  { id: 'task-7', title: 'Prepare client presentation', category: 'work', dueDate: createDateOffset(2), priority: 'High', status: 'Pending' },
  { id: 'task-8', title: 'Submit monthly expense report', category: 'work', dueDate: createDateOffset(3), priority: 'Medium', status: 'Pending' },
  { id: 'task-9', title: 'Read chapter 4 of design systems book', category: 'study', dueDate: createDateOffset(0), priority: 'Low', status: 'Completed' },
  { id: 'task-10', title: 'Plan weekend hiking trip', category: 'personal', dueDate: createDateOffset(4), priority: 'Low', status: 'Completed' },
  { id: 'task-11', title: 'Review pull request #42', category: 'coding', dueDate: createDateOffset(0), priority: 'Medium', status: 'Completed' },
  { id: 'task-12', title: 'Schedule dentist appointment', category: 'personal', dueDate: createDateOffset(1), priority: 'Low', status: 'Pending' }
];

let nextTaskId = 1;
let editingTaskId = null;
let dialogReturnFocus = null;
let dialogReturnFocusTaskId = null;
let taskPendingDelete = null;
let deleteDialogReturnFocus = null;
let deleteDialogReturnFocusTaskId = null;
let taskMenuNumber = 0;
let deleteDialogClosing = false;
let currentTaskFilter = 'all';
const taskStorageKey = 'taskflow.tasks.v1';

const categoryClasses = {
  coding: 'category-coding',
  study: 'category-study',
  personal: 'category-personal',
  work: 'category-work',
  design: 'category-design',
  wellness: 'category-wellness'
};

const categoryLabels = {
  coding: 'Coding',
  study: 'Study',
  personal: 'Personal',
  work: 'Work',
  design: 'Design',
  wellness: 'Wellness'
};

const priorityLabels = {
  Low: 'Low',
  Medium: 'Medium',
  High: 'High'
};

function isValidDueDate(value) {
  if (value === '') {
    return true;
  }

  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day;
}

function isValidTask(task) {
  return task !== null &&
    typeof task === 'object' &&
    !Array.isArray(task) &&
    typeof task.id === 'string' &&
    task.id.trim() !== '' &&
    typeof task.title === 'string' &&
    task.title.trim() !== '' &&
    Object.prototype.hasOwnProperty.call(categoryClasses, task.category) &&
    typeof task.dueDate === 'string' &&
    isValidDueDate(task.dueDate) &&
    (task.dueDateLabel === undefined || typeof task.dueDateLabel === 'string') &&
    Object.prototype.hasOwnProperty.call(priorityLabels, task.priority) &&
    (task.status === 'Pending' || task.status === 'Completed');
}

function isValidTaskList(savedTasks) {
  if (!Array.isArray(savedTasks)) {
    return false;
  }

  const taskIds = new Set();
  for (const task of savedTasks) {
    if (!isValidTask(task) || taskIds.has(task.id)) {
      return false;
    }
    taskIds.add(task.id);
  }

  return true;
}

function saveTasksToStorage() {
  try {
    localStorage.setItem(taskStorageKey, JSON.stringify(tasks));
  } catch (error) {
    console.error('TaskFlow could not save tasks to Local Storage.', error);
  }
}

function loadTasksFromStorage() {
  let storedTasks;
  try {
    storedTasks = localStorage.getItem(taskStorageKey);
  } catch (error) {
    console.error('TaskFlow could not read Local Storage; using the default tasks.', error);
    saveTasksToStorage();
    return;
  }

  if (storedTasks === null) {
    saveTasksToStorage();
    return;
  }

  // Keep the default samples unless saved data passes validation.
  try {
    const savedTasks = JSON.parse(storedTasks);
    if (!isValidTaskList(savedTasks)) {
      throw new Error('Saved task data does not match the expected format.');
    }

    savedTasks.forEach((task) => {
      delete task.dueDateLabel;
    });
    tasks.splice(0, tasks.length, ...savedTasks);
  } catch (error) {
    console.error('Saved TaskFlow data is invalid; restoring the default tasks.', error);
    saveTasksToStorage();
  }
}

function createTaskId() {
  let taskId;
  do {
    taskId = `task-${nextTaskId}`;
    nextTaskId += 1;
  } while (tasks.some((task) => task.id === taskId));

  return taskId;
}

loadTasksFromStorage();

function updateTaskCounts() {
  const counts = tasks.reduce((total, task) => {
    total[task.status] += 1;
    return total;
  }, { Pending: 0, Completed: 0 });

  totalTaskCount.textContent = String(tasks.length);
  pendingTaskCount.textContent = String(counts.Pending);
  completedTaskCount.textContent = String(counts.Completed);
  allTasksNavCount.textContent = String(tasks.length);
  pendingTaskNavCount.textContent = String(counts.Pending);
  completedTaskNavCount.textContent = String(counts.Completed);
  footerTotalTaskCount.textContent = String(tasks.length);
  const completionPercentage = tasks.length === 0
    ? 0
    : Math.round((counts.Completed / tasks.length) * 100);
  taskProgress.setAttribute('aria-valuenow', String(completionPercentage));
  taskProgress.firstElementChild.style.width = `${completionPercentage}%`;
  taskProgressLabel.textContent = `${completionPercentage}%`;
}

function taskMatchesCurrentFilter(task) {
  return currentTaskFilter === 'all' ||
    (currentTaskFilter === 'pending' && task.status === 'Pending') ||
    (currentTaskFilter === 'completed' && task.status === 'Completed');
}

function renderTasks() {
  closeTaskMenus();
  const visibleTasks = tasks.filter(taskMatchesCurrentFilter);
  taskList.replaceChildren(...visibleTasks.map(createTaskRow));

  taskListCount.textContent = String(visibleTasks.length);
  visibleTaskCount.textContent = String(visibleTasks.length);
  taskEmptyState.hidden = visibleTasks.length > 0;

  if (visibleTasks.length === 0) {
    taskEmptyState.textContent = currentTaskFilter === 'all'
      ? 'No tasks yet. Add a task to get started.'
      : `No ${currentTaskFilter} tasks to show right now.`;
  }

  updateTaskCounts();
}

todayDate.textContent = new Intl.DateTimeFormat(undefined, {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
  year: 'numeric'
}).format(new Date());

function selectTaskFilter(filter) {
  currentTaskFilter = filter;

  taskFilterLinks.forEach((link) => {
    const isSelected = link.dataset.taskFilter === filter;
    link.classList.toggle('is-active', isSelected);

    if (isSelected) {
      link.setAttribute('aria-current', 'page');
    } else {
      link.removeAttribute('aria-current');
    }
  });

  renderTasks();
}

function closeDeleteConfirmation() {
  if (!deleteConfirmDialog.open || deleteDialogClosing) {
    return;
  }

  deleteDialogClosing = true;
  deleteConfirmDialog.classList.add('is-closing');
}

function formatDueDate(dateValue) {
  const date = new Date(`${dateValue}T00:00:00`);
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  }).format(date);
}

function createDueDateLabel(dateValue) {
  if (!dateValue) {
    return null;
  }

  const dueDate = document.createElement('span');
  dueDate.className = 'due-date';

  const calendarIcon = document.createElement('span');
  calendarIcon.className = 'meta-calendar';
  calendarIcon.setAttribute('aria-hidden', 'true');
  calendarIcon.textContent = '▦';
  dueDate.append(calendarIcon, document.createTextNode(` ${formatDueDate(dateValue)}`));

  return dueDate;
}

function createTaskMeta({ category, dueDate, priority }) {
  const taskMeta = document.createElement('div');
  taskMeta.className = 'task-meta';

  const categoryPill = document.createElement('span');
  categoryPill.className = `category-pill ${categoryClasses[category]}`;
  categoryPill.textContent = categoryLabels[category];
  taskMeta.append(categoryPill);

  const dueDateElement = createDueDateLabel(dueDate);
  if (dueDateElement) {
    taskMeta.append(dueDateElement);
  }

  const priorityPill = document.createElement('span');
  priorityPill.className = `priority-pill priority-${priority.toLowerCase()}`;
  priorityPill.textContent = `${priorityLabels[priority]} priority`;
  taskMeta.append(priorityPill);

  return taskMeta;
}

function createTaskActionsMenu(taskRow) {
  const title = taskRow.querySelector('h3').textContent;
  const moreButton = taskRow.querySelector('.task-menu');
  const actionsMenu = document.createElement('div');

  actionsMenu.className = 'task-actions-menu';
  actionsMenu.id = `task-actions-${++taskMenuNumber}`;
  actionsMenu.hidden = true;
  actionsMenu.setAttribute('role', 'group');
  actionsMenu.setAttribute('aria-label', `Task actions for: ${title}`);

  moreButton.setAttribute('aria-expanded', 'false');
  moreButton.setAttribute('aria-controls', actionsMenu.id);

  const editButton = document.createElement('button');
  editButton.className = 'edit-task-action';
  editButton.type = 'button';
  editButton.textContent = 'Edit';

  const deleteButton = document.createElement('button');
  deleteButton.className = 'delete-task-action';
  deleteButton.type = 'button';
  deleteButton.textContent = 'Delete';

  actionsMenu.append(editButton, deleteButton);
  taskRow.append(actionsMenu);
}

function createTaskRow(task) {
  const taskRow = document.createElement('article');
  taskRow.className = task.status === 'Completed'
    ? 'task-row task-row-completed'
    : 'task-row';
  taskRow.dataset.taskId = task.id;

  const completionButton = document.createElement('button');
  completionButton.className = 'task-check';
  completionButton.type = 'button';
  completionButton.setAttribute(
    'aria-label',
    `Mark "${task.title}" as ${task.status === 'Completed' ? 'pending' : 'completed'}`
  );
  completionButton.setAttribute('aria-pressed', String(task.status === 'Completed'));
  if (task.status === 'Completed') {
    completionButton.classList.add('is-checked');
    completionButton.textContent = '✓';
  }
  taskRow.append(completionButton);

  const taskMain = document.createElement('div');
  taskMain.className = 'task-main';

  const taskTitle = document.createElement('h3');
  taskTitle.textContent = task.title;
  taskMain.append(taskTitle, createTaskMeta(task));
  taskRow.append(taskMain);

  const statusBadge = document.createElement('span');
  statusBadge.className = `status-badge status-${task.status.toLowerCase()}`;
  statusBadge.append(document.createElement('span'), document.createTextNode(task.status));
  taskRow.append(statusBadge);

  const moreButton = document.createElement('button');
  moreButton.className = 'task-menu';
  moreButton.type = 'button';
  moreButton.setAttribute('aria-label', `More options for ${task.title}`);
  moreButton.textContent = '···';
  taskRow.append(moreButton);
  createTaskActionsMenu(taskRow);

  return taskRow;
}

function closeTaskMenus() {
  taskList.querySelectorAll('.task-actions-menu:not([hidden])').forEach((menu) => {
    menu.hidden = true;
    menu.previousElementSibling.setAttribute('aria-expanded', 'false');
    menu.closest('.task-row').classList.remove('task-row-menu-open', 'task-row-menu-open-up');
  });
}

function openEditDialog(taskId) {
  const task = tasks.find((item) => item.id === taskId);
  if (!task) {
    return;
  }

  const taskRow = Array.from(taskList.querySelectorAll('.task-row'))
    .find((row) => row.dataset.taskId === taskId);
  closeTaskMenus();
  editingTaskId = task.id;

  taskForm.reset();
  taskTitleInput.value = task.title;
  taskCategoryInput.value = task.category;
  taskDueDateInput.value = task.dueDate;
  taskPriorityInput.value = task.priority;

  taskDialogTitle.textContent = 'Edit task';
  taskDialogDescription.textContent = 'Update the task details below.';
  taskDialogSubmit.textContent = 'Save Changes';

  dialogReturnFocus = taskRow ? taskRow.querySelector('.task-menu') : null;
  dialogReturnFocusTaskId = task.id;
  taskDialog.showModal();
}

taskFilterLinks.forEach((link) => {
  link.addEventListener('click', (event) => {
    event.preventDefault();
    selectTaskFilter(link.dataset.taskFilter);
  });
});

viewAllTasksLink.addEventListener('click', () => {
  selectTaskFilter('all');
});

selectTaskFilter('all');

openTaskDialogButton.addEventListener('click', () => {
  editingTaskId = null;
  taskForm.reset();
  taskDialogTitle.textContent = 'Add a new task';
  taskDialogDescription.textContent = 'Add a task to your workspace and keep moving forward.';
  taskDialogSubmit.textContent = 'Add Task';
  dialogReturnFocus = openTaskDialogButton;
  dialogReturnFocusTaskId = null;
  taskDialog.showModal();
});

document.querySelector('#cancel-task').addEventListener('click', () => {
  taskDialog.close();
});

cancelDeleteButton.addEventListener('click', () => {
  closeDeleteConfirmation();
});

confirmDeleteButton.addEventListener('click', () => {
  if (deleteDialogClosing) {
    return;
  }

  const taskIndex = tasks.findIndex((task) => task.id === taskPendingDelete);
  if (taskIndex === -1) {
    closeDeleteConfirmation();
    return;
  }

  const visibleRows = Array.from(taskList.querySelectorAll('.task-row')).filter((row) => !row.hidden);
  const deletedRowIndex = visibleRows.findIndex((row) => row.dataset.taskId === taskPendingDelete);
  const focusRow = visibleRows[deletedRowIndex + 1] || visibleRows[deletedRowIndex - 1];
  deleteDialogReturnFocus = null;
  deleteDialogReturnFocusTaskId = focusRow ? focusRow.dataset.taskId : null;
  tasks.splice(taskIndex, 1);
  saveTasksToStorage();
  taskPendingDelete = null;

  renderTasks();
  closeDeleteConfirmation();
});

deleteConfirmDialog.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    event.preventDefault();
    closeDeleteConfirmation();
  }
});

deleteConfirmDialog.addEventListener('animationend', (event) => {
  if (event.target === deleteConfirmDialog && event.animationName === 'confirmation-dialog-exit') {
    deleteConfirmDialog.close();
  }
});

deleteConfirmDialog.addEventListener('close', () => {
  taskPendingDelete = null;
  deleteDialogClosing = false;
  deleteConfirmDialog.classList.remove('is-closing');

  if (deleteDialogReturnFocus && deleteDialogReturnFocus.isConnected) {
    deleteDialogReturnFocus.focus();
  } else if (deleteDialogReturnFocusTaskId) {
    const focusRow = Array.from(taskList.querySelectorAll('.task-row'))
      .find((row) => row.dataset.taskId === deleteDialogReturnFocusTaskId);
    if (focusRow) {
      focusRow.querySelector('.task-menu').focus();
    } else {
      openTaskDialogButton.focus();
    }
  } else {
    openTaskDialogButton.focus();
  }
  deleteDialogReturnFocus = null;
  deleteDialogReturnFocusTaskId = null;
});

taskDialog.addEventListener('close', () => {
  taskForm.reset();
  taskTitleInput.setCustomValidity('');
  taskDialogTitle.textContent = 'Add a new task';
  taskDialogDescription.textContent = 'Add a task to your workspace and keep moving forward.';
  taskDialogSubmit.textContent = 'Add Task';
  editingTaskId = null;

  if (dialogReturnFocus && dialogReturnFocus.isConnected) {
    dialogReturnFocus.focus();
  } else if (dialogReturnFocusTaskId) {
    const focusRow = Array.from(taskList.querySelectorAll('.task-row'))
      .find((row) => row.dataset.taskId === dialogReturnFocusTaskId);
    if (focusRow) {
      focusRow.querySelector('.task-menu').focus();
    }
  }
  dialogReturnFocus = null;
  dialogReturnFocusTaskId = null;
});

taskTitleInput.addEventListener('input', () => {
  taskTitleInput.setCustomValidity('');
});

taskForm.addEventListener('submit', (event) => {
  event.preventDefault();

  const title = taskTitleInput.value.trim();
  if (!title) {
    taskTitleInput.setCustomValidity('Please enter a task title.');
    taskTitleInput.reportValidity();
    return;
  }

  const formData = new FormData(taskForm);
  const details = {
    title,
    category: formData.get('category'),
    dueDate: formData.get('dueDate'),
    priority: formData.get('priority')
  };

  if (editingTaskId) {
    const taskIndex = tasks.findIndex((task) => task.id === editingTaskId);
    if (taskIndex === -1) {
      throw new Error('Cannot save changes because the task no longer exists.');
    }

    const existingTask = tasks[taskIndex];
    tasks[taskIndex] = {
      ...existingTask,
      ...details
    };
    saveTasksToStorage();
    renderTasks();
    taskDialog.close();
    return;
  }

  tasks.unshift({
    id: createTaskId(),
    ...details,
    status: 'Pending'
  });
  saveTasksToStorage();
  renderTasks();
  taskDialog.close();
});

taskList.addEventListener('click', (event) => {
  const clickedElement = event.target instanceof Element ? event.target : null;
  if (!clickedElement) {
    return;
  }

  const moreButton = clickedElement.closest('.task-menu');
  if (moreButton) {
    const taskRow = moreButton.closest('.task-row');
    const actionsMenu = moreButton.nextElementSibling;
    const shouldOpen = actionsMenu.hidden;

    closeTaskMenus();
    if (shouldOpen) {
      actionsMenu.hidden = false;
      moreButton.setAttribute('aria-expanded', 'true');
      taskRow.classList.add('task-row-menu-open');
      if (taskRow === taskList.lastElementChild) {
        taskRow.classList.add('task-row-menu-open-up');
      }
    }
    return;
  }

  const editButton = clickedElement.closest('.edit-task-action');
  if (editButton) {
    openEditDialog(editButton.closest('.task-row').dataset.taskId);
    return;
  }

  const deleteButton = clickedElement.closest('.delete-task-action');
  if (deleteButton) {
    const taskRow = deleteButton.closest('.task-row');
    const moreOptionsButton = taskRow.querySelector('.task-menu');
    const title = taskRow.querySelector('h3').textContent;

    taskPendingDelete = taskRow.dataset.taskId;
    deleteDialogReturnFocus = moreOptionsButton;
    deleteDialogReturnFocusTaskId = null;
    deleteConfirmMessage.textContent = `The task "${title}" will be permanently removed. This action cannot be undone.`;
    closeTaskMenus();
    deleteConfirmDialog.showModal();
    return;
  }

  const completionButton = clickedElement.closest('.task-check');
  if (!completionButton || !taskList.contains(completionButton)) {
    return;
  }

  const taskRow = completionButton.closest('.task-row');
  const task = tasks.find((item) => item.id === taskRow.dataset.taskId);
  if (!task) {
    throw new Error('Cannot change completion status because the task no longer exists.');
  }

  task.status = task.status === 'Completed' ? 'Pending' : 'Completed';
  saveTasksToStorage();
  const remainsVisible = taskMatchesCurrentFilter(task);
  renderTasks();

  if (!remainsVisible) {
    const activeFilterLink = Array.from(taskFilterLinks).find((link) =>
      link.dataset.taskFilter === currentTaskFilter
    );
    if (activeFilterLink) {
      activeFilterLink.focus();
    }
  } else {
    const updatedRow = Array.from(taskList.querySelectorAll('.task-row'))
      .find((row) => row.dataset.taskId === task.id);
    if (updatedRow) {
      updatedRow.querySelector('.task-check').focus();
    }
  }
});

document.addEventListener('click', (event) => {
  if (!taskList.contains(event.target)) {
    closeTaskMenus();
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || taskDialog.open) {
    return;
  }

  const openMenu = taskList.querySelector('.task-actions-menu:not([hidden])');
  if (openMenu) {
    const moreButton = openMenu.previousElementSibling;
    closeTaskMenus();
    moreButton.focus();
  }
});
