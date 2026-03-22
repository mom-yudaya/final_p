const input = document.getElementById("taskInput");
const addBtn = document.getElementById("addBtn");
const taskList = document.getElementById("taskList");
const taskCount = document.getElementById("taskCount");
const editBtn = document.getElementById("editBtn");
const trashBtn = document.getElementById("trashBtn");
const importantBtn = document.getElementById("importantBtn");

let tasks = [];
try {
  tasks = JSON.parse(localStorage.getItem("tasks")) || [];
} catch (e) {
  console.warn("LocalStorage not available, using memory only.");
}

let selectedIndex = null;

function saveTasks() {
  try {
    localStorage.setItem("tasks", JSON.stringify(tasks));
  } catch (e) {
    console.warn("LocalStorage not available:", e);
  }
}

function renderTasks() {
  taskList.innerHTML = "";
  tasks.forEach((task, index) => {
    const li = document.createElement("li");
    if (task.completed) li.classList.add("completed");
    if (task.important) li.classList.add("important");
    if (index === selectedIndex) li.classList.add("selected");

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;

    // ✅ Prevent li click from interfering
    checkbox.addEventListener("click", (e) => {
      e.stopPropagation();
    });

    checkbox.addEventListener("change", () => {
      tasks[index].completed = checkbox.checked;
      saveTasks();
      renderTasks();
    });

    const span = document.createElement("span");
    span.textContent = task.text;

    li.addEventListener("click", () => {
      selectedIndex = index;
      renderTasks();
    });

    li.appendChild(checkbox);
    li.appendChild(span);
    taskList.appendChild(li);
  });

  const remaining = tasks.filter(t => !t.completed).length;
  const done = tasks.filter(t => t.completed).length;
  taskCount.textContent = `Remaining: ${remaining} | Done: ${done}`;
}

editBtn.onclick = () => {
  if (selectedIndex !== null) {
    const li = taskList.children[selectedIndex];
    const span = li.querySelector("span");
    const inputEdit = document.createElement("input");
    inputEdit.type = "text";
    inputEdit.value = tasks[selectedIndex].text;
    li.replaceChild(inputEdit, span);

    inputEdit.focus();
    inputEdit.addEventListener("keydown", (e) => {
      if (e.key === "Enter") inputEdit.blur();
    });
    inputEdit.addEventListener("blur", () => {
      const newText = inputEdit.value.trim();
      if (newText) {
        tasks[selectedIndex].text = newText;
        saveTasks();
      }
      renderTasks();
    });
  }
};

trashBtn.onclick = () => {
  if (selectedIndex !== null) {
    tasks.splice(selectedIndex, 1);
    selectedIndex = null;
    saveTasks();
    renderTasks();
  }
};

importantBtn.onclick = () => {
  if (selectedIndex !== null) {
    tasks[selectedIndex].important = !tasks[selectedIndex].important;
    saveTasks();
    renderTasks();
  }
};
addBtn.onclick = () => {
  const text = input.value.trim();
  if (text) {
    tasks.push({ text, completed: false, important: false });
    input.value = "";
    saveTasks();
    renderTasks();
  }
};

input.addEventListener("keydown", e => {
  if (e.key === "Enter") addBtn.click();
});

function showDate() {
  const today = new Date();
  const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  document.getElementById("todayDate").textContent = today.toLocaleDateString(undefined, options);
}
showDate();

renderTasks();