/**
 * Validation Module
 * Handles input validation and sanitization for TaskFlow Lite
 */

const MAX_TASK_LENGTH = 100;
const MIN_TASK_LENGTH = 1;

/**
 * Validate task title
 * @param {string} title - Task title to validate
 * @returns {Object} Validation result with isValid and message
 */
export const validateTaskTitle = (title) => {
    // Check if title is empty or only whitespace
    if (!title || title.trim().length === 0) {
        return {
            isValid: false,
            message: 'Task title cannot be empty'
        };
    }
    
    // Check if title is too short after trimming
    if (title.trim().length < MIN_TASK_LENGTH) {
        return {
            isValid: false,
            message: 'Task title is too short'
        };
    }
    
    // Check if title exceeds maximum length
    if (title.length > MAX_TASK_LENGTH) {
        return {
            isValid: false,
            message: `Task title cannot exceed ${MAX_TASK_LENGTH} characters`
        };
    }
    
    // Check if title contains only whitespace characters
    if (/^\s+$/.test(title)) {
        return {
            isValid: false,
            message: 'Task title cannot contain only spaces'
        };
    }
    
    return {
        isValid: true,
        message: ''
    };
};

/**
 * Sanitize task title
 * Removes potentially harmful characters and normalizes whitespace
 * @param {string} title - Task title to sanitize
 * @returns {string} Sanitized title
 */
export const sanitizeTaskTitle = (title) => {
    if (!title) return '';
    
    // Trim leading and trailing whitespace
    let sanitized = title.trim();
    
    // Normalize multiple spaces to single space
    sanitized = sanitized.replace(/\s+/g, ' ');
    
    // Remove potentially dangerous HTML characters (basic XSS prevention)
    sanitized = sanitized
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#x27;');
    
    return sanitized;
};

/**
 * Validate priority value
 * @param {string} priority - Priority value to validate
 * @returns {Object} Validation result with isValid and message
 */
export const validatePriority = (priority) => {
    const validPriorities = ['low', 'medium', 'high'];
    
    if (!priority) {
        return {
            isValid: false,
            message: 'Priority is required'
        };
    }
    
    if (!validPriorities.includes(priority)) {
        return {
            isValid: false,
            message: 'Priority must be low, medium, or high'
        };
    }
    
    return {
        isValid: true,
        message: ''
    };
};

/**
 * Validate due date
 * @param {string} dueDate - Due date string to validate
 * @returns {Object} Validation result with isValid and message
 */
export const validateDueDate = (dueDate) => {
    // Due date is optional
    if (!dueDate || dueDate.trim() === '') {
        return {
            isValid: true,
            message: ''
        };
    }
    
    // Check if it's a valid date format
    const date = new Date(dueDate);
    
    if (isNaN(date.getTime())) {
        return {
            isValid: false,
            message: 'Invalid date format'
        };
    }
    
    return {
        isValid: true,
        message: ''
    };
};

/**
 * Check if a task is overdue
 * @param {string} dueDate - Due date string
 * @param {boolean} completed - Whether task is completed
 * @returns {boolean} True if task is overdue
 */
export const isTaskOverdue = (dueDate, completed) => {
    if (!dueDate || completed) return false;
    
    const due = new Date(dueDate);
    const now = new Date();
    
    // Reset time to compare dates only
    due.setHours(0, 0, 0, 0);
    now.setHours(0, 0, 0, 0);
    
    return due < now;
};

/**
 * Validate complete task object
 * @param {Object} task - Task object to validate
 * @returns {Object} Validation result with isValid and message
 */
export const validateTask = (task) => {
    if (!task || typeof task !== 'object') {
        return {
            isValid: false,
            message: 'Task must be an object'
        };
    }
    
    // Validate title
    const titleValidation = validateTaskTitle(task.title);
    if (!titleValidation.isValid) {
        return titleValidation;
    }
    
    // Validate priority
    const priorityValidation = validatePriority(task.priority);
    if (!priorityValidation.isValid) {
        return priorityValidation;
    }
    
    // Validate due date
    const dueDateValidation = validateDueDate(task.dueDate);
    if (!dueDateValidation.isValid) {
        return dueDateValidation;
    }
    
    // Validate completed status
    if (typeof task.completed !== 'boolean') {
        return {
            isValid: false,
            message: 'Completed status must be a boolean'
        };
    }
    
    return {
        isValid: true,
        message: ''
    };
};

/**
 * Check for duplicate tasks
 * @param {string} title - Task title to check
 * @param {Array} existingTasks - Array of existing tasks
 * @param {string} excludeId - ID to exclude from comparison (for edits)
 * @returns {boolean} True if duplicate exists
 */
export const isDuplicateTask = (title, existingTasks, excludeId = null) => {
    const normalizedTitle = title.trim().toLowerCase();
    
    return existingTasks.some(task => {
        if (excludeId && task.id === excludeId) {
            return false;
        }
        return task.title.trim().toLowerCase() === normalizedTitle;
    });
};

/**
 * Validate task ID format
 * @param {string} id - Task ID to validate
 * @returns {boolean} True if valid
 */
export const validateTaskId = (id) => {
    if (!id || typeof id !== 'string') {
        return false;
    }
    
    // Check if it's a valid UUID or timestamp-based ID
    return id.length > 0 && id.length <= 100;
};

/**
 * Get character count for input
 * @param {string} input - Input string
 * @param {number} max - Maximum allowed characters
 * @returns {Object} Object with current, remaining, and isOverLimit
 */
export const getCharacterCount = (input, max = MAX_TASK_LENGTH) => {
    const current = input ? input.length : 0;
    const remaining = max - current;
    const isOverLimit = current > max;
    
    return {
        current,
        remaining,
        isOverLimit
    };
};

/**
 * Validate file for import
 * @param {File} file - File to validate
 * @returns {Object} Validation result with isValid and message
 */
export const validateImportFile = (file) => {
    if (!file) {
        return {
            isValid: false,
            message: 'No file selected'
        };
    }
    
    // Check file type
    if (file.type !== 'application/json' && !file.name.endsWith('.json')) {
        return {
            isValid: false,
            message: 'File must be a JSON file'
        };
    }
    
    // Check file size (max 5MB)
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
        return {
            isValid: false,
            message: 'File size must be less than 5MB'
        };
    }
    
    return {
        isValid: true,
        message: ''
    };
};

/**
 * Sanitize imported task data
 * @param {Array} tasks - Array of imported tasks
 * @returns {Array} Sanitized tasks
 */
export const sanitizeImportedTasks = (tasks) => {
    if (!Array.isArray(tasks)) return [];
    
    return tasks
        .filter(task => task && typeof task === 'object')
        .map(task => ({
            id: task.id || generateId(),
            title: sanitizeTaskTitle(task.title || ''),
            completed: Boolean(task.completed),
            priority: validatePriority(task.priority).isValid ? task.priority : 'medium',
            dueDate: validateDueDate(task.dueDate).isValid ? task.dueDate : null,
            createdAt: task.createdAt || new Date().toISOString()
        }))
        .filter(task => task.title.length > 0);
};

/**
 * Generate a unique ID
 * @returns {string} Unique ID
 */
function generateId() {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}
