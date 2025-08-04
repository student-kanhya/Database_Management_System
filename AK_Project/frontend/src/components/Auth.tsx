import React, { useState } from 'react';
import { toast } from 'react-toastify';

interface AuthProps {
  onAuth: (data: { username: string; token: string }) => void;
}

export default function Auth({ onAuth }: AuthProps) {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!username || !password) {
      toast.error('Please fill all fields');
      return;
    }
    if (mode === 'signup' && password !== confirm) {
      toast.error('Passwords do not match');
      return;
    }
    try {
      if (mode === 'login') {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, password })
        });
        const data = await res.json();
        if (res.ok && data.token) {
          localStorage.setItem('token', data.token);
          toast.success('Login successful!');
          onAuth({ username, token: data.token });
        } else {
          toast.error(data.message || 'Login failed');
        }
      } else {
        const res = await fetch('/api/auth/signup', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, password })
        });
        const data = await res.json();
        if (res.ok) {
          toast.success('Signup successful! Please login.');
          setMode('login');
          setUsername('');
          setPassword('');
          setConfirm('');
        } else {
          toast.error(data.message || 'Signup failed');
        }
      }
    } catch (err) {
      toast.error('Network error');
    }
  };

  return (
    <section style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
      <form onSubmit={handleSubmit} style={{ background: '#fff', borderRadius: 12, padding: 32, minWidth: 320, boxShadow: '0 2px 16px #0002' }}>
        <h2 style={{ marginBottom: 24, color: '#667eea' }}>{mode === 'login' ? 'Login' : 'Sign Up'}</h2>
        <div style={{ marginBottom: 16 }}>
          <label>Username</label>
          <input type="text" value={username} onChange={e => setUsername(e.target.value)} required style={{ width: '100%' }} />
        </div>
        <div style={{ marginBottom: 16 }}>
          <label>Password</label>
          <input type="password" value={password} onChange={e => setPassword(e.target.value)} required style={{ width: '100%' }} />
        </div>
        {mode === 'signup' && (
          <div style={{ marginBottom: 24 }}>
            <label>Confirm Password</label>
            <input type="password" value={confirm} onChange={e => setConfirm(e.target.value)} required style={{ width: '100%' }} />
          </div>
        )}
        <button type="submit" style={{ width: '100%' }}>{mode === 'login' ? 'Login' : 'Sign Up'}</button>
        <div style={{ marginTop: 16, fontSize: 14 }}>
          {mode === 'login' ? (
            <>Don't have an account?{' '}<span style={{ color: '#667eea', cursor: 'pointer' }} onClick={() => setMode('signup')}>Sign up</span></>
          ) : (
            <>Already have an account?{' '}<span style={{ color: '#667eea', cursor: 'pointer' }} onClick={() => setMode('login')}>Login</span></>
          )}
        </div>
      </form>
    </section>
  );
}
