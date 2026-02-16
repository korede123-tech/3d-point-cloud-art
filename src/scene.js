import * as THREE from 'three';
import vertexShader from './shaders/vertex.glsl?raw';
import fragmentShader from './shaders/fragment.glsl?raw';

export class SceneManager {
    constructor(canvas) {
        this.canvas = canvas;
        this.scene = new THREE.Scene();
        this.camera = null;
        this.renderer = null;
        this.pointCloud = null;
        this.wireframeMesh = null;
        this.clock = new THREE.Clock();

        // Settings
        this.settings = {
            pointSize: 0.02,
            color: new THREE.Color(0x00ffff),
            zDepthIntensity: 3.0,
            noiseFrequency: 2.0,
            noiseAmplitude: 0.02,
            opacity: 0.8,
            autoRotate: true,
            rotationSpeed: 0.1,
            showWireframe: true,
            wireframeDistance: 0.08
        };

        this.initScene();
        this.initLights();
    }

    initScene() {
        // Camera setup
        this.camera = new THREE.PerspectiveCamera(
            75,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        );
        this.camera.position.z = 2;

        // Renderer setup
        this.renderer = new THREE.WebGLRenderer({
            canvas: this.canvas,
            antialias: true,
            alpha: true
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.setClearColor(0x000000, 1);

        // Handle window resize
        window.addEventListener('resize', () => this.onWindowResize());
    }

    initLights() {
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
        this.scene.add(ambientLight);

        const pointLight = new THREE.PointLight(0x00ffff, 1, 100);
        pointLight.position.set(0, 0, 5);
        this.scene.add(pointLight);
    }

    createPointCloud(landmarksCount = 468) {
        // Create geometry
        const geometry = new THREE.BufferGeometry();

        // Initialize with empty positions
        const positions = new Float32Array(landmarksCount * 3);
        const normals = new Float32Array(landmarksCount * 3);

        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('normal', new THREE.BufferAttribute(normals, 3));

        // Create shader material
        const material = new THREE.ShaderMaterial({
            vertexShader,
            fragmentShader,
            uniforms: {
                uTime: { value: 0 },
                uColor: { value: this.settings.color },
                uOpacity: { value: this.settings.opacity },
                uNoiseFrequency: { value: this.settings.noiseFrequency },
                uNoiseAmplitude: { value: this.settings.noiseAmplitude }
            },
            transparent: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });

        // Create points
        this.pointCloud = new THREE.Points(geometry, material);
        this.scene.add(this.pointCloud);

        // Create wireframe mesh for "Digital Skin" effect
        this.createWireframeMesh(landmarksCount);
    }

    createWireframeMesh(landmarksCount) {
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(landmarksCount * 3);
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

        const material = new THREE.LineBasicMaterial({
            color: 0x00ffff,
            transparent: true,
            opacity: 0.15,
            blending: THREE.AdditiveBlending
        });

        this.wireframeMesh = new THREE.LineSegments(geometry, material);
        this.scene.add(this.wireframeMesh);
    }

    updatePointCloud(landmarks) {
        if (!this.pointCloud || !landmarks || landmarks.length === 0) {
            return;
        }

        const positions = this.pointCloud.geometry.attributes.position.array;
        const normals = this.pointCloud.geometry.attributes.normal.array;

        // Update positions with depth amplification
        for (let i = 0; i < landmarks.length; i++) {
            const [x, y, z] = landmarks[i];

            // Convert from normalized coordinates (0-1) to centered coordinates
            // Scale and center the point cloud
            positions[i * 3] = (x - 0.5) * 2;
            positions[i * 3 + 1] = -(y - 0.5) * 2; // Flip Y axis
            positions[i * 3 + 2] = z * this.settings.zDepthIntensity; // Amplify depth

            // Calculate normals (simplified - pointing outward from center)
            const normal = new THREE.Vector3(
                positions[i * 3],
                positions[i * 3 + 1],
                positions[i * 3 + 2]
            ).normalize();

            normals[i * 3] = normal.x;
            normals[i * 3 + 1] = normal.y;
            normals[i * 3 + 2] = normal.z;
        }

        this.pointCloud.geometry.attributes.position.needsUpdate = true;
        this.pointCloud.geometry.attributes.normal.needsUpdate = true;
        this.pointCloud.geometry.computeBoundingSphere();

        // Update wireframe
        if (this.settings.showWireframe) {
            this.updateWireframe(landmarks);
        }
    }

    updateWireframe(landmarks) {
        if (!this.wireframeMesh) return;

        const lines = [];
        const maxDistance = this.settings.wireframeDistance;

        // Create connections between nearby points
        for (let i = 0; i < landmarks.length; i++) {
            for (let j = i + 1; j < landmarks.length; j++) {
                const [x1, y1, z1] = landmarks[i];
                const [x2, y2, z2] = landmarks[j];

                const dx = x2 - x1;
                const dy = y2 - y1;
                const dz = z2 - z1;
                const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);

                if (distance < maxDistance) {
                    lines.push(
                        (x1 - 0.5) * 2, -(y1 - 0.5) * 2, z1 * this.settings.zDepthIntensity,
                        (x2 - 0.5) * 2, -(y2 - 0.5) * 2, z2 * this.settings.zDepthIntensity
                    );
                }
            }
        }

        const positions = new Float32Array(lines);
        this.wireframeMesh.geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        this.wireframeMesh.geometry.attributes.position.needsUpdate = true;
        this.wireframeMesh.visible = this.settings.showWireframe;
    }

    updateSettings(newSettings) {
        Object.assign(this.settings, newSettings);

        if (this.pointCloud) {
            this.pointCloud.material.uniforms.uColor.value = this.settings.color;
            this.pointCloud.material.uniforms.uOpacity.value = this.settings.opacity;
            this.pointCloud.material.uniforms.uNoiseFrequency.value = this.settings.noiseFrequency;
            this.pointCloud.material.uniforms.uNoiseAmplitude.value = this.settings.noiseAmplitude;
        }

        if (this.wireframeMesh) {
            this.wireframeMesh.material.color = this.settings.color;
            this.wireframeMesh.visible = this.settings.showWireframe;
        }
    }

    animate() {
        const elapsedTime = this.clock.getElapsedTime();

        // Update shader time uniform
        if (this.pointCloud) {
            this.pointCloud.material.uniforms.uTime.value = elapsedTime;

            // Auto-rotate
            if (this.settings.autoRotate) {
                this.pointCloud.rotation.y = elapsedTime * this.settings.rotationSpeed;
                if (this.wireframeMesh) {
                    this.wireframeMesh.rotation.y = elapsedTime * this.settings.rotationSpeed;
                }
            }
        }

        this.renderer.render(this.scene, this.camera);
    }

    onWindowResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }

    dispose() {
        if (this.pointCloud) {
            this.pointCloud.geometry.dispose();
            this.pointCloud.material.dispose();
        }
        if (this.wireframeMesh) {
            this.wireframeMesh.geometry.dispose();
            this.wireframeMesh.material.dispose();
        }
        this.renderer.dispose();
    }
}
