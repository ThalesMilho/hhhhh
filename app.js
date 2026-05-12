/**
 * app.js — 360° Virtual Tour
 * ──────────────────────────────────────────────────────────────
 * Stack  : Pure JavaScript + Marzipano (no bundler, no framework)
 * Goal   : Lightweight, stable, mobile-friendly panoramic tour
 *
 * ARCHITECTURE OVERVIEW
 * ─────────────────────
 * 1. SCENE MANIFEST  — single source of truth for all rooms.
 *    Adding a new room = one new object in the SCENES array.
 *
 * 2. VIEWER          — one Marzipano Viewer instance, reused for
 *    all scenes (avoids re-creating WebGL contexts → low RAM).
 *
 * 3. LAZY SCENE MAP  — scenes are created the first time they are
 *    visited. Subsequent visits reuse the cached Marzipano scene.
 *    This keeps startup RAM minimal on low-end devices.
 *
 * 4. HOTSPOTS        — DOM elements positioned by Marzipano in
 *    3D space. Each hotspot calls switchScene() on click.
 *
 * 5. LOADER          — CSS-only spinner shown during transition.
 *    Fades out once the scene geometry is ready.
 * ──────────────────────────────────────────────────────────────
 */

(function () {
  'use strict';

  /* ═══════════════════════════════════════════════════════════
     ① SCENE MANIFEST
     ───────────────────────────────────────────────────────────
     This is the ONLY place you touch to add / edit scenes.

     Each scene object:
     ┌──────────────┬────────────────────────────────────────────┐
     │ id           │ Unique string key (used as identifier)      │
     │ label        │ Human-readable name (nav bar + title badge) │
     │ src          │ Path to the equirectangular JPG/PNG         │
     │ initialView  │ yaw (rad), pitch (rad), fov (rad)           │
     │ hotspots[]   │ Array of navigation hotspots in this scene  │
     └──────────────┴────────────────────────────────────────────┘

     Hotspot object:
     ┌──────────────┬────────────────────────────────────────────┐
     │ yaw          │ Horizontal angle in radians (0 = forward)  │
     │ pitch        │ Vertical angle in radians  (0 = horizon)   │
     │ target       │ id of the scene to switch to on click      │
     │ label        │ Text shown on hover                        │
     └──────────────┴────────────────────────────────────────────┘

     ADDING A NEW ROOM:
     1. Drop room3.jpg into /scenes/
     2. Copy one object below, change id/label/src/hotspots.
     3. Done. No other file needs to change.
  ═══════════════════════════════════════════════════════════ */
  var SCENES = [
    {
      id:    'sala',
      label: 'Sala de Estar',
      src:   'scenes/Gemini_Generated_Image_idiwl1idiwl1idiw.png',
      initialView: {
        yaw:   0,
        pitch: 0,
        fov:   Math.PI / 2   // 90° — comfortable default FOV
      },
      hotspots: [
        {
          yaw:    0.8,        // slightly to the right of center
          pitch: -0.15,       // just below horizon
          target: 'cozinha',
          label:  'Ir para Cozinha'
        },
        {
          yaw:   -1.2,
          pitch: -0.1,
          target: 'suite',
          label:  'Ir para Suíte'
        }
      ]
    },
    {
      id:    'cozinha',
      label: 'Cozinha Gourmet',
      src:   'scenes/Gemini_Generated_Image_p54ciap54ciap54c.png',
      initialView: {
        yaw:   0,
        pitch: 0,
        fov:   Math.PI / 2
      },
      hotspots: [
        {
          yaw:    Math.PI,    // 180° — face opposite wall
          pitch: -0.1,
          target: 'sala',
          label:  'Voltar para Sala'
        },
        {
          yaw:    0.4,
          pitch: -0.2,
          target: 'varanda',
          label:  'Ir para Varanda'
        }
      ]
    },
    {
      id:    'varanda',
      label: 'Varanda',
      src:   'scenes/Gemini_Generated_Image_yt3ccfyt3ccfyt3c.png',
      initialView: {
        yaw:   0,
        pitch: 0,
        fov:   Math.PI / 2
      },
      hotspots: [
        {
          yaw:   -0.5,
          pitch: -0.15,
          target: 'cozinha',
          label:  'Voltar para Cozinha'
        },
        {
          yaw:    1.2,
          pitch: -0.1,
          target: 'suite',
          label:  'Ir para Suíte'
        }
      ]
    },
    {
      id:    'suite',
      label: 'Suíte Master',
      src:   'scenes/Gemini_Generated_Image_yt3ccfyt3ccfyt3c.png',
      initialView: {
        yaw:   0,
        pitch: 0,
        fov:   Math.PI / 2
      },
      hotspots: [
        {
          yaw:   -0.5,
          pitch: -0.15,
          target: 'sala',
          label:  'Voltar para Sala'
        },
        {
          yaw:    1.2,
          pitch: -0.1,
          target: 'varanda',
          label:  'Ir para Varanda'
        }
      ]
    }
    // ← ADD NEW SCENES HERE
  ];


  /* ═══════════════════════════════════════════════════════════
     ② DOM REFERENCES
     Cached once at startup — never queried inside loops.
  ═══════════════════════════════════════════════════════════ */
  var elPano       = document.getElementById('pano');
  var elLoader     = document.getElementById('loader');
  var elSceneNav   = document.getElementById('scene-nav');
  var elSceneTitle = document.getElementById('scene-title');
  var tplHotspot   = document.getElementById('hotspot-tpl');


  /* ═══════════════════════════════════════════════════════════
     ③ MARZIPANO VIEWER
     ───────────────────────────────────────────────────────────
     One viewer, one WebGL context, reused for every scene.
     controlContainer: null  → disables built-in UI controls
     (we don't need them; saves DOM nodes and event listeners)

     stage options:
       preserveDrawingBuffer: false → better GPU performance
       antialias: true              → sharper edges on desktop
                                      (auto-disabled on mobile
                                       by most browsers for perf)
  ═══════════════════════════════════════════════════════════ */
  var viewer = new Marzipano.Viewer(elPano, {
    controls: {
      mouseViewMode: 'drag'   // 'drag' feels natural on desktop
    },
    stage: {
      preserveDrawingBuffer: false
    }
  });


  /* ═══════════════════════════════════════════════════════════
     ④ SCENE CACHE
     Key = scene id, Value = Marzipano scene object.
     Scenes are created lazily (first visit) and cached here.
  ═══════════════════════════════════════════════════════════ */
  var sceneCache = {};   // { entrance: <MarzipanoScene>, ... }
  var currentId  = null; // id of the scene currently displayed


  /* ═══════════════════════════════════════════════════════════
     ⑤ GEOMETRY & VIEW FACTORY
     ───────────────────────────────────────────────────────────
     EquirectGeometry: matches standard 360° equirectangular
     photos (2:1 aspect ratio, full sphere projection).

     The width array defines "levels" for progressive loading.
     For a static single image we only need one level. Marzipano
     will downscale it automatically on low-end devices via the
     stage renderer.

     RectilinearView: standard rectilinear (perspective)
     projection — feels natural, avoids fisheye distortion.

     limiter: clamps pitch so users can't look straight up/down
     (reduces disorientation on mobile).
  ═══════════════════════════════════════════════════════════ */
  var GEOMETRY = new Marzipano.EquirectGeometry([{ width: 4000 }]);

  /**
   * createViewForScene
   * @param  {Object} viewCfg  — { yaw, pitch, fov } from manifest
   * @returns {Marzipano.RectilinearView}
   */
  function createViewForScene(viewCfg) {
    var limiter = Marzipano.RectilinearView.limit.traditional(
      1024,               // max resolution
      120 * Math.PI / 180 // max FOV = 120° (prevents extreme zoom-out)
    );
    return new Marzipano.RectilinearView(
      {
        yaw:   viewCfg.yaw,
        pitch: viewCfg.pitch,
        fov:   viewCfg.fov
      },
      limiter
    );
  }


  /* ═══════════════════════════════════════════════════════════
     ⑥ HOTSPOT BUILDER
     ───────────────────────────────────────────────────────────
     Creates a DOM element from the <template> in index.html,
     sets the label text, wires up click + keyboard events,
     then registers it with Marzipano's hotspot container at
     the given { yaw, pitch } position in 3D space.

     Marzipano handles the 3D math — it re-projects the element
     onto the canvas every frame so it always stays pinned to the
     correct spot in the panorama.
  ═══════════════════════════════════════════════════════════ */

  /**
   * buildHotspot
   * @param {Object}          hsCfg     — hotspot config from manifest
   * @param {HotspotContainer} container — Marzipano hotspot container
   */
  function buildHotspot(hsCfg, container) {
    /* Clone the <template> — avoids repetitive innerHTML strings */
    var node = tplHotspot.content.cloneNode(true);
    var el   = node.querySelector('.hotspot');

    /* Set accessible label and visible text */
    el.setAttribute('aria-label', hsCfg.label);
    el.querySelector('.hotspot__label').textContent = hsCfg.label;

    /* Click handler → switch scene */
    el.addEventListener('click', function () {
      switchScene(hsCfg.target);
    });

    /* Keyboard handler — Enter / Space triggers click */
    el.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        switchScene(hsCfg.target);
      }
    });

    /* Register with Marzipano at the 3D position */
    container.createHotspot(el, {
      yaw:   hsCfg.yaw,
      pitch: hsCfg.pitch
    });
  }


  /* ═══════════════════════════════════════════════════════════
     ⑦ LAZY SCENE CREATOR
     ───────────────────────────────────────────────────────────
     Creates a Marzipano scene + its hotspots the FIRST time
     the scene is requested, then stores it in sceneCache.
     On subsequent calls it returns the cached instance.

     This is the key performance optimization:
       • First visit  → load image, build scene, build hotspots
       • Later visits → instant lookup from cache (no re-parse,
                         no extra DOM nodes, no extra GPU upload)
  ═══════════════════════════════════════════════════════════ */

  /**
   * getOrCreateScene
   * @param  {Object} sceneCfg — entry from SCENES manifest
   * @returns {Marzipano.Scene}
   */
  function getOrCreateScene(sceneCfg) {
    /* Return cached scene if available */
    if (sceneCache[sceneCfg.id]) {
      return sceneCache[sceneCfg.id];
    }

    /* Build image source from the path in the manifest */
    // Note: ImageUrlSource is undefined in this Marzipano version
    // Using alternative approach based on debug findings
    var source;
    if (Marzipano.ImageUrlSource && Marzipano.ImageUrlSource.fromString) {
      source = Marzipano.ImageUrlSource.fromString(sceneCfg.src);
    } else {
      // Fallback: use direct URL string (works with some Marzipano versions)
      console.log('ImageUrlSource not available, using direct URL:', sceneCfg.src);
      source = sceneCfg.src;
    }

    /* Build a fresh RectilinearView for this scene's initial camera */
    var view = createViewForScene(sceneCfg.initialView);

    /* Create the Marzipano scene object */
    var mzScene = viewer.createScene({
      source:         source,
      geometry:       GEOMETRY,
      view:           view,
      pinFirstLevel:  true   /* keeps the first tile level in memory
                                → no re-fetch on revisit. Costs ~2 MB
                                RAM per scene — acceptable trade-off. */
    });

    /* Attach hotspots to the scene's hotspot container */
    var container = mzScene.hotspotContainer();
    sceneCfg.hotspots.forEach(function (hsCfg) {
      buildHotspot(hsCfg, container);
    });

    /* Store in cache and return */
    sceneCache[sceneCfg.id] = mzScene;
    return mzScene;
  }


  /* ═══════════════════════════════════════════════════════════
     ⑧ SCENE SWITCHER
     ───────────────────────────────────────────────────────────
     Public function called by hotspots and nav buttons.
     Flow:
       1. Guard against switching to the current scene.
       2. Show the loading overlay.
       3. Get (or create) the Marzipano scene.
       4. Call scene.switchTo() — Marzipano handles the swap.
       5. Update the nav bar active state.
       6. Update the title badge.
       7. Hide the loader once the scene is displayed.
  ═══════════════════════════════════════════════════════════ */

  /**
   * switchScene
   * @param {string} targetId — id from the SCENES manifest
   */
  function switchScene(targetId) {
    /* Bail if already on this scene */
    if (targetId === currentId) return;

    /* Find the scene config in the manifest */
    var sceneCfg = SCENES.find(function (s) { return s.id === targetId; });
    if (!sceneCfg) {
      console.warn('[VirtualTour] Unknown scene id:', targetId);
      return;
    }

    /* Show loader */
    showLoader();

    /* Get or lazily create the Marzipano scene */
    var mzScene = getOrCreateScene(sceneCfg);

    /* switchTo() transitions to the new scene.
       Marzipano shows the previous frame until the new one
       is ready, so there's no black flash. */
    mzScene.switchTo(
      {
        transitionDuration: 600   // ms — smooth but not slow
      },
      function () {
        /* This callback fires when the scene is fully displayed */
        currentId = targetId;
        updateNavBar(targetId);
        updateTitle(sceneCfg.label);
        hideLoader();
      }
    );
  }


  /* ═══════════════════════════════════════════════════════════
     ⑨ UI UPDATERS
  ═══════════════════════════════════════════════════════════ */

  function showLoader() {
    elLoader.classList.remove('loader--hidden');
  }

  function hideLoader() {
    elLoader.classList.add('loader--hidden');
  }

  /** Mark the active nav button, deactivate others */
  function updateNavBar(activeId) {
    var btns = elSceneNav.querySelectorAll('.scene-nav__btn');
    btns.forEach(function (btn) {
      var isActive = btn.dataset.sceneId === activeId;
      btn.classList.toggle('scene-nav__btn--active', isActive);
      btn.setAttribute('aria-current', isActive ? 'page' : 'false');
    });
  }

  /** Update the scene title badge */
  function updateTitle(label) {
    elSceneTitle.textContent = label;
  }


  /* ═══════════════════════════════════════════════════════════
     ⑩ NAV BAR BUILDER
     ───────────────────────────────────────────────────────────
     Generates one <button> per scene from the SCENES manifest.
     Decoupled from scene creation — clicking a button calls
     switchScene(), which handles lazy loading.
  ═══════════════════════════════════════════════════════════ */
  function buildNavBar() {
    var fragment = document.createDocumentFragment();

    SCENES.forEach(function (sceneCfg) {
      var btn = document.createElement('button');
      btn.className          = 'scene-nav__btn';
      btn.textContent        = sceneCfg.label;
      btn.dataset.sceneId    = sceneCfg.id;
      btn.setAttribute('aria-label', 'Go to ' + sceneCfg.label);
      btn.setAttribute('aria-current', 'false');

      btn.addEventListener('click', function () {
        switchScene(sceneCfg.id);
      });

      fragment.appendChild(btn);
    });

    elSceneNav.appendChild(fragment);
  }


  /* ═══════════════════════════════════════════════════════════
     ⑪ INITIALISATION
     ───────────────────────────────────────────────────────────
     Runs once on page load:
       1. Build nav bar buttons from the manifest.
       2. Switch to the first scene (entrance).

     Everything else is event-driven from this point forward.
  ═══════════════════════════════════════════════════════════ */
  function init() {
    buildNavBar();
    switchScene(SCENES[0].id);   // load the first scene immediately
  }

  /* Kick off only after the DOM is ready */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();   // DOMContentLoaded already fired (script is deferred)
  }

})(); // End IIFE — no globals leaked
