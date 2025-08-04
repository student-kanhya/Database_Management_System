import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import Documents from './components/Documents';
import Upload from './components/Upload';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Auth from './components/Auth';
import History from './components/History';

interface User {
  username: string;
  token: string;
}

export default function App() {

  const [section, setSection] = useState<string>('dashboard');
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check localStorage for existing authentication
    const token = localStorage.getItem('token');
    const username = localStorage.getItem('username');
    
    if (token && username) {
      setUser({ username, token });
    }
    setIsLoading(false);
  }, []);

  const handleSignout = () => {
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('username');
  };


  const handleAuth = ({ username, token }: User) => {
    setUser({ username, token });
    localStorage.setItem('token', token);
    localStorage.setItem('username', username);
  };

  if (isLoading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight: '100vh',
        background: '#f3f4f6'
      }}>
        <div style={{ fontSize: 18, color: '#666' }}>Loading...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <>
        <Auth onAuth={handleAuth} />
        <ToastContainer position="top-right" autoClose={2000} hideProgressBar closeOnClick pauseOnFocusLoss={false} pauseOnHover={false} />
      </>
    );
  }
  const setToast = (toastObj: { message: string; type?: 'info' | 'success' | 'error' }) => {
    if (toastObj.type === 'success') toast.success(toastObj.message);
    else if (toastObj.type === 'error') toast.error(toastObj.message);
    else toast.info(toastObj.message);
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f3f4f6' }}>
      <Navbar section={section} setSection={setSection} user={user!} onSignout={handleSignout} />
      <main style={{ flex: 1, maxWidth: 1200, margin: '0 auto', padding: 32, transition: 'margin-left 0.3s' }}>
        {section === 'dashboard' && <Dashboard />}
        {section === 'documents' && <Documents setToast={setToast} />}
        {section === 'history' && <History />}
        {section === 'upload' && <Upload setToast={setToast} user={user!} />}
      </main>
      <ToastContainer position="top-right" autoClose={2000} hideProgressBar closeOnClick pauseOnFocusLoss={false} pauseOnHover={false} />
    </div>
  );
}
