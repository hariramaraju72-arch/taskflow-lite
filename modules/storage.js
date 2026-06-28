/**
 * Storage Module
 * Handles all localStorage operations for TaskFlow Lite
 */

const STORAGE_KEY = 'taskflow_tasks';
const THEME_KEY = 'taskflow_theme';

/**
 * Load tasks from localStorage
 * @returns {Array} Array of task objects
 */
export const loadTasks = () => {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        return stored ? JSON.parse(stored) : [];
    } catch (error) {
        console.error('Error loading tasks from localStorage:', error);
        return [];
    }
};

/**
 * Save tasks to localStorage
 * @param {Array} tasks - Array of task objects to save
 * @returns {boolean} Success status
 */
export const saveTasks = (tasks) => {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
        return true;
    } catch (error) {
        console.error('Error saving tasks to localStorage:', error);
        return false;
    }
};

/**
 * Add a new task
 * @param {Object} task - Task object to add
 * @returns {boolean} Success status
 */
export const addTask = (task) => {
    try {
        const tasks = loadTasks();
        tasks.push(task);
        return saveTasks(tasks);
    } catch (error) {
        console.error('Error adding task:', error);
        return false;
    }
};

/**
 * Update an existing task
 * @param {string} taskId - ID of task to update
 * @param {Object} updates - Object containing fields to update
 * @returns {boolean} Success status
 */
export const updateTask = (taskId, updates) => {
    try {
        const tasks = loadTasks();
        const index = tasks.findIndex(task => task.id === taskId);
        
        if (index === -1) {
            console.error('Task not found:', taskId);
            return false;
        }
        
        tasks[index] = { ...tasks[index], ...updates };
        return saveTasks(tasks);
    } catch (error) {
        console.error('Error updating task:', error);
        return false;
    }
};

/**
 * Delete a task
 * @param {string} taskId - ID of task to delete
 * @returns {boolean} Success status
 */
export const deleteTask = (taskId) => {
    try {
        const tasks = loadTasks();
        const filteredTasks = tasks.filter(task => task.id !== taskId);
        return saveTasks(filteredTasks);
    } catch (error) {
        console.error('Error deleting task:', error);
        return false;
    }
};

/**
 * Delete all completed tasks
 * @returns {boolean} Success status
 */
export const deleteCompletedTasks = () => {
    try {
        const tasks = loadTasks();
        const activeTasks = tasks.filter(task => !task.completed);
        return saveTasks(activeTasks);
    } catch (error) {
        console.error('Error deleting completed tasks:', error);
        return false;
    }
};

/**
 * Toggle task completion status
 * @param {string} taskId - ID of task to toggle
 * @returns {boolean} Success status
 */
export const toggleTaskCompletion = (taskId) => {
    try {
        const tasks = loadTasks();
        const task = tasks.find(t => t.id === taskId);
        
        if (!task) {
            console.error('Task not found:', taskId);
            return false;
        }
        
        task.completed = !task.completed;
        return saveTasks(tasks);
    } catch (error) {
        console.error('Error toggling task completion:', error);
        return false;
    }
};

/**
 * Export tasks as JSON file
 * @returns {void}
 */
export const exportTasks = () => {
    try {
        const tasks = loadTasks();
        const dataStr = JSON.stringify(tasks, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = `taskflow-backup-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        URL.revokeObjectURL(url);
    } catch (error) {
        console.error('Error exporting tasks:', error);
        throw new Error('Failed to export tasks');
    }
};

/**
 * Import tasks from JSON file
 * @param {File} file - JSON file to import
 * @returns {Promise<Array>} Imported tasks
 */
export const importTasks = (file) => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        
        reader.onload = (event) => {
            try {
                const importedTasks = JSON.parse(event.target.result);
                
                // Validate that it's an array
                if (!Array.isArray(importedTasks)) {
                    throw new Error('Invalid file format: expected an array of tasks');
                }
                
                // Validate each task has required fields
                const validTasks = importedTasks.filter(task => {
                    return task.id && task.title && typeof task.completed === 'boolean';
                });
                
                if (validTasks.length === 0) {
                    throw new Error('No valid tasks found in file');
                }
                
                // Merge with existing tasks (avoid duplicates by ID)
                const existingTasks = loadTasks();
                const existingIds = new Set(existingTasks.map(t => t.id));
                const newTasks = validTasks.filter(task => !existingIds.has(task.id));
                
                const mergedTasks = [...existingTasks, ...newTasks];
                saveTasks(mergedTasks);
                
                resolve(mergedTasks);
            } catch (error) {
                console.error('Error importing tasks:', error);
                reject(new Error('Failed to import tasks: Invalid JSON format'));
            }
        };
        
        reader.onerror = () => {
            reject(new Error('Failed to read file'));
        };
        
        reader.readAsText(file);
    });
};

/**
 * Load theme preference
 * @returns {string} Theme preference ('light' or 'dark')
 */
export const loadTheme = () => {
    try {
        return localStorage.getItem(THEME_KEY) || 'light';
    } catch (error) {
        console.error('Error loading theme:', error);
        return 'light';
    }
};

/**
 * Save theme preference
 * @param {string} theme - Theme to save ('light' or 'dark')
 * @returns {boolean} Success status
 */
export const saveTheme = (theme) => {
    try {
        localStorage.setItem(THEME_KEY, theme);
        return true;
    } catch (error) {
        console.error('Error saving theme:', error);
        return false;
    }
};

/**
 * Clear all data (for testing/reset purposes)
 * @returns {boolean} Success status
 */
export const clearAllData = () => {
    try {
        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem(THEME_KEY);
        return true;
    } catch (error) {
        console.error('Error clearing data:', error);
        return false;
    }
};
