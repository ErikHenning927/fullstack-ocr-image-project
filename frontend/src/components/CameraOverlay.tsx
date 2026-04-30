import { useRef, useState, useEffect } from 'react';

interface CameraOverlayProps {
  onCapture: (file: File) => void;
  onClose: () => void;
}

export function CameraOverlay({ onCapture, onClose }: CameraOverlayProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [capturedFile, setCapturedFile] = useState<File | null>(null);

  // UseEffect para iniciar a câmera quando o componente montar e desligar no unmount
  useEffect(() => {
    startCamera();
    return () => {
      stopCamera();
    };
  }, []);

  async function startCamera() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { 
          facingMode: 'environment', 
          width: { ideal: 1280 }, 
          height: { ideal: 720 } 
        },
        audio: false,
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsCameraActive(true);
      }
    } catch (err) {
      console.error("Erro ao acessar a câmera:", err);
      alert("Não foi possível acessar a câmera.");
    }
  }

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      setIsCameraActive(false);
    }
  };

  const captureImage = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');

      if (context) {
        // 1. Pegamos a proporção real do vídeo em relação ao que é exibido no CSS
        const videoWidth = video.videoWidth;
        const videoHeight = video.videoHeight;
        
        // No CSS, o guia (guideline-box) ocupa 80% da largura e 40% da altura da tela
        const cropWidth = videoWidth * 0.8;
        const cropHeight = videoHeight * 0.4;
        
        // Centralizamos o recorte no meio do vídeo
        const startX = (videoWidth - cropWidth) / 2;
        const startY = (videoHeight - cropHeight) / 2;

        // 2. Definimos o tamanho do canvas para o tamanho do recorte (apenas a etiqueta)
        canvas.width = cropWidth;
        canvas.height = cropHeight;
        
        // 3. Desenha apenas a parte centralizada do vídeo no canvas
        context.drawImage(
          video, 
          startX, startY, cropWidth, cropHeight, // Origem (Vídeo)
          0, 0, cropWidth, cropHeight             // Destino (Canvas)
        );

        const dataUrl = canvas.toDataURL('image/png');
        setCapturedImage(dataUrl);

        canvas.toBlob((blob) => {
          if (blob) {
            const file = new File([blob], `capture-${Date.now()}.png`, { type: 'image/png' });
            setCapturedFile(file);
          }
        }, 'image/png');
      }
    }
  };

  const confirmCapture = () => {
    if (capturedFile) {
      onCapture(capturedFile);
      stopCamera();
      onClose();
    }
  };

  const retakePhoto = () => {
    setCapturedImage(null);
    setCapturedFile(null);
    // Reinicia a câmera ao clicar em "Tirar outra"
    setTimeout(() => {
      startCamera();
    }, 100);
  };

  return (
    <div className="camera-overlay">
      <div className="camera-container">
        {capturedImage ? (
          <div className="preview-container">
            <img src={capturedImage} alt="Capture Preview" className="captured-preview" />
            <div className="preview-actions">
              <button onClick={retakePhoto} className="retake-btn">Tirar outra</button>
              <button onClick={confirmCapture} className="confirm-btn">Confirmar</button>
            </div>
          </div>
        ) : (
          <>
            <video ref={videoRef} autoPlay playsInline muted />
            
            {/* Guia Visual de Enquadramento */}
            <div className="guideline-box">
              <div className="corner top-left"></div>
              <div className="corner top-right"></div>
              <div className="corner bottom-left"></div>
              <div className="corner bottom-right"></div>
              <p className="guide-text">Centralize a etiqueta aqui</p>
            </div>

            <div className="camera-actions">
              <button onClick={onClose} className="cancel-btn">Cancelar</button>
              <button onClick={captureImage} className="capture-btn">
                <div className="shutter-icon"></div>
              </button>
            </div>
          </>
        )}
      </div>

      <canvas ref={canvasRef} style={{ display: 'none' }} />

      <style>{`
        .camera-overlay {
          position: fixed;
          top: 0; left: 0; right: 0; bottom: 0;
          background: #000;
          z-index: 9999;
          display: flex;
          flex-direction: column;
        }
        .camera-container {
          position: relative;
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
        }
        video {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .preview-container {
          width: 100%;
          height: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          background: #222;
        }
        .captured-preview {
          max-width: 90%;
          max-height: 60%;
          border: 2px solid white;
          box-shadow: 0 0 20px rgba(0,0,0,0.5);
        }
        .preview-actions {
          margin-top: 30px;
          display: flex;
          gap: 20px;
        }
        .confirm-btn {
          background: #28a745;
          color: white;
          border: none;
          padding: 12px 25px;
          border-radius: 25px;
          font-weight: bold;
          cursor: pointer;
        }
        .retake-btn {
          background: #ffc107;
          color: black;
          border: none;
          padding: 12px 25px;
          border-radius: 25px;
          font-weight: bold;
          cursor: pointer;
        }
        .guideline-box {
          position: absolute;
          width: 80%;
          height: 40%;
          border: 2px dashed rgba(255, 255, 255, 0.5);
          box-sizing: border-box;
          pointer-events: none;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .guide-text {
          color: white;
          background: rgba(0,0,0,0.5);
          padding: 5px 10px;
          border-radius: 4px;
          font-size: 14px;
        }
        .corner {
          position: absolute;
          width: 20px;
          height: 20px;
          border: 4px solid #00ff00;
        }
        .top-left { top: -4px; left: -4px; border-right: 0; border-bottom: 0; }
        .top-right { top: -4px; right: -4px; border-left: 0; border-bottom: 0; }
        .bottom-left { bottom: -4px; left: -4px; border-right: 0; border-top: 0; }
        .bottom-right { bottom: -4px; right: -4px; border-left: 0; border-top: 0; }
        
        .camera-actions {
          position: absolute;
          bottom: 30px;
          left: 0; right: 0;
          display: flex;
          justify-content: space-around;
          align-items: center;
        }
        .capture-btn {
          width: 70px;
          height: 70px;
          background: white;
          border-radius: 50%;
          border: 5px solid rgba(255,255,255,0.3);
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
        }
        .shutter-icon {
          width: 50px;
          height: 50px;
          border-radius: 50%;
          border: 2px solid #000;
        }
        .cancel-btn {
          background: rgba(255,0,0,0.7);
          color: white;
          border: none;
          padding: 10px 20px;
          border-radius: 20px;
          font-weight: bold;
        }
      `}</style>
    </div>
  );
}
