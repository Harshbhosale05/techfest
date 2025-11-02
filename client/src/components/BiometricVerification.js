import React, { useRef, useState } from 'react';
import { Camera, CheckCircle, User } from 'lucide-react';
import './BiometricVerification.css';

const BiometricVerification = ({ onVerify, aadhaar, name, role }) => {
  const [isCapturing, setIsCapturing] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'user' } 
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setIsCapturing(true);
    } catch (error) {
      console.error('Error accessing camera:', error);
      alert('Could not access camera. Please ensure permissions are granted.');
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsCapturing(false);
  };

  const capturePhoto = async () => {
    if (videoRef.current && canvasRef.current) {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(video, 0, 0);
      
      const imageData = canvas.toDataURL('image/jpeg');
      setImagePreview(imageData);
      stopCamera();
      
      // Show loading for 1 second
      setIsLoading(true);
      await new Promise(resolve => setTimeout(resolve, 1000));
      setIsLoading(false);
      
      // Auto-verify (always success for demo)
      setIsVerified(true);
      if (onVerify) {
        onVerify(true, { name, aadhaar, role });
      }
    }
  };

  const verifyFace = async (imageData) => {
    // Removed - not needed for demo
  };

  const resetVerification = () => {
    setIsVerified(false);
    setIsLoading(false);
    setImagePreview(null);
    if (onVerify) {
      onVerify(false, null);
    }
  };

  return (
    <div className="biometric-verification">
      <div className="verification-header">
        <User className="verification-icon" />
        <div>
          <h3>Biometric Verification</h3>
          <p className="person-info">
            {name} ({role})
          </p>
          <p className="aadhaar-masked">
            Aadhaar: {aadhaar ? aadhaar.substring(0, 2) + '****' + aadhaar.substring(8) : 'N/A'}
          </p>
        </div>
      </div>

      {!isCapturing && !isVerified && !imagePreview && (
        <button onClick={startCamera} className="btn-camera">
          <Camera /> Start Face Verification
        </button>
      )}

      {isCapturing && (
        <div className="camera-container">
          <video ref={videoRef} autoPlay playsInline className="video-preview" />
          <button onClick={capturePhoto} className="btn-capture">
            <Camera /> Capture Photo
          </button>
          <button onClick={stopCamera} className="btn-cancel">
            Cancel
          </button>
        </div>
      )}

      {imagePreview && (
        <div className="image-preview-container">
          <img src={imagePreview} alt="Captured" className="captured-image" />
          {isLoading && (
            <div className="status-overlay">
              <div className="loading-spinner">
                <div className="spinner"></div>
                <span>Verifying...</span>
              </div>
            </div>
          )}
          {isVerified && !isLoading && (
            <div className="status-overlay">
              <div className="status-success">
                <CheckCircle />
                <span>✓ Verified Successfully</span>
              </div>
            </div>
          )}
          {!isVerified && !isLoading && (
            <button onClick={resetVerification} className="btn-retry">
              Retry
            </button>
          )}
        </div>
      )}

      <canvas ref={canvasRef} style={{ display: 'none' }} />
    </div>
  );
};

export default BiometricVerification;


