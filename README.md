# RACER-X — Command Center

> High-Performance Racing Suite · Electron Desktop App

---

## Folder Structure

```
racer-x/
│
├── main.js                  # Electron main process (window creation, IPC)
├── preload.js               # Secure renderer ↔ main bridge (contextBridge)
├── package.json             # Dependencies & build config
│
├── pages/                   # HTML pages (one per view/route)
│   ├── hub.html             ← MAIN HUB (current)
│   ├── championship.html    (upcoming)
│   ├── race-tracker.html    (upcoming)
│   ├── race-data.html       (upcoming)
│   └── database.html        (upcoming)
│
├── css/                     # Stylesheets (modular)
│   ├── tokens.css           # Design tokens: colors, fonts, spacing, shadows
│   ├── base.css             # Reset, global utilities, animations
│   └── hub.css              # Hub page-specific styles
│   └── (championship.css)   (upcoming)
│
├── js/                      # JavaScript modules
│   ├── hub.js               # Hub logic: clock, dock nav, module cards
│   └── (championship.js)    (upcoming)
│
└── assets/
    ├── images/
    │   ├── hero.jpg          # Background racing hero image (add your own)
    │   ├── icon.png          # App icon (512x512 PNG)
    │   ├── icon.ico          # Windows icon
    │   └── icon.icns         # macOS icon
    └── fonts/                # Local fonts (optional, Google Fonts used by default)
```

---

## Setup & Run

```bash
# 1. Install dependencies
npm install

# 2. Start in development mode (DevTools enabled)
npm run dev

# 3. Production start
npm start

# 4. Build distributable
npm run build        # all platforms
npm run build:win    # Windows only
npm run build:mac    # macOS only
```

---

## Design System

| Token            | Value                        |
|------------------|------------------------------|
| Apex Red         | `#E10600`                    |
| Obsidian Base    | `#080808`                    |
| Display Font     | Bebas Neue                   |
| UI Font          | Archivo Narrow               |
| Mono Font        | Share Tech Mono              |
| Glass BG         | `rgba(15,15,15,0.65)`        |
| Border           | `rgba(255,255,255,0.06)`     |

---

## Adding Your Hero Image

1. Place a high-res wide racing track photo at `assets/images/hero.jpg`
2. Recommended: landscape, dark/moody tone, high contrast
3. The CSS applies a dark overlay + fade so any image works

---

## Pages Roadmap

- [x] Hub (main command center)
- [ ] Championship Tracker
- [ ] Race Tracker (manual entry)
- [ ] Race Data (JSON import)
- [ ] Database (cars / tracks / drivers)
