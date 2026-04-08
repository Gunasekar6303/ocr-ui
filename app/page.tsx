'use client';

import { useState, useCallback } from 'react';

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(e.type === "dragenter" || e.type === "dragover");
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const droppedFile = e.dataTransfer.files?.[0];
    if (droppedFile && (droppedFile.type === 'application/pdf' || droppedFile.type.startsWith('image/'))) {
      setFile(droppedFile);
    } else {
      alert("Only PDF or Image files allowed");
    }
  }, []);

  const handleUpload = async () => {
    if (!file) return alert("Select a file");
    const formData = new FormData();
    formData.append('file', file);

    try {
      setLoading(true);
      setResponse('');
      const res = await fetch('http://127.0.0.1:8000/ocr/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      setResponse(data.extracted_text || data.error || "No response");
    } catch {
      setResponse("Backend connection failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <style jsx>{`
        .app {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          font-family: 'Plus Jakarta Sans', sans-serif;
          background: radial-gradient(circle at 50% 0%, #1e293b 0%, #0f172a 100%);
          color: #f8fafc;
        }

        .header {
          height: 70px;
          background: rgba(15, 23, 42, 0.6);
          backdrop-filter: blur(12px);
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 40px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        }

        .logo {
          font-weight: 800;
          font-size: 22px;
          background: linear-gradient(to right, #818cf8, #c084fc);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .main {
          flex: 1;
          display: flex;
          gap: 24px;
          padding: 40px;
          max-width: 1300px;
          margin: 0 auto;
          width: 100%;
        }

        .panel {
          flex: 1;
          background: rgba(30, 41, 59, 0.4);
          backdrop-filter: blur(20px);
          border-radius: 24px;
          border: 1px solid rgba(255, 255, 255, 0.08);
          display: flex;
          flex-direction: column;
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4);
        }

        .panel-header {
          padding: 20px 24px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
          font-size: 11px;
          font-weight: 800;
          color: #64748b;
          text-transform: uppercase;
          letter-spacing: 1.5px;
        }

        .content {
          flex: 1;
          display: flex;
          flex-direction: column;
          padding: 24px;
        }

        /* DYNAMIC DROPZONE AREA */
        .dropzone {
          flex: 1;
          position: relative;
          border: 2px dashed ${dragActive ? '#818cf8' : 'rgba(148, 163, 184, 0.2)'};
          background: ${file ? 'none' : 'rgba(15, 23, 42, 0.2)'};
          border-radius: 20px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.3s ease;
          overflow: hidden; /* Important for background effect */
        }

        /* Background image/pattern when file is selected */
        .selected-bg {
          position: absolute;
          inset: 0;
          background: ${file ? 'linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(192, 132, 252, 0.1) 100%)' : 'transparent'};
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 0;
        }

        /* Animated "scanning" lines for the selected state */
        .scan-line {
          position: absolute;
          width: 100%;
          height: 2px;
          background: linear-gradient(90deg, transparent, #818cf8, transparent);
          top: 0;
          animation: scan 3s linear infinite;
          display: ${file && loading ? 'block' : 'none'};
        }

        @keyframes scan {
          0% { top: 0%; }
          100% { top: 100%; }
        }

        .drop-content {
          position: relative;
          z-index: 1;
          text-align: center;
        }

        .file-icon-large {
          font-size: 64px;
          margin-bottom: 12px;
          filter: drop-shadow(0 0 15px rgba(129, 140, 248, 0.4));
        }

        .btn-group {
          margin-top: 24px;
          display: flex;
          gap: 12px;
        }

        button {
          flex: 1;
          padding: 14px;
          border-radius: 12px;
          font-weight: 700;
          cursor: pointer;
          transition: 0.2s;
          border: none;
        }

        .primary {
          background: linear-gradient(135deg, #6366f1 0%, #a855f7 100%);
          color: white;
        }

        .primary:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(99, 102, 241, 0.4);
        }

        .secondary {
          background: rgba(255, 255, 255, 0.05);
          color: #cbd5e1;
        }

        textarea {
          flex: 1;
          background: rgba(15, 23, 42, 0.2);
          border: 1px solid rgba(255, 255, 255, 0.05);
          border-radius: 12px;
          padding: 20px;
          color: #818cf8;
          font-family: 'Fira Code', monospace;
          font-size: 13px;
          resize: none;
          outline: none;
        }

        .status-pill {
          padding: 4px 12px;
          border-radius: 100px;
          background: rgba(34, 197, 94, 0.1);
          color: #22c55e;
          font-size: 10px;
          font-weight: 700;
        }
      `}</style>

      <header className="header">
        <div className="logo">Document AI - OCR</div>
        <div className="status-pill">SYSTEM READY</div>
      </header>

      <div className="main">
        {/* Left Panel */}
        <div className="panel">
          <div className="panel-header">Upload Interface</div>
          <div className="content">
            <div
              className="dropzone"
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              onClick={() => document.getElementById('f-input')?.click()}
            >
              <div className="selected-bg">
                {file && <div className="scan-line" />}
              </div>

              <div className="drop-content">
                {file ? (
                  <>
                    <div className="file-icon-large">{file.type.includes('pdf') ? '📕' : '🖼️'}</div>
                    <p style={{ margin: 0, fontWeight: 700 }}>{file.name}</p>
                    <small style={{ color: '#64748b' }}>{(file.size / 1024).toFixed(1)} KB</small>
                  </>
                ) : (
                  <>
                    <div style={{ fontSize: 48, marginBottom: 12 }}>📤</div>
                    <p style={{ margin: 0, fontWeight: 600 }}>Drag & Drop Invoice</p>
                    <small style={{ color: '#64748b' }}>PDF, JPG, PNG up to 10MB</small>
                  </>
                )}
              </div>
              
              <input id="f-input" type="file" hidden onChange={(e) => setFile(e.target.files?.[0] || null)} />
            </div>

            <div className="btn-group">
              <button className="primary" onClick={handleUpload} disabled={loading || !file}>
                {loading ? "ANALYZING..." : "EXTRACT TEXT"}
              </button>
              <button className="secondary" onClick={() => {setFile(null); setResponse('');}}>
                RESET
              </button>
            </div>
          </div>
        </div>

        {/* Right Panel */}
        <div className="panel">
          <div className="panel-header">Result Output</div>
          <div className="content">
            {response ? (
              <textarea value={response} readOnly />
            ) : (
              <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#475569' }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 32, opacity: 0.2 }}>🔍</div>
                  <p style={{ fontSize: 13 }}>Waiting for data...</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}