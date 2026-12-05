# Supercharge my Netflix 🍿

A lightweight browser extension that ensures uninterrupted binge-watching by automatically handling Netflix's pop-up prompts — no libraries, no build tools, no external requests.

Available for both **Firefox** and **Microsoft Edge** (Manifest V3).

---

## ✨ Features

- **Auto Skip Intro** — Clicks "Skip Intro" the moment it appears.
- **Auto Skip Recap** — Bypasses "Previously on..." recaps without lifting a finger.
- **Auto-Play Next Episode** — Clicks the "Next Episode" button during credits.
- **Dismiss AFK Prompts** — Automatically confirms "Are you still watching?" so your session never pauses.
- **Enable Picture-in-Picture** — Netflix blocks the browser's built-in PiP on its player; this removes the block so you can pop the video out. Switching it off restores Netflix's default.
- **Toggle via Popup** — Click the toolbar icon to turn Auto Skip or PiP on or off instantly — no page reload needed.

## 🛠️ Developer Tools

**Debug Mode** — When enabled, the extension also logs all visible `data-uia` elements to the browser console whenever the player UI changes. Skipping keeps working as normal (turn Auto Skip off if you want to only observe). Useful for diagnosing selector drift if Netflix updates its markup.

Enable it from the popup → *Developer → Debug Mode*, then open DevTools (F12) → Console on any Netflix page.

---

## 🔒 Privacy

This extension operates **100% locally** on your device.

- Zero data collection
- Zero telemetry
- Zero browsing history tracking
- No external server requests

---

## 🚀 Installation

### Firefox

**From the Add-ons Store (recommended)**
https://addons.mozilla.org/en-US/firefox/addon/supercharge-my-netflix/

**Manual / Developer Installation**
1. Clone or download this repository.
2. Open Firefox and navigate to `about:debugging#/runtime/this-firefox`.
3. Click **Load Temporary Add-on...**.
4. Select `firefox/manifest.json`.
5. Open Netflix and enjoy uninterrupted watching.

### Edge

**From the Edge Add-ons Store (recommended)**
*(Edge Web Store listing is under review. Use the manual steps below.)*

**Manual / Developer Installation**
1. Clone or download this repository.
2. Open Edge and navigate to `edge://extensions`.
3. Enable **Developer mode** (top-right toggle).
4. Click **Load unpacked** and select the `edge/` folder.
5. Open Netflix — the extension activates automatically.


---

## 📖 Usage

Once installed the extension runs automatically on Netflix. The toolbar popup gives you a live status indicator (green dot = active on the current tab) and a toggle to pause all skipping without uninstalling the extension.

---

## 🤝 Contributing

Contributions are welcome. Please open an issue first to discuss what you'd like to change, then submit a pull request.

If Netflix updates its player markup and a selector stops working, the quickest fix is to enable Debug Mode, watch the console on a Netflix page, find the new `data-uia` attribute, and send a PR updating the relevant selector list in `content.js`.

---

## 📄 License

MIT — see [LICENSE](LICENSE) for details.

---

## 📞 Support

Open an issue on GitHub if you run into problems.