"use strict";

// ─────────────────────────────────────────────────────────────────────────────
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
  enablePiP: true,
  debugMode: false,
    // randomEpisode: false,  // ← hint to the future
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

// Stay in sync instantly when popup toggles change.
browser.storage.onChanged.addListener((changes) => {
  for (const [key, { newValue }] of Object.entries(changes)) {
    if (key in features) {
      features[key] = newValue;
      console.log(`[smnflx] "${key}" → ${newValue}`);
      if (key === "enablePiP") newValue ? unlockPiP() : relockPiP();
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

// const DEBOUNCE_MS = 300;
const DEBOUNCE_MS = 50;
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

// ── Core actions ─────────────────────────────────────────────────────────────────

function scanAndClick() {
  if (!features.autoSkip) return;

  for (const [action, selectorList] of Object.entries(SELECTORS)) {
    const button = findButton(selectorList);
    if (button) {
      console.log(`[smnflx] Clicking: ${action}`);
      button.click();
    }
  }
}

// ── Picture-in-Picture ──────────────────────────────────────────────────────
// Netflix puts `disablepictureinpicture` on its <video>, which hides the
// browser's native PiP control. We remove it; when the toggle is switched off
// we put it back on the videos we touched, so the player is as Netflix ships it.

const PIP_ATTR = "disablepictureinpicture";
const pipUnlocked = new WeakSet(); // videos we removed the attribute from

function unlockPiP() {
  if (!features.enablePiP) return;
  // The selector only matches videos that still carry the attribute, so this
  // is a no-op on most mutations.
  for (const video of document.querySelectorAll(`video[${PIP_ATTR}]`)) {
    video.removeAttribute(PIP_ATTR);
    pipUnlocked.add(video);
    console.log("[smnflx] PiP unlocked");
  }
}

function relockPiP() {
  for (const video of document.querySelectorAll("video")) {
    if (pipUnlocked.has(video)) {
      video.setAttribute(PIP_ATTR, "");
      pipUnlocked.delete(video);
    }
  }
}

function debugScan() {
  const visible = [...document.querySelectorAll("[data-uia]")]
    .filter(isVisible)
    .map((el) => ({
      tag:        el.tagName.toLowerCase(),
      "data-uia": el.getAttribute("data-uia"),
      text:       el.innerText?.trim().slice(0, 60) || "",
    }));
  if (visible.length) {
    console.log("[smnflx DEBUG] Visible data-uia elements:", visible);
  }
}

function onMutation() {
  clearTimeout(debounceTimer);
  // debounceTimer = setTimeout(DEBUG ? debugScan : scanAndClick, DEBOUNCE_MS);
  debounceTimer = setTimeout(() => {
  if (features.debugMode) debugScan();
  unlockPiP();
  scanAndClick();
  }, DEBOUNCE_MS);
}


// ── Bootstrap ─────────────────────────────────────────────────────────────────

function start() {
  if (!document.body) {
    window.addEventListener("DOMContentLoaded", start);
    return;
  }

  const observer = new MutationObserver(onMutation);
  observer.observe(document.body, {
    childList: true,
    subtree: true,
    // Also wake up if Netflix re-adds the PiP block to a video we unlocked.
    attributes: true,
    attributeFilter: [PIP_ATTR],
  });

  unlockPiP();
  scanAndClick();
  console.log("[smnflx] Extension active.");
}
