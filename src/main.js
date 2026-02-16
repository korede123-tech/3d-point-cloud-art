import './style.css';
import { GUI } from 'lil-gui';
import { MediaPipeHandler } from './mediapipe.js';
import { SceneManager } from './scene.js';
import { Canvas2DFallback } from './canvas2d-fallback.js';

// Detect WebGL support
function isWebGLAvailable() {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    return !!gl;
  } catch (e) {
    return false;
  }
}

class PointCloudArtInstallation {
  constructor() {
    this.canvas = document.getElementById('canvas');
    this.video = document.getElementById('webcam');
    this.loadingElement = document.getElementById('loading');

    this.mediapipe = new MediaPipeHandler();

    // Detect WebGL and use appropriate renderer
    this.useWebGL = isWebGLAvailable();
    if (this.useWebGL) {
      try {
        this.scene = new SceneManager(this.canvas);
      } catch (error) {
        console.warn('WebGL initialization failed, falling back to Canvas2D:', error);
        this.useWebGL = false;
        this.scene = new Canvas2DFallback(this.canvas);
      }
    } else {
      console.warn('WebGL not available, using Canvas2D fallback');
      this.scene = new Canvas2DFallback(this.canvas);
    }

    this.gui = null;

    this.isRunning = false;
    this.frameCount = 0;
    this.fps = 0;
    this.lastFpsUpdate = performance.now();
  }

  async init() {
    try {
      // Initialize MediaPipe
      this.updateLoadingText('Initializing MediaPipe...');
      await this.mediapipe.initialize(this.video);

      this.updateLoadingText(this.useWebGL ? 'Setting up 3D scene...' : 'Setting up 2D scene (WebGL unavailable)...');
      this.scene.createPointCloud(468); // MediaPipe Face Landmarker has 468 landmarks

      if (!this.useWebGL) {
        this.updateLoadingText('Using Canvas2D fallback - Some features may be limited');
        await new Promise(resolve => setTimeout(resolve, 2000)); // Show message for 2 seconds
      }

      this.updateLoadingText('Creating controls...');
      this.setupGUI();
      this.setupKeyboardControls();

      // Hide loading screen
      this.loadingElement.classList.add('hidden');

      // Start animation loop
      this.isRunning = true;
      this.animate();

      console.log('Point Cloud Art Installation initialized successfully!');
    } catch (error) {
      console.error('Initialization error:', error);
      this.updateLoadingText(`Error: ${error.message}`);
    }
  }

  updateLoadingText(text) {
    const loadingText = this.loadingElement.querySelector('p');
    if (loadingText) {
      loadingText.textContent = text;
    }
  }

  setupGUI() {
    this.gui = new GUI({ title: 'Point Cloud Controls' });

    // Appearance folder
    const appearanceFolder = this.gui.addFolder('Appearance');

    appearanceFolder.addColor(this.scene.settings, 'color')
      .name('Point Color')
      .onChange((value) => {
        this.scene.updateSettings({ color: value });
      });

    appearanceFolder.add(this.scene.settings, 'pointSize', 0.005, 0.1, 0.005)
      .name('Point Size')
      .onChange((value) => {
        this.scene.updateSettings({ pointSize: value });
      });

    appearanceFolder.add(this.scene.settings, 'opacity', 0, 1, 0.05)
      .name('Opacity')
      .onChange((value) => {
        this.scene.updateSettings({ opacity: value });
      });

    appearanceFolder.add(this.scene.settings, 'zDepthIntensity', 0.5, 10, 0.5)
      .name('Z-Depth Intensity')
      .onChange((value) => {
        this.scene.updateSettings({ zDepthIntensity: value });
      });

    // Effects folder
    const effectsFolder = this.gui.addFolder('Effects');

    effectsFolder.add(this.scene.settings, 'noiseFrequency', 0, 10, 0.1)
      .name('Noise Frequency')
      .onChange((value) => {
        this.scene.updateSettings({ noiseFrequency: value });
      });

    effectsFolder.add(this.scene.settings, 'noiseAmplitude', 0, 0.1, 0.005)
      .name('Noise Amplitude')
      .onChange((value) => {
        this.scene.updateSettings({ noiseAmplitude: value });
      });

    effectsFolder.add(this.scene.settings, 'showWireframe')
      .name('Digital Skin')
      .onChange((value) => {
        this.scene.updateSettings({ showWireframe: value });
      });

    effectsFolder.add(this.scene.settings, 'wireframeDistance', 0.01, 0.2, 0.01)
      .name('Skin Distance')
      .onChange((value) => {
        this.scene.updateSettings({ wireframeDistance: value });
      });

    // Animation folder
    const animationFolder = this.gui.addFolder('Animation');

    animationFolder.add(this.scene.settings, 'autoRotate')
      .name('Auto Rotate')
      .onChange((value) => {
        this.scene.updateSettings({ autoRotate: value });
      });

    animationFolder.add(this.scene.settings, 'rotationSpeed', 0, 1, 0.05)
      .name('Rotation Speed')
      .onChange((value) => {
        this.scene.updateSettings({ rotationSpeed: value });
      });

    // Performance monitor
    const perfFolder = this.gui.addFolder('Performance');
    const perfStats = { fps: 0 };
    perfFolder.add(perfStats, 'fps').name('FPS').listen().disable();

    // Update FPS display
    setInterval(() => {
      perfStats.fps = Math.round(this.fps);
    }, 500);

    // Open all folders by default
    appearanceFolder.open();
    effectsFolder.open();
  }

  setupKeyboardControls() {
    window.addEventListener('keydown', (event) => {
      // Fullscreen toggle with 'F' key
      if (event.key === 'f' || event.key === 'F') {
        this.toggleFullscreen();
      }

      // Toggle GUI with 'G' key
      if (event.key === 'g' || event.key === 'G') {
        if (this.gui) {
          this.gui._hidden ? this.gui.show() : this.gui.hide();
        }
      }

      // Toggle wireframe with 'W' key
      if (event.key === 'w' || event.key === 'W') {
        this.scene.settings.showWireframe = !this.scene.settings.showWireframe;
        this.scene.updateSettings({ showWireframe: this.scene.settings.showWireframe });
      }

      // Toggle auto-rotate with 'R' key
      if (event.key === 'r' || event.key === 'R') {
        this.scene.settings.autoRotate = !this.scene.settings.autoRotate;
        this.scene.updateSettings({ autoRotate: this.scene.settings.autoRotate });
      }
    });
  }

  toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(err => {
        console.error(`Error attempting to enable fullscreen: ${err.message}`);
      });
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
  }

  animate() {
    if (!this.isRunning) return;

    requestAnimationFrame(() => this.animate());

    // Detect face landmarks
    const landmarks = this.mediapipe.detectLandmarks();

    if (landmarks) {
      const landmarksArray = this.mediapipe.getLandmarksAsArray();
      this.scene.updatePointCloud(landmarksArray);
    }

    // Render scene
    this.scene.animate();

    // Calculate FPS
    this.frameCount++;
    const now = performance.now();
    const delta = now - this.lastFpsUpdate;

    if (delta >= 1000) {
      this.fps = (this.frameCount / delta) * 1000;
      this.frameCount = 0;
      this.lastFpsUpdate = now;
    }
  }

  dispose() {
    this.isRunning = false;
    this.mediapipe.dispose();
    this.scene.dispose();
    if (this.gui) {
      this.gui.destroy();
    }
  }
}

// Initialize the application
const app = new PointCloudArtInstallation();
app.init();

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
  app.dispose();
});
