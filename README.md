# TaskFlow Lite

A modern browser-based task management application that helps you stay organized and productive.

![TaskFlow Lite](https://img.shields.io/badge/version-1.0.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)

## 📋 Project Overview

TaskFlow Lite is a lightweight, offline-capable task management application built with vanilla JavaScript. It features a clean, modern interface inspired by popular productivity apps like Microsoft To Do, Todoist, and Notion. All data is stored locally in your browser using localStorage, ensuring your tasks remain private and accessible even without an internet connection.

## ✨ Features

### Core Features
- **Add Tasks** - Create tasks with titles, priority levels, and optional due dates
- **Edit Tasks** - Modify task titles inline with real-time validation
- **Delete Tasks** - Remove tasks with confirmation modals
- **Complete Tasks** - Mark tasks as complete with visual feedback
- **Task Statistics** - View total, completed, pending tasks and completion percentage
- **Search** - Real-time search through task titles
- **Filters** - View all tasks, active tasks, or completed tasks
- **Empty State** - Friendly message when no tasks exist

### Bonus Features
- **Priority Levels** - High, Medium, Low with color-coded badges
- **Sorting Options** - Sort by newest, oldest, priority, or due date
- **Dark Mode** - Toggle between light and dark themes (persisted)
- **Toast Notifications** - Feedback for all user actions
- **Keyboard Shortcuts** - Enter to add tasks, Escape to cancel editing
- **Bulk Delete** - Delete all completed tasks at once
- **Export Tasks** - Download tasks as JSON file
- **Import Tasks** - Upload JSON file to restore tasks
- **Due Dates** - Optional due dates with overdue indicators
- **Responsive Design** - Works perfectly on desktop, tablet, and mobile

## 📁 Folder Structure

```
taskflow-lite/
│
├── index.html              # Main HTML structure
├── app.js                  # Application controller
│
├── styles/
│   ├── main.css           # Primary styles and responsive design
│   └── utilities.css      # Utility classes and helpers
│
├── modules/
│   ├── storage.js         # localStorage operations
│   ├── render.js          # UI rendering functions
│   └── validation.js      # Input validation and sanitization
│
└── README.md              # Project documentation
```

## 🚀 Installation

No installation required! TaskFlow Lite is a static web application that runs entirely in the browser.

### Option 1: Direct File Access
1. Download or clone the repository
2. Open `index.html` in any modern web browser
3. Start managing your tasks!

### Option 2: Local Server (Recommended)
Using Python:
```bash
# Python 3
python -m http.server 8000

# Python 2
python -m SimpleHTTPServer 8000
```

Using Node.js (with http-server):
```bash
npx http-server -p 8000
```

Using PHP:
```bash
php -S localhost:8000
```

Then navigate to `http://localhost:8000` in your browser.

## 💻 How to Run

1. Ensure all files are in the correct directory structure as shown above
2. Open `index.html` in a modern web browser (Chrome, Firefox, Safari, Edge)
3. The application will initialize and load any previously saved tasks from localStorage

## 🏗️ Architecture

TaskFlow Lite follows a modular architecture with clear separation of concerns:

### Module Responsibilities

**storage.js**
- Load/save tasks from localStorage
- CRUD operations for tasks
- Export/import functionality
- Theme persistence

**validation.js**
- Task title validation
- Input sanitization
- Character limit enforcement
- Duplicate detection
- File validation for imports

**render.js**
- Render task cards
- Update statistics
- Manage UI state (modals, toasts, empty states)
- Theme application
- Edit mode handling

**app.js**
- Application initialization
- Event binding
- State management
- Module coordination
- Business logic

### Data Schema

Each task is stored as an object with the following structure:

```javascript
{
    id: string,           // Unique identifier (timestamp + random)
    title: string,        // Task title (sanitized, max 100 chars)
    completed: boolean,   // Completion status
    priority: string,     // 'high', 'medium', or 'low'
    dueDate: string|null, // ISO date string or null
    createdAt: string     // ISO timestamp
}
```

### Technology Stack

- **HTML5** - Semantic markup
- **CSS3** - Modern styling with CSS variables
- **Vanilla JavaScript (ES6+)** - No frameworks or libraries
- **localStorage** - Client-side data persistence

## 🎨 Screenshots

*Note: Screenshots will be added in future updates*

### Light Mode
- [ ] Main interface with task list
- [ ] Add task form
- [ ] Statistics dashboard
- [ ] Dark mode toggle

### Dark Mode
- [ ] Main interface in dark theme
- [ ] Task editing
- [ ] Modal dialogs

## ⌨️ Keyboard Shortcuts

- **Enter** - Add a new task (when input is focused)
- **Escape** - Cancel editing or close modals
- **Tab** - Navigate between interactive elements

## 🔒 Privacy & Security

- All data is stored locally in your browser's localStorage
- No data is sent to any server or external service
- Works completely offline
- Your tasks remain private to your device

## 🌐 Browser Compatibility

TaskFlow Lite supports all modern browsers:
- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Opera (latest)

## 🐛 Error Handling

The application includes comprehensive error handling for:
- Empty input validation
- localStorage unavailability
- Invalid imported JSON files
- Duplicate task IDs
- Unexpected errors with friendly messages

## 📱 Responsive Design

TaskFlow Lite is fully responsive and works on:
- **Desktop** (1200px+) - Full-featured experience
- **Tablet** (768px - 1199px) - Optimized layout
- **Mobile** (< 768px) - Touch-friendly interface

## 🎯 Accessibility Features

- Semantic HTML structure
- ARIA labels and roles
- Keyboard navigation support
- Focus management
- Screen reader friendly
- Good color contrast ratios
- Visible focus states

## 🔧 Future Improvements

Potential features for future versions:
- Task categories/tags
- Subtasks and nested tasks
- Task reminders/notifications
- Drag and drop reordering
- Task templates
- Recurring tasks
- Cloud sync options
- Collaborative features
- Advanced filtering
- Statistics charts
- Undo/redo functionality

## 📝 License

This project is open source and available under the MIT License.

## 👤 Author

Created as a demonstration of modern vanilla JavaScript development practices and modular architecture.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit issues or pull requests.

## 📧 Support

For questions or issues, please open an issue on the project repository.

## 🙏 Acknowledgments

- Design inspiration from Microsoft To Do, Todoist, Linear, and Notion
- Icons using inline SVG for optimal performance
- Color palette based on modern design systems

---

**TaskFlow Lite** - Simplify your task management today!
