"use strict";

// ─────────────────────────────────────────────────────────────────────────────
// popup.js
//
// Manages the popup UI state. Each feature key here maps 1-to-1 with a key
// in content.js. To add a new toggle:
//   1. Add its key and default value to FEATURES below
//   2. Add a <label data-key="yourKey"> row in popup.html
//   3. Add the matching handler in content.js
// ─────────────────────────────────────────────────────────────────────────────

const FEATURES = {
  autoSkip: { default: true },
  // randomEpisode: { default: false },  // ← uncomment when implemented
};

// ── Load saved settings → populate checkboxes ────────────────────────────────

browser.storage.local.get(Object.keys(FEATURES)).then((saved) => {
  for (const [key, meta] of Object.entries(FEATURES)) {
    const value = key in saved ? saved[key] : meta.default;
    const checkbox = document.getElementById(key);
    if (checkbox) checkbox.checked = value;
  }
});

// ── Listen for checkbox changes → persist to storage ─────────────────────────

document.getElementById("features").addEventListener("change", (e) => {
  const checkbox = e.target;
  if (checkbox.type !== "checkbox") return;
  browser.storage.local.set({ [checkbox.id]: checkbox.checked });
});

// ── Status indicator: are we on a Netflix tab? ───────────────────────────────

browser.tabs.query({ active: true, currentWindow: true }).then(([tab]) => {
  const dot  = document.getElementById("statusDot");
  const text = document.getElementById("statusText");

  if (tab && tab.url && tab.url.includes("netflix.com")) {
    dot.classList.add("active");
    text.textContent = "Active on this tab";
  } else {
    text.textContent = "Open Netflix to use";
  }
});
