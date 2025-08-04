import React, { useState } from 'react';
import { toast } from 'react-toastify';

interface LoginProps {
  onLogin: (data: { email: string; password: string }) => void;
  switchToSignup: () => void;
}

export default function Login({ onLogin, switchToSignup }: LoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Please fill all fields');
      return;
    }
    onLogin({ email, password });
  };

  return (
    <section style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh', background: '#f0f4f8' }}>
      <form onSubmit={handleSubmit} style={{ background: '#ffffff', borderRadius: 12, padding: 32, minWidth: 320, boxShadow: '0 4px 20px #667eea' }}>
        <h2 style={{ marginBottom: 24, color: '#4a5568' }}>Login</h2>
        <div style={{ marginBottom: 16 }}>
          <label style={{ color: '#4a5568' }}>Email</label>
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} required style={{ width: '100%', border: '1px solid #cbd5e0', borderRadius: 4 }} />
        </div>
        <div style={{ marginBottom: 24 }}>
          <label style={{ color: '#4a5568' }}>Password</label>
          <input type="password" value={password} onChange={e => setPassword(e.target.value)} required style={{ width: '100%', border: '1px solid #cbd5e0', borderRadius: 4 }} />
        </div>
        <button type="submit" style={{ width: '100%', background: '#667eea', color: '#ffffff', border: 'none', borderRadius: 4 }}>Login</button>
        <div style={{ marginTop: 16, fontSize: 14, color: '#4a5568' }}>
          Don't have an account?{' '}
          <span style={{ color: '#667eea', cursor: 'pointer' }} onClick={switchToSignup}>Sign Up</span>
        </div>
      </form>
    </section>
  );
}
