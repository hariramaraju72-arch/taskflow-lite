/**
 * Render Module
 * Handles all UI rendering for TaskFlow Lite
 */

// DOM Elements
let tasksList;
let emptyState;
let totalTasksEl;
let completedTasksEl;
let pendingTasksEl;
let completionRateEl;
let errorMessage;
let charCount;
let toast;
let toastMessage;

/**
 * Initialize render module with DOM elements
 */
export const initRender = () => {
    tasksList = document.getElementById('tasksList');
    emptyState = document.getElementById('emptyState');
    totalTasksEl = document.getElementById('totalTasks');
    completedTasksEl = document.getElementById('completedTasks');
    pendingTasksEl = document.getElementById('pendingTasks');
    completionRateEl = document.getElementById('completionRate');
    errorMessage = document.getElementById('errorMessage');
    charCount = document.getElementById('charCount');
    toast = document.getElementById('toast');
    toastMessage = document.getElementById('toastMessage');
};

/**
 * Render tasks to the DOM
 * @param {Array} tasks - Array of task objects to render
 */
export const renderTasks = (tasks) => {
    if (!tasksList) return;
    
    // Clear existing tasks
    tasksList.innerHTML = '';
    
    // Show/hide empty state
    if (tasks.length === 0) {
        emptyState.classList.add('visible');
        tasksList.classList.add('hidden');
        return;
    }
    
    emptyState.classList.remove('visible');
    tasksList.classList.remove('hidden');
    
    // Render each task
    tasks.forEach(task => {
        const taskCard = createTaskCard(task);
        tasksList.appendChild(taskCard);
    });
};

/**
 * Create a task card element
 * @param {Object} task - Task object
 * @returns {HTMLElement} Task card element
 */
const createTaskCard = (task) => {
    const card = document.createElement('div');
    card.className = `task-card ${task.completed ? 'completed' : ''}`;
    card.dataset.taskId = task.id;
    card.setAttribute('role', 'listitem');
    
    // Checkbox
    const checkbox = document.createElement('div');
    checkbox.className = `task-checkbox ${task.completed ? 'checked' : ''}`;
    checkbox.setAttribute('role', 'checkbox');
    checkbox.setAttribute('aria-checked', task.completed);
    checkbox.setAttribute('tabindex', '0');
    checkbox.setAttribute('aria-label', `Mark "${task.title}" as ${task.completed ? 'incomplete' : 'complete'}`);
    
    // Content
    const content = document.createElement('div');
    content.className = 'task-content';
    
    const title = document.createElement('div');
    title.className = 'task-title';
    title.textContent = task.title;
    
    const meta = document.createElement('div');
    meta.className = 'task-meta';
    
    // Creation date
    const date = document.createElement('span');
    date.className = 'task-date';
    date.textContent = formatDate(task.createdAt);
    
    // Due date
    if (task.dueDate) {
        const dueDate = document.createElement('span');
        dueDate.className = 'task-due-date';
        const isOverdue = isTaskOverdue(task.dueDate, task.completed);
        if (isOverdue) {
            dueDate.classList.add('overdue');
        }
        dueDate.textContent = `Due: ${formatDate(task.dueDate)}`;
        meta.appendChild(dueDate);
    }
    
    meta.appendChild(date);
    
    // Priority badge
    const priorityBadge = document.createElement('span');
    priorityBadge.className = `priority-badge ${task.priority}`;
    priorityBadge.textContent = task.priority;
    meta.appendChild(priorityBadge);
    
    content.appendChild(title);
    content.appendChild(meta);
    
    // Actions
    const actions = document.createElement('div');
    actions.className = 'task-actions';
    
    // Edit button
    const editBtn = document.createElement('button');
    editBtn.className = 'task-action-btn edit';
    editBtn.setAttribute('aria-label', `Edit "${task.title}"`);
    editBtn.innerHTML = `
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18">
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
        </svg>
    `;
    
    // Delete button
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'task-action-btn delete';
    deleteBtn.setAttribute('aria-label', `Delete "${task.title}"`);
    deleteBtn.innerHTML = `
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18">
            <polyline points="3 6 5 6 21 6"></polyline>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
        </svg>
    `;
    
    actions.appendChild(editBtn);
    actions.appendChild(deleteBtn);
    
    card.appendChild(checkbox);
    card.appendChild(content);
    card.appendChild(actions);
    
    return card;
};

/**
 * Render task statistics
 * @param {Array} tasks - Array of task objects
 */
export const renderStatistics = (tasks) => {
    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    const pending = total - completed;
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;
    
    if (totalTasksEl) totalTasksEl.textContent = total;
    if (completedTasksEl) completedTasksEl.textContent = completed;
    if (pendingTasksEl) pendingTasksEl.textContent = pending;
    if (completionRateEl) completionRateEl.textContent = `${completionRate}%`;
};

/**
 * Render filter buttons
 * @param {string} activeFilter - Currently active filter
 */
export const renderFilters = (activeFilter) => {
    const filterButtons = document.querySelectorAll('.filter-btn');
    
    filterButtons.forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.filter === activeFilter) {
            btn.classList.add('active');
        }
    });
};

/**
 * Render empty state
 * @param {boolean} show - Whether to show empty state
 */
export const renderEmptyState = (show) => {
    if (show) {
        emptyState.classList.add('visible');
        tasksList.classList.add('hidden');
    } else {
        emptyState.classList.remove('visible');
        tasksList.classList.remove('hidden');
    }
};

/**
 * Show error message
 * @param {string} message - Error message to display
 */
export const showError = (message) => {
    if (errorMessage) {
        errorMessage.textContent = message;
        errorMessage.classList.add('visible');
        
        // Auto-hide after 3 seconds
        setTimeout(() => {
            errorMessage.classList.remove('visible');
        }, 3000);
    }
};

/**
 * Hide error message
 */
export const hideError = () => {
    if (errorMessage) {
        errorMessage.classList.remove('visible');
    }
};

/**
 * Update character count
 * @param {number} current - Current character count
 * @param {number} max - Maximum allowed characters
 */
export const updateCharCount = (current, max = 100) => {
    if (charCount) {
        charCount.textContent = `${current}/${max}`;
        
        if (current > max) {
            charCount.style.color = 'var(--danger)';
        } else if (current > max * 0.8) {
            charCount.style.color = 'var(--warning)';
        } else {
            charCount.style.color = 'var(--text-secondary)';
        }
    }
};

/**
 * Show toast notification
 * @param {string} message - Toast message to display
 * @param {number} duration - Duration in milliseconds (default: 3000)
 */
export const showToast = (message, duration = 3000) => {
    if (toast && toastMessage) {
        toastMessage.textContent = message;
        toast.classList.add('visible');
        
        setTimeout(() => {
            toast.classList.remove('visible');
        }, duration);
    }
};

/**
 * Show modal
 * @param {string} modalId - ID of modal to show
 */
export const showModal = (modalId) => {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('visible');
        // Focus on first focusable element
        const firstFocusable = modal.querySelector('button');
        if (firstFocusable) {
            firstFocusable.focus();
        }
    }
};

/**
 * Hide modal
 * @param {string} modalId - ID of modal to hide
 */
export const hideModal = (modalId) => {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('visible');
    }
};

/**
 * Enable edit mode for a task
 * @param {string} taskId - ID of task to edit
 * @param {Object} task - Task object
 */
export const enableEditMode = (taskId, task) => {
    const card = document.querySelector(`[data-task-id="${taskId}"]`);
    if (!card) return;
    
    card.classList.add('editing');
    
    const content = card.querySelector('.task-content');
    const title = content.querySelector('.task-title');
    const meta = content.querySelector('.task-meta');
    const actions = card.querySelector('.task-actions');
    
    // Replace title with input
    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'edit-input';
    input.value = task.title;
    input.setAttribute('aria-label', 'Edit task title');
    input.setAttribute('maxlength', '100');
    
    content.innerHTML = '';
    content.appendChild(input);
    
    // Replace actions with save/cancel
    actions.innerHTML = '';
    
    const saveBtn = document.createElement('button');
    saveBtn.className = 'task-action-btn';
    saveBtn.setAttribute('aria-label', 'Save changes');
    saveBtn.innerHTML = `
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18">
            <polyline points="20 6 9 17 4 12"></polyline>
        </svg>
    `;
    
    const cancelBtn = document.createElement('button');
    cancelBtn.className = 'task-action-btn';
    cancelBtn.setAttribute('aria-label', 'Cancel editing');
    cancelBtn.innerHTML = `
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
        </svg>
    `;
    
    actions.appendChild(saveBtn);
    actions.appendChild(cancelBtn);
    
    // Focus input and select text
    input.focus();
    input.select();
    
    return { input, saveBtn, cancelBtn };
};

/**
 * Disable edit mode for a task
 * @param {string} taskId - ID of task
 * @param {Object} task - Updated task object
 */
export const disableEditMode = (taskId, task) => {
    // Re-render the task card
    const card = document.querySelector(`[data-task-id="${taskId}"]`);
    if (card) {
        const newCard = createTaskCard(task);
        card.replaceWith(newCard);
    }
};

/**
 * Apply dark mode theme
 * @param {boolean} isDark - Whether to apply dark mode
 */
export const applyTheme = (isDark) => {
    if (isDark) {
        document.documentElement.setAttribute('data-theme', 'dark');
    } else {
        document.documentElement.removeAttribute('data-theme');
    }
};

/**
 * Format date for display
 * @param {string} dateString - ISO date string
 * @returns {string} Formatted date
 */
const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    
    // Check if it's today
    if (date.toDateString() === now.toDateString()) {
        return 'Today';
    }
    
    // Check if it's yesterday
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    if (date.toDateString() === yesterday.toDateString()) {
        return 'Yesterday';
    }
    
    // Check if it's tomorrow
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    if (date.toDateString() === tomorrow.toDateString()) {
        return 'Tomorrow';
    }
    
    // Otherwise format as date
    const options = { month: 'short', day: 'numeric', year: 'numeric' };
    return date.toLocaleDateString('en-US', options);
};

/**
 * Check if task is overdue
 * @param {string} dueDate - Due date string
 * @param {boolean} completed - Whether task is completed
 * @returns {boolean} True if overdue
 */
const isTaskOverdue = (dueDate, completed) => {
    if (!dueDate || completed) return false;
    
    const due = new Date(dueDate);
    const now = new Date();
    
    due.setHours(0, 0, 0, 0);
    now.setHours(0, 0, 0, 0);
    
    return due < now;
};

/**
 * Update task card in DOM without full re-render
 * @param {string} taskId - ID of task to update
 * @param {Object} updates - Fields to update
 */
export const updateTaskCard = (taskId, updates) => {
    const card = document.querySelector(`[data-task-id="${taskId}"]`);
    if (!card) return;
    
    // Update completed status
    if (typeof updates.completed !== 'undefined') {
        const checkbox = card.querySelector('.task-checkbox');
        if (checkbox) {
            checkbox.classList.toggle('checked', updates.completed);
            checkbox.setAttribute('aria-checked', updates.completed);
        }
        card.classList.toggle('completed', updates.completed);
    }
    
    // Update title
    if (updates.title) {
        const title = card.querySelector('.task-title');
        if (title) {
            title.textContent = updates.title;
        }
    }
    
    // Update priority
    if (updates.priority) {
        const badge = card.querySelector('.priority-badge');
        if (badge) {
            badge.className = `priority-badge ${updates.priority}`;
            badge.textContent = updates.priority;
        }
    }
};
