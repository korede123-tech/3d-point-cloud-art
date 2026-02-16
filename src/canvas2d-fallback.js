export class Canvas2DFallback {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.width = window.innerWidth;
        this.height = window.innerHeight;
        this.canvas.width = this.width;
        this.canvas.height = this.height;

        this.settings = {
            pointSize: 3,
            color: '#00ffff',
            zDepthIntensity: 3.0,
            opacity: 0.8,
            autoRotate: true,
            rotationSpeed: 0.1,
            showWireframe: true,
            wireframeDistance: 0.08
        };

        this.rotation = 0;
        this.startTime = Date.now();

        window.addEventListener('resize', () => this.onWindowResize());
    }

    onWindowResize() {
        this.width = window.innerWidth;
        this.height = window.innerHeight;
        this.canvas.width = this.width;
        this.canvas.height = this.height;
    }

    createPointCloud() {
        // No setup needed for Canvas2D
    }

    updatePointCloud(landmarks) {
        this.landmarks = landmarks;
    }

    updateSettings(newSettings) {
        Object.assign(this.settings, newSettings);
        if (newSettings.color && newSettings.color.getHexString) {
            this.settings.color = '#' + newSettings.color.getHexString();
        }
    }

    animate() {
        // Clear canvas
        this.ctx.fillStyle = '#000000';
        this.ctx.fillRect(0, 0, this.width, this.height);

        if (!this.landmarks || this.landmarks.length === 0) {
            return;
        }

        // Update rotation
        if (this.settings.autoRotate) {
            this.rotation += this.settings.rotationSpeed * 0.01;
        }

        // Project 3D points to 2D
        const projectedPoints = this.landmarks.map(([x, y, z]) => {
            // Center and scale
            let px = (x - 0.5) * 2;
            let py = -(y - 0.5) * 2;
            let pz = z * this.settings.zDepthIntensity;

            // Simple rotation around Y axis
            const cosR = Math.cos(this.rotation);
            const sinR = Math.sin(this.rotation);
            const rotX = px * cosR - pz * sinR;
            const rotZ = px * sinR + pz * cosR;

            // Perspective projection
            const scale = 300 / (2 + rotZ);
            const screenX = this.width / 2 + rotX * scale;
            const screenY = this.height / 2 + py * scale;

            return { x: screenX, y: screenY, z: rotZ, scale };
        });

        // Sort by depth (back to front)
        const sorted = projectedPoints
            .map((p, i) => ({ ...p, index: i }))
            .sort((a, b) => a.z - b.z);

        // Draw wireframe connections
        if (this.settings.showWireframe) {
            this.ctx.strokeStyle = this.settings.color;
            this.ctx.globalAlpha = 0.15;
            this.ctx.lineWidth = 1;

            for (let i = 0; i < this.landmarks.length; i++) {
                for (let j = i + 1; j < this.landmarks.length; j++) {
                    const [x1, y1, z1] = this.landmarks[i];
                    const [x2, y2, z2] = this.landmarks[j];

                    const dx = x2 - x1;
                    const dy = y2 - y1;
                    const dz = z2 - z1;
                    const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);

                    if (distance < this.settings.wireframeDistance) {
                        const p1 = projectedPoints[i];
                        const p2 = projectedPoints[j];

                        this.ctx.beginPath();
                        this.ctx.moveTo(p1.x, p1.y);
                        this.ctx.lineTo(p2.x, p2.y);
                        this.ctx.stroke();
                    }
                }
            }
        }

        // Draw points
        this.ctx.globalAlpha = this.settings.opacity;
        sorted.forEach(point => {
            const size = this.settings.pointSize * point.scale * 0.1;

            // Create glow effect
            const gradient = this.ctx.createRadialGradient(
                point.x, point.y, 0,
                point.x, point.y, size * 2
            );
            gradient.addColorStop(0, this.settings.color);
            gradient.addColorStop(0.5, this.settings.color + '80');
            gradient.addColorStop(1, this.settings.color + '00');

            this.ctx.fillStyle = gradient;
            this.ctx.beginPath();
            this.ctx.arc(point.x, point.y, size * 2, 0, Math.PI * 2);
            this.ctx.fill();
        });

        this.ctx.globalAlpha = 1;
    }

    dispose() {
        // Cleanup
    }
}
