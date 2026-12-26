// StudyFlow - simple student planner
// Tasks and study sessions are saved in the browser using localStorage.

let tasks = JSON.parse(localStorage.getItem("studyflowTasks")) || [];
let sessions = JSON.parse(localStorage.getItem("studyflowSessions")) || [];

const taskModal = document.getElementById("taskModal");
const scheduleModal = document.getElementById("scheduleModal");
const taskForm = document.getElementById("taskForm");
const scheduleForm = document.getElementById("scheduleForm");

function saveData() {
  localStorage.setItem("studyflowTasks", JSON.stringify(tasks));
  localStorage.setItem("studyflowSessions", JSON.stringify(sessions));
}

function openTaskModal(task) {
  taskForm.reset();
  document.getElementById("taskId").value = task ? task.id : "";
  document.getElementById("modalTitle").textContent = task ? "Edit task" : "Add a new task";
  if (task) {
    document.getElementById("taskTitle").value = task.title;
    document.getElementById("taskType").value = task.type;
    document.getElementById("taskDate").value = task.date;
    document.getElementById("taskNotes").value = task.notes || "";
  } else {
    document.getElementById("taskDate").value = new Date().toISOString().slice(0,10);
  }
  taskModal.classList.add("show");
}
function closeTaskModal() { taskModal.classList.remove("show"); }
function openScheduleModal() { scheduleForm.reset(); scheduleModal.classList.add("show"); }
function closeScheduleModal() { scheduleModal.classList.remove("show"); }

document.getElementById("addTopBtn").addEventListener("click", () => openTaskModal());
document.getElementById("addPanelBtn").addEventListener("click", () => openTaskModal());
document.getElementById("closeModal").addEventListener("click", closeTaskModal);
document.getElementById("cancelModal").addEventListener("click", closeTaskModal);
document.getElementById("addScheduleBtn").addEventListener("click", openScheduleModal);
document.getElementById("closeSchedule").addEventListener("click", closeScheduleModal);
document.getElementById("cancelSchedule").addEventListener("click", closeScheduleModal);

taskForm.addEventListener("submit", function(event) {
  event.preventDefault();
  const id = document.getElementById("taskId").value;
  const task = {
    id: id || String(Date.now()),
    title: document.getElementById("taskTitle").value.trim(),
    type: document.getElementById("taskType").value,
    date: document.getElementById("taskDate").value,
    notes: document.getElementById("taskNotes").value.trim(),
    completed: false
  };
  if (!task.title) return;
  if (id) {
    const oldTask = tasks.find(item => item.id === id);
    task.completed = oldTask ? oldTask.completed : false;
    tasks = tasks.map(item => item.id === id ? task : item);
  } else {
    tasks.push(task);
  }
  saveData();
  closeTaskModal();
  renderAll();
});

scheduleForm.addEventListener("submit", function(event) {
  event.preventDefault();
  const start = document.getElementById("sessionStart").value;
  const end = document.getElementById("sessionEnd").value;
  if (end <= start) {
    alert("Please choose an end time after the start time.");
    return;
  }
  sessions.push({
    id: String(Date.now()),
    name: document.getElementById("sessionName").value.trim(),
    start: start,
    end: end,
    day: document.getElementById("sessionDay").value
  });
  saveData();
  closeScheduleModal();
  renderSessions();
});

function formatDate(dateString) {
  if (!dateString) return "No date";
  return new Date(dateString + "T00:00:00").toLocaleDateString("en-IN", {day:"numeric",month:"short",year:"numeric"});
}
function dateParts(dateString) {
  const date = new Date(dateString + "T00:00:00");
  return {day: date.getDate(), month: date.toLocaleDateString("en-IN",{month:"short"}).toUpperCase()};
}
function renderTasks() {
  const list = document.getElementById("taskList");
  const empty = document.getElementById("emptyState");
  const search = document.getElementById("searchInput").value.toLowerCase();
  const type = document.getElementById("filterType").value;
  const status = document.getElementById("filterStatus").value;
  const filtered = tasks.filter(task => {
    const matchesText = task.title.toLowerCase().includes(search) || (task.notes || "").toLowerCase().includes(search);
    const matchesType = type === "all" || task.type === type;
    const matchesStatus = status === "all" || (status === "Completed" ? task.completed : !task.completed);
    return matchesText && matchesType && matchesStatus;
  }).sort((a,b) => a.date.localeCompare(b.date));
  list.innerHTML = "";
  empty.style.display = filtered.length ? "none" : "block";
  filtered.forEach(task => {
    const item = document.createElement("div");
    item.className = "task-item" + (task.completed ? " completed" : "");
    const check = document.createElement("input");
    check.type = "checkbox"; check.className = "task-check"; check.checked = task.completed;
    check.addEventListener("change", () => {
      task.completed = check.checked; saveData(); renderAll();
    });
    const info = document.createElement("div"); info.className = "task-info";
    const title = document.createElement("strong"); title.textContent = task.title;
    const note = document.createElement("p"); note.textContent = task.notes || task.type;
    info.append(title,note);
    const meta = document.createElement("div"); meta.className = "task-meta";
    const pill = document.createElement("span"); pill.className = "type-pill"; pill.textContent = task.type;
    const state = document.createElement("span"); state.className = "status-pill" + (task.completed ? " done" : "");
    state.textContent = task.completed ? "Done" : "Pending";
    const date = document.createElement("span"); date.className = "task-date"; date.textContent = formatDate(task.date);
    const edit = document.createElement("button"); edit.className = "icon-btn"; edit.textContent = "✎"; edit.title = "Edit task";
    edit.addEventListener("click", () => openTaskModal(task));
    const remove = document.createElement("button"); remove.className = "icon-btn"; remove.textContent = "×"; remove.title = "Delete task";
    remove.addEventListener("click", () => {
      if (confirm("Delete this task?")) { tasks = tasks.filter(item => item.id !== task.id); saveData(); renderAll(); }
    });
    meta.append(pill,state,date,edit,remove);
    item.append(check,info,meta);
    list.appendChild(item);
  });
}
function renderStats() {
  const total = tasks.length;
  const completed = tasks.filter(task => task.completed).length;
  const pending = total - completed;
  const today = new Date(); today.setHours(0,0,0,0);
  const nextWeek = new Date(today); nextWeek.setDate(today.getDate()+7);
  const due = tasks.filter(task => {
    const date = new Date(task.date+"T00:00:00");
    return !task.completed && date >= today && date <= nextWeek;
  }).length;
  document.getElementById("totalCount").textContent = total;
  document.getElementById("pendingCount").textContent = pending;
  document.getElementById("completedCount").textContent = completed;
  document.getElementById("dueCount").textContent = due;
  const percent = total ? Math.round(completed/total*100) : 0;
  document.getElementById("progressPercent").textContent = percent + "%";
  document.getElementById("progressBar").style.width = percent + "%";
  document.getElementById("progressText").textContent = total ? completed + " of " + total + " tasks completed." : "Add your first task to start tracking progress.";
}
function renderUpcoming() {
  const list = document.getElementById("upcomingList");
  list.innerHTML = "";
  const upcoming = tasks.filter(task => !task.completed).sort((a,b) => a.date.localeCompare(b.date)).slice(0,4);
  if (!upcoming.length) {
    const message = document.createElement("p"); message.className = "progress-foot"; message.textContent = "No upcoming deadlines. You're all caught up!";
    list.appendChild(message); return;
  }
  upcoming.forEach(task => {
    const parts = dateParts(task.date);
    const item = document.createElement("div"); item.className = "upcoming-item";
    const date = document.createElement("div"); date.className = "date-box";
    const day = document.createElement("b"); day.textContent = parts.day;
    const month = document.createElement("small"); month.textContent = parts.month;
    date.append(day,month);
    const info = document.createElement("div");
    const title = document.createElement("strong"); title.textContent = task.title;
    const desc = document.createElement("p"); desc.textContent = task.type + " · " + formatDate(task.date);
    info.append(title,desc); item.append(date,info); list.appendChild(item);
  });
}
function renderSessions() {
  const list = document.getElementById("scheduleList");
  list.innerHTML = "";
  if (!sessions.length) {
    const message = document.createElement("p"); message.className = "progress-foot"; message.textContent = "No study sessions yet. Add one to build your daily routine.";
    list.appendChild(message); return;
  }
  sessions.sort((a,b) => ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"].indexOf(a.day)-["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"].indexOf(b.day) || a.start.localeCompare(b.start));
  sessions.forEach(session => {
    const card = document.createElement("div"); card.className = "session";
    const remove = document.createElement("button"); remove.textContent = "×"; remove.title = "Delete session";
    remove.addEventListener("click", () => { sessions = sessions.filter(item => item.id !== session.id); saveData(); renderSessions(); });
    const title = document.createElement("strong"); title.textContent = session.name;
    const detail = document.createElement("p"); detail.textContent = session.day + " · " + session.start + " - " + session.end;
    card.append(remove,title,detail); list.appendChild(card);
  });
}
function renderAll() { renderTasks(); renderStats(); renderUpcoming(); renderSessions(); }
document.getElementById("searchInput").addEventListener("input", renderTasks);
document.getElementById("filterType").addEventListener("change", renderTasks);
document.getElementById("filterStatus").addEventListener("change", renderTasks);
document.getElementById("todayLabel").textContent = new Date().toLocaleDateString("en-IN",{weekday:"long",day:"numeric",month:"long"}).toUpperCase();
renderAll();
