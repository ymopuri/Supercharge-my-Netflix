"use strict";

// ─────────────────────────────────────────────────────────────────────────────
// Netflix Auto-Skip — content.js
//
// Watches the Netflix player for skip buttons and clicks them automatically.
// All features can be toggled on/off via the extension popup.
//
// Feature state is read from browser.storage.local (set by popup.js) and kept
// in sync via a storage change listener — no page reload needed when toggling.
//
// To add a new feature:
//   1. Add its key + default to FEATURE_DEFAULTS below
//   2. Add its selector list to SELECTORS (if it's a click-to-skip action)
//   3. Add a matching row in popup/popup.html and popup/popup.js
// ─────────────────────────────────────────────────────────────────────────────

// ── Feature defaults (mirrors popup.js) ──────────────────────────────────────

const FEATURE_DEFAULTS = {
  autoSkip: true,
  // randomEpisode: false,  // ← add here when implemented
};

// Live feature state — updated instantly when popup toggle changes.
let features = { ...FEATURE_DEFAULTS };

// Load persisted values, then start observing.
browser.storage.local.get(Object.keys(FEATURE_DEFAULTS)).then((saved) => {
  for (const key of Object.keys(FEATURE_DEFAULTS)) {
    if (key in saved) features[key] = saved[key];
  }
  start();
});

// Stay in sync while the page is open — no reload needed after toggling.
browser.storage.onChanged.addListener((changes) => {
  for (const [key, { newValue }] of Object.entries(changes)) {
    if (key in features) {
      features[key] = newValue;
      console.log(`[Netflix Auto-Skip] "${key}" set to ${newValue}`);
    }
  }
});

// ── Selectors ─────────────────────────────────────────────────────────────────

const SELECTORS = {
  skipIntro: [
    '[data-uia="player-skip-intro"]',
    '.watch-video--skip-content-button[data-uia="player-skip-intro"]',
    'button[data-uia="player-skip-intro"]',
  ],
  skipRecap: [
    '[data-uia="player-skip-recap"]',
    '.watch-video--skip-content-button[data-uia="player-skip-recap"]',
    'button[data-uia="player-skip-recap"]',
  ],
  skipCredits: [
    '[data-uia="next-episode-seamless-button"]',
    '[data-uia="next-episode-seamless-button-drape"]',
    '[data-uia="player-skip-credits"]',
    'button[data-uia="player-skip-credits"]',
  ],
  stillWatching: [
    '[data-uia="player-still-watching-yes"]',
    '[data-uia="still-watching-accept"]',
    '[data-uia="player-still-watching"]',
    '.still-watching-content button',
    '.InactivityWarning button',
  ],
};

// ── Debug mode ────────────────────────────────────────────────────────────────
// Set to true to log every visible data-uia element instead of clicking —
// useful for finding new selectors when Netflix changes their UI.
const DEBUG = false; // ← change to true to diagnose future issues

const DEBOUNCE_MS = 300;
let debounceTimer = null;

// ── Helpers ───────────────────────────────────────────────────────────────────

function isVisible(el) {
  const s = window.getComputedStyle(el);
  return s.display !== "none" && s.visibility !== "hidden" && s.opacity !== "0";
}

function findButton(selectorList) {
  for (const selector of selectorList) {
    try {
      const el = document.querySelector(selector);
      if (el && isVisible(el)) return el;
    } catch (_) { /* bad selector — skip */ }
  }
  return null;
}

// ── Core scan ─────────────────────────────────────────────────────────────────

function scanAndClick() {
  if (!features.autoSkip) return;

  for (const [action, selectorList] of Object.entries(SELECTORS)) {
    const button = findButton(selectorList);
    if (button) {
      console.log(`[Netflix Auto-Skip] Clicking: ${action}`);
      button.click();
    }
  }
}

function debugScan() {
  const visible = [...document.querySelectorAll("[data-uia]")]
    .filter(isVisible)
    .map((el) => ({
      tag: el.tagName.toLowerCase(),
      "data-uia": el.getAttribute("data-uia"),
      text: el.innerText?.trim().slice(0, 60) || "",
    }));
  if (visible.length) {
    console.log("[Netflix Auto-Skip DEBUG] Visible data-uia elements:", visible);
  }
}

function onMutation() {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(DEBUG ? debugScan : scanAndClick, DEBOUNCE_MS);
}

// ── Bootstrap ─────────────────────────────────────────────────────────────────

function start() {
  if (!document.body) {
    window.addEventListener("DOMContentLoaded", start);
    return;
  }

  const observer = new MutationObserver(onMutation);
  observer.observe(document.body, { childList: true, subtree: true });

  if (DEBUG) {
    debugScan();
    console.log("[Netflix Auto-Skip] DEBUG MODE — clicking disabled.");
  } else {
    scanAndClick();
    console.log("[Netflix Auto-Skip] Extension active.");
  }
}
