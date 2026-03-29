// "use client";

// import React, { useRef, useState, useEffect, useCallback } from 'react';
// import { Camera, Video, VideoOff, XCircle } from 'lucide-react';
// import styles from './facecapture.module.css';
// import * as faceapi from "face-api.js";
// import * as tf from "@tensorflow/tfjs";

// interface FaceCaptureProps {
//   onCapture: (imageDataUrl: string) => void;
//   onCancel: () => void;
// }

// const FaceCapture: React.FC<FaceCaptureProps> = ({ onCapture, onCancel }) => {
//   const videoRef = useRef<HTMLVideoElement>(null);
//   const canvasRef = useRef<HTMLCanvasElement>(null);
//   const [stream, setStream] = useState<MediaStream | null>(null);
//   const [error, setError] = useState<string | null>(null);
//   const [isCameraReady, setIsCameraReady] = useState(false);
//   const [modelsLoaded, setModelsLoaded] = useState(false);

//   // Load Face-api.js models

  
//   async function setupBackend() {
//     tf.disposeVariables();  // Dispose existing tensors
//     tf.engine().reset();    // Reset TensorFlow.js engine
//     await tf.setBackend("webgl"); // Reinitialize backend
//     await tf.ready();
//     console.log("TensorFlow.js backend is ready!");
//   }

// setupBackend();
//   useEffect(() => {
//     async function loadModels() {
//       try {
//         console.log("Loading face-api.js models...");
//         setupBackend()
//         faceapi.nets.ssdMobilenetv1.loadFromUri("/models");
//         faceapi.nets.faceRecognitionNet.loadFromUri("/models");
//         setModelsLoaded(true);
//       } catch (err) {
//         console.error("Error loading models:", err);
//       }
//     }

//     loadModels();
//   }, []);


//   const startCamera = useCallback(async () => {
//     setError(null);
//     setIsCameraReady(false);

//     try {
//       const mediaStream = await navigator.mediaDevices.getUserMedia({
//         video: { width: 640, height: 480, facingMode: 'user' },
//       });
//       onCancel
//       setStream(mediaStream);

//       if (videoRef.current) {
//         const video = videoRef.current;
//         video.srcObject = mediaStream;

//         await video.play().catch(() => {});

//         const handleLoaded = () => {
//           setIsCameraReady(true);
//           video.removeEventListener('loadeddata', handleLoaded);
//         };
//         video.addEventListener('loadeddata', handleLoaded);
//         setTimeout(() => {
//           if (!isCameraReady) setIsCameraReady(true);
//         }, 3000);
//       }
//     } catch (err: any) {
//       console.error('Camera error:', err);
//       if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
//         setError('Camera permission denied. Please allow camera access.');
//       } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
//         setError('No camera device found.');
//       } else {
//         setError('Failed to access camera. Please close any app using it.');
//       }
//     }
//   }, [isCameraReady]);

//   const stopCamera = useCallback(() => {
//     if (stream) {
//       stream.getTracks().forEach(track => track.stop());
//     }

//     if (videoRef.current) {
//       videoRef.current.pause();
//       videoRef.current.srcObject = null;
//     }
//     setStream(null);
//     setIsCameraReady(false);
//   }, [stream]);

//   useEffect(() => {
//     startCamera();
//     return () => {
//       stopCamera();
//     };
//   }, []);

//   const handleCapture =async () => {
//     if (!videoRef.current || !canvasRef.current || !isCameraReady || !modelsLoaded) {
//       setError('Camera not ready for capture.');
//       return;
//     }
//     console.log("Capturing image...");
//     const video = videoRef.current;
//     const canvas = canvasRef.current;
//     canvas.width = video.videoWidth;
//     canvas.height = video.videoHeight;
//     const ctx = canvas.getContext('2d');
//     console.log("Capturing image1...");

//     if (ctx) {
//       ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
//       const imageDataUrl = canvas.toDataURL('image/jpeg');
//       console.log("Capturing image2...");
      
//       // Perform Face Detection
//       console.log("canvas", canvas);
//       const detections = await faceapi.detectAllFaces(canvas).withFaceLandmarks();
//       console.log("Capturing image3...");
//       if (detections.length === 0) {
//         setError("No face detected. Please align your face properly.");
//         console.log("Capturing image4...");
//         return;
//       }

//       console.log("Capturing image5...");
//       onCapture(imageDataUrl);
//       stopCamera();
//     } else {
//       setError('Unable to capture image. Canvas not supported.');
//     }
//   };

//   return (
//     <div className={styles.container}>
//       <div className={styles.videoWrapper}>
//         <video ref={videoRef} autoPlay playsInline muted className={`${styles.video} ${isCameraReady ? '' : styles.hidden}`}
//         />
//         {!isCameraReady && !error && (
//           <div className={styles.overlay}>
//             <Video className={styles.icon} />
//             <p>Initializing camera...</p>
//           </div>
//         )}
//         {error && (
//           <div className={styles.errorOverlay}>
//             <VideoOff className={styles.icon} />
//             <p>{error}</p>
//           </div>
//         )}
//       </div>

//       <canvas ref={canvasRef} style={{ display: 'none' }} />

//       {error && (
//         <div className={styles.errorText}>
//           <XCircle size={16} /> {error}
//         </div>
//       )}

//       <div className={styles.buttonGroup}>
//         <button onClick={handleCapture} disabled={!isCameraReady || !!error} className={styles.captureButton}>
//           <Camera size={16} style={{ marginRight: 4 }} /> Capture
//         </button>
//         <button onClick={onCancel} className={styles.cancelButton}>
//           Cancel
//         </button>
//       </div>

//       {!isCameraReady && !error && (
//         <button onClick={startCamera} className={styles.retryButton}>
//           <Video size={16} style={{ marginRight: 4 }} /> Retry Camera
//         </button>
//       )}
//     </div>
//   );
// };

// export default FaceCapture;











"use client";

import React, { useRef, useState, useEffect, useCallback } from 'react';
import { Camera, Video, VideoOff, XCircle } from 'lucide-react';
import * as faceapi from 'face-api.js';
import * as tf from '@tensorflow/tfjs';
import styles from './facecapture.module.css';

interface FaceCaptureProps {
  onCapture: (imageDataUrl: string) => void;
  onCancel: () => void;
}

const FaceCapture: React.FC<FaceCaptureProps> = ({ onCapture, onCancel }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isCameraReady, setIsCameraReady] = useState(false);
  const [modelsLoaded, setModelsLoaded] = useState(false);
  // const [backendReady, setBackendReady] = useState(false);
  const isMounted = useRef(true);

  // Load face-api.js models
  const loadModels = useCallback(async () => {
    try {
      console.log('Loading face-api.js models...');
      await Promise.all([
        faceapi.nets.ssdMobilenetv1.loadFromUri('/models'),
        faceapi.nets.faceLandmark68Net.loadFromUri('/models'),
        faceapi.nets.faceRecognitionNet.loadFromUri('/models'),
      ]);
      if (isMounted.current) {
        setModelsLoaded(true);
        console.log('face-api.js models loaded');
      }
    } catch (err) {
      if (isMounted.current) {
        setError('Failed to load face detection models. Using server-side validation.');
        console.error('Model loading error:', err);
        setModelsLoaded(true); // Allow capture with server-side fallback
      }
    }
  }, []);

  // Start webcam
  const startCamera = useCallback(async () => {
    console.log('Starting camera...');
    setError(null);
    setIsCameraReady(false);

    try {
      console.log('Requesting webcam access...');
      const mediaStream = await Promise.race([
        navigator.mediaDevices.getUserMedia({
          video: { width: 640, height: 480, facingMode: 'user' },
        }),
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Webcam access timed out')), 5000)
        ),
      ]);

      if (!isMounted.current) {
        console.log('Camera setup aborted due to unmount');
        (mediaStream as MediaStream).getTracks().forEach(track => track.stop());
        return;
      }

      console.log('Webcam stream acquired');
      setStream(mediaStream as MediaStream);

      if (videoRef.current) {
        const video = videoRef.current;
        video.srcObject = mediaStream as MediaStream;

        console.log('Waiting for video to be ready...');
        await new Promise<void>((resolve, reject) => {
          const handleCanPlay = () => {
            console.log('Video can play');
            video.removeEventListener('canplay', handleCanPlay);
            clearTimeout(timeoutId);
            resolve();
          };
          video.addEventListener('canplay', handleCanPlay);
          video.onerror = () => {
            video.removeEventListener('canplay', handleCanPlay);
            clearTimeout(timeoutId);
            reject(new Error('Video stream error'));
          };
          const timeoutId = setTimeout(() => {
            video.removeEventListener('canplay', handleCanPlay);
            reject(new Error('Video stream timed out'));
          }, 5000);
        });

        if (!isMounted.current) {
          console.log('Camera setup aborted due to unmount');
          (mediaStream as MediaStream).getTracks().forEach(track => track.stop());
          return;
        }

        console.log('Playing video stream...');
        try {
          await video.play();
          if (isMounted.current) {
            setIsCameraReady(true);
            console.log('Camera ready');
          }
        } catch (err: any) {
          console.error('Video play error:', err);
          if (isMounted.current) {
            if (err.name === 'AbortError') {
              setError('Camera interrupted. Please try again.');
            } else {
              setError('Failed to play camera stream. Please try again.');
            }
          }
        }
      }
    } catch (err: any) {
      console.error('Camera error:', err);
      if (isMounted.current) {
        if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
          setError('Camera permission denied. Please allow camera access.');
        } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
          setError('No camera device found.');
        } else {
          setError('Failed to access camera. Please try again or close other apps using it.');
        }
      }
    }
  }, []);

  // Stop webcam
  const stopCamera = useCallback(() => {
    console.log('Stopping camera...');
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
    }
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.srcObject = null;
    }
    setStream(null);
    setIsCameraReady(false);
  }, [stream]);

  // Initialize component
  useEffect(() => {
    console.log('Mounting FaceCapture component');
    isMounted.current = true;

    const init = async () => {
      try {
          await loadModels();
        
        await startCamera();
      } catch (err) {
        console.error('Initialization error:', err);
        if (isMounted.current) {
          setError('Failed to initialize component. Please try again.');
        }
      }
    };

    init();

    return () => {
      console.log('Unmounting FaceCapture component');
      isMounted.current = false;
      stopCamera();
    };
  }, []); // Empty dependency array

  // Capture image and attempt face detection
  const handleCapture = async () => {
    console.log('Capturing image...');
    if (!videoRef.current || !canvasRef.current || !isCameraReady) {
      setError('Camera not ready for capture.');
      console.warn('Capture failed: camera not ready');
      return;
    }

    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      setError('Canvas context not supported.');
      console.warn('Capture failed: canvas context unsupported');
      return;
    }

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const imageDataUrl = canvas.toDataURL('image/jpeg', 0.8);

    if (!modelsLoaded ) {
      console.warn('Models  not ready, sending raw image to server');
      onCapture(imageDataUrl);
      return;
    }

    try {
      console.log('Running face detection...');
      const detections = await faceapi
        .detectAllFaces(canvas, new faceapi.SsdMobilenetv1Options({ minConfidence: 0.5 }))
        .withFaceLandmarks();

      if (detections.length === 0) {
        setError('No face detected. Please align your face properly.');
        console.warn('Capture failed: no face detected');
        return;
      }

      const validFace = detections.find(d => d.detection.score > 0.5);
      if (!validFace) {
        setError('Face detection confidence too low. Please try again.');
        console.warn('Capture failed: low face detection confidence');
        return;
      }

      console.log('Face detected, sending image to server');
      onCapture(imageDataUrl);
      stopCamera();
    } catch (err) {
      console.error('Face detection error:', err);
      setError('Client-side face detection failed. Sending image to server.');
      onCapture(imageDataUrl); // Fallback to server-side validation
    }
  };

  // Retry initialization
  const handleRetry = useCallback(() => {
    console.log('Retrying initialization...');
    setError(null);
    // setupBackend().then(backendSuccess => {
    //   if (backendSuccess) {
        loadModels().then(() => startCamera());
    //   } else {
    //     loadModels(); // Try loading models anyway
    //     startCamera();
    //   }
    // });
  }, []);

  return (
    <div className={styles.container}>
      <div className={styles.videoWrapper}>
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className={`${styles.video} ${isCameraReady ? '' : styles.hidden}`}
        />
        {!isCameraReady && !error && (
          <div className={styles.overlay}>
            <Video className={styles.icon} />
            <p>Initializing camera...</p>
          </div>
        )}
        {error && (
          <div className={styles.errorOverlay}>
            <VideoOff className={styles.icon} />
            <p>{error}</p>
          </div>
        )}
      </div>

      <canvas ref={canvasRef} style={{ display: 'none' }} />

      {error && (
        <div className={styles.errorText}>
          <XCircle size={16} /> {error}
        </div>
      )}

      <div className={styles.buttonGroup}>
        <button
          onClick={handleCapture}
          disabled={!isCameraReady || !!error}
          className={styles.captureButton}
        >
          <Camera size={16} style={{ marginRight: 6 }} /> Capture
        </button>
        <button onClick={onCancel} className={styles.cancelButton}>
          Cancel
        </button>
      </div>
      {error && (
        <button onClick={handleRetry} className={styles.retryButton}>
          <Video size={16} style={{ marginRight: 6 }} /> Retry
        </button>
      )}
    </div>
  );
};

export default FaceCapture;