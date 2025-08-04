import React, { useEffect, useState } from 'react';

const typeOptions = [
  { value: '', label: 'All Types' },
  { value: 'pdf', label: 'PDF' },
  { value: 'image', label: 'Images' },
];

function getTypeIcon(name: string) {
  if (!name) return '📁';
  const ext = name.split('.').pop()?.toLowerCase();
  if (ext === 'pdf') return '📄';
  if (['doc', 'docx'].includes(ext!)) return '📝';
  if (['txt', 'md'].includes(ext!)) return '📃';
  if (['jpg', 'jpeg', 'png', 'gif', 'bmp', 'svg'].includes(ext!)) return '🎨';
  return '📁';
}

interface DocumentItem {
  _id: string;
  url: string;
  originalName: string;
  uploadedAt: string;
  public_id: string;
}

interface DocumentsProps {
  setToast?: (toast: any) => void;
}

export default function Documents({ setToast }: DocumentsProps) {
  const [docs, setDocs] = useState<DocumentItem[]>([]);
  const [type, setType] = useState('');
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [viewDoc, setViewDoc] = useState<DocumentItem | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDocs();
    // eslint-disable-next-line
  }, []);

  const fetchDocs = () => {
    const token = localStorage.getItem('token');
    setLoading(true);
    fetch('/api/documents', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(async res => {
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.message || 'Failed to fetch documents');
        }
        return res.json();
      })
      .then((docs: DocumentItem[]) => {
        setDocs(docs);
        setLoading(false);
      })
      .catch(err => {
        setDocs([]);
        setError(err.message || 'Network error');
        setLoading(false);
        if (setToast) setToast({ message: err.message, type: 'error' });
      });
  };

  const filteredDocs = docs.filter(doc => {
    const matchesSearch = doc.originalName.toLowerCase().includes(search.toLowerCase());
    const matchesType = !type || 
      (type === 'pdf' && doc.originalName.toLowerCase().endsWith('.pdf')) ||
      (type === 'image' && ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'svg', 'webp'].some(ext => 
        doc.originalName.toLowerCase().endsWith(`.${ext}`)
      ));
    return matchesSearch && matchesType;
  });

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleViewPdf = (doc: DocumentItem) => {
    // Create a new tab with a clean PDF viewer message
    const newTab = window.open('', '_blank');
    if (newTab) {
      newTab.document.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <title>${doc.originalName}</title>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <style>
              * {
                margin: 0;
                padding: 0;
                box-sizing: border-box;
              }
              body {
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif;
                background: #f8fafc;
                height: 100vh;
                display: flex;
                align-items: center;
                justify-content: center;
              }
              .container {
                background: white;
                padding: 3rem;
                border-radius: 12px;
                box-shadow: 0 4px 20px rgba(0,0,0,0.1);
                text-align: center;
                max-width: 500px;
                width: 90%;
              }
              .icon {
                font-size: 4rem;
                margin-bottom: 1.5rem;
              }
              .title {
                font-size: 1.5rem;
                font-weight: 600;
                color: #1f2937;
                margin-bottom: 0.5rem;
              }
              .filename {
                font-size: 1rem;
                color: #6b7280;
                margin-bottom: 1.5rem;
                word-break: break-word;
                background: #f3f4f6;
                padding: 0.5rem 1rem;
                border-radius: 6px;
                font-family: monospace;
              }
              .message {
                font-size: 1rem;
                color: #6b7280;
                margin-bottom: 2rem;
                line-height: 1.6;
              }
              .buttons {
                display: flex;
                gap: 1rem;
                justify-content: center;
                flex-wrap: wrap;
              }
              .btn {
                padding: 0.75rem 1.5rem;
                border: none;
                border-radius: 8px;
                font-size: 0.95rem;
                font-weight: 500;
                cursor: pointer;
                transition: all 0.2s;
                text-decoration: none;
                display: inline-flex;
                align-items: center;
                gap: 0.5rem;
              }
              .btn-primary {
                background: #10b981;
                color: white;
              }
              .btn-primary:hover {
                background: #059669;
                transform: translateY(-1px);
              }
              .btn-secondary {
                background: #667eea;
                color: white;
              }
              .btn-secondary:hover {
                background: #5a67d8;
                transform: translateY(-1px);
              }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="icon">📄</div>
              <h1 class="title">PDF Document</h1>
              <div class="filename">${doc.originalName}</div>
              <p class="message">
                PDF preview is not available in this viewer.
              </p>
            </div>
          </body>
        </html>
      `);
      newTab.document.close();
    }
  };

  const handleDownload = async (doc: DocumentItem) => {
    try {
      const response = await fetch(doc.url);
      const blob = await response.blob();
      
      // Create a download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = doc.originalName; // Use the original filename with extension
      
      // Trigger download
      document.body.appendChild(link);
      link.click();
      
      // Cleanup
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      if (setToast) setToast({ message: 'Download started', type: 'success' });
    } catch (err) {
      if (setToast) setToast({ message: 'Download failed', type: 'error' });
      console.error('Download error:', err);
    }
  };

  const handleDelete = async (docId: string) => {
    if (!window.confirm('Are you sure you want to delete this document? This action cannot be undone.')) return;
    
    const token = localStorage.getItem('token');
    if (!token) {
      if (setToast) setToast({ message: 'Authentication required', type: 'error' });
      return;
    }

    try {
      const res = await fetch(`/api/documents/${docId}`, {
        method: 'DELETE',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (res.ok) {
        // Remove from local state
        setDocs(docs.filter(doc => doc._id !== docId));
        if (setToast) setToast({ message: 'Document deleted successfully', type: 'success' });
      } else {
        const data = await res.json().catch(() => ({}));
        const errorMessage = data.message || `Failed to delete document (${res.status})`;
        if (setToast) setToast({ message: errorMessage, type: 'error' });
        console.error('Delete error:', data);
      }
    } catch (err: any) {
      const errorMessage = err.message || 'Network error occurred while deleting document';
      if (setToast) setToast({ message: errorMessage, type: 'error' });
      console.error('Delete error:', err);
    }
  };

  if (loading) {
    return (
      <section style={{ padding: '20px', minHeight: 'calc(100vh - 80px)' }}>
        <h2 style={{ fontSize: 28, fontWeight: 700, marginBottom: 16 }}>Documents</h2>
        <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
          Loading documents...
        </div>
      </section>
    );
  }

  return (
    <section style={{ padding: '20px', minHeight: 'calc(100vh - 80px)' }}>
      <h2 style={{ fontSize: 28, fontWeight: 700, marginBottom: 16 }}>Documents</h2>
      
      {/* Search and Filter Controls */}
      <div style={{ 
        display: 'flex', 
        gap: 16, 
        marginBottom: 24, 
        flexWrap: 'wrap',
        alignItems: 'center'
      }}>
        <input
          type="text"
          placeholder="Search documents..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{
            padding: '10px 16px',
            border: '1px solid #ddd',
            borderRadius: 8,
            fontSize: 14,
            minWidth: 200,
            outline: 'none'
          }}
        />
        <select
          value={type}
          onChange={e => setType(e.target.value)}
          style={{
            padding: '10px 16px',
            border: '1px solid #ddd',
            borderRadius: 8,
            fontSize: 14,
            outline: 'none'
          }}
        >
          {typeOptions.map(option => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <button
          onClick={fetchDocs}
          style={{
            padding: '10px 16px',
            background: '#667eea',
            color: 'white',
            border: 'none',
            borderRadius: 8,
            fontSize: 14,
            cursor: 'pointer'
          }}
        >
          Refresh
        </button>
      </div>

      {/* Error Display */}
      {error && (
        <div style={{
          color: '#e53e3e',
          backgroundColor: '#ffe5e5',
          borderRadius: 8,
          padding: '12px 16px',
          marginBottom: 16,
          fontSize: 14
        }}>
          {error}
        </div>
      )}

      {/* Documents List */}
      {filteredDocs.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: '40px',
          color: '#666',
          fontSize: 16
        }}>
          {docs.length === 0 ? 'No documents uploaded yet.' : 'No documents match your search.'}
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
          gap: 16
        }}>
          {filteredDocs.map(doc => (
            <div key={doc._id} style={{
              background: 'white',
              border: '1px solid #e2e8f0',
              borderRadius: 12,
              padding: 16,
              boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
              transition: 'transform 0.2s, box-shadow 0.2s',
              cursor: 'pointer'
            }}
            onMouseEnter={e => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 4px 8px rgba(0,0,0,0.15)';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)';
            }}
            >
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: 12 }}>
                <span style={{ fontSize: 24, marginRight: 12 }}>
                  {getTypeIcon(doc.originalName)}
                </span>
                <div style={{ flex: 1 }}>
                  <h3 style={{
                    margin: 0,
                    fontSize: 16,
                    fontWeight: 600,
                    color: '#2d3748',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap'
                  }}>
                    {doc.originalName}
                  </h3>
                  <p style={{
                    margin: '4px 0 0 0',
                    fontSize: 12,
                    color: '#718096'
                  }}>
                    {formatDate(doc.uploadedAt)}
                  </p>
                </div>
              </div>
              
              <div style={{ display: 'flex', gap: 8 }}>
                {/* For PDFs: Both View and Download buttons */}
                {doc.originalName.toLowerCase().endsWith('.pdf') ? (
                  <>
                    <button
                      onClick={() => handleViewPdf(doc)}
                      style={{
                        flex: 1,
                        padding: '8px 12px',
                        background: '#667eea',
                        color: 'white',
                        border: 'none',
                        borderRadius: 6,
                        fontSize: 12,
                        cursor: 'pointer',
                        transition: 'background 0.2s'
                      }}
                      onMouseEnter={e => e.currentTarget.style.background = '#5a67d8'}
                      onMouseLeave={e => e.currentTarget.style.background = '#667eea'}
                    >
                      View
                    </button>
                    <button
                      onClick={() => handleDownload(doc)}
                      style={{
                        flex: 1,
                        padding: '8px 12px',
                        background: '#10b981',
                        color: 'white',
                        border: 'none',
                        borderRadius: 6,
                        fontSize: 12,
                        cursor: 'pointer',
                        transition: 'background 0.2s'
                      }}
                      onMouseEnter={e => e.currentTarget.style.background = '#059669'}
                      onMouseLeave={e => e.currentTarget.style.background = '#10b981'}
                    >
                      Download
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => window.open(doc.url, '_blank')}
                      style={{
                        flex: 1,
                        padding: '8px 12px',
                        background: '#667eea',
                        color: 'white',
                        border: 'none',
                        borderRadius: 6,
                        fontSize: 12,
                        cursor: 'pointer',
                        transition: 'background 0.2s'
                      }}
                      onMouseEnter={e => e.currentTarget.style.background = '#5a67d8'}
                      onMouseLeave={e => e.currentTarget.style.background = '#667eea'}
                    >
                      View
                    </button>
                    <button
                      onClick={() => handleDownload(doc)}
                      style={{
                        padding: '8px 12px',
                        background: '#10b981',
                        color: 'white',
                        border: 'none',
                        borderRadius: 6,
                        fontSize: 12,
                        cursor: 'pointer',
                        transition: 'background 0.2s'
                      }}
                      onMouseEnter={e => e.currentTarget.style.background = '#059669'}
                      onMouseLeave={e => e.currentTarget.style.background = '#10b981'}
                    >
                      Download
                    </button>
                  </>
                )}
                
                <button
                  onClick={() => handleDelete(doc._id)}
                  style={{
                    padding: '8px 12px',
                    background: '#e53e3e',
                    color: 'white',
                    border: 'none',
                    borderRadius: 6,
                    fontSize: 12,
                    cursor: 'pointer',
                    transition: 'background 0.2s'
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = '#c53030'}
                  onMouseLeave={e => e.currentTarget.style.background = '#e53e3e'}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
