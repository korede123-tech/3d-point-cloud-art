# 3D Point Cloud Art Installation

A real-time, interactive 3D point cloud art installation that uses your webcam and MediaPipe face tracking to create stunning generative visuals with Three.js.

## ⚠️ Requirements

**This application requires WebGL support.** If you're experiencing issues, see [WEBGL_TROUBLESHOOTING.md](./WEBGL_TROUBLESHOOTING.md).

![Point Cloud Art](https://img.shields.io/badge/Three.js-000000?style=for-the-badge&logo=three.js&logoColor=white)
![MediaPipe](https://img.shields.io/badge/MediaPipe-4285F4?style=for-the-badge&logo=google&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)

## Features

### 🎨 Visual Effects
- **Real-time Face Tracking**: Uses MediaPipe Face Landmarker to track 468 facial landmarks
- **3D Point Cloud**: Renders tracked points as a dynamic 3D point cloud
- **Depth Amplification**: Amplifies Z-axis depth (2-5x) for dramatic 3D extrusion
- **Perlin Noise**: Organic "living" jitter effect using vertex shaders
- **Digital Skin**: Wireframe mesh connecting nearby points for a bio-digital aesthetic
- **Additive Blending**: Neon glow effect with cyan/magenta color palette
- **Auto-Rotation**: Smooth camera rotation to emphasize 3D depth

### 🎮 Interactive Controls
- **F**: Toggle fullscreen mode
- **G**: Toggle GUI controls
- **W**: Toggle wireframe (Digital Skin effect)
- **R**: Toggle auto-rotation

### 🎛️ GUI Parameters
- **Point Color**: Customize the color of the point cloud
- **Point Size**: Adjust individual point size
- **Opacity**: Control transparency
- **Z-Depth Intensity**: Amplify depth perception (0.5-10x)
- **Noise Frequency**: Control jitter speed
- **Noise Amplitude**: Control jitter intensity
- **Digital Skin**: Toggle wireframe connections
- **Skin Distance**: Adjust connection threshold
- **Auto Rotate**: Enable/disable rotation
- **Rotation Speed**: Control rotation speed
- **FPS Monitor**: Real-time performance tracking

## Tech Stack

- **Framework**: Vite (Vanilla JavaScript)
- **3D Engine**: Three.js
- **Computer Vision**: @mediapipe/tasks-vision (Face Landmarker)
- **UI Controls**: lil-gui
- **Shaders**: GLSL (Custom vertex/fragment shaders)

## Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Usage

1. **Allow Camera Access**: When prompted, allow the browser to access your webcam
2. **Wait for Initialization**: MediaPipe models will load (may take a few seconds)
3. **Position Your Face**: Center your face in the webcam view
4. **Experiment**: Use the GUI controls to customize the visual experience
5. **Go Fullscreen**: Press 'F' for an immersive experience

## Performance

The application is optimized for 60fps performance:
- GPU-accelerated MediaPipe processing
- Efficient Three.js rendering
- Adaptive pixel ratio
- Optimized shader calculations

## Customization

### Changing Colors
Use the GUI or modify `src/scene.js`:
```javascript
this.settings = {
  color: new THREE.Color(0x00ffff), // Cyan
  // ... other settings
};
```

### Adjusting Depth Effect
Modify the Z-depth intensity in the GUI or code:
```javascript
this.settings = {
  zDepthIntensity: 3.0, // 1.0-10.0 range
  // ... other settings
};
```

### Custom Shaders
Edit shader files:
- `src/shaders/vertex.glsl` - Point positioning and noise
- `src/shaders/fragment.glsl` - Point appearance and glow

## Browser Compatibility

- Chrome/Edge: ✅ Full support
- Firefox: ✅ Full support
- Safari: ⚠️ Limited MediaPipe support
- Mobile: ⚠️ Performance may vary

## Troubleshooting

### Camera Not Working
- Ensure browser has camera permissions
- Check if another application is using the camera
- Try a different browser

### Low FPS
- Reduce point size
- Disable wireframe (Digital Skin)
- Lower noise frequency
- Close other browser tabs

### MediaPipe Fails to Load
- Check internet connection (models load from CDN)
- Clear browser cache
- Try a different browser

## Project Structure

```
mapping/
├── src/
│   ├── shaders/
│   │   ├── vertex.glsl      # Vertex shader with noise
│   │   └── fragment.glsl    # Fragment shader with glow
│   ├── main.js              # Application orchestrator
│   ├── scene.js             # Three.js scene manager
│   ├── mediapipe.js         # MediaPipe handler
│   └── style.css            # Dark aesthetic styling
├── index.html               # Entry point
├── package.json
└── README.md
```

## Credits

- **Three.js**: 3D rendering engine
- **MediaPipe**: Google's ML framework for face tracking
- **lil-gui**: Lightweight GUI controls
- **Vite**: Fast build tool

## License

MIT

## Inspiration

This project draws inspiration from:
- TouchDesigner installations
- Kinect-based art installations
- Generative digital art
- Bio-digital aesthetics

---

**Built with ❤️ for creative coding and digital art**
