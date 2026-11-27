const STORAGE_KEY = "playbook.items.v1";
const defaultPlaybooks = [
  {
    id: "weekend-studio",
    title: "Build a little weekend studio",
    description: "Make a quiet corner for the creative projects I keep putting off.",
    category: "Personal",
    status: "in-progress",
    updatedAt: "2026-04-15T12:00:00.000Z",
  },
  {
    id: "learn-to-speak-italian",
    title: "Learn to speak Italian",
    description: "A few minutes each day, a little more confidence with every conversation.",
    category: "Learning",
    status: "planned",
    updatedAt: "2026-04-12T12:00:00.000Z",
  },
  {
    id: "morning-routine",
    title: "Find a morning rhythm",
    description: "Create a gentler start to the day that actually feels like mine.",
    category: "Wellbeing",
    status: "in-progress",
    updatedAt: "2026-04-10T12:00:00.000Z",
  },
  {
    id: "portfolio-refresh",
    title: "Refresh my portfolio",
    description: "Bring a few favorite projects together and tell their stories well.",
    category: "Work",
    status: "completed",
    updatedAt: "2026-04-08T12:00:00.000Z",
  },
  {
    id: "reading-list",
    title: "Make space for reading",
    description: "Trade a little scrolling for books that have been waiting on the shelf.",
    category: "Personal",
    status: "planned",
    updatedAt: "2026-04-05T12:00:00.000Z",
  },
];

const grid = document.querySelector("#playbook-grid");
const emptyState = document.querySelector("#empty-state");
const searchInput = document.querySelector("#search-input");
const playbookDialog = document.querySelector("#playbook-dialog");
const playbookForm = document.querySelector("#playbook-form");
const authDialog = document.querySelector("#auth-dialog");
let playbooks = loadPlaybooks();
let activeFilter = "all";

function loadPlaybooks() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === null) return [...defaultPlaybooks];
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) throw new Error("Saved playbooks are not a list.");
    return parsed;
  } catch (error) {
    console.error("Could not load saved playbooks:", error);
    return [...defaultPlaybooks];
  }
}

function savePlaybooks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(playbooks));
    return true;
  } catch (error) {
    console.error("Could not save playbooks:", error);
    const message = "Could not save your changes on this device. Check your browser storage settings and try again.";
    const formError = document.querySelector("#playbook-error");
    formError.textContent = message;
    formError.hidden = false;
    return false;
  }
}

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Just now";
  return new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" }).format(date);
}

function statusLabel(status) {
  return { "in-progress": "In progress", planned: "Planned", completed: "Completed" }[status] ?? "In progress";
}

function cardTemplate(playbook) {
  const card = document.createElement("article");
  card.className = "playbook-card";
  card.tabIndex = 0;
  card.setAttribute("aria-label", `${playbook.title}, ${statusLabel(playbook.status)}. Edit playbook.`);

  const top = document.createElement("div");
  top.className = "card-top";
  const category = document.createElement("span");
  category.className = `category-tag ${playbook.category.toLowerCase()}`;
  const dot = document.createElement("span");
  dot.className = "category-dot";
  dot.setAttribute("aria-hidden", "true");
  category.append(dot, document.createTextNode(playbook.category));
  const more = document.createElement("button");
  more.className = "more-button";
  more.type = "button";
  more.setAttribute("aria-label", `Edit ${playbook.title}`);
  more.textContent = "···";
  more.addEventListener("click", (event) => {
    event.stopPropagation();
    openPlaybookDialog(playbook);
  });
  top.append(category, more);

  const title = document.createElement("h3");
  title.className = "card-title";
  title.textContent = playbook.title;
  const description = document.createElement("p");
  description.className = "card-description";
  description.textContent = playbook.description || "A new idea, ready to take shape.";
  const bottom = document.createElement("div");
  bottom.className = "card-bottom";
  const status = document.createElement("span");
  status.className = `status-tag ${playbook.status}`;
  status.textContent = statusLabel(playbook.status);
  const date = document.createElement("span");
  date.className = "card-date";
  date.textContent = `Updated ${formatDate(playbook.updatedAt)}`;
  bottom.append(status, date);
  card.append(top, title, description, bottom);
  card.addEventListener("click", () => openPlaybookDialog(playbook));
  card.addEventListener("keydown", (event) => {
    if (event.target === card && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      openPlaybookDialog(playbook);
    }
  });
  return card;
}

function render() {
  const query = searchInput.value.trim().toLocaleLowerCase();
  const filtered = playbooks.filter((playbook) => {
    const matchesStatus = activeFilter === "all" || playbook.status === activeFilter;
    const matchesSearch = `${playbook.title} ${playbook.description} ${playbook.category}`.toLocaleLowerCase().includes(query);
    return matchesStatus && matchesSearch;
  });
  grid.replaceChildren(...filtered.map(cardTemplate));
  document.querySelector("#all-count").textContent = String(playbooks.length);
  document.querySelector("#visible-count").textContent = String(filtered.length);
  document.querySelector("#list-heading").textContent =
    activeFilter === "all" ? "All playbooks" : activeFilter === "in-progress" ? "In progress" : "Completed";
  emptyState.hidden = filtered.length > 0;
  grid.hidden = filtered.length === 0;
  document.querySelector("#empty-title").textContent =
    playbooks.length === 0 ? "Your next big thing starts here." : "Nothing matches just yet.";
  document.querySelector("#empty-copy").textContent =
    playbooks.length === 0
      ? "Give an idea a home. Create your first playbook and start making it happen."
      : "Try another search, or create a fresh playbook for your next idea.";
  document.querySelector("#empty-create-button").hidden = playbooks.length > 0;
}

function openPlaybookDialog(playbook) {
  playbookForm.reset();
  document.querySelector("#playbook-error").hidden = true;
  document.querySelector("#playbook-error").textContent = "";
  document.querySelector("#playbook-id").value = playbook?.id ?? "";
  document.querySelector("#playbook-dialog-title").textContent = playbook ? "Edit your playbook" : "Create a playbook";
  document.querySelector("#save-playbook-button").innerHTML = playbook
    ? 'Save changes <span aria-hidden="true">→</span>'
    : 'Create playbook <span aria-hidden="true">→</span>';
  document.querySelector("#delete-playbook-button").hidden = !playbook;
  if (playbook) {
    document.querySelector("#playbook-title").value = playbook.title;
    document.querySelector("#playbook-description").value = playbook.description;
    document.querySelector("#playbook-status").value = playbook.status;
    document.querySelector("#playbook-category").value = playbook.category;
  }
  playbookDialog.showModal();
  document.querySelector("#playbook-title").focus();
}

function closeDialog(dialog) {
  document.querySelectorAll(".app-dialog[open]").forEach((openDialog) => {
    if (openDialog.id === dialog) openDialog.close();
  });
}

document.querySelector("#new-playbook-button").addEventListener("click", () => openPlaybookDialog());
document.querySelector("#hero-create-button").addEventListener("click", () => openPlaybookDialog());
document.querySelector("#empty-create-button").addEventListener("click", () => openPlaybookDialog());
document.querySelector("#playbook-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const id = document.querySelector("#playbook-id").value;
  const existing = playbooks.find((playbook) => playbook.id === id);
  const playbook = {
    id: existing?.id ?? (globalThis.crypto?.randomUUID?.() ?? `playbook-${Date.now()}`),
    title: document.querySelector("#playbook-title").value.trim(),
    description: document.querySelector("#playbook-description").value.trim(),
    status: document.querySelector("#playbook-status").value,
    category: document.querySelector("#playbook-category").value,
    updatedAt: new Date().toISOString(),
  };
  const previousPlaybooks = playbooks;
  if (existing) playbooks = playbooks.map((item) => item.id === id ? playbook : item);
  else playbooks.unshift(playbook);
  if (!savePlaybooks()) {
    playbooks = previousPlaybooks;
    return;
  }
  playbookDialog.close();
  render();
});

document.querySelector("#delete-playbook-button").addEventListener("click", () => {
  const id = document.querySelector("#playbook-id").value;
  const playbook = playbooks.find((item) => item.id === id);
  if (!playbook || !window.confirm(`Delete “${playbook.title}”? This can’t be undone.`)) return;
  const previousPlaybooks = playbooks;
  playbooks = playbooks.filter((item) => item.id !== id);
  if (!savePlaybooks()) {
    playbooks = previousPlaybooks;
    return;
  }
  playbookDialog.close();
  render();
});

document.querySelectorAll("[data-filter]").forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    document.querySelectorAll("[data-filter]").forEach((item) => item.classList.toggle("is-active", item === button));
    render();
  });
});
searchInput.addEventListener("input", render);
document.querySelector("#focus-search-button").addEventListener("click", () => searchInput.focus());
document.querySelectorAll("[data-close]").forEach((button) => {
  button.addEventListener("click", () => closeDialog(button.dataset.close));
});

let authMode = "signin";
function openAuthDialog() {
  authDialog.showModal();
  document.querySelector("#auth-email").focus();
}

function setAuthMode(mode) {
  authMode = mode;
  const isReset = mode === "reset";
  const isSignup = mode === "signup";
  document.querySelector("#auth-eyebrow").textContent = isReset ? "PASSWORD RESET" : isSignup ? "GET STARTED" : "WELCOME BACK";
  document.querySelector("#auth-dialog-title").textContent = isReset ? "Reset your password." : isSignup ? "Make room for ideas." : "Good to have you back.";
  document.querySelector("#auth-description").textContent = isReset
    ? "Enter your email and we’ll send you a link to reset your password."
    : isSignup ? "Create an account to keep your plans close." : "Sign in to pick up where you left off.";
  document.querySelector("#password-field").hidden = isReset;
  document.querySelector("#auth-password").required = !isReset;
  document.querySelector("#auth-password").autocomplete = isSignup ? "new-password" : "current-password";
  document.querySelector("#auth-submit").innerHTML = isReset
    ? 'Send reset link <span aria-hidden="true">→</span>'
    : isSignup ? 'Create account <span aria-hidden="true">→</span>' : 'Sign in <span aria-hidden="true">→</span>';
  document.querySelector("#forgot-password-button").hidden = isSignup || isReset;
  document.querySelector("#auth-switch-copy").hidden = isReset;
  document.querySelector("#auth-switch-copy").innerHTML = isSignup
    ? 'Already have an account? <button class="auth-link" id="auth-switch-button" type="button">Sign in</button>'
    : 'New to Playbook? <button class="auth-link" id="auth-switch-button" type="button">Create an account</button>';
  document.querySelector("#auth-message").hidden = true;
  document.querySelector("#auth-message").textContent = "";
  document.querySelector("#auth-switch-button").addEventListener("click", () => setAuthMode(isSignup ? "signin" : "signup"));
}

document.querySelector("#account-button").addEventListener("click", () => {
  setAuthMode("signin");
  openAuthDialog();
});
document.querySelector("#forgot-password-button").addEventListener("click", () => setAuthMode("reset"));
document.querySelector("#auth-switch-button").addEventListener("click", () => setAuthMode("signup"));
document.querySelector("#auth-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const message = document.querySelector("#auth-message");
  message.textContent = authMode === "reset"
    ? "Password reset email isn’t available yet. Connect an authentication service to enable email delivery."
    : "Account sign-in isn’t available yet. Connect an authentication service to securely create accounts and sign in.";
  message.hidden = false;
});

document.addEventListener("keydown", (event) => {
  const target = event.target;
  const isTyping = target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement;
  if (!isTyping && event.key.toLowerCase() === "n") openPlaybookDialog();
  if (!isTyping && (event.key === "/" || ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k"))) {
    event.preventDefault();
    searchInput.focus();
  }
});

render();
