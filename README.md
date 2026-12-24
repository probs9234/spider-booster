<div align="center">

<img src="public/logo.png" alt="Spider Booster Logo" width="120" />

# 🕷️ SPIDER BOOSTER

**A Cyberpunk-themed Windows PC Optimizer & Process Booster built with Electron + Vite.**  
Keep the apps you need running at peak priority — terminate everything else with one click.

![Version](https://img.shields.io/badge/version-2.0.0-red?style=for-the-badge)
![Platform](https://img.shields.io/badge/platform-Windows-0078D6?style=for-the-badge&logo=windows)
![Electron](https://img.shields.io/badge/Electron-Desktop-47848F?style=for-the-badge&logo=electron)
![Developer](https://img.shields.io/badge/Developer-Probs-black?style=for-the-badge)

</div>

---

## ✨ Features

- **🎯 Clean App View:** Displays only real, open applications and software with their native Windows icons — just like Task Manager's *Apps* tab. No clutter from confusing system services.
- **⚡ Full Override Termination:** One click on **`EXECUTE OVERRIDE`** closes unwanted apps *and* non-essential background services (while keeping your selected **Target Apps**, **SAFE** whitelist, and core Windows/GPU/audio/driver processes protected).
- **🖥️ 3 Optimization Modes:**
  - **BOOSTER (GPU+MAX):** Sets selected targets to `High` CPU priority, enables high-performance GPU preference, and activates the Windows High Performance power plan.
  - **PERFORMANCE:** Sets selected targets to `AboveNormal` priority and activates High Performance power plan.
  - **FOCUS:** Turns on Do Not Disturb (mutes notifications) and switches to Power Saver mode.
- **🛡️ Built-in Self-Protection:** Automatically protects Windows core processes, GPU drivers (Intel/NVIDIA/AMD), Audio, Defender, Explorer, Task Manager, and Spider Booster itself.
- **🔄 One-Click Restore (`STOP OVERRIDE`):** Reverts power plan back to Balanced, disables Do Not Disturb, and resets priorities.
- **💾 Persistent Config:** Remembers your target apps and whitelist per mode (`spider_booster_config.json` in `%APPDATA%`).
- **🎬 Cyberpunk Terminal Intro:** Animated 10-second boot splash screen with click-to-skip.

---

## 📸 Screenshots

> Add your own screenshots inside a `docs/` folder and update the paths below if needed.

| Main Dashboard (Red & Black Cyberpunk UI) | Task Manager After Override |
| :---: | :---: |
| ![Spider Booster UI](docs/dashboard.png) | ![Override Result](docs/result.png) |

---

## 📥 Download & Install (For Users)

1. Go to the [**Releases**](https://github.com/probs9234/spider-booster/releases) page on GitHub.
2. Download **`Spider Booster Setup 2.0.0.exe`**.
3. Run the installer and follow the setup steps.
4. Launch **Spider Booster** from your Desktop or Start Menu.
   - *Tip:* Right-click → **Run as administrator** if you also want to close admin-level background utilities.

---

## 🚀 How to Use (Step-by-Step Process)

1. **Open Spider Booster** and wait for the intro terminal animation (or click any button to skip straight to the dashboard).
2. **Choose a Mode:** Select **BOOSTER (GPU+MAX)**, **PERFORMANCE**, or **FOCUS**.
3. **Pick Your Target Apps (Left Column):** Click the checkbox (`✓`) next to the apps you want to **keep open and boost** (e.g. your game, browser, or editor).
4. **Check Whitelist (Right Column):** Any app marked **`SAFE`** stays open without boosting; anything marked **`KILL`** gets closed.
5. **Click `EXECUTE OVERRIDE`:**
   - Target apps receive priority/GPU boost.
   - Power plan / DND settings are applied.
   - All unwanted apps & background services are terminated.
6. **When You're Done, Click `STOP OVERRIDE`:** Restores your PC back to default Balanced settings.

---

## 🛠️ Run From Source (For Developers)

### Prerequisites
- [Node.js](https://nodejs.org/) (v18+ recommended)
- Windows 10 / 11

### Setup & Run
```powershell
git clone https://github.com/probs9234/spider-booster.git
cd spider-booster
npm install
npm run dev
```

### Build Windows Installer (`.exe`)
```powershell
npm run dist
```
The compiled installer will be created at:
```text
release/Spider Booster Setup 2.0.0.exe
```

---

## 📂 Project Structure

```text
pcfaster/
├── main.js          # Electron main process (IPC, process filtering, kill/boost/power/DND)
├── preload.cjs      # Secure contextBridge exposing electronAPI to the renderer
├── src/
│   ├── main.js      # UI state, modes, search, override & stop logic
│   └── style.css    # Red & Black Cyberpunk styling
├── public/          # Logo & background assets
├── index.html       # App entry HTML
└── package.json     # Scripts & electron-builder configuration
```

---

## ⚠️ Disclaimer

- Spider Booster protects critical Windows, GPU, audio, security, and terminal processes automatically.
- Always double-check your selected **Target Apps** and **SAFE** list before running **Execute Override** so unsaved work is not closed.

---

<div align="center">

Made with ❤️ by **DEVELOPER: PROBS**

</div>
