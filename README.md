# TaskFlow

TaskFlow is a lightweight personal task dashboard for organizing everyday work. Add tasks with a category, due date, and priority; track completion; and keep your task list saved in your browser.

## Features

- Create, edit, and delete tasks, with a confirmation before deletion.
- Set a task category, due date, and priority.
- Toggle tasks between pending and completed.
- Filter the list to show all, pending, or completed tasks.
- View live totals, status counts, and overall task completion.
- Persist tasks in browser Local Storage across refreshes.
- Responsive dashboard layout for desktop, tablet, and mobile.
- Native form validation and accessible dialogs, labels, and status controls.

## Technologies

- HTML5
- CSS3
- Vanilla JavaScript
- Browser Local Storage

## Project structure

```text
TaskFlow/
├── index.html   # Semantic page structure and dialogs
├── style.css    # Dashboard styling and responsive layouts
├── script.js    # Task behavior, rendering, and persistence
├── Screenshots/
│   ├── dashboard.png
│   ├── add-task.png
│   └── delete-confirmation.png
└── README.md    # Project documentation
```

## Run locally

1. Download or clone this project.
2. Open `index.html` in a modern web browser.

No package installation or build step is required. Task data is stored in the browser profile used to open the page.

## Screenshots

### TaskFlow Desktop Dashboard

![TaskFlow Desktop Dashboard](./Screenshots/dashboard.png)

### Add Task Dialog

![Add Task Dialog](./Screenshots/add-task.png)

### Delete Confirmation Dialog

![Delete Confirmation Dialog](./Screenshots/delete-confirmation.png)

## Future improvements

- Add task search and sorting.
- Support export and import of task data.
- Add optional task reminders.
