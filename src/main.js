import "./style.css";
const STORAGE_KEY = "flytttodos-v1";

// Exempel på todo-lista
const DEFAULT_TODOS = [
  { id: 1, text: "Packa upp köket", done: false },
  { id: 2, text: "Bygga ihop garderoben", done: false },
  { id: 3, text: "Köpa gardiner", done: false },
  { id: 4, text: "Kasta flyttkartonger", done: true },
];

// Själva innehållet
const app = document.querySelector("#app");
app.innerHTML = `
  <div class="container py-5" style="max-width:720px">
    <h1 class="display-6 fw-bold text-center mb-3 d-flex justify-content-center align-items-center gap-3">
      <span class="brand-icon d-inline-flex align-items-center justify-content-center rounded-3">
        <i class="bi bi-box-seam-fill"></i>
      </span>
      <span>To-Do: Flytt</span>
    </h1>

    <div class="d-flex justify-content-end align-items-center gap-2 mb-3">
      <label for="sort" class="me-1 fw-semibold">Sortera:</label>
      <select id="sort" class="form-select form-select-sm w-auto">
        <option value="added">När de lades till</option>
        <option value="az">A-Ö</option>
        <option value="za">Ö-A</option>
      </select>
    </div>

    <div id="name-section" class="mb-3">
      <form id="name-form" class="d-flex gap-2">
        <input id="name-input" type="text" class="form-control" placeholder="Skriv ditt namn här..." required />
        <button type="submit" class="btn btn-outline-primary">Spara</button>
      </form>
      <p id="name-display" class="mt-2 text-secondary"></p>
    </div>

    <p class="text-center fw-bold">Mycket att tänka på inför flytt?</p>
    <h2 class="text-italic">Planera din flytt nedan med vår to-do lista!</h2>

    <form id="add-form" class="input-group mb-3" autocomplete="off">
      <input id="add-input" type="text" class="form-control" placeholder="Ny uppgift..." />
      <button id="add-btn" class="btn btn-primary" type="button">Lägg till</button>
    </form>

    <div class="d-flex align-items-center justify-content-between mb-3">
      <small id="last-saved" class="text-muted"></small>
      <div class="d-flex gap-2">
        <span id="count-open" class="badge text-bg-secondary">Öppna: 0</span>
        <span id="count-done" class="badge text-bg-success">Klara: 0</span>
      </div>
    </div>

    <button id="reset-btn" class="btn btn-outline-secondary btn-sm mb-3">Återställ startlista</button>

    <div class="card mb-4">
      <div class="card-header fw-semibold">
        <i class="bi bi-list-task me-2"></i> Att göra
      </div>
      <ul id="todo-list" class="list-group list-group-flush"></ul>
    </div>

    <p id="quote" class="text-secondary fst-italic small mb-4 text-center"></p>

    <div class="card">
      <div class="card-header fw-semibold">
        <i class="bi bi-check2-circle me-2 text-success"></i> Klara
      </div>
      <ul id="done-list" class="list-group list-group-flush"></ul>
    </div>
  </div>
`;

// Quotes som poppar upp slumpmässigt
const quotes = [
  "Små steg varje dag blir stora framsteg",
  "Ett rent hem är en lugn själ ✨",
  "Flyttkaos idag, harmoni imorgon!",
  "Ingen stress, en sak i taget",
];
document.getElementById("quote").textContent =
  quotes[Math.floor(Math.random() * quotes.length)];

// Localstorage för namnen
const nameForm = document.getElementById("name-form");
const nameInput = document.getElementById("name-input");
const nameDisplay = document.getElementById("name-display");
const savedName = localStorage.getItem("username");
if (savedName) {
  nameDisplay.textContent = `Hej ${savedName}! 👋`;
  nameForm.style.display = "none";
}
nameForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const newName = nameInput.value.trim();
  if (!newName) return;
  localStorage.setItem("username", newName);
  nameDisplay.textContent = `Hej ${newName}! 👋`;
  nameForm.style.display = "none";
});

// Todos och deras funktioner
let todos = [];

function updateLastSaved() {
  const el = document.getElementById("last-saved");
  if (!el) return;
  el.textContent = "Senast sparad: " + new Date().toLocaleTimeString("sv-SE");
}

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  updateLastSaved();
}

function load() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    todos = DEFAULT_TODOS.map(t => ({ ...t }));
    save();
    return;
  }
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      todos = parsed;
    } else {
      todos = DEFAULT_TODOS.map(t => ({ ...t }));
      save();
    }
  } catch {
    todos = DEFAULT_TODOS.map(t => ({ ...t }));
    save();
  }
}

// Element för sajten
const sortSelect = document.getElementById("sort");
const addForm = document.getElementById("add-form");
const input = document.getElementById("add-input");
const addBtn = document.getElementById("add-btn");
const resetBtn = document.getElementById("reset-btn");
const todoList = document.getElementById("todo-list");
const doneList = document.getElementById("done-list");
const countOpen = document.getElementById("count-open");
const countDone = document.getElementById("count-done");

// Sortering av to-dos
function sortTodos() {
  const mode = sortSelect.value;
  if (mode === "az") todos.sort((a, b) => a.text.localeCompare(b.text, "sv"));
  else if (mode === "za") todos.sort((a, b) => b.text.localeCompare(a.text, "sv"));
  else todos.sort((a, b) => a.id - b.id);
}

// Render för sajten
function render() {
  sortTodos();
  todoList.innerHTML = "";
  doneList.innerHTML = "";

  const open = todos.filter(t => !t.done);
  const done = todos.filter(t => t.done);

  countOpen.textContent = `Öppna: ${open.length}`;
  countDone.textContent = `Klara: ${done.length}`;

  function makeItem(t) {
    const li = document.createElement("li");
    li.className = "list-group-item d-flex align-items-center justify-content-between";

    const left = document.createElement("span");
    left.textContent = t.text;
    left.className = "me-3" + (t.done ? " text-muted" : "");

    const toggleBtn = document.createElement("button");
    toggleBtn.textContent = t.done ? "Ångra" : "Klar";
    toggleBtn.className = t.done ? "btn btn-ungra btn-sm" : "btn btn-klar btn-sm";
    toggleBtn.setAttribute("aria-label", t.done ? `Ångra: ${t.text}` : `Markera klar: ${t.text}`);
    toggleBtn.addEventListener("click", () => {
      t.done = !t.done;
      save();
      render();
    });

    const delBtn = document.createElement("button");
    delBtn.textContent = "Ta bort";
    delBtn.className = "btn btn-outline-danger btn-sm ms-2";
    delBtn.setAttribute("aria-label", `Ta bort: ${t.text}`);
    delBtn.addEventListener("click", () => {
      todos = todos.filter(x => x.id !== t.id);
      save();
      render();
    });

    const right = document.createElement("div");
    right.append(toggleBtn, delBtn);
    li.append(left, right);
    return li;
  }

  if (open.length === 0) {
    const empty = document.createElement("li");
    empty.className = "list-group-item text-muted text-start";
    empty.textContent = "Inga uppgifter.";
    todoList.appendChild(empty);
  } else {
    open.forEach(t => todoList.appendChild(makeItem(t)));
  }

  if (done.length === 0) {
    const empty = document.createElement("li");
    empty.className = "list-group-item text-muted text-start";
    empty.textContent = "Inget klart än.";
    doneList.appendChild(empty);
  } else {
    done.forEach(t => doneList.appendChild(makeItem(t)));
  }
}

// Lägga till en ny uppgift (todo)
function addTodo() {
  let text = input.value.trim();
  if (!text) return;
  if (text.length > 120) text = text.slice(0, 120) + "…"; 
  todos.push({ id: Date.now(), text, done: false });
  input.value = "";
  save();
  render();
}
addBtn.addEventListener("click", addTodo);
addForm.addEventListener("submit", (e) => {
  e.preventDefault();
  addTodo();
});

// Clickar och ändringar
sortSelect.addEventListener("change", render);
resetBtn.addEventListener("click", () => {
  localStorage.removeItem(STORAGE_KEY);
  load();
  render();
});

// Det som syns i konsolen
load();
updateLastSaved();
render();
console.log("Todo-appen är igång!");
