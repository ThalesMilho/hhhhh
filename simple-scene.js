// Simplified test scene configuration
var SIMPLE_SCENE = {
  id: 'test',
  label: 'Test Scene',
  src: 'scenes/Gemini_Generated_Image_idiwl1idiwl1idiw.png',
  initialView: {
    yaw: 0,
    pitch: 0,
    fov: Math.PI / 3  // 60° field of view (less demanding)
  },
  hotspots: []
};

// Test basic Marzipano initialization
(function() {
  'use strict';
  
  console.log('Starting simple Marzipano test...');
  
  // Check if Marzipano is available
  if (typeof Marzipano === 'undefined') {
    console.error('Marzipano not loaded!');
    return;
  }
  
  console.log('Marzipano loaded, creating viewer...');
  
  // Create viewer
  var viewer = new Marzipano.Viewer(document.getElementById('pano'));
  
  // Create scene
  var source = Marzipano.ImageSource.fromImage(SIMPLE_SCENE.src);
  var geometry = new Marzipano.EquirectGeometry([{width: 4000}]);
  var view = new Marzipano.StaticView(SIMPLE_SCENE.initialView.parameters);
  var scene = viewer.createScene({
    source: source,
    geometry: geometry,
    view: view,
    pinFirstLevel: true
  });
  
  console.log('Scene created, switching to scene...');
  
  // Switch to scene
  scene.switchTo()
    .then(function() {
      console.log('✅ Scene loaded successfully!');
      document.getElementById('loader').style.display = 'none';
    })
    .catch(function(err) {
      console.error('❌ Scene failed to load:', err);
      document.getElementById('loader').innerHTML = '<div style="color: white;">Error: ' + err.message + '</div>';
    });
  
})();
