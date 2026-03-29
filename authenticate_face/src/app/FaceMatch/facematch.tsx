"use client";

import React, { useRef, useState, useEffect, useCallback } from 'react';
import { Camera, Video, VideoOff, XCircle, Upload, Trash2 } from 'lucide-react';
import * as faceapi from 'face-api.js';
import styles from './facematch.module.css';
import CryptoJS from 'crypto-js';

interface FaceCaptureProps {
  onVerification: (isVerified: boolean, message: string) => void;
  onVerifyStart: () => void;
}

const FaceMatch: React.FC<FaceCaptureProps> = ({ onVerification, onVerifyStart }) => {
  const [baseDescriptors, setBaseDescriptors] = useState<Float32Array | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isCameraReady, setIsCameraReady] = useState(false);
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [verificationStep, setVerificationStep] = useState<
    'idle' | 'face' | 'headMovement' | 'blink'
  >('idle');
  const [headMovementDirection, setHeadMovementDirection] = useState<'left' | 'right' | 'returning' | 'initial' | null>(null);
  const [blinkCount, setBlinkCount] = useState(0);
  const [targetBlinkCount] = useState(2); // Require 2 blinks
  const isMounted = useRef(true);
  const lastNosePosition = useRef<{ x: number; y: number } | null>(null);
  const blinkDetected = useRef(0);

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
        console.log('Models loaded successfully');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      if (isMounted.current) {
        setError(`Failed to load models: ${errorMessage}`);
        setModelsLoaded(true);
        stopCamera();
      }
    }
  }, []);

  // Start the webcam
  const startCamera = useCallback(async () => {
    console.log('Starting camera...');
    setError(null);
    setIsCameraReady(false);

    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: 'user' },
      });

      if (!isMounted.current) {
        mediaStream.getTracks().forEach(track => track.stop());
        return;
      }

      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        await videoRef.current.play();
        if (isMounted.current) {
          setIsCameraReady(true);
          console.log('Camera ready');
        }
      }
    } catch (err: any) {
      const errorMessage = err.message || 'Unknown error';
      if (isMounted.current) {
        setError(
          err.name === 'NotAllowedError' ? 'Camera permission denied.' :
          err.name === 'NotFoundError' ? 'No camera found.' :
          `Camera error: ${errorMessage}`
        );
        stopCamera();
      }
    }
  }, []);

  //check for the liveness and antispoofing
  const sendToLivenessAPI = async (canvas: HTMLCanvasElement) => {
    const formData = new FormData();
    const data = canvas.toDataURL('image/jpeg'); // or 'image/png'
    const response = await fetch(data);
    const blob = await response.blob();

    let uploadedBlob: Blob | null = null;
    if (uploadedImage) {
      const image_reference = await (await fetch(uploadedImage)).blob();
      formData.append('image_reference', image_reference, 'reference.jpg');
    } else {
      setError('Uploaded image is missing.');
      return { success: false, message: 'Uploaded image is missing.' };
    }
    
    formData.append('image_webcam', blob, 'face.jpg');

    try {
      const response = await fetch('http://localhost:8000/api/spoof_check/', {
        method: 'POST',
        // headers: { 'Content-Type': 'application/json' },
        body: formData
      });
      const result = await response.json();
      console.log("Liveness check result:", result);
      return result;
    } catch (error) {
      console.error("Error in sending image to backend:", error);
      return { success: false, message: 'Liveness check failed.' };
    }
  };


  // Stop the webcam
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

  // Handle image upload
  const handleImageUpload = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const file = event.target.files?.[0];
    if (!file) {
      setError('No file selected.');
      return;
    }
    if (!file.type.startsWith('image/')) {
      setError('Please upload an image (JPG, PNG).');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Image size exceeds 5MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (isMounted.current) {
        setUploadedImage(reader.result as string);
        startCamera();
      }
    };
    reader.onerror = () => {
      if (isMounted.current) {
        setError('Failed to read image.');
      }
    };
    reader.readAsDataURL(file);
  }, [startCamera]);

  // Handle image deletion
  const handleDeleteImage = useCallback(() => {
    console.log('Deleting uploaded image...');
    setUploadedImage(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    stopCamera();
    setVerificationStep('idle');
  }, [stopCamera]);

  // Verify faces
  const verifyFace = useCallback(async () => {
    console.log('Verifying faces...');
    setError(null);
    onVerifyStart();

    if (!videoRef.current || !canvasRef.current || !isCameraReady) {
      setError('Camera not ready.');
      onVerification(false, 'Camera not ready');
      stopCamera();
      return false;
    }

    if (!uploadedImage) {
      setError('Please upload an image.');
      onVerification(false, 'No uploaded image');
      stopCamera();
      return false;
    }

    const canvas = canvasRef.current;
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      setError('Canvas not supported.');
      onVerification(false, 'Canvas not supported');
      stopCamera();
      return false;
    }

    ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);

    if (!modelsLoaded) {
      setError('Models not loaded.');
      onVerification(false, 'Models not loaded');
      stopCamera();
      return false;
    }

    try {
      const webcamDetections = await faceapi
        .detectAllFaces(canvas, new faceapi.SsdMobilenetv1Options({ minConfidence: 0.5 }))
        .withFaceLandmarks()
        .withFaceDescriptors();

      if (webcamDetections.length !== 1) {
        const message = webcamDetections.length === 0 ? 'No face detected in webcam.' : 'Multiple faces detected in webcam.';
        setError(message);
        onVerification(false, message);
        stopCamera();
        return false;
      }

      if (webcamDetections[0].detection.score < 0.5) {
        setError('Webcam face confidence too low.');
        onVerification(false, 'Low webcam face confidence');
        stopCamera();
        return false;
      }

      //encryption
      const descriptors = webcamDetections[0].descriptor
      const encrypted = CryptoJS.AES.encrypt(JSON.stringify(Array.from(descriptors)), 'sudhakar image').toString();
      sessionStorage.setItem('face_embedding', encrypted);

      const img = await faceapi.fetchImage(uploadedImage);
      const uploadedDetections = await faceapi
        .detectAllFaces(img, new faceapi.SsdMobilenetv1Options({ minConfidence: 0.5 }))
        .withFaceLandmarks()
        .withFaceDescriptors();

      if (uploadedDetections.length !== 1) {
        const message = uploadedDetections.length === 0 ? 'No face in uploaded image.' : 'Multiple faces in uploaded image.';
        setError(message);
        setUploadedImage(null);
        onVerification(false, message);
        stopCamera();
        return false;
      }

      if (uploadedDetections[0].detection.score < 0.5) {
        setError('Uploaded image face confidence too low.');
        onVerification(false, 'Low uploaded image face confidence');
        setUploadedImage(null);
        stopCamera();
        return false;
      }

      //decrypting
      const stored = sessionStorage.getItem('face_embedding');
      if (!stored) {
        setError('No face embedding found in session storage.');
        onVerification(false, 'No face embedding found');
        stopCamera();
        return false;
      }
      const decrypted = CryptoJS.AES.decrypt(stored, 'sudhakar image').toString(CryptoJS.enc.Utf8);
      const parsedDescriptors = JSON.parse(decrypted);
      console.log('decrypted')

      const distance = faceapi.euclideanDistance(
        // webcamDetections[0].descriptor,
        parsedDescriptors,
        uploadedDetections[0].descriptor
      );
      console.log('Distance between faces:', distance);

      if (distance > 0.5) {
        setError('Faces do not match.');
        onVerification(false, 'Faces do not match');
        stopCamera();
        return false;
      }
      setBaseDescriptors(webcamDetections[0].descriptor)
      return webcamDetections[0].descriptor; // Face match successful
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      setError(`Verification failed: ${errorMessage}`);
      onVerification(false, `Verification failed: ${errorMessage}`);
      stopCamera();
      return false;
    }
  }, [isCameraReady, modelsLoaded, uploadedImage, onVerification, onVerifyStart]);


  // const verifyHeadMovement = useCallback(async (faceVerified: Float32Array) => {
  //   console.log('descriptors', faceVerified); // Fixed log to reference faceVerified
  //   if (!videoRef.current || !canvasRef.current || !isCameraReady) {
  //     setError('Camera not ready.');
  //     onVerification(false, 'Camera not ready');
  //     stopCamera();
  //     return false;
  //   }

  //   const canvas = canvasRef.current;
  //   canvas.width = videoRef.current.videoWidth;
  //   canvas.height = videoRef.current.videoHeight;
  //   const ctx = canvas.getContext('2d');

  //   if (!ctx) {
  //     setError('Canvas not supported.');
  //     onVerification(false, 'Canvas not supported');
  //     stopCamera();
  //     return false;
  //   }

  //   let leftDetected = false;
  //   let rightDetected = false;
  //   const maxAttempts = 50; // ~10 seconds at 5 frames/second
  //   let attempts = 0;
  //   const minConfidence = 0.3;
  //   let accumulatedMovement = 0;
  //   let initialNoseX: number | null = null;
  //   const returnTolerance = 25; // Pixels to consider "returned to initial"

  //   let currentDirection: 'initial' | 'returning' | 'right' = 'initial';
  //   setHeadMovementDirection(currentDirection);
  //   setError('Please turn your head right.');
  //   console.log('Initial direction set to:', currentDirection);

  //   while (attempts < maxAttempts && isMounted.current) {
  //     ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
  //     const detections = await faceapi
  //       .detectAllFaces(canvas, new faceapi.SsdMobilenetv1Options({ minConfidence }))
  //       .withFaceLandmarks()
  //       .withFaceDescriptors();

  //     const identityMatch = await faceapi
  //       .detectSingleFace(canvas)
  //       .withFaceLandmarks()
  //       .withFaceDescriptor();

  //     if (detections.length !== 1) {
  //       const message = detections.length === 0 ? 'No face detected in webcam.' : 'Multiple faces detected in webcam.';
  //       setError(message);
  //       onVerification(false, message);
  //       stopCamera();
  //       return false;
  //     }

  //     if (!faceVerified) {
  //       setError("Base descriptor missing.");
  //       onVerification(false, "Missing identity.");
  //       stopCamera();
  //       return false;
  //     }

  //     if (!identityMatch || !identityMatch.descriptor) {
  //       setError('Unable to track face identity.');
  //       onVerification(false, 'Face tracking failed.');
  //       stopCamera();
  //       return false;
  //     }

  //     const matcher = new faceapi.FaceMatcher(
  //       [new faceapi.LabeledFaceDescriptors('user', [faceVerified])],
  //       0.5
  //     );

  //     const bestMatch = matcher.findBestMatch(identityMatch.descriptor);
  //     if (bestMatch.label === 'unknown') {
  //       setError("Different face detected during head movement.");
  //       onVerification(false, "Identity mismatch.");
  //       stopCamera();
  //       return false;
  //     }

  //     console.log('Faces detected:', detections.length, 'Confidence:', detections[0]?.detection.score);

  //     if (detections.length !== 1) {
  //       console.log('Face detection failed. Skipping frame.');
  //       setError('Please ensure one face is visible and centered.');
  //       await new Promise(resolve => setTimeout(resolve, 200));
  //       attempts++;
  //       continue;
  //     }

  //     const landmarks = detections[0].landmarks;
  //     const nose = landmarks.getNose()[0];
  //     // 👇 New code: Calculate angle between eyes
  //     const leftEye = landmarks.getLeftEye();
  //     const rightEye = landmarks.getRightEye();

  //     const dx = rightEye[0].x - leftEye[0].x;
  //     const dy = rightEye[0].y - leftEye[0].y;

  //     const angleInDegrees = Math.atan2(dy, dx) * (180 / Math.PI);
  //     console.log('Head rotation angle:', angleInDegrees.toFixed(2), 'degrees');

  //     const faceWidth = Math.abs(landmarks.getLeftEye()[0].x - landmarks.getRightEye()[0].x);
  //     const movementThreshold = faceWidth * (currentDirection === 'right' ? 0.7 : 0.35); // 35% for right, 70% for left
  //     console.log('Current nose:', nose, 'Previous nose:', lastNosePosition.current, 'Threshold:', movementThreshold);

  //     if (!lastNosePosition.current) {
  //       lastNosePosition.current = nose;
  //       initialNoseX = nose.x; // Store initial nose position
  //       await new Promise(resolve => setTimeout(resolve, 200));
  //       attempts++;
  //       continue;
  //     }

  //     const movementX = nose.x - lastNosePosition.current.x;
  //     console.log('Attempt:', attempts, 'Direction:', currentDirection, 'LeftDetected:', leftDetected, 'RightDetected:', rightDetected, 'MovementX:', movementX, 'Accumulated:', accumulatedMovement);

  //     if (currentDirection === 'initial') {
  //       accumulatedMovement += movementX;
  //       console.log('Initial (right) accumulated movement:', accumulatedMovement);
  //       if (accumulatedMovement < -movementThreshold) {
  //         console.log('Right movement detected! Waiting for return to initial.');
  //         leftDetected = true;
  //         currentDirection = 'returning';
  //         setHeadMovementDirection('returning');
  //         setError('Please return your head to the center.');
  //         accumulatedMovement = 0;
  //         lastNosePosition.current = nose;
  //       }
  //     } else if (currentDirection === 'returning') {
  //       if (initialNoseX !== null && Math.abs(nose.x - initialNoseX) <= returnTolerance) {
  //         console.log('Returned to initial position! Prompting for left movement.');
  //         currentDirection = 'right';
  //         setHeadMovementDirection('right');
  //         setError('Please turn your head left.');
  //         accumulatedMovement = 0;
  //         lastNosePosition.current = nose;
  //       }
  //     } else if (currentDirection === 'right') {
  //       accumulatedMovement += movementX;
  //       console.log('Left accumulated movement:', accumulatedMovement);
  //       if (accumulatedMovement > movementThreshold) {
  //         console.log('Left movement detected! Completing verification.');
  //         rightDetected = true;
  //         break;
  //       }
  //     }

  //     lastNosePosition.current = nose;
  //     await new Promise(resolve => setTimeout(resolve, 200));
  //     attempts++;
  //   }

  //   if (!leftDetected || !rightDetected) {
  //     console.log('Failed: LeftDetected:', leftDetected, 'RightDetected:', rightDetected);
  //     setError('Head movement not detected. Please try again.');
  //     onVerification(false, 'Head movement not detected');
  //     stopCamera();
  //     return false;
  //   }

  //   console.log('Head movement verification successful.');
  //   setError(null);
  //   return true;
  // }, [isCameraReady, onVerification, headMovementDirection]);


  const verifyHeadMovement = useCallback(async (faceVerified: Float32Array) => {
  console.log('descriptors', faceVerified);
  if (!videoRef.current || !canvasRef.current || !isCameraReady) {
    setError('Camera not ready.');
    onVerification(false, 'Camera not ready');
    stopCamera();
    return false;
  }

  const canvas = canvasRef.current;
  canvas.width = videoRef.current.videoWidth;
  canvas.height = videoRef.current.videoHeight;
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    setError('Canvas not supported.');
    onVerification(false, 'Canvas not supported');
    stopCamera();
    return false;
  }

  let leftDetected = false;
  let rightDetected = false;
  const maxAttempts = 50; // ~10 seconds at 5 frames/second
  let attempts = 0;
  const minConfidence = 0.3;
  const rightRotationThreshold = 6; // Degrees for right rotation
  const leftRotationThreshold = 6; // Lowered for left rotation sensitivity
  const returnAngleTolerance = 5; // Degrees to consider "returned to center"
  let initialAngle: number | null = null;
  let initialFaceWidth: number | null = null;
  let angleSum = 0;
  let angleCount = 0;
  const calibrationFrames = 3; // Reduced to 3 frames (~600ms)
  const maxAngleVariance = 3; // Max allowed angle variance during calibration
  let calibrationAngles: number[] = [];

  let currentDirection: 'initial' | 'returning' | 'right' = 'initial';
  setHeadMovementDirection(currentDirection);
  setError('Please hold your head steady for calibration.');

  while (attempts < maxAttempts && isMounted.current) {
    ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
    const detections = await faceapi
      .detectAllFaces(canvas, new faceapi.SsdMobilenetv1Options({ minConfidence }))
      .withFaceLandmarks()
      .withFaceDescriptors();

    const identityMatch = await faceapi
      .detectSingleFace(canvas)
      .withFaceLandmarks()
      .withFaceDescriptor();

    if (detections.length !== 1) {
      const message = detections.length === 0 ? 'No face detected in webcam.' : 'Multiple faces detected in webcam.';
      setError(message);
      onVerification(false, message);
      stopCamera();
      return false;
    }

    if (!faceVerified) {
      setError("Base descriptor missing.");
      onVerification(false, "Missing identity.");
      stopCamera();
      return false;
    }

    if (!identityMatch || !identityMatch.descriptor) {
      setError('Unable to track face identity.');
      onVerification(false, 'Face tracking failed.');
      stopCamera();
      return false;
    }

    const matcher = new faceapi.FaceMatcher(
      [new faceapi.LabeledFaceDescriptors('user', [faceVerified])],
      0.5
    );

    const bestMatch = matcher.findBestMatch(identityMatch.descriptor);
    if (bestMatch.label === 'unknown') {
      setError("Different face detected during head movement.");
      onVerification(false, "Identity mismatch.");
      stopCamera();
      return false;
    }

    console.log('Faces detected:', detections.length, 'Confidence:', detections[0]?.detection.score);

    const landmarks = detections[0].landmarks;
    const leftEye = landmarks.getLeftEye();
    const rightEye = landmarks.getRightEye();

    // Calculate head rotation angle
    const dx = rightEye[0].x - leftEye[0].x;
    const dy = rightEye[0].y - leftEye[0].y;
    const angleInDegrees = Math.atan2(dy, dx) * (180 / Math.PI);
    console.log('Head rotation angle:', angleInDegrees.toFixed(2), 'degrees');

    // Calculate face width
    const faceWidth = Math.abs(leftEye[0].x - rightEye[0].x);

    if (faceWidth < 50) {
      setError('Please move closer to the camera.');
      await new Promise(resolve => setTimeout(resolve, 200));
      attempts++;
      continue;
    } else if (faceWidth > canvas.width * 0.5) {
      setError('Please move farther from the camera.');
      await new Promise(resolve => setTimeout(resolve, 200));
      attempts++;
      continue;
    }

    // Calibrate initial angle and face width over first few frames
    if (attempts < calibrationFrames) {
      calibrationAngles.push(angleInDegrees);
      angleSum += angleInDegrees;
      angleCount++;
      console.log('Calibrating angle:', angleInDegrees.toFixed(2), 'frame', angleCount);

      if (angleCount === calibrationFrames) {
        initialAngle = angleSum / angleCount;
        initialFaceWidth = faceWidth; // Store initial face width
        // Check variance to ensure stable calibration
        const mean = initialAngle;
        const variance = calibrationAngles.reduce((sum, angle) => sum + Math.pow(angle - mean, 2), 0) / angleCount;
        console.log('Calibration complete. Initial angle:', initialAngle.toFixed(2), 'Variance:', variance.toFixed(2), 'Initial face width:', initialFaceWidth.toFixed(2));

        if (variance > maxAngleVariance) {
          console.log('Calibration unstable. Resetting.');
          setError('Head moved during calibration. Please hold steady and try again.');
          angleSum = 0;
          angleCount = 0;
          calibrationAngles = [];
          attempts = 0;
          continue;
        }

        setError('Please turn your head to your right.');
        console.log('Calibration successful. Prompting for right rotation.');
      }

      await new Promise(resolve => setTimeout(resolve, 200));
      attempts++;
      continue;
    }

    // Check face width to confirm rotation (should decrease slightly during rotation)
    const faceWidthThreshold = initialFaceWidth > 100 ? 0.95 : 0.98; // More lenient for smaller faces
    // if (faceWidth > initialFaceWidth * 0.95) {
    if (faceWidth > initialFaceWidth * faceWidthThreshold) {
      console.log('Possible lateral movement detected. Face width:', faceWidth.toFixed(2), 'Initial face width:', initialFaceWidth.toFixed(2));
      setError('Please rotate your head, not move sideways.');
      await new Promise(resolve => setTimeout(resolve, 200));
      attempts++;
      continue;
    }

    console.log(
      'Attempt:', attempts,
      'Direction:', currentDirection,
      'LeftDetected:', leftDetected,
      'RightDetected:', rightDetected,
      'Angle:', angleInDegrees.toFixed(2),
      'InitialAngle:', initialAngle.toFixed(2),
      'AngleDifference:', (angleInDegrees - initialAngle).toFixed(2),
      'FaceWidth:', faceWidth.toFixed(2)
    );

    if (currentDirection === 'initial') {
      // Detect right rotation (positive angle change)
      if (angleInDegrees > initialAngle + rightRotationThreshold) {
        console.log('Right rotation detected! Waiting for return to initial.');
        rightDetected = true;
        currentDirection = 'returning';
        setHeadMovementDirection('returning');
        setError('Please return your head to the center.');
      } else {
        setError(`Please turn your head to your right (angle: ${(angleInDegrees - initialAngle).toFixed(2)}° of ${rightRotationThreshold}° needed).`);
      }
    } else if (currentDirection === 'returning') {
      // Check if head returns to near-initial angle
      if (Math.abs(angleInDegrees - initialAngle) <= returnAngleTolerance) {
        console.log('Returned to initial position! Prompting for left rotation.');
        currentDirection = 'right';
        setHeadMovementDirection('right');
        setError('Please turn your head to your left.');
      } else {
        console.log('Return angle difference:', (angleInDegrees - initialAngle).toFixed(2));
      }
    } else if (currentDirection === 'right') {
      // Detect left rotation (negative angle change)
      if (angleInDegrees < initialAngle - leftRotationThreshold) {
        console.log('Left rotation detected! Completing verification.');
        leftDetected = true;
        break;
      } else {
        setError(`Please turn your head to your left (angle: ${(angleInDegrees - initialAngle).toFixed(2)}° of -${leftRotationThreshold}° needed).`);
      }
    }

    await new Promise(resolve => setTimeout(resolve, 200));
    attempts++;
  }

  if (!leftDetected || !rightDetected) {
    console.log('Failed: LeftDetected:', leftDetected, 'RightDetected:', rightDetected);
    setError('Head rotation not detected. Please turn your head to your right and left.');
    onVerification(false, 'Head rotation not detected');
    stopCamera();
    return false;
  }

  console.log('Head rotation verification successful.');
  setError(null);
  return true;
}, [isCameraReady, onVerification, headMovementDirection]);




 //verify blinks
  const calculateEAR = (eye: any[]) => {
  if (!eye || eye.length !== 6) return 0;

  const getX = (p: any) => p?.x ?? p?._x;
  const getY = (p: any) => p?.y ?? p?._y;

  const p2_p6 = Math.hypot(getX(eye[1]) - getX(eye[5]), getY(eye[1]) - getY(eye[5]));
  const p3_p5 = Math.hypot(getX(eye[2]) - getX(eye[4]), getY(eye[2]) - getY(eye[4]));
  const p1_p4 = Math.hypot(getX(eye[0]) - getX(eye[3]), getY(eye[0]) - getY(eye[3]));

  return p1_p4 === 0 ? 0 : (p2_p6 + p3_p5) / (2 * p1_p4);
};

const verifyBlinks = useCallback(async (faceVerified: Float32Array) => {
  if (!videoRef.current || !canvasRef.current || !isCameraReady) {
    setError('Camera not ready.');
    onVerification(false, 'Camera not ready');
    stopCamera();
    return false;
  }

  const canvas = canvasRef.current;
  canvas.width = videoRef.current.videoWidth;
  canvas.height = videoRef.current.videoHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    setError('Canvas not supported.');
    onVerification(false, 'Canvas not supported');
    stopCamera();
    return false;
  }

  blinkDetected.current = 0;
  setError(`Please blink ${targetBlinkCount} times slowly.`);
  let blinkState: 'open' | 'closed' = 'open';
  let eyeClosedFrames = 0;
  let lastEAR: number | null = null;
  let baselineEAR: number | null = null;
  let baselineSamples = 0;
  const maxAttempts = 300; // 10 seconds @ 30fps
  let attempts = 0;

  while (blinkDetected.current < targetBlinkCount && attempts < maxAttempts && isMounted.current) {
    ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
    const detections = await faceapi
      .detectAllFaces(canvas, new faceapi.SsdMobilenetv1Options({ minConfidence: 0.4 }))
      .withFaceLandmarks()
      .withFaceDescriptors();

    const identityMatch = await faceapi
      .detectSingleFace(canvas)
      .withFaceLandmarks()
      .withFaceDescriptor();

    if (detections.length !== 1) {
        const message = detections.length === 0 ? 'No face detected in webcam.' : 'Multiple faces detected in webcam.';
        setError(message);
        onVerification(false, message);
        stopCamera();
        return false;
      }

    if (!faceVerified) {
      setError("Base descriptor missing.");
      onVerification(false, "Missing identity.");
      stopCamera();
      return false;
    }

    if (!identityMatch || !identityMatch.descriptor) {
      setError('Unable to track face identity.');
      onVerification(false, 'Face tracking failed.');
      stopCamera();
      return false;
    }

    const matcher = new faceapi.FaceMatcher(
      [new faceapi.LabeledFaceDescriptors('user', [faceVerified])],
      0.5
    );

    const bestMatch = matcher.findBestMatch(identityMatch.descriptor);
    if (bestMatch.label === 'unknown') {
      setError("Different face detected during head movement.");
      onVerification(false, "Identity mismatch.");
      stopCamera();
      return false;
    }

    if (detections.length !== 1) {
      setError('Keep your face centered and alone in frame.');
      await new Promise(res => setTimeout(res, 50));
      attempts++;
      continue;
    }

    const landmarks = detections[0].landmarks;
    const leftEye = landmarks.getLeftEye();
    const rightEye = landmarks.getRightEye();

    if (!leftEye || !rightEye || leftEye.length !== 6 || rightEye.length !== 6) {
      console.warn('Bad eye landmarks');
      await new Promise(res => setTimeout(res, 50));
      attempts++;
      continue;
    }

    const leftEAR = calculateEAR(leftEye);
    const rightEAR = calculateEAR(rightEye);
    let avgEAR = (leftEAR + rightEAR) / 2;
    lastEAR = avgEAR;

    // Adjust thresholds based on empirical testing
    const closeThreshold = 0.265; // Adjust as needed
    const openThreshold = 0.29; // Adjust as needed

    console.log(`EAR: ${avgEAR.toFixed(3)} | Close < ${closeThreshold.toFixed(3)} | Open > ${openThreshold.toFixed(3)} | State: ${blinkState}`);

    setError(`EAR: ${avgEAR.toFixed(3)} — Blink ${blinkDetected.current}/${targetBlinkCount}`);

    // Blink detection state machine
    if (avgEAR < closeThreshold && blinkState === 'open') {
      blinkState = 'closed';
      eyeClosedFrames = 1;
    } else if (blinkState === 'closed') {
      if (avgEAR > openThreshold && eyeClosedFrames >= 1) {
        blinkDetected.current += 1;
        blinkState = 'open';
        eyeClosedFrames = 0;
        setError(`Blink ${blinkDetected.current}/${targetBlinkCount} detected.`);
        console.log(`✅ Blink ${blinkDetected.current}/${targetBlinkCount}`);
        await new Promise(res => setTimeout(res, 300)); // Delay for user feedback
      }
    }

    await new Promise(res => setTimeout(res, 30)); // Adjust frame delay as needed
    attempts++;
  }

  // Final checks and error handling
  if (blinkDetected.current < targetBlinkCount) {
    setError('Not enough blinks detected. Please try again.');
    onVerification(false, 'Too few blinks');
    stopCamera();
    return false;
  }

  console.log('✅ Blink verification success');
  setError(null);
  return true;
  }, [isCameraReady, onVerification, targetBlinkCount]);

  // Handle verification process
  const handleVerify = useCallback(async () => {
    setVerificationStep('face');
    const faceVerified = await verifyFace();
    console.log('Face verification result:', faceVerified);
    if (!faceVerified) return;

    // Liveness / Anti-spoofing check here
    const livenessResult = await sendToLivenessAPI(canvasRef.current!);
    console.log('Liveness check result:', livenessResult);
    if (livenessResult.message !== 'success') {
      setError(livenessResult.message);
      onVerification(false, livenessResult.message);
      stopCamera();
      return;
    }

    setVerificationStep('headMovement');
    const headMovementVerified = await verifyHeadMovement(faceVerified);
    if (!headMovementVerified) return;

    setVerificationStep('blink');
    const blinksVerified = await verifyBlinks(faceVerified);
    if (!blinksVerified) return;

    onVerification(true, 'Verification successful: Faces match, head movement and blinks confirmed');
    setUploadedImage(null);
    stopCamera();
    setVerificationStep('idle');
  }, [verifyFace, verifyHeadMovement, verifyBlinks, onVerification]);

  // Reset the component
  const handleReset = useCallback(() => {
    console.log('Resetting component...');
    setError(null);
    setUploadedImage(null);
    setModelsLoaded(false);
    setVerificationStep('idle');
    setHeadMovementDirection(null);
    setBlinkCount(0);
    blinkDetected.current = 0;
    lastNosePosition.current = null;
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    stopCamera();
    loadModels();
  }, [loadModels, stopCamera]);

  // Initialize component
  useEffect(() => {
    console.log('Mounting FaceCapture...');
    isMounted.current = true;
    loadModels();
    return () => {
      console.log('Unmounting FaceCapture...');
      isMounted.current = false;
      stopCamera();
    };
  }, [loadModels]);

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
            <p>Camera not started</p>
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
      {uploadedImage && (
        <div className={styles.uploadedImageWrapper}>
          <img src={uploadedImage} alt="Uploaded" className={styles.uploadedImage} />
          <button onClick={handleDeleteImage} className={styles.deleteButton}>
            <Trash2 size={16} style={{ marginRight: 6 }} /> Delete Image
          </button>
        </div>
      )}

      <div className={styles.uploadContainer}>
        <label htmlFor="imageUpload" className={styles.uploadButton}>
          <Upload size={16} style={{ marginRight: 6 }} /> Upload Image
        </label>
        <input
          id="imageUpload"
          type="file"
          accept="image/*"
          ref={fileInputRef}
          onChange={handleImageUpload}
          style={{ display: 'none' }}
        />
      </div>

      {error && (
        <div className={styles.errorText}>
          <XCircle size={16} /> {error}
        </div>
      )}

      <div className={styles.buttonGroup}>
        <button
          onClick={handleVerify}
          disabled={!isCameraReady || !uploadedImage || !!error}
          className={styles.captureButton}
        >
          <Camera size={16} style={{ marginRight: 6 }} /> Verify Face
        </button>
        <button onClick={handleReset} className={styles.retryButton}>
          <Video size={16} style={{ marginRight: 6 }} /> Reset
        </button>
      </div>
    </div>
  );
};

export default FaceMatch;