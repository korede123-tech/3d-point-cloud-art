import { FaceLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';

export class MediaPipeHandler {
    constructor() {
        this.faceLandmarker = null;
        this.video = null;
        this.isReady = false;
        this.lastVideoTime = -1;
        this.landmarks = [];
    }

    async initialize(videoElement) {
        this.video = videoElement;

        try {
            // Initialize MediaPipe
            const vision = await FilesetResolver.forVisionTasks(
                'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm'
            );

            // Try GPU first, fallback to CPU if GPU unavailable
            try {
                console.log('Attempting to initialize MediaPipe with GPU delegate...');
                this.faceLandmarker = await FaceLandmarker.createFromOptions(vision, {
                    baseOptions: {
                        modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task',
                        delegate: 'GPU'
                    },
                    outputFaceBlendshapes: false,
                    outputFacialTransformationMatrixes: false,
                    runningMode: 'VIDEO',
                    numFaces: 1
                });
                console.log('✓ MediaPipe initialized with GPU acceleration');
            } catch (gpuError) {
                console.warn('GPU unavailable, falling back to CPU delegate:', gpuError.message);
                this.faceLandmarker = await FaceLandmarker.createFromOptions(vision, {
                    baseOptions: {
                        modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task',
                        delegate: 'CPU'
                    },
                    outputFaceBlendshapes: false,
                    outputFacialTransformationMatrixes: false,
                    runningMode: 'VIDEO',
                    numFaces: 1
                });
                console.log('✓ MediaPipe initialized with CPU (slower but stable)');
            }

            // Initialize webcam
            await this.initWebcam();

            this.isReady = true;
            console.log('MediaPipe initialized successfully');
        } catch (error) {
            console.error('Error initializing MediaPipe:', error);
            throw error;
        }
    }

    async initWebcam() {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    width: { ideal: 1280 },
                    height: { ideal: 720 },
                    facingMode: 'user'
                },
                audio: false
            });

            this.video.srcObject = stream;

            return new Promise((resolve) => {
                this.video.onloadedmetadata = () => {
                    this.video.play();
                    resolve();
                };
            });
        } catch (error) {
            console.error('Error accessing webcam:', error);
            throw error;
        }
    }

    detectLandmarks() {
        if (!this.isReady || !this.video || this.video.readyState !== 4) {
            return null;
        }

        const videoTime = this.video.currentTime;

        // Only process if we have a new frame
        if (videoTime === this.lastVideoTime) {
            return this.landmarks;
        }

        this.lastVideoTime = videoTime;

        try {
            const results = this.faceLandmarker.detectForVideo(this.video, performance.now());

            if (results.faceLandmarks && results.faceLandmarks.length > 0) {
                this.landmarks = results.faceLandmarks[0];
                return this.landmarks;
            }
        } catch (error) {
            console.error('Error detecting landmarks:', error);
        }

        return this.landmarks;
    }

    getLandmarksAsArray() {
        if (!this.landmarks || this.landmarks.length === 0) {
            return [];
        }

        // Convert MediaPipe landmarks to array of [x, y, z] coordinates
        // MediaPipe returns normalized coordinates (0-1), we'll scale them later
        return this.landmarks.map(landmark => [
            landmark.x,
            landmark.y,
            landmark.z || 0
        ]);
    }

    dispose() {
        if (this.faceLandmarker) {
            this.faceLandmarker.close();
        }

        if (this.video && this.video.srcObject) {
            const tracks = this.video.srcObject.getTracks();
            tracks.forEach(track => track.stop());
        }
    }
}
