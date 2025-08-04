import React, { useState } from 'react';

interface SignupProps {
  onSignup: (data: { email: string }) => void;
  switchToLogin: () => void;
}

export default function Signup({ onSignup, switchToLogin }: SignupProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please fill all fields');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match');
      return;
    }
    onSignup({ email });
  };

  return (
    <section
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #667eea, #764ba2)',
        padding: 16,
      }}
    >
      <form
        onSubmit={handleSubmit}
        style={{
          background: '#ffffff',
          borderRadius: 16,
          padding: 40,
          minWidth: 320,
          width: '100%',
          maxWidth: 400,
          boxShadow: '0 20px 40px rgba(0, 0, 0, 0.15)',
          transition: 'transform 0.3s ease',
        }}
      >
        <h2 style={{ marginBottom: 28, color: '#2d3748', fontSize: 28, textAlign: 'center' }}>
          Create Account
        </h2>
        {error && (
          <div
            style={{
              color: '#e53e3e',
              backgroundColor: '#ffe5e5',
              borderRadius: 8,
              padding: '8px 12px',
              marginBottom: 16,
              fontSize: 14,
            }}
          >
            {error}
          </div>
        )}
        <div style={{ marginBottom: 20 }}>
          <label style={{ color: '#4a5568', display: 'block', marginBottom: 6, fontSize: 14 }}>
            Email
          </label>
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
            style={{
              width: '100%',
              padding: '10px 12px',
              border: '1px solid #cbd5e0',
              borderRadius: 8,
              fontSize: 14,
              outline: 'none',
              transition: 'border-color 0.2s',
            }}
          />
        </div>
        <div style={{ marginBottom: 20 }}>
          <label style={{ color: '#4a5568', display: 'block', marginBottom: 6, fontSize: 14 }}>
            Password
          </label>
          <input
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
            style={{
              width: '100%',
              padding: '10px 12px',
              border: '1px solid #cbd5e0',
              borderRadius: 8,
              fontSize: 14,
              outline: 'none',
              transition: 'border-color 0.2s',
            }}
          />
        </div>
        <div style={{ marginBottom: 28 }}>
          <label style={{ color: '#4a5568', display: 'block', marginBottom: 6, fontSize: 14 }}>
            Confirm Password
          </label>
          <input
            type="password"
            value={confirm}
            onChange={e => setConfirm(e.target.value)}
            required
            style={{
              width: '100%',
              padding: '10px 12px',
              border: '1px solid #cbd5e0',
              borderRadius: 8,
              fontSize: 14,
              outline: 'none',
              transition: 'border-color 0.2s',
            }}
          />
        </div>
        <button
          type="submit"
          style={{
            width: '100%',
            padding: '12px 16px',
            background: 'linear-gradient(135deg, #667eea, #764ba2)',
            color: '#ffffff',
            border: 'none',
            borderRadius: 8,
            fontSize: 16,
            fontWeight: 600,
            cursor: 'pointer',
            transition: 'background 0.3s',
          }}
        >
          Sign Up
        </button>
        <div
          style={{
            marginTop: 20,
            fontSize: 14,
            color: '#4a5568',
            textAlign: 'center',
          }}
        >
          Already have an account?{' '}
          <span
            style={{
              color: '#667eea',
              cursor: 'pointer',
              textDecoration: 'underline',
              fontWeight: 500,
            }}
            onClick={switchToLogin}
          >
            Login
          </span>
        </div>
      </form>
    </section>
  );
}
