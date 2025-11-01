// Task class representing a single to‑do item.
// This file is loaded directly in the browser (non‑module), so we expose the class
// via the global `window` object for other scripts to access.

(function () {
  /**
   * Task model.
   * @param {string|number} id - Unique identifier for the task.
   * @param {string} text - Description of the task.
   * @param {boolean} [completed=false] - Completion status.
   */
  class Task {
    constructor(id, text, completed = false) {
      this.id = id;
      this.text = text;
      this.completed = completed;
    }

    /**
     * Toggle the completed state of the task.
     */
    toggle() {
      this.completed = !this.completed;
    }
  }

  // Expose globally
  if (typeof window !== 'undefined') {
    window.Task = Task;
  }

  /**
   * Generate a UUID‑like string for task IDs.
   * Uses the current timestamp and a random component.
   * @returns {string}
   */
  function generateId() {
    // Date.now().toString(36) provides a compact timestamp.
    // Math.random().toString(36).substr(2, 5) adds a short random segment.
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
  }

  /**
   * Load tasks from localStorage.
   * Parses the stored JSON and converts plain objects into Task instances.
   * @returns {Task[]}
   */
  function loadTasks() {
    if (typeof localStorage === 'undefined') {
      // In environments without localStorage (e.g., server‑side rendering), return empty.
      return [];
    }
    const raw = localStorage.getItem('tasks');
    if (!raw) {
      return [];
    }
    try {
      const data = JSON.parse(raw);
      // Ensure we return an array of Task instances.
      if (Array.isArray(data)) {
        return data.map(item => new Task(item.id, item.text, item.completed));
      }
      return [];
    } catch (e) {
      console.error('Failed to parse tasks from localStorage:', e);
      return [];
    }
  }

  /**
   * Save tasks to localStorage.
   * Serializes the array of Task objects to JSON.
   * @param {Task[]} tasks
   */
  function saveTasks(tasks) {
    if (typeof localStorage === 'undefined') {
      return;
    }
    try {
      const json = JSON.stringify(tasks);
      localStorage.setItem('tasks', json);
    } catch (e) {
      console.error('Failed to save tasks to localStorage:', e);
    }
  }

  // ---------------------------------------------------------------------------
  // UI Rendering Functions
  // ---------------------------------------------------------------------------

  /**
   * Clears the task list container and renders tasks that match the filter.
   * @param {Task[]} tasks - Array of Task objects.
   * @param {string} filter - One of 'all', 'active', 'completed'.
   */
  function renderTaskList(tasks, filter) {
    const listEl = document.getElementById('task-list');
    if (!listEl) return;
    // Clear existing content
    listEl.innerHTML = '';

    const filtered = tasks.filter(task => {
      if (filter === 'all') return true;
      if (filter === 'active') return !task.completed;
      if (filter === 'completed') return task.completed;
      return true; // fallback
    });

    filtered.forEach(task => {
      const li = createTaskElement(task);
      listEl.appendChild(li);
    });
  }

  /**
   * Creates a <li> element representing a single task.
   * The markup aligns with the CSS expectations ("text" span and "actions" container).
   * @param {Task} task
   * @returns {HTMLLIElement}
   */
  function createTaskElement(task) {
    const li = document.createElement('li');
    li.className = 'task-item';
    li.dataset.id = task.id;
    if (task.completed) li.classList.add('completed');

    // Checkbox for completion toggle
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'toggle';
    checkbox.checked = !!task.completed;
    checkbox.addEventListener('change', () => {
      if (typeof window.toggleTask === 'function') {
        window.toggleTask(task.id);
      }
    });

    // Span for task text (matches CSS class "text")
    const textSpan = document.createElement('span');
    textSpan.className = 'text';
    textSpan.textContent = task.text;

    // Action buttons container
    const actionsDiv = document.createElement('div');
    actionsDiv.className = 'actions';

    // Edit button
    const editBtn = document.createElement('button');
    editBtn.className = 'edit-btn';
    editBtn.setAttribute('aria-label', 'Edit task');
    editBtn.innerHTML = '✎'; // placeholder; replace with SVG if desired
    editBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (typeof window.editTask === 'function') {
        window.editTask(task.id);
      }
    });

    // Delete button
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'delete-btn';
    deleteBtn.setAttribute('aria-label', 'Delete task');
    deleteBtn.innerHTML = '✖'; // placeholder; replace with SVG if desired
    deleteBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (typeof window.deleteTask === 'function') {
        window.deleteTask(task.id);
      }
    });

    actionsDiv.appendChild(editBtn);
    actionsDiv.appendChild(deleteBtn);

    // Assemble the li
    li.appendChild(checkbox);
    li.appendChild(textSpan);
    li.appendChild(actionsDiv);

    return li;
  }

  /**
   * Updates the task count display (items left).
   * @param {Task[]} tasks
   */
  function updateTaskCount(tasks) {
    const countEl = document.getElementById('task-count');
    if (!countEl) return;
    const activeCount = tasks.reduce((cnt, t) => cnt + (t.completed ? 0 : 1), 0);
    countEl.textContent = `${activeCount} items left`;
  }

  // Expose utility functions globally for the UI and event handlers.
  if (typeof window !== 'undefined') {
    window.generateId = generateId;
    window.loadTasks = loadTasks;
    window.saveTasks = saveTasks;
    // Export UI helpers
    window.renderTaskList = renderTaskList;
    window.createTaskElement = createTaskElement;
    window.updateTaskCount = updateTaskCount;
  }
})();
