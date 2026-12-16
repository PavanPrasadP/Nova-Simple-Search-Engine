"use strict";

const searchForm = document.querySelector(".search-form");
const searchInput = document.querySelector("#search-input");
const clearButton = document.querySelector(".clear-button");
const themeToggle = document.querySelector(".theme-toggle");
const clockElement = document.querySelector("#clock");
const dateElement = document.querySelector("#date");
const greetingElement = document.querySelector("#time-greeting");
const shortcutGrid = document.querySelector("#shortcut-grid");
const shortcutDialog = document.querySelector(".shortcut-dialog");
const shortcutForm = document.querySelector(".shortcut-form");
const shortcutNameInput = document.querySelector("#shortcut-name");
const shortcutUrlInput = document.querySelector("#shortcut-url");
const formError = document.querySelector("#form-error");
const storageKey = "nova.customShortcuts";
const themeKey = "nova.theme";

function readStorage(key, fallback) {
  try {
    const stored = localStorage.getItem(key);
    return stored === null ? fallback : stored;
  } catch (error) {
    console.warn(`Unable to read ${key} from localStorage.`, error);
    return fallback;
  }
}

function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  themeToggle.setAttribute("aria-label", theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
  themeToggle.title = theme === "dark" ? "Switch to light mode" : "Switch to dark mode";
}

function saveTheme(theme) {
  try {
    localStorage.setItem(themeKey, theme);
  } catch (error) {
    console.warn("Unable to save the theme preference.", error);
  }
}

const savedTheme = readStorage(themeKey, "dark");
setTheme(savedTheme === "light" ? "light" : "dark");

themeToggle.addEventListener("click", () => {
  const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  setTheme(nextTheme);
  saveTheme(nextTheme);
});

function updateClock() {
  const now = new Date();
  const hour = now.getHours();
  const greeting = hour < 5 ? "Good night" : hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : hour < 21 ? "Good evening" : "Good night";

  greetingElement.textContent = greeting.toUpperCase();
  clockElement.textContent = new Intl.DateTimeFormat(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true
  }).format(now);
  dateElement.textContent = new Intl.DateTimeFormat(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric"
  }).format(now);
}

updateClock();
window.setInterval(updateClock, 1000);

function isSafeWebUrl(value) {
  try {
    const url = new URL(value);
    return (url.protocol === "https:" || url.protocol === "http:") && Boolean(url.hostname);
  } catch {
    return false;
  }
}

function resolveDestination(query) {
  if (/^https?:\/\//i.test(query)) {
    return isSafeWebUrl(query) ? query : null;
  }

  const looksLikeDomain = /^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}(?::\d{1,5})?(?:[/?#][^\s]*)?$/i.test(query);
  if (looksLikeDomain) {
    const candidate = `https://${query}`;
    return isSafeWebUrl(candidate) ? candidate : null;
  }

  return `https://www.google.com/search?${new URLSearchParams({ q: query })}`;
}

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const query = searchInput.value.trim();
  if (!query) return;

  const destination = resolveDestination(query);
  if (destination) window.location.assign(destination);
});

searchInput.addEventListener("input", () => {
  clearButton.hidden = searchInput.value.length === 0;
});

clearButton.addEventListener("click", () => {
  searchInput.value = "";
  clearButton.hidden = true;
  searchInput.focus();
});

document.addEventListener("keydown", (event) => {
  const activeElement = document.activeElement;
  const isEditing = activeElement instanceof HTMLElement &&
    (activeElement.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(activeElement.tagName));

  if (event.key === "/" && !isEditing && !shortcutDialog.open) {
    event.preventDefault();
    searchInput.focus();
  }

  if (event.key === "Escape" && !shortcutDialog.open && searchInput.value) {
    searchInput.value = "";
    clearButton.hidden = true;
    searchInput.blur();
  }
});

function loadCustomShortcuts() {
  try {
    const saved = JSON.parse(readStorage(storageKey, "[]"));
    if (!Array.isArray(saved)) return [];
    return saved.filter((item) =>
      item &&
      typeof item.id === "string" &&
      typeof item.name === "string" &&
      typeof item.url === "string" &&
      isSafeWebUrl(item.url)
    );
  } catch (error) {
    console.warn("Unable to load saved shortcuts.", error);
    return [];
  }
}

let customShortcuts = loadCustomShortcuts();

function saveCustomShortcuts() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(customShortcuts));
  } catch (error) {
    console.warn("Unable to save custom shortcuts.", error);
    formError.textContent = "Your browser could not save this shortcut. Check your storage settings.";
  }
}

function createCustomShortcut(shortcut) {
  const card = document.createElement("div");
  card.className = "shortcut-card custom-shortcut";

  const link = document.createElement("a");
  link.href = shortcut.url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.className = "shortcut-link";

  const icon = document.createElement("span");
  icon.className = "shortcut-icon custom-icon";
  icon.setAttribute("aria-hidden", "true");
  icon.innerHTML = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18m0-18a14 14 0 0 0 0 18"/></svg>';

  const name = document.createElement("span");
  name.className = "shortcut-name";
  name.textContent = shortcut.name;
  const arrow = document.createElement("span");
  arrow.className = "shortcut-arrow";
  arrow.setAttribute("aria-hidden", "true");
  arrow.textContent = "↗";
  link.append(icon, name, arrow);

  const removeButton = document.createElement("button");
  removeButton.className = "remove-shortcut";
  removeButton.type = "button";
  removeButton.setAttribute("aria-label", `Remove ${shortcut.name} shortcut`);
  removeButton.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>';
  removeButton.addEventListener("click", () => {
    customShortcuts = customShortcuts.filter((item) => item.id !== shortcut.id);
    saveCustomShortcuts();
    renderCustomShortcuts();
  });

  card.append(link, removeButton);
  return card;
}

function renderCustomShortcuts() {
  document.querySelectorAll(".custom-shortcut").forEach((card) => card.remove());
  customShortcuts.forEach((shortcut) => shortcutGrid.append(createCustomShortcut(shortcut)));
}

renderCustomShortcuts();

function openShortcutDialog() {
  formError.textContent = "";
  shortcutForm.reset();
  shortcutDialog.showModal();
  shortcutNameInput.focus();
}

document.querySelector(".add-shortcut").addEventListener("click", openShortcutDialog);
document.querySelector(".close-dialog").addEventListener("click", () => shortcutDialog.close());
document.querySelector(".cancel-button").addEventListener("click", () => shortcutDialog.close());
shortcutDialog.addEventListener("click", (event) => {
  if (event.target === shortcutDialog) shortcutDialog.close();
});

function normalizeShortcutUrl(value) {
  const trimmed = value.trim();
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  if (!isSafeWebUrl(candidate)) return null;
  return new URL(candidate).href;
}

shortcutForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = shortcutNameInput.value.trim();
  const url = normalizeShortcutUrl(shortcutUrlInput.value);
  if (!name) {
    formError.textContent = "Enter a name for your shortcut.";
    shortcutNameInput.focus();
    return;
  }
  if (!url) {
    formError.textContent = "Enter a valid website address using HTTP or HTTPS.";
    shortcutUrlInput.focus();
    return;
  }

  const id = globalThis.crypto && typeof globalThis.crypto.randomUUID === "function"
    ? globalThis.crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  customShortcuts.push({ id, name, url });
  saveCustomShortcuts();
  renderCustomShortcuts();
  if (!formError.textContent) shortcutDialog.close();
});
