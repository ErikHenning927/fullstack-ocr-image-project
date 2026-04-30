import { FormEvent, useEffect, useMemo, useState } from 'react';
import { CameraOverlay } from '../components/CameraOverlay';
import { uploadPhoto, checkEmployee } from '../api';

export function UploadPage() {
  const [employeeId, setEmployeeId] = useState('');
  const [employeeName, setEmployeeName] = useState<string | null>(null);
  const [isEmployeeVerified, setIsEmployeeVerified] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [location, setLocation] = useState('AG');
  const [classification, setClassification] = useState('PDR');
  const [isSending, setIsSending] = useState(false);
  const [isCheckingEmployee, setIsCheckingEmployee] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [tempEmployeeName, setTempEmployeeName] = useState<string | null>(null);
  const [showErrorModal, setShowErrorModal] = useState(false);

  const previewUrl = useMemo(() => {
    if (!file) return null;
    return URL.createObjectURL(file);
  }, [file]);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleCheckEmployee = async () => {
    if (!employeeId.trim()) return;
    
    setIsCheckingEmployee(true);
    setMessage(null);
    try {
      const data = await checkEmployee(employeeId.trim());
      setTempEmployeeName(data.nome);
      setShowConfirmModal(true);
    } catch {
      setShowErrorModal(true);
      setIsEmployeeVerified(false);
      setEmployeeName(null);
    } finally {
      setIsCheckingEmployee(false);
    }
  };

  const confirmEmployee = () => {
    setEmployeeName(tempEmployeeName);
    setIsEmployeeVerified(true);
    setShowConfirmModal(false);
  };

  const resetEmployee = () => {
    setIsEmployeeVerified(false);
    setEmployeeName(null);
    setTempEmployeeName(null);
    setShowConfirmModal(false);
    setShowErrorModal(false);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setMessage(null);

    if (!isEmployeeVerified || !file) {
      setMessage('Verifique a matricula e selecione uma foto.');
      return;
    }

    setIsSending(true);
    try {
      await uploadPhoto({
        employeeId: employeeId.trim(),
        capturedAt: new Date().toISOString(),
        image: file,
        location,
        classification,
      });
      setMessage('Foto enviada com sucesso.');
      setFile(null);
      // Opcional: reiniciar matricula apos sucesso
      // setIsEmployeeVerified(false);
      // setEmployeeName(null);
      // setEmployeeId('');
    } catch {
      setMessage('Falha ao enviar foto. Verifique o backend.');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <section className="panel reveal">
      <h2>Nova Captura</h2>
      <p className="subtitle">Informe sua matricula e envie a foto do produto.</p>

      <form onSubmit={handleSubmit} className="form-grid">
        <label>
          Matricula
          <div className="input-with-button">
            <input
              value={employeeId}
              onChange={(e) => {
                setEmployeeId(e.target.value);
                setIsEmployeeVerified(false);
                setEmployeeName(null);
              }}
              placeholder="Ex: 123456"
              maxLength={40}
              disabled={isEmployeeVerified}
            />
            {!isEmployeeVerified ? (
              <button 
                type="button" 
                className="ok-btn" 
                onClick={handleCheckEmployee}
                disabled={isCheckingEmployee || !employeeId.trim()}
              >
                {isCheckingEmployee ? '...' : 'OK'}
              </button>
            ) : (
              <button 
                type="button" 
                className="secondary-btn" 
                onClick={resetEmployee}
                style={{ padding: '0 15px' }}
              >
                Trocar
              </button>
            )}
          </div>
          {isEmployeeVerified && employeeName && (
            <span style={{ color: 'var(--accent)', fontSize: '0.9rem', fontWeight: 'bold' }}>
              👤 {employeeName}
            </span>
          )}
        </label>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', opacity: isEmployeeVerified ? 1 : 0.5, pointerEvents: isEmployeeVerified ? 'auto' : 'none' }}>
          <label>
            Local
            <select value={location} onChange={(e) => setLocation(e.target.value)}>
              <option value="AG">DEP 1</option>
              <option value="B2">DEP 2</option>
            </select>
          </label>
          <label>
            Classificação
            <select value={classification} onChange={(e) => setClassification(e.target.value)}>
              <option value="PDR">NOVO</option>
              <option value="SALVADO">USADO</option>
            </select>
          </label>
        </div>

        <label style={{ opacity: isEmployeeVerified ? 1 : 0.5, pointerEvents: isEmployeeVerified ? 'auto' : 'none' }}>
          Foto do produto
          <div className="file-input-container">
            <button 
              type="button" 
              className="camera-trigger-btn" 
              onClick={() => setIsCameraOpen(true)}
              disabled={!isEmployeeVerified}
            >
              📷 Abrir Câmera
            </button>
            <span className="or-text">Para teste notebook</span>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              disabled={!isEmployeeVerified}
            />
          </div>
        </label>

        <button className="primary-btn" disabled={isSending || !isEmployeeVerified || !file}>
          {isSending ? 'Enviando...' : 'Enviar'}
        </button>
      </form>

      {showConfirmModal && (
        <div className="modal-overlay">
          <div className="modal-content reveal">
            <h3>Confirmar Usuário</h3>
            <p>A matrícula informada pertence a:<br/><strong>{tempEmployeeName}</strong></p>
            <div className="modal-actions">
              <button className="secondary-btn" onClick={resetEmployee}>Tentar Novamente</button>
              <button className="primary-btn" onClick={confirmEmployee}>Sim, sou eu</button>
            </div>
          </div>
        </div>
      )}

      {showErrorModal && (
        <div className="modal-overlay">
          <div className="modal-content reveal">
            <h3 style={{ color: '#d9534f' }}>Aviso</h3>
            <p>Matrícula não encontrada no banco de dados.</p>
            <div className="modal-actions">
              <button className="primary-btn" onClick={resetEmployee}>OK</button>
            </div>
          </div>
        </div>
      )}

      {isCameraOpen && (
        <CameraOverlay 
          onCapture={(capture) => setFile(capture)} 
          onClose={() => setIsCameraOpen(false)} 
        />
      )}

      {previewUrl && (
        <div className="preview-card reveal-delay">
          <img src={previewUrl} alt="Preview da foto selecionada" />
        </div>
      )}

      {message && <p className="feedback">{message}</p>}
    </section>
  );
}
