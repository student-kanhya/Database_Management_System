import React, { useState, useRef } from 'react';

interface UploadProps {
  setToast: (toast: any) => void;
  user: { username: string; token: string };
}

const allowedTypes = [
  'application/pdf',
  'image/jpeg', 'image/png', 'image/gif', 'image/bmp', 'image/svg+xml', 'image/webp'
];

export default function Upload({ setToast, user }: UploadProps) {
  const [file, setFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    if (!allowedTypes.includes(file.type)) {
      setToast({ message: 'Only images and PDF files are allowed', type: 'error' });
      setFile(null);
      return;
    }
    setFile(file);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!file) {
      setToast({ message: 'Please select a file', type: 'error' });
      return;
    }
    const formData = new FormData();
    formData.append('file', file);
    const token = localStorage.getItem('token');
    try {
      const res = await fetch('/api/documents/upload', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData
      });
      if (res.ok) {
        setToast({ message: 'Document uploaded!', type: 'success' });
        setFile(null);
      } else {
        const data = await res.json().catch(() => ({}));
        setToast({ message: data.message || 'Upload failed', type: 'error' });
      }
    } catch {
      setToast({ message: 'Upload failed', type: 'error' });
    }
  };

  const handleDrag = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') setDragActive(true);
    else if (e.type === 'dragleave') setDragActive(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  return (
    <section style={{ minHeight: 'calc(100vh - 80px)', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f6f7fb' }}>
      <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <h2 style={{ fontSize: 28, fontWeight: 700, marginBottom: 16 }}>Upload Document</h2>
        <form onSubmit={handleSubmit} style={{ maxWidth: 420, width: '100%', background: '#fff', borderRadius: 16, boxShadow: '0 2px 16px #0001', padding: 32, border: '1px solid #f3f4f6', display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            style={{
              border: dragActive ? '2px solid #8b5cf6' : '2px dashed #cbd5e1',
              background: dragActive ? '#f3f0ff' : '#f8fafc',
              borderRadius: 12,
              padding: 36,
              textAlign: 'center',
              color: '#555',
              fontSize: 17,
              marginBottom: 12,
              transition: 'border 0.2s, background 0.2s',
              cursor: 'pointer',
              outline: 'none',
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 12
            }}
          >
            {file ? (
              <div style={{ color: '#06b6d4', fontWeight: 600, fontSize: 16, marginBottom: 8 }}>
                <span role="img" aria-label="file">📄</span> {file.name}
              </div>
            ) : (
              <>
                <span role="img" aria-label="upload" style={{ fontSize: 32 }}>⬆️</span>
                <div style={{ marginTop: 8 }}>Drag & drop your image or PDF here</div>
                <div style={{ fontSize: 13, color: '#888', marginTop: 2 }}>(PDF, Images only)</div>
              </>
            )}
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              style={{
                marginTop: 14,
                background: '#8b5cf6',
                color: '#fff',
                border: 'none',
                borderRadius: 8,
                padding: '10px 22px',
                fontSize: 15,
                fontWeight: 600,
                cursor: 'pointer',
                boxShadow: '0 2px 8px #0001',
                transition: 'background 0.2s, color 0.2s',
              }}
            >Choose File</button>
            <input
              ref={inputRef}
              type="file"
              accept=".pdf,image/*"
              style={{ display: 'none' }}
              onChange={e => {
                if (e.target.files && e.target.files[0]) handleFile(e.target.files[0]);
              }}
            />
          </div>
          <button
            type="submit"
            style={{
              background: file ? 'linear-gradient(90deg, #8b5cf6 0%, #06b6d4 100%)' : '#e5e7eb',
              color: file ? '#fff' : '#aaa',
              border: 'none',
              borderRadius: 8,
              padding: '12px 0',
              fontSize: 17,
              fontWeight: 700,
              cursor: file ? 'pointer' : 'not-allowed',
              marginTop: 8,
              transition: 'background 0.2s, color 0.2s',
              boxShadow: file ? '0 2px 8px #0001' : 'none',
            }}
            disabled={!file}
          >Upload File</button>
        </form>
      </div>
    </section>
  );
}
