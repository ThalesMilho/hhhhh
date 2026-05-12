# 360° Virtual Tour — Setup & Architecture Guide

## Quick Start (5 minutes)

### 1. Get Marzipano
Download the standalone build (single file, no npm needed):
https://www.marzipano.net/

Place `marzipano.js` inside `libs/marzipano.js`.

### 2. Add your panoramic images
Drop your equirectangular JPG files into `/scenes/`:
```
scenes/
├── entrance.jpg   (your lobby/entrance 360 photo)
├── room1.jpg
└── room2.jpg
```
**Image requirements:**
- Format: JPG (best compression) or PNG
- Aspect ratio: **2:1** (e.g. 4000×2000 px) — standard equirectangular
- Recommended size: 4000×2000 px for quality; 2000×1000 px for speed
- Keep under 3 MB per image for mobile performance

### 3. Open in a browser
You need a local server (browsers block local file loading for security):

**Option A — VS Code Live Server extension** (easiest)
Right-click `index.html` → "Open with Live Server"

**Option B — Python (built-in)**
```bash
cd virtual-tour
python3 -m http.server 8080
# Open: http://localhost:8080
```

**Option C — Node (if available)**
```bash
npx serve .
```

---

## File Structure
```
virtual-tour/
├── index.html        ← HTML shell + template tags
├── style.css         ← All styles (CSS custom properties)
├── app.js            ← All logic (IIFE, no globals)
├── scenes/
│   ├── entrance.jpg  ← First room loaded
│   ├── room1.jpg
│   └── room2.jpg
└── libs/
    └── marzipano.js  ← Download separately (see above)
```

---

## Adding a New Room

Open `app.js`. Find the `SCENES` array at the top. Add one object:

```javascript
{
  id:    'room3',          // unique id (no spaces)
  label: 'Room 3',         // name shown in nav bar + title
  src:   'scenes/room3.jpg',
  initialView: {
    yaw:   0,              // starting camera direction (radians)
    pitch: 0,              // 0 = horizon level
    fov:   Math.PI / 2     // 90° field of view
  },
  hotspots: [
    {
      yaw:    1.0,         // where in 3D the hotspot appears
      pitch: -0.1,
      target: 'entrance',  // id of scene to go to on click
      label:  'Back to Entrance'
    }
  ]
}
```

Drop `room3.jpg` in `/scenes/`. **That's it.** No other file changes needed.

---

## Hotspot Positioning

Yaw and pitch are in **radians**:

| Yaw value   | Direction     |
|-------------|---------------|
| 0           | Forward       |
| π/2 ≈ 1.57  | Right         |
| π ≈ 3.14    | Behind        |
| -π/2 ≈ -1.57| Left          |

| Pitch value  | Direction     |
|--------------|---------------|
| 0            | Horizon       |
| -0.3         | Slightly down |
| 0.3          | Slightly up   |

**Tip:** Start at yaw=0, pitch=0 and adjust by 0.1 increments until the hotspot is where you want it.

---

## Performance Notes

| Optimization          | What it does                                      |
|-----------------------|---------------------------------------------------|
| Lazy scene creation   | Scenes are built only on first visit (low RAM)    |
| `pinFirstLevel: true` | First tile stays in GPU memory (instant revisit)  |
| Single Viewer instance| One WebGL context shared across all scenes        |
| IIFE wrapper          | Zero global variable pollution                    |
| Template cloning      | Hotspot DOM built from `<template>` (fast/clean)  |
| Fragment batching     | Nav bar built in one DOM operation                |

---

## Troubleshooting

**Black screen** → Check browser console. Usually means:
- Image path is wrong (check `src` in SCENES)
- Running from `file://` without a local server
- `marzipano.js` not found in `libs/`

**Hotspot in wrong place** → Adjust `yaw` and `pitch` values in the manifest.

**Laggy on mobile** → Reduce image resolution to 2000×1000 px.
