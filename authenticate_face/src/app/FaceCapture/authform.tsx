// "use client";

// import React, { useState, useEffect } from 'react';
// import { SignupForm } from '../Components/signup_form';
// import { SigninForm } from '../Components/signin_form';
// import  FaceCapture  from './facecapture';
// import { useToast } from '../hooks/use_toast';
// import { CheckCircle2, XCircle, Loader2, ShieldCheck, Smile, LogIn, RotateCcw } from 'lucide-react';
// import styles from './authform.module.css';
// import type { SignupFormValues } from '../lib/auth';

// type AuthMode =
//   | 'email_signin'
//   | 'email_signup'
//   | 'face_signin'
//   | 'face_signup'
//   | 'processing_email'
//   | 'processing_face'
//   | 'success_email'
//   | 'success_face'
//   | 'error';

// export function AuthForm({ isSignup = true }: { isSignup?: boolean }) {
//   const { toast } = useToast();
//   const [mode, setMode] = useState<AuthMode>(isSignup ? 'email_signup' : 'email_signin');
//   const [feedback, setFeedback] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null);
//   const [capturedImage, setCapturedImage] = useState<string | null>(null);
//   const [userFace, setUserFace] = useState<string | null>(null);
//   const [signupData, setSignupData] = useState<SignupFormValues | null>(null);
//   const [loginEmail, setLoginEmail] = useState<string | null>(null);
//   const isLoading = mode.includes('processing');

//   useEffect(() => {
//     if (!['error', 'success_email', 'success_face'].includes(mode)) {
//       setFeedback(null);
//     }
//   }, [mode]);

//   const handleFaceCapture = async (dataUrl: string, type: 'signin' | 'signup') => {
//     setCapturedImage(dataUrl);
//     setMode('processing_face');
//     setFeedback({ type: 'info', message: type === 'signup' ? 'Registering face...' : 'Verifying...' });

//     try {
//       const blob = await (await fetch(dataUrl)).blob();
//       const formData = new FormData();
//       formData.append('image', blob, 'face.jpg');
      
//       if (type === 'signup' && signupData?.email) {
//         formData.append('email', signupData.email.toLowerCase());
//       } else if (type === 'signin' && loginEmail) {
//         formData.append('email', loginEmail.toLowerCase());
//       } else {
//         throw new Error('Email missing');
//       }

//       const endpoint = type === 'signup' ? 'http://localhost:8000/api/register/' : 'http://localhost:8000/api/login/';
//       const res = await fetch(endpoint, {
//         method: 'POST',
//         body: formData,
//       });
//       const data = await res.json();
//       if (res.ok) {
//         setUserFace(dataUrl);
//         setFeedback({
//           type: 'success',
//           message: type === 'signup' ? `Registration completed! Email: ${data.email}` : 'Welcome back!',
//         });
//         setMode('success_face');
//         toast({
//           title: type === 'signup' ? 'Registration Successful' : 'Login Successful',
//           description: type === 'signup' ? `Email: ${data.email}` : 'Welcome back!',
//         });
//       } else {
//         throw new Error(data.error || `${type === 'signup' ? 'Registration' : 'Login'} failed`);
//       }
//     } catch (err: any) {
//       setFeedback({ type: 'error', message: err.message });
//       setMode('error');
//       toast({
//         title: type === 'signup' ? 'Registration Failed' : 'Login Failed',
//         description: err.message,
//         variant: 'destructive',
//       });
//     }
//   };

//   const handleFinishFaceRegistration = (data: SignupFormValues) => {
//     setSignupData(data);
//     setMode('face_signup');
//   };

//   const handleFaceLogin = (email: string) => {
//     setLoginEmail(email);
//     setMode('face_signin');
//   };

//   const reset = () => {
//     setMode(isSignup ? 'email_signup' : 'email_signin');
//     setFeedback(null);
//     setCapturedImage(null);
//     setUserFace(null);
//     setSignupData(null);
//     setLoginEmail(null);
//   };

//   if (userFace && mode === 'success_face') {
//     return (
//       <div className={styles.card}>
//         <div className={styles.titleRow}>
//           <ShieldCheck className={styles.titleIcon} />
//           <span>Welcome to AuthZen</span>
//         </div>
//         <p className={styles.description}>{isSignup ? 'Your account has been created.' : 'You’re securely logged in.'}</p>
//         <img src={userFace} alt="Authenticated" className={styles.loggedInImage} />
//         <Smile size={48} className={styles.smileIcon} />
//         <div className={styles.loggedInFooter}>
//           <button onClick={reset} className={styles.fullWidthButton}>
//             <LogIn size={16} style={{ marginRight: 4 }} /> Continue
//           </button>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className={styles.formContainer}>
//       {feedback && (
//         <div className={styles.alert}>
//           {isLoading ? (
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

//       {mode === 'email_signin' && (
//         <SigninForm onSwitchToFace={handleFaceLogin} />
//       )}

//       {mode === 'email_signup' && (
//         <SignupForm onFinishFaceRegistration={handleFinishFaceRegistration} />
//       )}

//       {(mode === 'face_signin' || mode === 'face_signup') && (
//         <FaceCapture
//           onCapture={(dataUrl) => handleFaceCapture(dataUrl, mode === 'face_signup' ? 'signup' : 'signin')}
//           onCancel={reset}
//         />
//       )}

//       {(mode === 'success_email' || mode === 'error') && (
//         <button onClick={reset} className={styles.fullWidthButton}>
//           <RotateCcw size={16} style={{ marginRight: 4 }} /> Back to Options
//         </button>
//       )}
//     </div>
//   );
// }



// "use client";

// import React, { useState, useEffect } from 'react';
// import { SignupForm } from '../Components/signup_form';
// import { SigninForm } from '../Components/signin_form';
// import FaceCapture from './facecapture';
// import { useToast } from '../hooks/use_toast';
// import { CheckCircle2, XCircle, Loader2, ShieldCheck, Smile, LogIn, RotateCcw, Camera } from 'lucide-react';
// import styles from './authform.module.css';
// import type { SignupFormValues } from '../lib/auth';

// type AuthMode =
//   | 'email_signin'
//   | 'email_signup'
//   | 'face_signin'
//   | 'face_signup'
//   | 'face_signup_error'
//   | 'face_signin_error'
//   | 'processing_email'
//   | 'processing_face'
//   | 'success_email'
//   | 'success_face'
//   | 'error';

// export function AuthForm({ isSignup = true }: { isSignup?: boolean }) {
//   const { toast } = useToast();
//   const [mode, setMode] = useState<AuthMode>(isSignup ? 'email_signup' : 'email_signin');
//   const [feedback, setFeedback] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null);
//   const [capturedImage, setCapturedImage] = useState<string | null>(null);
//   const [userFace, setUserFace] = useState<string | null>(null);
//   const [signupData, setSignupData] = useState<SignupFormValues | null>(null);
//   const [loginEmail, setLoginEmail] = useState<string | null>(null);
//   const isLoading = mode.includes('processing');

//   useEffect(() => {
//     if (!['error', 'success_email', 'success_face', 'face_signup_error'].includes(mode)) {
//       setFeedback(null);
//     }
//   }, [mode]);

//   const handleFaceCapture = async (dataUrl: string, type: 'signin' | 'signup') => {
//     setCapturedImage(dataUrl);
//     setMode('processing_face');
//     setFeedback({ type: 'info', message: type === 'signup' ? 'Registering face...' : 'Verifying...' });

//     try {
//       const blob = await (await fetch(dataUrl)).blob();
//       const formData = new FormData();
//       formData.append('image', blob, 'face.jpg');
      
//       if (type === 'signup' && signupData?.email) {
//         formData.append('email', signupData.email.toLowerCase());
//       } else if (type === 'signin' && loginEmail) {
//         formData.append('email', loginEmail.toLowerCase());
//       } else {
//         throw new Error('Email missing');
//       }

//       const endpoint = type === 'signup' ? 'http://localhost:8000/api/register/' : 'http://localhost:8000/api/login/';
//       const res = await fetch(endpoint, {
//         method: 'POST',
//         body: formData,
//       });
//       const data = await res.json();
//       if (res.ok) {
//         setUserFace(dataUrl);
//         setFeedback({
//           type: 'success',
//           message: type === 'signup' ? `Registration completed! Email: ${data.email}` : 'Welcome back!',
//         });
//         setMode('success_face');
//         toast({
//           title: type === 'signup' ? 'Registration Successful' : 'Login Successful',
//           description: type === 'signup' ? `Email: ${data.email}` : 'Welcome back!',
//         });
//       } else {
//         // Check for retryable face capture errors
//         const retryableErrors = ['No real face detected', 'Invalid embedding length'];
//         if (type === 'signup' && retryableErrors.some(err => data.error?.includes(err))) {
//           setFeedback({ type: 'error', message: data.error });
//           setMode('face_signup_error');
//           toast({
//             title: 'Face Registration Failed',
//             description: data.error + '. Please try again.',
//             variant: 'destructive',
//           });
//         }
//         // else if (type === 'signin' ) {
//         //   setFeedback({ type: 'error', message: data.error });
//         //   setMode('face_signin_error');
//         //   toast({
//         //     title: 'Face Login Failed',
//         //     description: data.error + '. Please try again.',
//         //     variant: 'destructive',
//         //   });
//         // }
//         else {
//           setFeedback({ type: 'error', message: data.error });
//           throw new Error(data.error || `${type === 'signup' ? 'Registration' : 'Login'} failed`);
//         }
//       }
//     } catch (err: any) {
//       setFeedback({ type: 'error', message: err.message });
//       setMode('error');
//       toast({
//         title: type === 'signup' ? 'Registration Failed' : 'Login Failed',
//         description: err.message,
//         variant: 'destructive',
//       });
//     }
//   };

//   const handleFinishFaceRegistration = (data: SignupFormValues) => {
//     setSignupData(data);
//     setMode('face_signup');
//   };

//   const handleFaceLogin = (email: string) => {
//     setLoginEmail(email);
//     setMode('face_signin');
//   };

//   const handleRetryFaceCapture = () => {
//     setMode('face_signup');
//     setCapturedImage(null);
//     setFeedback(null);
//   };

//   const reset = () => {
//     setMode(isSignup ? 'email_signup' : 'email_signin');
//     setFeedback(null);
//     setCapturedImage(null);
//     setUserFace(null);
//     setSignupData(null);
//     setLoginEmail(null);
//   };

//   if (userFace && mode === 'success_face') {
//     return (
//       <div className={styles.card}>
//         <div className={styles.titleRow}>
//           <ShieldCheck className={styles.titleIcon} />
//           <span>Welcome to AuthZen</span>
//         </div>
//         <p className={styles.description}>{isSignup ? 'Your account has been created.' : 'You’re securely logged in.'}</p>
//         <img src={userFace} alt="Authenticated" className={styles.loggedInImage} />
//         <Smile size={48} className={styles.smileIcon} />
//         <div className={styles.loggedInFooter}>
//           <button onClick={reset} className={styles.fullWidthButton}>
//             <LogIn size={16} style={{ marginRight: 4 }} /> Continue
//           </button>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className={styles.formContainer}>
//       {feedback && (
//         <div className={styles.alert}>
//           {isLoading ? (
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

//       {mode === 'email_signin' && (
//         <SigninForm onSwitchToFace={handleFaceLogin} />
//       )}

//       {mode === 'email_signup' && (
//         <SignupForm onFinishFaceRegistration={handleFinishFaceRegistration} />
//       )}

//       {(mode === 'face_signin' || mode === 'face_signup') && (
//         <FaceCapture
//           onCapture={(dataUrl) => handleFaceCapture(dataUrl, mode === 'face_signup' ? 'signup' : 'signin')}
//           onCancel={reset}
//         />
//       )}

//       {mode === 'face_signup_error'  && (
//         <div className={styles.buttonGroup}>
//           <button onClick={handleRetryFaceCapture} className={styles.retryButton}>
//             <Camera size={16} style={{ marginRight: 4 }} /> Retry Face Capture
//           </button>
//           <button onClick={reset} className={styles.backButton}>
//             <RotateCcw size={16} style={{ marginRight: 4 }} /> Back to Options
//           </button>
//         </div>
//       )}

//       {(mode === 'success_email' || mode === 'error') && (
//         <button onClick={reset} className={styles.fullWidthButton}>
//           <RotateCcw size={16} style={{ marginRight: 4 }} /> Back to Options
//         </button>
//       )}
//     </div>
//   );
// }




"use client";

import React, { useState, useEffect } from 'react';
import { SignupForm } from '../Components/signup_form';
import { SigninForm } from '../Components/signin_form';
import FaceCapture from './facecapture';
import { useToast } from '../hooks/use_toast';
import { CheckCircle2, XCircle, Loader2, ShieldCheck, Smile, LogIn, RotateCcw, Camera } from 'lucide-react';
import styles from './authform.module.css';
import type { SignupFormValues } from '../lib/auth';

type AuthMode =
  | 'email_signin'
  | 'email_signup'
  | 'face_signin'
  | 'face_signup'
  | 'face_signup_error'
  | 'face_signin_error'
  | 'processing_email'
  | 'processing_face'
  | 'success_email'
  | 'success_face'
  | 'error';

export function AuthForm({ isSignup = true }: { isSignup?: boolean }) {
  const { toast } = useToast();
  const [mode, setMode] = useState<AuthMode>(isSignup ? 'email_signup' : 'email_signin');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [userFace, setUserFace] = useState<string | null>(null);
  const [signupData, setSignupData] = useState<SignupFormValues | null>(null);
  const [loginEmail, setLoginEmail] = useState<string | null>(null);
  const isLoading = mode.includes('processing');

  useEffect(() => {
    if (!['error', 'success_email', 'success_face', 'face_signup_error', 'face_signin_error'].includes(mode)) {
      setFeedback(null);
    }
  }, [mode]);

  function dataURLtoFile(dataurl: string, filename: string) {
    const arr = dataurl.split(",");
    const mime = arr[0].match(/:(.*?);/)![1];
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);

    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }

    return new File([u8arr], filename, { type: mime });
  }

  const handleFaceCapture = async (dataUrl: string, type: 'signin' | 'signup') => {
    setCapturedImage(dataUrl);
    setMode('processing_face');
    setFeedback({ type: 'info', message: type === 'signup' ? 'Registering face...' : 'Verifying...' });

    try {
      // const blob = await (await fetch(dataUrl)).blob();
      // const formData = new FormData();
      // formData.append('image', blob, 'face.jpg');
     const file = dataURLtoFile(dataUrl, "face.jpg");

    const formData = new FormData();
    formData.append("image", file);
      
      if (type === 'signup' && signupData?.email) {
        formData.append('email', signupData.email.toLowerCase());
      } else if (type === 'signin' && loginEmail) {
        formData.append('email', loginEmail.toLowerCase());
      } else {
        throw new Error('Email missing');
      }

      const endpoint = type === 'signup' ? 'http://localhost:8000/api/register/' : 'http://localhost:8000/api/login/';
      const res = await fetch(endpoint, {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (res.ok) {
        setUserFace(dataUrl);
        setFeedback({
          type: 'success',
          message: type === 'signup' ? `Registration completed! Email: ${data.email}` : 'Welcome back!',
        });
        setMode('success_face');
        toast({
          title: type === 'signup' ? 'Registration Successful' : 'Login Successful',
          description: type === 'signup' ? `Email: ${data.email}` : 'Welcome back!',
        });
      } else {
        // Check for retryable face capture errors
        const retryableErrors = ['No real face detected', 'Invalid embedding length'];
        if (retryableErrors.some(err => data.error?.includes(err))) {
          setFeedback({ type: 'error', message: data.error });
          setMode(type === 'signup' ? 'face_signup_error' : 'face_signin_error');
          toast({
            title: type === 'signup' ? 'Face Registration Failed' : 'Face Login Failed',
            description: data.error + '. Please try again.',
            variant: 'destructive',
          });
        } else {
          setFeedback({ type: 'error', message: data.error });
          throw new Error(data.error || `${type === 'signup' ? 'Registration' : 'Login'} failed`);
        }
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message });
      setMode('error');
      toast({
        title: type === 'signup' ? 'Registration Failed' : 'Login Failed',
        description: err.message,
        variant: 'destructive',
      });
    }
  };

  const handleFinishFaceRegistration = (data: SignupFormValues) => {
    setSignupData(data);
    setMode('face_signup');
  };

  const handleFaceLogin = (email: string) => {
    setLoginEmail(email);
    setMode('face_signin');
  };

  const handleRetryFaceCapture = () => {
    setMode(mode === 'face_signup_error' ? 'face_signup' : 'face_signin');
    setCapturedImage(null);
    setFeedback(null);
  };

  const reset = () => {
    setMode(isSignup ? 'email_signup' : 'email_signin');
    setFeedback(null);
    setCapturedImage(null);
    setUserFace(null);
    setSignupData(null);
    setLoginEmail(null);
  };

  if (userFace && mode === 'success_face') {
    return (
      <div className={styles.card}>
        <div className={styles.titleRow}>
          <ShieldCheck className={styles.titleIcon} />
          <span>Welcome to AuthZen</span>
        </div>
        <p className={styles.description}>{isSignup ? 'Your account has been created.' : 'You’re securely logged in.'}</p>
        <img src={userFace} alt="Authenticated" className={styles.loggedInImage} />
        <Smile size={48} className={styles.smileIcon} />
        <div className={styles.loggedInFooter}>
          <button onClick={reset} className={styles.fullWidthButton}>
            <LogIn size={16} style={{ marginRight: 4 }} /> Continue
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.formContainer}>
      {feedback && (
        <div className={styles.alert}>
          {isLoading ? (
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

      {mode === 'email_signin' && (
        <SigninForm onSwitchToFace={handleFaceLogin} />
      )}

      {mode === 'email_signup' && (
        <SignupForm onFinishFaceRegistration={handleFinishFaceRegistration} />
      )}

      {(mode === 'face_signin' || mode === 'face_signup') && (
        <FaceCapture
          onCapture={(dataUrl) => handleFaceCapture(dataUrl, mode === 'face_signup' ? 'signup' : 'signin')}
          onCancel={reset}
        />
      )}

      {(mode === 'face_signup_error' || mode === 'face_signin_error') && (
        <div className={styles.buttonGroup}>
          <button onClick={handleRetryFaceCapture} className={styles.retryButton}>
            <Camera size={16} style={{ marginRight: 4 }} /> Retry Face Capture
          </button>
          <button onClick={reset} className={styles.backButton}>
            <RotateCcw size={16} style={{ marginRight: 4 }} /> Back to Options
          </button>
        </div>
      )}

      {(mode === 'success_email' || mode === 'error') && (
        <button onClick={reset} className={styles.fullWidthButton}>
          <RotateCcw size={16} style={{ marginRight: 4 }} /> Back to Options
        </button>
      )}
    </div>
  );
}