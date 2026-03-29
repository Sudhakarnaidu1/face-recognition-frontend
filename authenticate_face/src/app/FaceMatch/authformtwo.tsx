
// "use client";

// import React, { useState } from 'react';
// import FaceCapture from './facematch';
// import { useToast } from '../hooks/use_toast';
// import { CheckCircle2, XCircle, Loader2, RotateCcw } from 'lucide-react';
// import styles from '../FaceCapture/authform.module.css';

// type Feedback = { type: 'success' | 'error' | 'info'; message: string } | null;

// export function AuthFormTwo() {
//   const { toast } = useToast();
//   const [feedback, setFeedback] = useState<Feedback>(null);
//   const [isProcessing, setIsProcessing] = useState(false);

//   const handleVerification = (isVerified: boolean, message: string) => {
//     setIsProcessing(false);
//     const feedbackType = isVerified ? 'success' : 'error';
//     setFeedback({ type: feedbackType, message });

//     toast({
//       title: isVerified ? 'Verification Successful' : 'Verification Failed',
//       description: message,
//       variant: isVerified ? 'default' : 'destructive',
//     });
//   };

//   const handleReset = () => {
//     setFeedback(null);
//     setIsProcessing(false);
//   };

//   const handleVerifyStart = () => {
//     setIsProcessing(true);
//     setFeedback({ type: 'info', message: 'Verifying face...' });
//   };

//   return (
//     <div className={styles.formContainer}>
//       {feedback && (
//         <div className={styles.alert}>
//           {isProcessing ? (
//             <Loader2 className={styles.alertIcon} />
//           ) : feedback.type === 'success' ? (
//             <CheckCircle2 className={styles.alertIcon} />
//           ) : (
//             <XCircle className={styles.alertIcon} />
//           )}
//           <span className={styles.alertText}>
//             <strong>{feedback.type.toUpperCase()}:</strong> {feedback.message}
//           </span>
//         </div>
//       )}

//       <FaceCapture onVerification={handleVerification} />

//       {/* {(feedback || isProcessing) && (
//         <button onClick={handleReset} className={styles.fullWidthButton}>
//           <RotateCcw size={16} style={{ marginRight: 4 }} /> Reset
//         </button>
//       )} */}
//     </div>
//   );
// }






// "use client";

// import React, { useState } from 'react';
// import FaceCapture from './facematch';
// import { useToast } from '../hooks/use_toast';
// import { CheckCircle2, XCircle, Loader2 } from 'lucide-react';
// import styles from '../FaceCapture/authform.module.css';

// // Feedback type for UI alerts
// type Feedback = { type: 'success' | 'error' | 'info'; message: string } | null;

// export function AuthFormTwo() {
//   const { toast } = useToast();
//   const [feedback, setFeedback] = useState<Feedback>(null);
//   const [isProcessing, setIsProcessing] = useState(false);

//   // Handle verification results
//   const handleVerification = (isVerified: boolean, message: string) => {
//     setIsProcessing(false);
//     const feedbackType = isVerified ? 'success' : 'error';
//     setFeedback({ type: feedbackType, message });

//     toast({
//       title: isVerified ? 'Verification Successful' : 'Verification Failed',
//       description: message,
//       variant: isVerified ? 'default' : 'destructive',
//     });

//     // Clear feedback after 2 seconds
//     setTimeout(() => {
//       setFeedback(null);
//     }, 2000);
//   };

//   // Handle verification start
//   const handleVerifyStart = () => {
//     setIsProcessing(true);
//     setFeedback({ type: 'info', message: 'Verifying face...' });
//   };

//   return (
//     <div className={styles.formContainer}>
//       {feedback && (
//         <div className={styles.alert}>
//           {isProcessing ? (
//             <Loader2 className={styles.alertIcon} />
//           ) : feedback.type === 'success' ? (
//             <CheckCircle2 className={styles.alertIcon} />
//           ) : (
//             <XCircle className={styles.alertIcon} />
//           )}
//           <span className={styles.alertText}>
//             <strong>{feedback.type.toUpperCase()}:</strong> {feedback.message}
//           </span>
//         </div>
//       )}

//       <FaceCapture onVerification={handleVerification} onVerifyStart={handleVerifyStart} />
//     </div>
//   );
// }






"use client";

import React, { useState } from 'react';
import FaceMatch from './facematch';
import { useToast } from '../hooks/use_toast';
import { CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import styles from '../FaceCapture/authform.module.css';

// Feedback type for UI alerts
type Feedback = { type: 'success' | 'error' | 'info'; message: string } | null;

export function AuthFormTwo() {
  const { toast } = useToast();
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Handle verification results
  const handleVerification = (isVerified: boolean, message: string) => {
    setIsProcessing(false);
    const feedbackType = isVerified ? 'success' : 'error';
    setFeedback({ type: feedbackType, message });

    toast({
      title: isVerified ? 'Verification Successful' : 'Verification Failed',
      description: message,
      variant: isVerified ? 'default' : 'destructive',
    });

    // Clear feedback after 2 seconds
    setTimeout(() => {
      setFeedback(null);
    }, 2000);
  };

  // Handle verification start
  const handleVerifyStart = () => {
    setIsProcessing(true);
    setFeedback({ type: 'info', message: 'Verifying face...' });
  };

  return (
    <div className={styles.formContainer}>
      {feedback && (
        <div className={styles.alert}>
          {isProcessing ? (
            <Loader2 className={styles.alertIcon} />
          ) : feedback.type === 'success' ? (
            <CheckCircle2 className={styles.alertIcon} />
          ) : (
            <XCircle className={styles.alertIcon} />
          )}
          <span className={styles.alertText}>
            <strong>{feedback.type.toUpperCase()}:</strong> {feedback.message}
          </span>
        </div>
      )}

      <FaceMatch onVerification={handleVerification} onVerifyStart={handleVerifyStart} />
    </div>
  );
}


// const verifyBlinks = useCallback(async (faceVerified: Float32Array) => {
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

//   blinkDetected.current = 0;
//   setError(`Please blink ${targetBlinkCount} times slowly.`);
//   let blinkState: 'open' | 'closed' = 'open';
//   let eyeClosedFrames = 0;
//   let lastEAR: number | null = null;
//   let baselineEAR: number | null = null;
//   let baselineSamples = 0;
//   const maxAttempts = 300; // 10 seconds @ 30fps
//   let attempts = 0;

//   while (blinkDetected.current < targetBlinkCount && attempts < maxAttempts && isMounted.current) {
//     ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
//     const detections = await faceapi
//       .detectAllFaces(canvas, new faceapi.SsdMobilenetv1Options({ minConfidence: 0.4 }))
//       .withFaceLandmarks();

//       const identityMatch = await faceapi
//     .detectSingleFace(canvas)
//     .withFaceLandmarks()
//     .withFaceDescriptor();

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

//     if (detections.length !== 1) {
//       setError('Keep your face centered and alone in frame.');
//       await new Promise(res => setTimeout(res, 50));
//       attempts++;
//       continue;
//     }

//     const landmarks = detections[0].landmarks;
//     const leftEye = landmarks.getLeftEye();
//     const rightEye = landmarks.getRightEye();

//     if (!leftEye || !rightEye || leftEye.length !== 6 || rightEye.length !== 6) {
//       console.warn('Bad eye landmarks');
//       await new Promise(res => setTimeout(res, 50));
//       attempts++;
//       continue;
//     }

//     const leftEAR = calculateEAR(leftEye);
//     const rightEAR = calculateEAR(rightEye);
//     let avgEAR = (leftEAR + rightEAR) / 2;

//     lastEAR = avgEAR;

//     if (avgEAR < 0.1 || avgEAR > 0.5) {
//       console.warn('Discarding EAR outlier:', avgEAR);
//       await new Promise(res => setTimeout(res, 50));
//       attempts++;
//       continue;
//     }

//     // Collect baseline EAR when eyes open
//     if (avgEAR > 0.2 && baselineSamples < 10) {
//       baselineEAR = baselineEAR ? (baselineEAR * baselineSamples + avgEAR) / (baselineSamples + 1) : avgEAR;
//       baselineSamples++;
//     }

//     const closeThreshold = 0.24;
//     const openThreshold = 0.29;

//     console.log(`EAR: ${avgEAR.toFixed(3)} | Close < ${closeThreshold.toFixed(3)} | Open > ${openThreshold.toFixed(3)} | State: ${blinkState}`);

//     setError(`EAR: ${avgEAR.toFixed(3)} — Blink ${blinkDetected.current}/${targetBlinkCount}`);

//     // Blink detection state machine
//     if (avgEAR < closeThreshold && blinkState === 'open') {
//       blinkState = 'closed';
//       eyeClosedFrames = 1;
//     } else if (blinkState === 'closed') {
//       if (avgEAR < closeThreshold) {
//         eyeClosedFrames++;
//       } else if (avgEAR > openThreshold && eyeClosedFrames >= 1) {
//         blinkDetected.current += 1;
//         blinkState = 'open';
//         eyeClosedFrames = 0;
//         setError(`Blink ${blinkDetected.current}/${targetBlinkCount} detected.`);
//         console.log(`✅ Blink ${blinkDetected.current}/${targetBlinkCount}`);
//         await new Promise(res => setTimeout(res, 300));
//       }
//     }

//     await new Promise(res => setTimeout(res, 30));
//     attempts++;
//   }

//   if (blinkDetected.current < targetBlinkCount) {
//     setError('Not enough blinks detected. Please try again.');
//     onVerification(false, 'Too few blinks');
//     stopCamera();
//     return false;
//   }

//   console.log('✅ Blink verification success');
//   setError(null);
//   return true;
// }, [isCameraReady, onVerification, targetBlinkCount]);