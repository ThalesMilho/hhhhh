/**
 * Working 3D Tour - Using Correct Marzipano API
 */

(function () {
  'use strict';

  // Test scenes
  var TEST_SCENES = [
    {
      id: 'sala',
      label: 'Sala de Estar',
      src: 'scenes/Gemini_Generated_Image_idiwl1idiwl1idiw.png',
      initialView: {
        yaw: 0,
        pitch: 0,
        fov: Math.PI / 3
      },
      hotspots: [
        {
          yaw: 1.0,
          pitch: -0.2,
          target: 'cozinha',
          label: 'Cozinha'
        }
      ]
    },
    {
      id: 'cozinha', 
      label: 'Cozinha',
      src: 'scenes/Gemini_Generated_Image_p54ciap54ciap54c.png',
      initialView: {
        yaw: 0,
        pitch: 0,
        fov: Math.PI / 3
      },
      hotspots: [
        {
          yaw: 3.14,
          pitch: -0.2,
          target: 'sala',
          label: 'Voltar'
        }
      ]
    }
  ];

  var viewer = null;
  var sceneMap = {};
  var currentScene = null;

  function init() {
    console.log('Initializing working tour...');
    
    if (typeof Marzipano === 'undefined') {
      console.error('Marzipano not loaded!');
      document.getElementById('loader').innerHTML = '<div style="color: red;">❌ Marzipano library not loaded</div>';
      return;
    }

    console.log('Marzipano object:', Marzipano);
    console.log('Available methods:', Object.keys(Marzipano));

    var panoElement = document.getElementById('pano');
    if (!panoElement) {
      console.error('Pano element not found!');
      return;
    }

    // Create viewer
    viewer = new Marzipano.Viewer(panoElement);
    console.log('✅ Viewer created');

    // Create scenes using different approaches
    TEST_SCENES.forEach(function(sceneData) {
      createSceneWithFallback(sceneData);
    });

    // Load first scene
    switchScene(TEST_SCENES[0].id);
  }

  function createSceneWithFallback(sceneData) {
    console.log('Creating scene:', sceneData.id);
    
    try {
      var source, geometry, view, scene;

      // Method 1: Try standard ImageSource API
      if (Marzipano.ImageSource) {
        console.log('Trying Marzipano.ImageSource...');
        source = Marzipano.ImageSource.fromImage(sceneData.src);
        console.log('✅ ImageSource.fromImage worked');
      }
      // Method 2: Try lowercase imageSource
      else if (Marzipano.imageSource) {
      // Create scene
      console.log('Creating scene...');
      var scene = viewer.createScene({
        source: source,
        geometry: geometry,
        view: view,
        pinFirstLevel: true
      });

      sceneMap[sceneData.id] = {
        scene: scene,
        data: sceneData
      };

      console.log('✅ Scene created:', sceneData.id);
      
    } catch(error) {
      console.error('❌ Error creating scene', sceneData.id, ':', error);
      document.getElementById('loader').innerHTML = '<div style="color: orange;">Scene error: ' + error.message + '</div>';
    }
  }

  function switchScene(sceneId) {
    if (sceneId === currentScene) return;
    
    var sceneObj = sceneMap[sceneId];
    if (!sceneObj) {
      console.error('Scene not found:', sceneId);
      return;
    }

    console.log('Switching to scene:', sceneId);
    
    var loader = document.getElementById('loader');
    loader.style.display = 'flex';

    sceneObj.scene.switchTo()
      .then(function() {
        currentScene = sceneId;
        updateUI(sceneObj.data);
        hideLoader();
        console.log('✅ Scene loaded successfully:', sceneId);
      })
      .catch(function(error) {
        console.error('❌ Scene switch failed:', error);
        loader.innerHTML = '<div style="color: red;">Failed to load: ' + error.message + '</div>';
      });
  }

  function updateUI(sceneData) {
    var titleElement = document.getElementById('scene-title');
    if (titleElement) {
      titleElement.textContent = sceneData.label;
    }

    updateNavigation();
  }

  function updateNavigation() {
    var navElement = document.getElementById('scene-nav');
    if (!navElement) return;

    navElement.innerHTML = '';

    TEST_SCENES.forEach(function(sceneData) {
      var button = document.createElement('button');
      button.className = 'scene-nav__button';
      button.textContent = sceneData.label;
      button.setAttribute('data-scene', sceneData.id);
      
      if (sceneData.id === currentScene) {
        button.classList.add('active');
      }

      button.addEventListener('click', function() {
        switchScene(sceneData.id);
      });

      navElement.appendChild(button);
    });
  }

  function hideLoader() {
    var loader = document.getElementById('loader');
    loader.style.opacity = '0';
    setTimeout(function() {
      loader.style.display = 'none';
    }, 500);
  }

  // Initialize
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    setTimeout(init, 1000);
  }

})();
