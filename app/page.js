'use client';

import { useState } from 'react';

export default function Home() {
  const [file, setFile] = useState(null);
  const [nomorSurat, setNomorSurat] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null);
  const [previewData, setPreviewData] = useState(null);

  const handleFileChange = (e) => {
    if (e.target.files?.[0]) {
      setFile(e.target.files[0]);
      setStatus(null);
      setPreviewData(null);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files?.[0]) {
      setFile(e.dataTransfer.files[0]);
      setStatus(null);
      setPreviewData(null);
    }
  };

  const showStatus = (msg, type = 'info') => {
    setStatus({ msg, type });
  };

  const handlePreview = async () => {
    if (!file) {
      showStatus('Upload file sumber terlebih dahulu!', 'error');
      return;
    }

    setLoading(true);
    showStatus('Gemini AI sedang membaca file... mohon tunggu.', 'info');

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('nomorSurat', nomorSurat);

      const res = await fetch('/api/preview', {
        method: 'POST',
        body: formData,
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Gagal memproses');

      setPreviewData(json.data);
      showStatus('Berhasil! Data sudah diekstrak. Silakan cek di bawah, lalu Generate & Download.', 'success');
    } catch (err) {
      showStatus('Error: ' + err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async () => {
    if (!file) {
      showStatus('Upload file sumber terlebih dahulu!', 'error');
      return;
    }

    setLoading(true);
    showStatus('Gemini AI sedang membaca + membuat surat... mohon tunggu.', 'info');

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('nomorSurat', nomorSurat);

      const res = await fetch('/api/generate', {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Gagal generate');
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;

      const disposition = res.headers.get('Content-Disposition');
      let filename = 'Surat_Pengantar_Litmas.docx';
      if (disposition) {
        const match = disposition.match(/filename="?([^"]+)"?/);
        if (match) filename = match[1];
      }

      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);

      showStatus('Berhasil! File Word sudah didownload.', 'success');
    } catch (err) {
      showStatus('Error: ' + err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: '24px 16px' }}>
      {/* Header */}
      <div style={{ background: '#1e3a8a', color: 'white', borderRadius: 12, padding: '20px 24px', marginBottom: 24 }}>
        <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700 }}>Pembuat Surat Pengantar Litmas Otomatis</h1>
        <p style={{ margin: '6px 0 0', opacity: 0.85, fontSize: 14 }}>
          Gemini AI • Template Bapas Kelas II Lahat • Siap Vercel
        </p>
      </div>

      {/* Nomor Surat */}
      <div style={{ background: 'white', borderRadius: 12, padding: 24, marginBottom: 20, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
        <h2 style={{ margin: '0 0 8px', fontSize: 17 }}>1. Nomor Surat (Opsional)</h2>
        <p style={{ margin: '0 0 12px', fontSize: 13, color: '#64748b' }}>
          Karena Anda sudah punya sistem penomoran, isi di sini jika ingin otomatis masuk ke surat.
        </p>
        <input
          type="text"
          value={nomorSurat}
          onChange={(e) => setNomorSurat(e.target.value)}
          placeholder="Contoh: WP.6.PAS.21.PK.01.05.03-048"
          style={{
            width: '100%',
            padding: '10px 14px',
            border: '1px solid #cbd5e1',
            borderRadius: 8,
            fontSize: 14,
            outline: 'none',
            boxSizing: 'border-box',
          }}
        />
      </div>

      {/* Upload */}
      <div style={{ background: 'white', borderRadius: 12, padding: 24, marginBottom: 20, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
        <h2 style={{ margin: '0 0 8px', fontSize: 17 }}>2. Upload File Sumber</h2>
        <p style={{ margin: '0 0 16px', fontSize: 13, color: '#64748b' }}>
          Upload file Litmas / Surat Permintaan (PDF, Word, atau teks). Gemini AI akan membaca dan mengisi field otomatis.
        </p>

        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          onClick={() => document.getElementById('fileInput').click()}
          style={{
            border: '2px dashed #94a3b8',
            borderRadius: 12,
            padding: '40px 20px',
            textAlign: 'center',
            cursor: 'pointer',
            background: '#f8fafc',
          }}
        >
          <div style={{ fontSize: 36, marginBottom: 8 }}>📄</div>
          <p style={{ margin: 0, fontWeight: 500, color: '#475569' }}>Klik atau tarik file ke sini</p>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: '#94a3b8' }}>PDF, DOCX, TXT (maks. 10 MB)</p>
          <input
            id="fileInput"
            type="file"
            accept=".pdf,.docx,.doc,.txt"
            onChange={handleFileChange}
            style={{ display: 'none' }}
          />
        </div>

        {file && (
          <div style={{ marginTop: 12, padding: '10px 14px', background: '#eff6ff', borderRadius: 8, fontSize: 13, color: '#1e40af' }}>
            File terpilih: <strong>{file.name}</strong>
          </div>
        )}
      </div>

      {/* Process */}
      <div style={{ background: 'white', borderRadius: 12, padding: 24, marginBottom: 20, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
        <h2 style={{ margin: '0 0 16px', fontSize: 17 }}>3. Proses</h2>

        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <button
            onClick={handlePreview}
            disabled={loading}
            style={{
              flex: 1,
              minWidth: 160,
              padding: '12px 16px',
              background: loading ? '#94a3b8' : '#334155',
              color: 'white',
              border: 'none',
              borderRadius: 8,
              fontWeight: 600,
              cursor: loading ? 'not-allowed' : 'pointer',
              fontSize: 14,
            }}
          >
            Preview Data (Gemini)
          </button>
          <button
            onClick={handleGenerate}
            disabled={loading}
            style={{
              flex: 1,
              minWidth: 160,
              padding: '12px 16px',
              background: loading ? '#94a3b8' : '#2563eb',
              color: 'white',
              border: 'none',
              borderRadius: 8,
              fontWeight: 600,
              cursor: loading ? 'not-allowed' : 'pointer',
              fontSize: 14,
            }}
          >
            Generate & Download Word
          </button>
        </div>

        {status && (
          <div
            style={{
              marginTop: 16,
              padding: '10px 14px',
              borderRadius: 8,
              fontSize: 13,
              background:
                status.type === 'error' ? '#fef2f2' :
                status.type === 'success' ? '#f0fdf4' : '#eff6ff',
              color:
                status.type === 'error' ? '#b91c1c' :
                status.type === 'success' ? '#15803d' : '#1e40af',
            }}
          >
            {status.msg}
          </div>
        )}
      </div>

      {/* Preview Result */}
      {previewData && (
        <div style={{ background: 'white', borderRadius: 12, padding: 24, marginBottom: 20, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
          <h2 style={{ margin: '0 0 12px', fontSize: 17 }}>Hasil Ekstraksi Gemini AI</h2>
          <pre
            style={{
              background: '#f8fafc',
              padding: 16,
              borderRadius: 8,
              fontSize: 12,
              overflowX: 'auto',
              margin: 0,
              lineHeight: 1.5,
            }}
          >
            {JSON.stringify(previewData, null, 2)}
          </pre>
          <p style={{ margin: '12px 0 0', fontSize: 12, color: '#64748b' }}>
            Jika ada data yang kurang tepat, Anda bisa edit manual setelah download file Word.
          </p>
        </div>
      )}

      <p style={{ textAlign: 'center', fontSize: 12, color: '#94a3b8', marginTop: 32 }}>
        Template berdasarkan Google Doc Bapas Kelas II Lahat • Powered by Gemini AI
      </p>
    </div>
  );
}
