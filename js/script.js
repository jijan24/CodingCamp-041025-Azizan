let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let editIndex = null;

const form = document.getElementById("todo-form");
const todoInput = document.getElementById("todo-input");
const dateInput = document.getElementById("date-input");
const todoList = document.getElementById("todo-list");
const filterInput = document.getElementById("filter-input");
const deleteAllBtn = document.getElementById("delete-all");
const sortSelect = document.getElementById("sort-select");

const totalEl = document.getElementById("total");
const completedEl = document.getElementById("completed");
const pendingEl = document.getElementById("pending");
const progressEl = document.getElementById("progress");
const submitBtn = form.querySelector("button");

// 🔹 Save ke localStorage
function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

// 🔹 Ambil daftar hasil filter + sort
function getProcessedTasks() {
  let list = [...tasks];

  // Filter
  const keyword = filterInput.value.toLowerCase();
  if (keyword) {
    list = list.filter(
      (t) =>
        t.text.toLowerCase().includes(keyword) ||
        t.date.toLowerCase().includes(keyword)
    );
  }

  // Sort
  switch (sortSelect.value) {
    case "date-asc":
      list.sort((a, b) => new Date(a.date) - new Date(b.date));
      break;
    case "date-desc":
      list.sort((a, b) => new Date(b.date) - new Date(a.date));
      break;
    case "status-pending":
      list.sort((a, b) => (a.status === "pending" && b.status !== "pending" ? -1 : 1));
      break;
    case "status-done":
      list.sort((a, b) => (a.status === "done" && b.status !== "done" ? -1 : 1));
      break;
  }

  return list;
}

// 🔹 Render
function renderTasks() {
  const list = getProcessedTasks();
  todoList.innerHTML = "";

  if (list.length === 0) {
    todoList.innerHTML = `<tr><td colspan="4" style="text-align:center;">No tasks found</td></tr>`;
    updateSummary();
    return;
  }

  const today = new Date().setHours(0, 0, 0, 0); // tanggal hari ini tanpa jam

  list.forEach((task, index) => {
    const taskDate = new Date(task.date).setHours(0, 0, 0, 0);
    const isOverdue = task.status === "pending" && taskDate < today;

    const row = document.createElement("tr");
    if (isOverdue) row.classList.add("overdue");

    row.innerHTML = `
      <td>${task.text}</td>
      <td>${task.date}${isOverdue ? " ⚠️" : ""}</td>
      <td class="${task.status === "done" ? "status-done" : "status-pending"}">
        ${isOverdue ? "Overdue" : task.status}
      </td>
      <td>
        <button onclick="toggleStatus(${index})">✓</button>
        <button onclick="editTask(${index})">✎</button>
        <button class="delete" onclick="deleteTask(${index})">X</button>
      </td>
    `;
    todoList.appendChild(row);
  });

  updateSummary();
  saveTasks();
}


// 🔹 Add / Update Task
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = todoInput.value.trim();
  const date = dateInput.value;

  if (!text || !date) {
    alert("Task and Date are required!");
    return;
  }

  if (editIndex === null) {
    tasks.push({ text, date, status: "pending" });
  } else {
    tasks[editIndex].text = text;
    tasks[editIndex].date = date;
    editIndex = null;
    submitBtn.textContent = "+";
  }

  todoInput.value = "";
  dateInput.value = "";
  renderTasks();
});

// 🔹 Toggle Status
function toggleStatus(index) {
  tasks[index].status = tasks[index].status === "pending" ? "done" : "pending";
  renderTasks();
}

// 🔹 Edit
function editTask(index) {
  todoInput.value = tasks[index].text;
  dateInput.value = tasks[index].date;
  editIndex = index;
  submitBtn.textContent = "Update";
}

// 🔹 Delete
function deleteTask(index) {
  tasks.splice(index, 1);
  renderTasks();
}

// 🔹 Delete All
deleteAllBtn.addEventListener("click", () => {
  if (confirm("Delete all tasks?")) {
    tasks = [];
    renderTasks();
  }
});

// 🔹 Event filter & sort (cukup panggil renderTasks)
filterInput.addEventListener("keyup", renderTasks);
sortSelect.addEventListener("change", renderTasks);

// 🔹 Summary
function updateSummary() {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.status === "done").length;
  const pending = total - completed;
  const progress = total > 0 ? Math.round((completed / total) * 100) : 0;

  totalEl.textContent = total;
  completedEl.textContent = completed;
  pendingEl.textContent = pending;
  progressEl.textContent = progress + "%";
}




// 🔹 Initial render
renderTasks();

