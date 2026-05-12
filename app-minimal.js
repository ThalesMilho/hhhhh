/**
 * Minimal 3D Tour - Quick Test Version
 */

(function () {
  'use strict';

  // Simple test scene with smaller image requirements
  var TEST_SCENES = [
    {
      id: 'sala',
      label: 'Sala de Estar',
      src: 'scenes/Gemini_Generated_Image_idiwl1idiwl1idiw.png',
      initialView: {
        yaw: 0,
        pitch: 0,
        fov: Math.PI / 3  // 60° - less demanding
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
          yaw: 3.14,  // opposite direction
          pitch: -0.2,
          target: 'sala',
          label: 'Voltar'
        }
      ]
    }
  ];

  // Global state
  var viewer = null;
  var sceneMap = {};
  var currentScene = null;

  // Wait for DOM and Marzipano
  function init() {
    console.log('Initializing minimal tour...');
    
    // Check if Marzipano is available
    if (typeof Marzipano === 'undefined') {
      console.error('Marzipano not loaded!');
      document.getElementById('loader').innerHTML = '<div style="color: red;">Error: Marzipano library not loaded</div>';
      return;
    }

    console.log('Marzipano loaded, creating viewer...');
    
    // Create viewer
    var panoElement = document.getElementById('pano');
    if (!panoElement) {
      console.error('Pano element not found!');
      return;
    }

    viewer = new Marzipano.Viewer(panoElement);
    console.log('Viewer created');

    // Create scenes
    TEST_SCENES.forEach(function(sceneData) {
      createScene(sceneData);
    });

    // Load first scene
    switchScene(TEST_SCENES[0].id);
  }

  function createScene(sceneData) {
    console.log('Creating scene:', sceneData.id);
    
    try {
      // Create source with error handling - try different API patterns
      var source;
      if (Marzipano.ImageSource && Marzipano.ImageSource.fromImage) {
        source = Marzipano.ImageSource.fromImage(sceneData.src);
      } else if (Marzipano.imageSource_fromImage) {
        source = Marzipano.imageSource_fromImage(sceneData.src);
      } else {
        throw new Error('ImageSource API not found');
      }
      
      // Create geometry (smaller size for performance)
      var geometry = new Marzipano.EquirectGeometry([{width: 2000}]);
      
      // Create view
      var view = new Marzipano.StaticView(sceneData.initialView);
      
      // Create scene
      var scene = viewer.createScene({
        source: source,
        geometry: geometry,
        view: view,
        pinFirstLevel: true
      });

      // Store scene
      sceneMap[sceneData.id] = {
        scene: scene,
        data: sceneData
      };

      console.log('Scene created:', sceneData.id);
      
    } catch(error) {
      console.error('Error creating scene', sceneData.id, ':', error);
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
    
    // Show loader
    var loader = document.getElementById('loader');
    loader.style.display = 'flex';

    // Switch scene
    sceneObj.scene.switchTo()
      .then(function() {
        currentScene = sceneId;
        updateUI(sceneObj.data);
        hideLoader();
        console.log('Scene loaded successfully:', sceneId);
      })
      .catch(function(error) {
        console.error('Scene switch failed:', error);
        loader.innerHTML = '<div style="color: red;">Failed to load: ' + error.message + '</div>';
      });
  }

  function updateUI(sceneData) {
    // Update title
    var titleElement = document.getElementById('scene-title');
    if (titleElement) {
      titleElement.textContent = sceneData.label;
    }

    // Update navigation
    updateNavigation();
  }

  function updateNavigation() {
    var navElement = document.getElementById('scene-nav');
    if (!navElement) return;

    // Clear existing nav
    navElement.innerHTML = '';

    // Add scene buttons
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

  // Initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    // DOM already loaded
    // Also wait a bit for Marzipano to load
    setTimeout(init, 1000);
  }

})();
