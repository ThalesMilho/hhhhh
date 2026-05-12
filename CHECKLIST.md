# ✅ Setup Checklist — Marzipano 360° Tour

## Pre-Flight Check (Before Opening Browser)

- [ ] **`index.html`** exists and is the NEW version (check: line 118 should have `appScript.src = 'app.js'`)
- [ ] **`app.js`** exists (NOT `app-working-new.js`, NOT `app-working.js`)
- [ ] **`libs/marzipano.js`** exists (download from https://www.marzipano.net/)
- [ ] **`style.css`** exists
- [ ] **`scenes/` folder** exists with PNG files:
  - [ ] `Gemini_Generated_Image_idiwl1idiwl1idiw.png`
  - [ ] `Gemini_Generated_Image_p54ciap54ciap54c.png`
  - [ ] `Gemini_Generated_Image_yt3ccfyt3ccfyt3c.png`

```
✅ Correct Structure:
your-project/
├── index.html
├── app.js
├── style.css
├── scenes/
│   ├── Gemini_Generated_Image_idiwl1idiwl1idiw.png
│   ├── Gemini_Generated_Image_p54ciap54ciap54c.png
│   └── Gemini_Generated_Image_yt3ccfyt3ccfyt3c.png
└── libs/
    └── marzipano.js

❌ Wrong Structure (DELETE THESE):
├── app-working-new.js  ← DELETE
├── app-working.js      ← DELETE
├── app-debug.js        ← DELETE
├── app-minimal.js      ← DELETE
└── index-old.html      ← DELETE
```

## Server & Browser Check

- [ ] Start local server:
  ```bash
  python3 -m http.server 8080
  # OR
  npx serve .
  ```

- [ ] Open browser: `http://localhost:8080`

- [ ] Open DevTools (F12) → Console tab

- [ ] **Should see:**
  ```
  ✅ Marzipano loaded successfully from local file
  ```

## Visual Check (Page Should Show)

- [ ] A panoramic image (NOT black screen)
- [ ] Navigation buttons at the bottom
- [ ] Scene title in the top-left corner
- [ ] Can click buttons to switch scenes
- [ ] Hotspots appear when you look around (purple dots with labels)

## Test Interactions

- [ ] **Click nav buttons** → scenes change smoothly
- [ ] **Drag mouse/touch** → view rotates
- [ ] **Scroll wheel** → zoom in/out
- [ ] **Close menu** → stays closed when clicking elsewhere

## Troubleshooting Quick Steps

### If Black Screen:
1. Open Console (F12)
2. Look for red error messages
3. Check if `libs/marzipano.js` exists
4. Try reloading (Ctrl+Shift+R for hard refresh)

### If "Cannot read properties of undefined":
1. Delete all old app files (`app-working-new.js`, etc.)
2. Keep ONLY `app.js`
3. Hard reload browser (Ctrl+Shift+R)

### If Spinner Spins Forever:
1. Check Console for 404 errors
2. Verify image paths in `scenes/` folder
3. Check file names match exactly (case-sensitive!)

### If Images Look Blurry:
1. Check image resolution (should be 4000x2000 or higher)
2. Try 5-10 second wait for full resolution to load

## Success Indicators ✅

- [ ] Page loads in < 2 seconds
- [ ] First scene appears (not black)
- [ ] Can navigate between scenes smoothly
- [ ] Console shows no errors (orange warnings are OK)
- [ ] Works on desktop and mobile
- [ ] Panorama is clear and sharp

---

## When Everything Works:

Congratulations! 🎉 Your 360° tour is live. 

**Next steps:**
1. Customize scenes in `app.js` if needed
2. Adjust hotspot positions (see README.md)
3. Deploy to production when ready

---

**Still stuck?** Check the **FIX_GUIDE.md** for detailed troubleshooting.
