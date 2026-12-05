"use strict";

const FEATURES = {
  autoSkip:  { default: true  },
  enablePiP: { default: true  },
  debugMode: { default: false },
  // randomEpisode: { default: false },  // ← hint to the future
};

// ── Load saved settings → populate checkboxes ────────────────────────────────

browser.storage.local.get(Object.keys(FEATURES)).then((saved) => {
  for (const [key, meta] of Object.entries(FEATURES)) {
    const value = key in saved ? saved[key] : meta.default;
    const checkbox = document.getElementById(key);
    if (checkbox) checkbox.checked = value;
  }
  // Reflect initial debug state on the hint text
  updateDebugHint();
});

// ── Listen for checkbox changes → persist to storage ─────────────────────────

document.getElementById("features").addEventListener("change", onCheckboxChange);
document.querySelector(".debug-section").addEventListener("change", onCheckboxChange);

function onCheckboxChange(e) {
  const checkbox = e.target;
  if (checkbox.type !== "checkbox") return;
  browser.storage.local.set({ [checkbox.id]: checkbox.checked });
  if (checkbox.id === "debugMode") updateDebugHint();
}

// ── Show/hide the debug hint text ────────────────────────────────────────────

function updateDebugHint() {
  const on   = document.getElementById("debugMode")?.checked;
  const hint = document.getElementById("debugHint");
  if (hint) hint.classList.toggle("visible", !!on);
}

// ── Version (single source of truth: manifest.json) ──────────────────────────

document.getElementById("version").textContent =
  "v" + browser.runtime.getManifest().version;

// ── Status indicator ─────────────────────────────────────────────────────────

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
