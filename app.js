/**
 * TaskFlow Lite - Main Application Controller
 * Coordinates all modules and handles application logic
 */

import * as storage from './modules/storage.js';
import * as validation from './modules/validation.js';
import * as render from './modules/render.js';

// Application State
let tasks = [];
let currentFilter = 'all';
let currentSort = 'newest';
let searchQuery = '';
let editingTaskId = null;
let taskToDelete = null;

// DOM Elements
const taskForm = document.getElementById('taskForm');
const taskInput = document.getElementById('taskInput');
const prioritySelect = document.getElementById('prioritySelect');
const dueDateInput = document.getElementById('dueDateInput');
const searchInput = document.getElementById('searchInput');
const sortSelect = document.getElementById('sortSelect');
const filterButtons = document.querySelectorAll('.filter-btn');
const themeToggle = document.getElementById('themeToggle');
const deleteCompletedBtn = document.getElementById('deleteCompletedBtn');
const exportBtn = document.getElementById('exportBtn');
const importBtn = document.getElementById('importBtn');
const importFile = document.getElementById('importFile');

// Modal Elements
const deleteModal = document.getElementById('deleteModal');
const cancelDeleteBtn = document.getElementById('cancelDeleteBtn');
const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
const deleteAllModal = document.getElementById('deleteAllModal');
const cancelDeleteAllBtn = document.getElementById('cancelDeleteAllBtn');
const confirmDeleteAllBtn = document.getElementById('confirmDeleteAllBtn');

/**
 * Initialize the application
 */
const initApp = () => {
    // Initialize render module
    render.initRender();
    
    // Load tasks from storage
    tasks = storage.loadTasks();
    
    // Load and apply theme
    const savedTheme = storage.loadTheme();
    const isDark = savedTheme === 'dark';
    render.applyTheme(isDark);
    
    // Render initial state
    updateUI();
    
    // Bind event listeners
    bindEvents();
    
    console.log('TaskFlow Lite initialized');
};

/**
 * Bind all event listeners
 */
const bindEvents = () => {
    // Task form submission
    taskForm.addEventListener('submit', handleAddTask);
    
    // Task input events
    taskInput.addEventListener('input', handleTaskInput);
    taskInput.addEventListener('keydown', handleTaskKeydown);
    
    // Search input
    searchInput.addEventListener('input', handleSearch);
    
    // Sort select
    sortSelect.addEventListener('change', handleSort);
    
    // Filter buttons
    filterButtons.forEach(btn => {
        btn.addEventListener('click', handleFilter);
    });
    
    // Theme toggle
    themeToggle.addEventListener('click', handleThemeToggle);
    
    // Delete completed button
    deleteCompletedBtn.addEventListener('click', handleDeleteCompleted);
    
    // Export button
    exportBtn.addEventListener('click', handleExport);
    
    // Import button
    importBtn.addEventListener('click', () => importFile.click());
    importFile.addEventListener('change', handleImport);
    
    // Task list event delegation
    const tasksList = document.getElementById('tasksList');
    tasksList.addEventListener('click', handleTaskListClick);
    tasksList.addEventListener('keydown', handleTaskListKeydown);
    
    // Modal events
    cancelDeleteBtn.addEventListener('click', () => render.hideModal('deleteModal'));
    confirmDeleteBtn.addEventListener('click', confirmDeleteTask);
    cancelDeleteAllBtn.addEventListener('click', () => render.hideModal('deleteAllModal'));
    confirmDeleteAllBtn.addEventListener('click', confirmDeleteAllCompleted);
    
    // Close modals on overlay click
    deleteModal.querySelector('.modal-overlay').addEventListener('click', () => render.hideModal('deleteModal'));
    deleteAllModal.querySelector('.modal-overlay').addEventListener('click', () => render.hideModal('deleteAllModal'));
    
    // Close modals on Escape key
    document.addEventListener('keydown', handleGlobalKeydown);
};

/**
 * Handle task form submission
 */
const handleAddTask = (e) => {
    e.preventDefault();
    
    const title = taskInput.value.trim();
    const priority = prioritySelect.value;
    const dueDate = dueDateInput.value || null;
    
    // Validate task title
    const titleValidation = validation.validateTaskTitle(title);
    if (!titleValidation.isValid) {
        render.showError(titleValidation.message);
        return;
    }
    
    // Sanitize title
    const sanitizedTitle = validation.sanitizeTaskTitle(title);
    
    // Create task object
    const task = {
        id: generateTaskId(),
        title: sanitizedTitle,
        completed: false,
        priority: priority,
        dueDate: dueDate,
        createdAt: new Date().toISOString()
    };
    
    // Add task to storage
    const success = storage.addTask(task);
    
    if (success) {
        tasks.push(task);
        updateUI();
        render.showToast('Task added successfully');
        
        // Reset form
        taskInput.value = '';
        prioritySelect.value = 'medium';
        dueDateInput.value = '';
        render.updateCharCount(0);
        render.hideError();
    } else {
        render.showError('Failed to add task. Please try again.');
    }
};

/**
 * Handle task input changes
 */
const handleTaskInput = (e) => {
    const currentLength = e.target.value.length;
    render.updateCharCount(currentLength);
    
    if (currentLength > 0) {
        render.hideError();
    }
};

/**
 * Handle task input keydown
 */
const handleTaskKeydown = (e) => {
    if (e.key === 'Enter') {
        e.preventDefault();
        taskForm.dispatchEvent(new Event('submit'));
    }
};

/**
 * Handle search input
 */
const handleSearch = (e) => {
    searchQuery = e.target.value.toLowerCase().trim();
    updateUI();
};

/**
 * Handle sort change
 */
const handleSort = (e) => {
    currentSort = e.target.value;
    updateUI();
};

/**
 * Handle filter button click
 */
const handleFilter = (e) => {
    const filter = e.target.dataset.filter;
    currentFilter = filter;
    render.renderFilters(filter);
    updateUI();
};

/**
 * Handle theme toggle
 */
const handleThemeToggle = () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const isDark = currentTheme === 'dark';
    const newTheme = isDark ? 'light' : 'dark';
    
    render.applyTheme(!isDark);
    storage.saveTheme(newTheme);
};

/**
 * Handle delete completed tasks
 */
const handleDeleteCompleted = () => {
    const completedCount = tasks.filter(task => task.completed).length;
    
    if (completedCount === 0) {
        render.showToast('No completed tasks to delete');
        return;
    }
    
    render.showModal('deleteAllModal');
};

/**
 * Handle export
 */
const handleExport = () => {
    try {
        storage.exportTasks();
        render.showToast('Tasks exported successfully');
    } catch (error) {
        render.showError('Failed to export tasks');
    }
};

/**
 * Handle import
 */
const handleImport = (e) => {
    const file = e.target.files[0];
    
    if (!file) return;
    
    const fileValidation = validation.validateImportFile(file);
    if (!fileValidation.isValid) {
        render.showError(fileValidation.message);
        return;
    }
    
    storage.importTasks(file)
        .then(importedTasks => {
            tasks = importedTasks;
            updateUI();
            render.showToast('Tasks imported successfully');
            importFile.value = '';
        })
        .catch(error => {
            render.showError(error.message);
        });
};

/**
 * Handle task list click (event delegation)
 */
const handleTaskListClick = (e) => {
    const card = e.target.closest('.task-card');
    if (!card) return;
    
    const taskId = card.dataset.taskId;
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;
    
    // Handle checkbox click
    if (e.target.classList.contains('task-checkbox')) {
        toggleTaskCompletion(taskId);
        return;
    }
    
    // Handle edit button click
    if (e.target.closest('.edit')) {
        startEditTask(taskId);
        return;
    }
    
    // Handle delete button click
    if (e.target.closest('.delete')) {
        taskToDelete = taskId;
        render.showModal('deleteModal');
        return;
    }
    
    // Handle save button click (in edit mode)
    if (e.target.closest('.task-action-btn') && card.classList.contains('editing')) {
        const btn = e.target.closest('.task-action-btn');
        const input = card.querySelector('.edit-input');
        
        if (btn.querySelector('polyline')) {
            // Save button (checkmark)
            saveEditTask(taskId, input.value);
        } else {
            // Cancel button (X)
            cancelEditTask(taskId);
        }
        return;
    }
};

/**
 * Handle task list keydown (for checkbox accessibility)
 */
const handleTaskListKeydown = (e) => {
    if (e.target.classList.contains('task-checkbox') && e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const card = e.target.closest('.task-card');
        if (card) {
            toggleTaskCompletion(card.dataset.taskId);
        }
    }
};

/**
 * Handle global keydown
 */
const handleGlobalKeydown = (e) => {
    // Close modals on Escape
    if (e.key === 'Escape') {
        if (deleteModal.classList.contains('visible')) {
            render.hideModal('deleteModal');
        }
        if (deleteAllModal.classList.contains('visible')) {
            render.hideModal('deleteAllModal');
        }
        
        // Cancel editing
        if (editingTaskId) {
            cancelEditTask(editingTaskId);
        }
    }
};

/**
 * Toggle task completion
 */
const toggleTaskCompletion = (taskId) => {
    const success = storage.toggleTaskCompletion(taskId);
    
    if (success) {
        const task = tasks.find(t => t.id === taskId);
        if (task) {
            task.completed = !task.completed;
            render.updateTaskCard(taskId, { completed: task.completed });
            render.renderStatistics(tasks);
            
            if (task.completed) {
                render.showToast('Task completed');
            }
        }
    }
};

/**
 * Start editing a task
 */
const startEditTask = (taskId) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;
    
    editingTaskId = taskId;
    const { input, saveBtn, cancelBtn } = render.enableEditMode(taskId, task);
    
    // Add event listeners for edit mode
    saveBtn.addEventListener('click', () => saveEditTask(taskId, input.value));
    cancelBtn.addEventListener('click', () => cancelEditTask(taskId));
    input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            saveEditTask(taskId, input.value);
        } else if (e.key === 'Escape') {
            cancelEditTask(taskId);
        }
    });
};

/**
 * Save edited task
 */
const saveEditTask = (taskId, newTitle) => {
    const titleValidation = validation.validateTaskTitle(newTitle);
    
    if (!titleValidation.isValid) {
        render.showError(titleValidation.message);
        return;
    }
    
    const sanitizedTitle = validation.sanitizeTaskTitle(newTitle);
    const success = storage.updateTask(taskId, { title: sanitizedTitle });
    
    if (success) {
        const task = tasks.find(t => t.id === taskId);
        if (task) {
            task.title = sanitizedTitle;
            render.disableEditMode(taskId, task);
            render.showToast('Task updated');
        }
    } else {
        render.showError('Failed to update task');
    }
    
    editingTaskId = null;
};

/**
 * Cancel editing a task
 */
const cancelEditTask = (taskId) => {
    const task = tasks.find(t => t.id === taskId);
    if (task) {
        render.disableEditMode(taskId, task);
    }
    editingTaskId = null;
};

/**
 * Confirm delete task
 */
const confirmDeleteTask = () => {
    if (!taskToDelete) return;
    
    const success = storage.deleteTask(taskToDelete);
    
    if (success) {
        tasks = tasks.filter(t => t.id !== taskToDelete);
        updateUI();
        render.showToast('Task deleted');
    } else {
        render.showError('Failed to delete task');
    }
    
    taskToDelete = null;
    render.hideModal('deleteModal');
};

/**
 * Confirm delete all completed tasks
 */
const confirmDeleteAllCompleted = () => {
    const success = storage.deleteCompletedTasks();
    
    if (success) {
        tasks = tasks.filter(t => !t.completed);
        updateUI();
        render.showToast('Completed tasks deleted');
    } else {
        render.showError('Failed to delete completed tasks');
    }
    
    render.hideModal('deleteAllModal');
};

/**
 * Filter and sort tasks
 */
const getFilteredAndSortedTasks = () => {
    let filteredTasks = [...tasks];
    
    // Apply search filter
    if (searchQuery) {
        filteredTasks = filteredTasks.filter(task => 
            task.title.toLowerCase().includes(searchQuery)
        );
    }
    
    // Apply status filter
    switch (currentFilter) {
        case 'active':
            filteredTasks = filteredTasks.filter(task => !task.completed);
            break;
        case 'completed':
            filteredTasks = filteredTasks.filter(task => task.completed);
            break;
        case 'all':
        default:
            // No filter
            break;
    }
    
    // Apply sorting
    switch (currentSort) {
        case 'newest':
            filteredTasks.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            break;
        case 'oldest':
            filteredTasks.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
            break;
        case 'priority':
            const priorityOrder = { high: 0, medium: 1, low: 2 };
            filteredTasks.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
            break;
        case 'dueDate':
            filteredTasks.sort((a, b) => {
                if (!a.dueDate && !b.dueDate) return 0;
                if (!a.dueDate) return 1;
                if (!b.dueDate) return -1;
                return new Date(a.dueDate) - new Date(b.dueDate);
            });
            break;
        default:
            filteredTasks.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
    
    return filteredTasks;
};

/**
 * Update the UI
 */
const updateUI = () => {
    const filteredTasks = getFilteredAndSortedTasks();
    render.renderTasks(filteredTasks);
    render.renderStatistics(tasks);
    render.renderFilters(currentFilter);
};

/**
 * Generate a unique task ID
 */
const generateTaskId = () => {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

// Initialize app when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    initApp();
}
