const STORAGE_KEY = "todo-app-tasks";

const form = document.getElementById("todo-form");
const input = document.getElementById("todo-input");
const dueInput = document.getElementById("todo-due");
const priorityInput = document.getElementById("todo-priority");
const list = document.getElementById("todo-list");
const emptyMsg = document.getElementById("empty");
const countEl = document.getElementById("count");
const clearBtn = document.getElementById("clear-completed");
const filterButtons = document.querySelectorAll(".filter");

let todos = loadTodos();
let currentFilter = "all";
let editingId = null;

function loadTodos() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveTodos() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function addTodo(text, due, priority) {
  todos.unshift({
    id: Date.now().toString(),
    text,
    due,
    priority,
    done: false,
  });
  saveTodos();
  render();
}

function toggleTodo(id) {
  const todo = todos.find((t) => t.id === id);
  if (todo) todo.done = !todo.done;
  saveTodos();
  render();
}

function deleteTodo(id) {
  todos = todos.filter((t) => t.id !== id);
  saveTodos();
  render();
}

function updateTodoText(id, text) {
  const todo = todos.find((t) => t.id === id);
  if (todo && text.trim()) todo.text = text.trim();
  editingId = null;
  saveTodos();
  render();
}

function isOverdue(todo) {
  if (!todo.due || todo.done) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return new Date(todo.due) < today;
}

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function visibleTodos() {
  if (currentFilter === "active") return todos.filter((t) => !t.done);
  if (currentFilter === "completed") return todos.filter((t) => t.done);
  return todos;
}

function render() {
  list.innerHTML = "";
  const items = visibleTodos();

  items.forEach((todo) => {
    const li = document.createElement("li");
    li.className = `todo-item ${todo.priority}${todo.done ? " done" : ""}`;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = todo.done;
    checkbox.addEventListener("change", () => toggleTodo(todo.id));

    const body = document.createElement("div");
    body.className = "todo-body";

    if (editingId === todo.id) {
      const editInput = document.createElement("input");
      editInput.type = "text";
      editInput.className = "edit-input";
      editInput.value = todo.text;
      editInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") updateTodoText(todo.id, editInput.value);
        if (e.key === "Escape") {
          editingId = null;
          render();
        }
      });
      editInput.addEventListener("blur", () => updateTodoText(todo.id, editInput.value));
      body.appendChild(editInput);
      setTimeout(() => editInput.focus(), 0);
    } else {
      const text = document.createElement("div");
      text.className = "todo-text";
      text.textContent = todo.text;
      body.appendChild(text);

      const meta = document.createElement("div");
      meta.className = "todo-meta" + (isOverdue(todo) ? " overdue" : "");
      const parts = [`${todo.priority} priority`];
      if (todo.due) parts.push(`${isOverdue(todo) ? "Overdue: " : "Due "}${formatDate(todo.due)}`);
      meta.textContent = parts.join(" · ");
      body.appendChild(meta);
    }

    const editBtn = document.createElement("button");
    editBtn.className = "icon-btn";
    editBtn.textContent = "✏️";
    editBtn.title = "Edit";
    editBtn.addEventListener("click", () => {
      editingId = todo.id;
      render();
    });

    const delBtn = document.createElement("button");
    delBtn.className = "icon-btn delete";
    delBtn.textContent = "🗑️";
    delBtn.title = "Delete";
    delBtn.addEventListener("click", () => deleteTodo(todo.id));

    li.append(checkbox, body, editBtn, delBtn);
    list.appendChild(li);
  });

  emptyMsg.hidden = items.length > 0;
  const remaining = todos.filter((t) => !t.done).length;
  countEl.textContent = `${remaining} task${remaining === 1 ? "" : "s"} left`;
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  addTodo(text, dueInput.value, priorityInput.value);
  form.reset();
  priorityInput.value = "medium";
  input.focus();
});

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    currentFilter = btn.dataset.filter;
    filterButtons.forEach((b) => b.classList.toggle("active", b === btn));
    render();
  });
});

clearBtn.addEventListener("click", () => {
  todos = todos.filter((t) => !t.done);
  saveTodos();
  render();
});

render();
