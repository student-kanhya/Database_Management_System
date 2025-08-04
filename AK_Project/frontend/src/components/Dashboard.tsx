import React, { useEffect, useState } from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';

const StorageIndicator = ({ used, total }: { used: number; total: number }) => {
  const percentage = (used / total) * 100;
  const circumference = 2 * Math.PI * 45;
  const strokeDasharray = `${(percentage / 100) * circumference} ${circumference}`;
  const displaySize = used < 1
    ? `${Math.round(used * 1024)} MB`
    : `${used.toFixed(1)} GB`;

  return (
    <div style={{ position: 'relative', width: 128, height: 128, margin: '0 auto' }}>
      <svg style={{ width: 128, height: 128, transform: 'rotate(-90deg)' }} viewBox="0 0 100 100">
        <circle
          cx="50"
          cy="50"
          r="45"
          stroke="#e5e7eb"
          strokeWidth="8"
          fill="none"
        />
        <circle
          cx="50"
          cy="50"
          r="45"
          stroke="url(#storageGradient)"
          strokeWidth="8"
          fill="none"
          strokeDasharray={strokeDasharray}
          strokeLinecap="round"
        />
        <defs>
          <linearGradient id="storageGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#8b5cf6" />
            <stop offset="100%" stopColor="#06b6d4" />
          </linearGradient>
        </defs>
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
        <div style={{ fontSize: 22, fontWeight: 700, color: '#333' }}>{displaySize}</div>
        <div style={{ fontSize: 12, color: '#888' }}>Used</div>
      </div>
    </div>
  );
};

export default function Dashboard() {
  const [totalDocs, setTotalDocs] = useState<number | string>('--');
  const [totalSize, setTotalSize] = useState<string>('--');
  const [usedGB, setUsedGB] = useState<number>(0);
  const [totalGB, setTotalGB] = useState<number>(5);
  const [isLoading, setIsLoading] = useState(true);
  const [fileTypeData, setFileTypeData] = useState<any[]>([]);

  useEffect(() => {
    const token = localStorage.getItem('token');
    fetch('/api/documents', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => res.json())
      .then((docs: any[]) => {
        setTotalDocs(docs.length);
        const bytes = docs.reduce((sum, doc) => sum + (doc.size || 0), 0);
        setTotalSize(bytesToSize(bytes));
        setUsedGB(bytes / (1024 ** 3));
        
        // Calculate file type data
        const pdfFiles = docs.filter(doc => doc.originalName.toLowerCase().endsWith('.pdf'));
        const imageFiles = docs.filter(doc => 
          ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'svg', 'webp'].some(ext => 
            doc.originalName.toLowerCase().endsWith(`.${ext}`)
          )
        );
        
        const pdfSize = pdfFiles.reduce((sum, doc) => sum + (doc.size || 0), 0);
        const imageSize = imageFiles.reduce((sum, doc) => sum + (doc.size || 0), 0);
        
        const fileTypes = [];
        if (pdfSize > 0) {
          fileTypes.push({
            name: 'PDF',
            sizeMB: parseFloat((pdfSize / (1024 * 1024)).toFixed(2)),
            color: '#8b5cf6',
            count: pdfFiles.length
          });
        }
        if (imageSize > 0) {
          fileTypes.push({
            name: 'Images',
            sizeMB: parseFloat((imageSize / (1024 * 1024)).toFixed(2)),
            color: '#10b981',
            count: imageFiles.length
          });
        }
        
        setFileTypeData(fileTypes);
        setIsLoading(false);
      })
      .catch(() => {
        setTotalDocs('--');
        setTotalSize('--');
        setFileTypeData([]);
        setIsLoading(false);
      });
  }, []);

  function bytesToSize(bytes: number): string {
    if (!bytes || bytes === 0) return '0 MB';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  const StatCard = ({ title, value, subtitle, color, icon }: any) => (
    <div style={{
      background: '#fff',
      borderRadius: 18,
      padding: 28,
      boxShadow: '0 2px 16px #0001',
      border: '1px solid #f3f4f6',
      minWidth: 220,
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'flex-start',
      marginBottom: 8
    }}>
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: 18, width: '100%' }}>
        <div style={{ width: 48, height: 48, borderRadius: 14, background: color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26, color: '#fff', fontWeight: 700, marginRight: 16 }}>{icon}</div>
        <div style={{ flex: 1, textAlign: 'right' }}>
          <div style={{ fontSize: 30, fontWeight: 700, color: '#333', marginBottom: 2 }}>{isLoading ? <span style={{ background: '#eee', borderRadius: 6, display: 'inline-block', width: 40, height: 24 }} /> : value}</div>
          <div style={{ fontSize: 13, color: '#888' }}>{subtitle}</div>
        </div>
      </div>
      <div style={{ fontSize: 18, fontWeight: 600, color: '#555' }}>{title}</div>
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', background: '#f6f7fb', padding: 32 }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ marginBottom: 32 }}>
          <h1 style={{ fontSize: 36, fontWeight: 900, color: '#222', marginBottom: 8 }}>Dashboard</h1>
          <p style={{ color: '#666', fontSize: 16 }}>Welcome back! Here’s what’s happening with your files.</p>
        </div>
        {/* Stats */}
        <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', marginBottom: 32 }}>
          <StatCard
            title="Total Documents"
            value={totalDocs}
            subtitle="files stored"
            color="#8b5cf6"
            icon="📄"
          />
        </div>
        {/* File Type and Storage Chart */}
        <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', marginBottom: 32 }}>
          {/* File Type Pie Chart */}
          <div style={{ background: '#fff', borderRadius: 18, padding: 28, boxShadow: '0 2px 16px #0001', border: '1px solid #f3f4f6', flex: 1, minWidth: 320 }}>
            <h3 style={{ fontSize: 20, fontWeight: 700, color: '#333', marginBottom: 18 }}>File Types</h3>
            {fileTypeData.length > 0 ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                <div style={{ width: 180, height: 180 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={fileTypeData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="sizeMB"
                      >
                        {fileTypeData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => `${value} MB`} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {fileTypeData.map((item, index) => (
                    <div key={index} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 16, height: 16, borderRadius: 8, background: item.color }}></div>
                      <span style={{ fontSize: 15, fontWeight: 500, color: '#555' }}>{item.name}</span>
                      <span style={{ fontSize: 13, color: '#888' }}>{item.count} files</span>
                      <span style={{ fontSize: 15, color: '#888' }}>{item.sizeMB} MB</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div style={{ textAlign: 'center', color: '#888', fontSize: 16, padding: '40px 0' }}>
                {isLoading ? 'Loading file types...' : 'No files uploaded yet'}
              </div>
            )}
          </div>
          {/* Storage Used Circle Chart */}
          <div style={{ background: '#fff', borderRadius: 18, padding: 28, boxShadow: '0 2px 16px #0001', border: '1px solid #f3f4f6', flex: 1, minWidth: 320, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <h3 style={{ fontSize: 20, fontWeight: 700, color: '#333', marginBottom: 18 }}>Storage Used</h3>
            <StorageIndicator used={usedGB} total={totalGB} />
          </div>
        </div>
      </div>
    </div>
  );
}
