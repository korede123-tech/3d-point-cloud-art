# 3D Point Cloud Art Installation - Project Documentation

## 🎯 Project Overview

This is a real-time, interactive 3D point cloud art installation that transforms your face into a living, breathing digital sculpture using computer vision and generative graphics.

### Key Features Implemented

✅ **Webcam-based Face Tracking** - MediaPipe Face Landmarker (468 3D landmarks)
✅ **Real-time 3D Rendering** - Three.js with custom GLSL shaders
✅ **Depth Amplification** - Z-axis amplification (2-5x) for dramatic 3D effect
✅ **Perlin Noise Animation** - Organic "living" jitter using vertex shaders
✅ **Digital Skin Effect** - Wireframe mesh connecting nearby points
✅ **Additive Blending** - Neon glow with cyan/magenta aesthetic
✅ **Auto-Rotation** - Smooth camera rotation to emphasize depth
✅ **Interactive GUI** - Real-time parameter control with lil-gui
✅ **Keyboard Shortcuts** - F (fullscreen), G (GUI), W (wireframe), R (rotate)
✅ **Performance Monitoring** - Real-time FPS counter
✅ **Responsive Design** - Adapts to window resizing

## 📁 Project Structure

```
mapping/
├── src/
│   ├── shaders/
│   │   ├── vertex.glsl       # Vertex shader with 3D Simplex noise
│   │   └── fragment.glsl     # Fragment shader with glow effect
│   ├── main.js               # Application orchestrator
│   ├── scene.js              # Three.js scene manager
│   ├── mediapipe.js          # MediaPipe face tracking handler
│   └── style.css             # Dark, technical aesthetic
├── public/
│   └── vite.svg
├── index.html                # Entry point
├── package.json              # Dependencies
├── README.md                 # User documentation
└── DOCUMENTATION.md          # This file
```

## 🔧 Technical Architecture

### 1. MediaPipe Handler (`src/mediapipe.js`)

**Purpose**: Manages webcam access and face landmark detection

**Key Methods**:
- `initialize(videoElement)` - Sets up MediaPipe and webcam
- `detectLandmarks()` - Processes video frames for face detection
- `getLandmarksAsArray()` - Converts landmarks to 3D coordinates

**Features**:
- GPU-accelerated processing
- 468 facial landmarks in 3D space
- Efficient frame-by-frame detection
- Automatic webcam initialization

### 2. Scene Manager (`src/scene.js`)

**Purpose**: Manages Three.js scene, rendering, and visual effects

**Key Components**:
- **Point Cloud**: THREE.Points with custom shader material
- **Wireframe Mesh**: THREE.LineSegments for "Digital Skin" effect
- **Camera**: PerspectiveCamera with auto-rotation
- **Renderer**: WebGLRenderer with additive blending

**Key Methods**:
- `createPointCloud(count)` - Initializes geometry and materials
- `updatePointCloud(landmarks)` - Updates positions from MediaPipe data
- `updateWireframe(landmarks)` - Creates connections between nearby points
- `animate()` - Renders scene and updates animations

**Visual Effects**:
- Depth amplification (Z-axis scaling)
- Perlin noise displacement
- Additive blending for glow
- Dynamic wireframe connections

### 3. Shader System

#### Vertex Shader (`src/shaders/vertex.glsl`)

**Features**:
- 3D Simplex noise implementation
- Time-based animation
- Position displacement
- Color variation based on noise
- Dynamic point sizing

**Uniforms**:
- `uTime` - Animation time
- `uNoiseFrequency` - Noise scale
- `uNoiseAmplitude` - Displacement intensity

#### Fragment Shader (`src/shaders/fragment.glsl`)

**Features**:
- Circular point rendering
- Soft edge falloff
- Glow effect
- Alpha blending

**Uniforms**:
- `uColor` - Base color
- `uOpacity` - Transparency

### 4. Main Application (`src/main.js`)

**Purpose**: Orchestrates all components and user interactions

**Key Features**:
- Application lifecycle management
- GUI setup with lil-gui
- Keyboard event handling
- Animation loop coordination
- FPS monitoring

**Keyboard Controls**:
- `F` - Toggle fullscreen
- `G` - Toggle GUI visibility
- `W` - Toggle wireframe effect
- `R` - Toggle auto-rotation

## 🎨 Visual Design

### Color Palette
- **Background**: Pure black (#000000)
- **Primary**: Cyan (#00ffff)
- **Secondary**: Magenta (#ff00ff)
- **Glow**: Cyan with transparency

### Aesthetic Goals
- TouchDesigner-inspired technical look
- Dark, minimalist interface
- Neon/cyberpunk color scheme
- Organic, living movement
- Bio-digital visual language

## ⚙️ Configuration Parameters

### Appearance
- **Point Color**: RGB color picker
- **Point Size**: 0.005 - 0.1
- **Opacity**: 0.0 - 1.0
- **Z-Depth Intensity**: 0.5 - 10.0

### Effects
- **Noise Frequency**: 0.0 - 10.0
- **Noise Amplitude**: 0.0 - 0.1
- **Digital Skin**: Boolean toggle
- **Skin Distance**: 0.01 - 0.2

### Animation
- **Auto Rotate**: Boolean toggle
- **Rotation Speed**: 0.0 - 1.0

## 🚀 Performance Optimization

### Implemented Optimizations
1. **Efficient Landmark Detection**: Only process new video frames
2. **GPU Acceleration**: MediaPipe uses GPU delegate
3. **Adaptive Pixel Ratio**: Limited to 2x for performance
4. **Wireframe Culling**: Only connect nearby points
5. **Shader Optimization**: Efficient noise calculation
6. **Frame Skipping**: Avoid redundant processing

### Target Performance
- **60 FPS** on modern hardware
- **30-45 FPS** on mid-range systems
- **Real-time** landmark detection (<16ms per frame)

## 🔍 How It Works

### Data Flow

```
Webcam → MediaPipe → Face Landmarks (468 points)
                          ↓
                    Normalize & Scale
                          ↓
                    Amplify Z-Depth
                          ↓
                    Apply Noise (Vertex Shader)
                          ↓
                    Render Points (Fragment Shader)
                          ↓
                    Create Wireframe Connections
                          ↓
                    Display on Screen
```

### Coordinate Transformation

1. **MediaPipe Output**: Normalized coordinates (0-1)
2. **Centering**: Subtract 0.5 and multiply by 2 → (-1 to 1)
3. **Y-Axis Flip**: Invert Y to match Three.js coordinate system
4. **Z-Depth Amplification**: Multiply Z by intensity factor (2-5x)
5. **Noise Displacement**: Add Perlin noise in vertex shader

### Wireframe Algorithm

```javascript
for each point i:
  for each point j (where j > i):
    calculate distance between i and j
    if distance < threshold:
      create line segment from i to j
```

## 🎯 Use Cases

### Art Installations
- Gallery exhibitions
- Interactive museum displays
- Digital art festivals
- Live performances

### Creative Coding
- Generative art exploration
- Shader programming education
- Computer vision demonstrations
- WebGL/Three.js learning

### Commercial Applications
- Brand activations
- Event installations
- Marketing experiences
- Product launches

## 🐛 Known Limitations

### Browser Environment
- **WebGL Required**: Won't work in headless browsers
- **Camera Access**: Requires HTTPS (except localhost)
- **Safari**: Limited MediaPipe support
- **Mobile**: Performance varies by device

### Performance Considerations
- **Wireframe**: Can be expensive with many points
- **High Noise**: Reduces FPS on lower-end GPUs
- **Multiple Faces**: Currently supports single face only

## 🔮 Future Enhancements

### Potential Features
- [ ] Pose tracking (full body)
- [ ] Hand tracking integration
- [ ] Multiple face support
- [ ] Recording/export functionality
- [ ] Preset system
- [ ] MIDI controller support
- [ ] OSC integration for TouchDesigner
- [ ] Particle trails
- [ ] Audio reactivity
- [ ] VR/AR support

### Advanced Shaders
- [ ] Displacement mapping
- [ ] Custom particle shapes
- [ ] Post-processing effects
- [ ] Bloom/glow enhancement
- [ ] Color grading

## 📚 Dependencies

### Core
- **three** (^0.182.0) - 3D rendering engine
- **@mediapipe/tasks-vision** (^0.10.32) - Face tracking
- **lil-gui** (^0.21.0) - GUI controls

### Dev
- **vite** (^7.3.1) - Build tool and dev server

## 🎓 Learning Resources

### Three.js
- [Three.js Documentation](https://threejs.org/docs/)
- [Three.js Examples](https://threejs.org/examples/)
- [The Book of Shaders](https://thebookofshaders.com/)

### MediaPipe
- [MediaPipe Face Landmarker](https://developers.google.com/mediapipe/solutions/vision/face_landmarker)
- [MediaPipe Web Guide](https://developers.google.com/mediapipe/solutions/guide)

### GLSL Shaders
- [Shadertoy](https://www.shadertoy.com/)
- [GLSL Sandbox](http://glslsandbox.com/)
- [WebGL Fundamentals](https://webglfundamentals.org/)

## 💡 Tips & Tricks

### Best Visual Results
1. **Good Lighting**: Ensure face is well-lit
2. **Centered Position**: Keep face centered in frame
3. **Experiment with Depth**: Try different Z-intensity values
4. **Slow Movements**: Smooth movements create better visuals
5. **Fullscreen Mode**: Press 'F' for immersive experience

### Performance Tuning
1. **Disable Wireframe**: If FPS drops below 30
2. **Reduce Noise**: Lower frequency and amplitude
3. **Smaller Points**: Reduce point size
4. **Close Other Tabs**: Free up GPU resources

### Creative Exploration
1. **Color Experiments**: Try different color combinations
2. **Extreme Depth**: Push Z-intensity to 10 for abstract forms
3. **High Noise**: Create chaotic, glitchy aesthetics
4. **Rotation Speed**: Match to music or ambient sound

## 🤝 Contributing

This is a creative coding project. Feel free to:
- Fork and experiment
- Add new visual effects
- Implement additional tracking (pose, hands)
- Create presets
- Share your creations

## 📄 License

MIT License - Feel free to use in personal and commercial projects

---

**Built with passion for creative coding, generative art, and digital installations** ✨
