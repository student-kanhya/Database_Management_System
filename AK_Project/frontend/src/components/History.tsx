import React, { useEffect, useState } from 'react';

interface HistoryItem {
  _id: string;
  originalName: string;
  uploadedAt: string;
  size?: number;
  fileType?: string;
}

export default function History() {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    fetch('/api/documents/history', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(async res => {
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.message || 'Failed to fetch upload history');
        }
        return res.json();
      })
      .then((history: HistoryItem[]) => {
        setHistory(history);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message || 'Network error');
        setLoading(false);
      });
  }, []);



  return (
    <section>
      <h2 style={{ fontSize: 28, fontWeight: 700, marginBottom: 8 }}>Upload History</h2>
      <div style={{ color: '#888', marginBottom: 24 }}>Complete record of all your file uploads</div>
      {loading && <div>Loading...</div>}
      {error && <div style={{ color: '#e53e3e', marginBottom: 12 }}>{error}</div>}
      <ul style={{ listStyle: 'none', padding: 0 }}>
        {history.map(item => (
          <li key={item._id} style={{ 
            background: '#fff', 
            borderRadius: 8, 
            marginBottom: 12, 
            padding: 16, 
            boxShadow: '0 1px 4px #0001'
          }}>
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'flex-start' 
            }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600 }}>{item.originalName}</div>
                <div style={{ color: '#888', fontSize: 13 }}>
                  Uploaded: {new Date(item.uploadedAt).toLocaleString()}
                </div>
                {item.size && (
                  <div style={{ color: '#666', fontSize: 12, marginTop: 4 }}>
                    Size: {(item.size / 1024).toFixed(1)} KB
                  </div>
                )}
              </div>
              <div style={{ 
                padding: '4px 8px', 
                borderRadius: 4, 
                fontSize: 12, 
                fontWeight: 500,
                background: '#e6f3ff',
                color: '#0066cc'
              }}>
                {item.fileType === 'image' ? '🎨 Image' : '📄 PDF'}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
