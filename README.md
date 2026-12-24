<div align="center">
  <img src="website/logo.png" alt="Stashy Logo" width="72" height="72" />
  <h1>Stashy</h1>
  <p><strong>Notes that live on the edge of your screen.</strong></p>
  <p>
    A fast, local-first desktop scratchpad built for Windows with <strong>Tauri v2</strong> and <strong>Rust</strong>.
  </p>

  <p>
    <a href="https://github.com/Shree999751/Stashy/stargazers">
      <img src="https://img.shields.io/github/stars/Shree999751/Stashy?style=flat-square&label=GitHub%20Stars&color=facc15&labelColor=0f172a" alt="GitHub Stars" />
    </a>
    <img src="https://img.shields.io/badge/Platform-Windows%2010%20%2F%2011-0f172a?style=flat-square" alt="Windows 10/11" />
    <img src="https://img.shields.io/badge/Engine-Tauri%20v2%20%2B%20Rust-ef4444?style=flat-square" alt="Tauri v2 + Rust" />
    <img src="https://img.shields.io/badge/Installer-1.7%20MB-facc15?style=flat-square&labelColor=0f172a" alt="1.7 MB Installer" />
    <img src="https://img.shields.io/badge/License-MIT-22c55e?style=flat-square" alt="MIT License" />
  </p>
</div>

---

## About

**Stashy** is a lightweight desktop scratchpad designed to stay out of your way until the second you need it. Instead of opening a heavy browser tab or Electron workspace just to jot down a command, task, or snippet, Stashy docks quietly along your screen bezel as compact color-coded binder tabs.

- **Local-First & Zero Lock-In:** Notes are stored directly on disk as plain-text `.md` files with YAML frontmatter — no proprietary database, no cloud account required, and zero telemetry.
- **Native Footprint:** Built on Rust and Windows WebView2 (~28 MB resident memory, `1.7 MB` installer, `2.1 MB` portable `.zip`).
- **Built for Focus:** Tuck everything flush into the screen edge with one click, pin active notes over your workspace, or open the full board when you need to organize.

---

## Screenshots

### Website
![Stashy Website](docs/screenshots/website.png)

### Desktop App — Edge Dock & Note Editor
![Stashy Edge Dock](docs/screenshots/app-dock.png)

### Desktop App — All Notes Board
![Stashy Board](docs/screenshots/app-board.png)

---

## Features

- **Screen-Edge Docking & Auto-Tuck**
  - Docks cleanly to screen edges (`Right-Top`, `Right-Bottom`, `Left-Top`, `Left-Bottom`, `Top`, `Bottom`).
  - Idle binder tabs tuck into slim `12px` edge strips and expand on hover, with a manual tuck toggle (`›`) on the rail.
- **6 Tactile Binder Spines & Dark CLI Theme**
  - Color-coded binders (`Ideas`, `Work`, `College`, `Notes`, `Personal`, `CLI`) with customizable labels.
  - Dark terminal note theme (`#18181b`) with syntax highlighting for code snippets, YAML, and Markdown checklists.
- **Desktop Pinning & Rail Snap**
  - Drag and resize any note to float freely over other windows, or unpin to snap it cleanly back to the dock rail.
- **Full Dashboard & Workspaces**
  - Grid and list views, instant search, label filtering, archive/trash recovery, and an integrated Pomodoro focus timer & stopwatch.
- **Plain Markdown Sync**
  - Point Stashy to any local directory, OneDrive, Google Drive, or Obsidian vault folder to keep your `.md` notes synced.

---

## Downloads (Windows)

| Artifact | Type | Size | Path |
| :--- | :--- | :--- | :--- |
| **Windows Setup** | NSIS Installer (`.exe`) | `1.7 MB` | [`website/downloads/stashy-windows-x64-setup.exe`](website/downloads/stashy-windows-x64-setup.exe) |
| **Windows Portable** | Portable Binary (`.zip`) | `2.1 MB` | [`website/downloads/stashy-windows-x64.zip`](website/downloads/stashy-windows-x64.zip) |

Website: [`https://stashyy.cv`](https://stashyy.cv)

---

## Editions

| Feature | Free (`$0`) | Pro Lifetime (`$4` / `₹400` one-time) |
| :--- | :---: | :---: |
| Screen-edge docking & auto-tuck | ✓ | ✓ |
| 6 preset binder spines & local `.md` storage | ✓ | ✓ |
| Desktop note pinning & rail snap | ✓ | ✓ |
| Custom sync folder (OneDrive / Drive / Obsidian) | — | ✓ |
| Custom binder labels & Dark CLI theme | — | ✓ |
| Unlimited notes & multi-note pinning | — | ✓ |

---

## Development

### Prerequisites
- **Node.js** `22.22+` or `24.8+`
- **Rust & Cargo** (stable)
- **Windows:** Microsoft C++ Build Tools & WebView2 Runtime

### Commands

```bash
# Install dependencies
npm install

# Run the desktop app in development mode (Vite + Tauri)
npm run tauri dev

# Run only the app UI in browser (http://localhost:5173)
npm run dev

# Run only the landing website (http://localhost:3000)
npm run website
```

### Production Build

```bash
# Build frontend bundle + Windows NSIS installer
npm run tauri build -- --bundles nsis
```

---

## Testing

```bash
# Rust backend unit tests (Markdown frontmatter round-trip & settings)
cd src-tauri && cargo test

# End-to-end tests (Website + App in Chromium via e2e)
npx e2e run tests/website.e2e.ts --target website --retries 0
npx e2e run tests/app.e2e.ts --target app --retries 0
```

---

## Project Structure

```text
Stashy2.0/
├── src/            # Desktop app UI (HTML, CSS, Vanilla ES modules)
├── src-tauri/      # Rust backend, Tauri v2 config, Markdown file I/O
├── website/        # Static landing page & Windows release downloads
├── tests/          # End-to-end test suites (website.e2e.ts, app.e2e.ts)
└── e2e.config.ts   # Multi-target e2e runner configuration
```

---

## License

MIT License — built by [Shree999751](https://github.com/Shree999751/Stashy).
