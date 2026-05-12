/**
 * Debug 3D Tour - Show All Available Marzipano APIs
 */

(function () {
  'use strict';

  var TEST_SCENES = [
    {
      id: 'sala',
      label: 'Sala de Estar',
      src: 'scenes/Gemini_Generated_Image_idiwl1idiwl1idiw.png',
      initialView: {
        yaw: 0,
        pitch: 0,
        fov: Math.PI / 3
      }
    }
  ];

  function init() {
    console.log('=== MARZIPANO DEBUG ===');
    console.log('Marzipano object:', Marzipano);
    console.log('Type of Marzipano:', typeof Marzipano);
    
    if (typeof Marzipano !== 'undefined') {
      console.log('Available keys:', Object.keys(Marzipano));
      console.log('Available methods:', Object.getOwnPropertyNames(Marzipano));
      console.log('Marzipano prototype:', Object.getPrototypeOf(Marzipano));
      
      // Check specific components
      console.log('--- COMPONENTS ---');
      console.log('ImageSource:', Marzipano.ImageSource);
      console.log('imageSource:', Marzipano.imageSource);
      console.log('EquirectGeometry:', Marzipano.EquirectGeometry);
      console.log('equirectGeometry:', Marzipano.equirectGeometry);
      console.log('StaticView:', Marzipano.StaticView);
      console.log('staticView:', Marzipano.staticView);
      console.log('View:', Marzipano.View);
      console.log('RectilinearView:', Marzipano.RectilinearView);
      console.log('Viewer:', Marzipano.Viewer);
      
      // Try to find the correct way to create things
      console.log('--- TESTING CREATION ---');
      
      // Test viewer creation
      try {
        var viewer = new Marzipano.Viewer(document.getElementById('pano'));
        console.log('✅ Viewer created successfully');
        
        // Test different image source methods
        if (typeof Marzipano.ImageSource === 'function') {
          console.log('Marzipano.ImageSource is a function');
          if (typeof Marzipano.ImageSource.fromImage === 'function') {
            console.log('✅ Marzipano.ImageSource.fromImage exists');
          }
        }
        
        // Try direct approach
        var testImage = 'scenes/Gemini_Generated_Image_idiwl1idiwl1idiw.png';
        console.log('Testing image source creation with:', testImage);
        
        // Method 1: Direct fromImage
        if (Marzipano.ImageSource && Marzipano.ImageSource.fromImage) {
          try {
            var source1 = Marzipano.ImageSource.fromImage(testImage);
            console.log('✅ Method 1 worked:', source1);
          } catch(e) {
            console.log('❌ Method 1 failed:', e.message);
          }
        }
        
        // Method 2: Try creating directly
        if (typeof Marzipano.createImageSource === 'function') {
          try {
            var source2 = Marzipano.createImageSource(testImage);
            console.log('✅ Method 2 worked:', source2);
          } catch(e) {
            console.log('❌ Method 2 failed:', e.message);
          }
        }
        
        // Method 3: Try with URL string directly
        try {
          var source3 = testImage;
          console.log('✅ Method 3: Using direct URL');
        } catch(e) {
          console.log('❌ Method 3 failed:', e.message);
        }
        
        // Test geometry creation
        console.log('Testing geometry creation...');
        
        if (Marzipano.EquirectGeometry) {
          try {
            var geo1 = new Marzipano.EquirectGeometry([{width: 2000}]);
            console.log('✅ EquirectGeometry worked:', geo1);
          } catch(e) {
            console.log('❌ EquirectGeometry failed:', e.message);
          }
        }
        
        if (Marzipano.equirectGeometry) {
          try {
            var geo2 = new Marzipano.equirectGeometry([{width: 2000}]);
            console.log('✅ equirectGeometry worked:', geo2);
          } catch(e) {
            console.log('❌ equirectGeometry failed:', e.message);
          }
        }
        
        // Test view creation
        console.log('Testing view creation...');
        var viewParams = {yaw: 0, pitch: 0, fov: Math.PI / 3};
        
        if (Marzipano.StaticView) {
          try {
            var view1 = new Marzipano.StaticView(viewParams);
            console.log('✅ StaticView worked:', view1);
          } catch(e) {
            console.log('❌ StaticView failed:', e.message);
          }
        }
        
        if (Marzipano.staticView) {
          try {
            var view2 = new Marzipano.staticView(viewParams);
            console.log('✅ staticView worked:', view2);
          } catch(e) {
            console.log('❌ staticView failed:', e.message);
          }
        }
        
        if (Marzipano.View) {
          try {
            var view3 = new Marzipano.View(viewParams);
            console.log('✅ View worked:', view3);
          } catch(e) {
            console.log('❌ View failed:', e.message);
          }
        }
        
        // Update UI with results
        document.getElementById('loader').innerHTML = '<div style="color: white; text-align: left; font-family: monospace; padding: 20px;">Check console for detailed API information. The debug info above shows exactly what methods are available in your Marzipano library.</div>';
        
      } catch(e) {
        console.error('Viewer creation failed:', e);
        document.getElementById('loader').innerHTML = '<div style="color: red;">Viewer creation failed: ' + e.message + '</div>';
      }
      
    } else {
      console.error('Marzipano is undefined');
      document.getElementById('loader').innerHTML = '<div style="color: red;">Marzipano not loaded</div>';
    }
  }

  // Initialize
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    setTimeout(init, 1000);
  }

})();
