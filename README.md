# Auto-Skip for Netflix 🍿

A lightweight, Manifest V3 Firefox extension that ensures uninterrupted binge-watching by automatically handling Netflix's pop-up prompts. 

Built completely from scratch with plain vanilla JavaScript, this extension requires no external libraries, no build tools, and respects your privacy by keeping everything strictly local.

## ✨ Features

- **Skips Intros:** Automatically clicks "Skip Intro" the moment it appears.
- **Skips Recaps:** Bypasses "Previously on..." recaps.
- **Auto-Plays Next Episode:** Automatically clicks the "Next Episode" button during the credits/outro.
- **Bypasses AFK Prompts:** Automatically clicks "Continue Watching" when Netflix asks "Are you still watching?".

## 🔒 Privacy

This extension operates **100% locally** on your device. 
- Zero data collection
- Zero telemetry
- Zero browsing history tracking
- No external server requests

## 🚀 Installation

### From the Firefox Add-ons Store
[Download on Firefox Add-ons](https://addons.mozilla.org/en-US/firefox/addon/supercharge-my-netflix/)

### Manual / Developer Installation
If you want to run the code locally or modify it:

1. Clone or download this repository.
2. Open Firefox and navigate to `about:debugging#/runtime/this-firefox`.
3. Click the **"Load Temporary Add-on..."** button.
4. Select the `manifest.json` file from this project's folder.
5. Open Netflix and enjoy!

## 🛠️ Technologies Used
- JavaScript (ES6+)
- Manifest V3 Browser Extension API
- Standard DOM Ob