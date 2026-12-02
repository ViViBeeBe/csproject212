const inputField = document.getElementById("userInput");
const descriptionField = document.getElementById("taskDescription");
const dueDateField = document.getElementById("taskDueDate");
const priorityField = document.getElementById("taskPriority");
const addButton = document.getElementById("addButton");
const cancelEditButton = document.getElementById("cancelEditButton");
const formHeading = document.getElementById("formHeading");

const outputList = document.getElementById("TaskList");
const searchInput = document.getElementById("searchInput");
const sortSelect = document.getElementById("sortSelect");

const totalTasksCount = document.getElementById("totalTasksCount");
const completedTasksCount = document.getElementById("completedTasksCount");
const pendingTasksCount = document.getElementById("pendingTasksCount");

const PRIORITY_WEIGHT = {
    High: 3,
    Medium: 2,
    Low: 1
};

let tasks = [];
let editingTaskId = null;
function saveTasks() {
    localStorage.setItem("taskManagerTasks", JSON.stringify(tasks));
}

function loadTasks() {
    const savedTasks = localStorage.getItem("taskManagerTasks");
    if (savedTasks) {
        tasks = JSON.parse(savedTasks);
    }
}

function formatDueDate(dateStr) {
    if (!dateStr) return "";
    const parts = dateStr.split("-");
    if (parts.length !== 3) return dateStr;
    const [year, month, day] = parts.map(Number);
    const date = new Date(year, month - 1, day);
    return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric"
    });
}

function resetForm() {
    inputField.value = "";
    descriptionField.value = "";
    dueDateField.value = "";
    priorityField.value = "Low";
    editingTaskId = null;
    formHeading.textContent = "Add New Task";
    addButton.textContent = "+ Add Task";
    cancelEditButton.style.display = "none";
}

function startEditingTask(taskId) {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    editingTaskId = task.id;
    inputField.value = task.title;
    descriptionField.value = task.description;
    dueDateField.value = task.dueDate;
    priorityField.value = task.priority;

    formHeading.textContent = "Edit Task";
    addButton.textContent = "Save Task";
    cancelEditButton.style.display = "inline-block";
    inputField.focus();
}

function updateStatistics() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const pending = total - completed;

    totalTasksCount.textContent = total;
    completedTasksCount.textContent = completed;
    pendingTasksCount.textContent = pending;
}

function getFilteredAndSortedTasks() {
    const query = searchInput.value.trim().toLowerCase();
    const sortBy = sortSelect.value;

    const filtered = tasks.filter(task => {
        if (!query) return true;
        return (
            task.title.toLowerCase().includes(query) ||
            task.description.toLowerCase().includes(query) ||
            task.priority.toLowerCase().includes(query)
        );
    });

    const sorted = [...filtered].sort((a, b) => {
        if (sortBy === "dueDate") {
            if (!a.dueDate && !b.dueDate) return a.createdAt - b.createdAt;
            if (!a.dueDate) return 1;
            if (!b.dueDate) return -1;
            return a.dueDate.localeCompare(b.dueDate);
        }
        if (sortBy === "priority") {
            const diff = (PRIORITY_WEIGHT[b.priority] || 0) - (PRIORITY_WEIGHT[a.priority] || 0);
            return diff !== 0 ? diff : a.createdAt - b.createdAt;
        }
        if (sortBy === "title") {
            return a.title.localeCompare(b.title);
        }
        return a.createdAt - b.createdAt;
    });

    return sorted;
}

function renderTasks() {
    updateStatistics();
    outputList.innerHTML = "";

    const visibleTasks = getFilteredAndSortedTasks();

    if (visibleTasks.length === 0) {
        const emptyItem = document.createElement("li");
        emptyItem.className = "empty-state";
        emptyItem.textContent = tasks.length === 0
            ? "No tasks yet. Add a task to get started."
            : "No matching tasks found.";
        outputList.appendChild(emptyItem);
        return;
    }

    visibleTasks.forEach(task => {
        const newItem = document.createElement("li");
        newItem.className = "task-card";

        const headerRow = document.createElement("div");
        headerRow.className = "task-header";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;
        checkbox.setAttribute("aria-label", `Mark "${task.title}" as completed`);

        const titleSpan = document.createElement("span");
        titleSpan.className = "task-title";
        titleSpan.textContent = task.title;
        if (task.completed) {
            titleSpan.classList.add("completed");
        }

        const priorityBadge = document.createElement("span");
        priorityBadge.className = `priority-badge priority-${task.priority.toLowerCase()}`;
        priorityBadge.textContent = task.priority;

        checkbox.addEventListener("change", function() {
        task.completed = checkbox.checked;
        saveTasks();
        renderTasks();
        });

        headerRow.appendChild(checkbox);
        headerRow.appendChild(titleSpan);
        headerRow.appendChild(priorityBadge);
        newItem.appendChild(headerRow);

        if (task.description) {
            const descP = document.createElement("p");
            descP.className = "task-description";
            descP.textContent = task.description;
            if (task.completed) {
                descP.classList.add("completed");
            }
            newItem.appendChild(descP);
        }

        if (task.dueDate) {
            const dueDiv = document.createElement("div");
            dueDiv.className = "task-meta";
            dueDiv.textContent = `Due: ${formatDueDate(task.dueDate)}`;
            if (task.completed) {
                dueDiv.classList.add("completed");
            }
            newItem.appendChild(dueDiv);
        }

        const footerRow = document.createElement("div");
        footerRow.className = "task-footer";

        const completeButton = document.createElement("button");
        completeButton.type = "button";
        completeButton.className = "btn btn-outline-success btn-sm";
        completeButton.textContent = task.completed ? "Undo Complete" : "Complete";
        completeButton.addEventListener("click", function() {
        task.completed = !task.completed;
        saveTasks();
        renderTasks();
        });

        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.textContent = "Edit";
        editButton.className = "btn btn-primary btn-sm";
        editButton.addEventListener("click", function() {
            startEditingTask(task.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.textContent = "Delete";
        deleteButton.className = "btn btn-danger btn-sm";
        deleteButton.addEventListener("click", function() {
            if (editingTaskId === task.id) {
                resetForm();
            }
            tasks = tasks.filter(t => t.id !== task.id);
            saveTasks();
            renderTasks();
        });

        footerRow.appendChild(completeButton);
        footerRow.appendChild(editButton);
        footerRow.appendChild(deleteButton);
        newItem.appendChild(footerRow);

        outputList.appendChild(newItem);
    });
}

addButton.addEventListener("click", function() {
    const title = inputField.value.trim();
    const description = descriptionField.value.trim();
    const dueDate = dueDateField.value;
    const priority = priorityField.value;

    if (!title) {
        inputField.focus();
        return;
    }

    if (editingTaskId !== null) {
        tasks = tasks.map(task => {
            if (task.id === editingTaskId) {
                return {
                    ...task,
                    title,
                    description,
                    dueDate,
                    priority
                };
            }
            return task;
        });
        resetForm();
    } else {
        tasks.push({
            id: Date.now() + Math.random(),
            title,
            description,
            dueDate,
            priority,
            completed: false,
            createdAt: Date.now()
        });
        resetForm();
    }
    saveTasks();
    renderTasks();
});

cancelEditButton.addEventListener("click", function() {
    resetForm();
});

searchInput.addEventListener("input", function() {
    renderTasks();
});

sortSelect.addEventListener("change", function() {
    renderTasks();
});
loadTasks();
renderTasks();