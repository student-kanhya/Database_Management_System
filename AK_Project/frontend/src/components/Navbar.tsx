import React, { useState, useRef, useEffect } from 'react';

const navItems = [
  { key: 'dashboard', label: 'Dashboard', icon: '🏠' },
  { key: 'documents', label: 'Documents', icon: '📄' },
  { key: 'history', label: 'History', icon: '🕑' },
  { key: 'upload', label: 'Upload', icon: '⬆️' },
];

interface NavbarProps {
  section: string;
  setSection: (section: string) => void;
  user: { username: string };
  onSignout: () => void;
}

export default function Navbar({ section, setSection, user, onSignout }: NavbarProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const displayName = user?.username || 'User';
  const displayInitial = displayName[0]?.toUpperCase() || 'U';

  return (
    <>
      {/* Sidebar */}
      <aside
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          height: '100vh',
          width: 256,
          background: 'linear-gradient(180deg,rgb(8, 8, 8) 0%,rgb(29, 137, 151) 100%)',
          color: '#fff',
          boxShadow: '2px 0 12px #0001',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'stretch',
          padding: 0,
          zIndex: 40,
        }}
      >
        {/* Header */}
        <div style={{padding: 24, borderBottom: '1px solid rgba(255,255,255,0.1)'}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
            <div style={{width: 40, height: 40, background: 'linear-gradient(to right, #6366f1, #a78bfa)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20}}>
              📄
            </div>
            <h1 style={{fontSize: 24, fontWeight: 900, letterSpacing: 2, color: '#fff', margin: 0}}>
              File Flow
            </h1>
          </div>
        </div>

        {/* Navigation */}
        <nav style={{flex: 1, padding: 16, display: 'flex', flexDirection: 'column', gap: 8}}>
          {navItems.map((item) => {
            const isActive = section === item.key;
            return (
              <button
                key={item.key}
                onClick={() => setSection(item.key)}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '12px 18px',
                  borderRadius: 12,
                  fontWeight: 500,
                  fontSize: 16,
                  background: isActive ? 'linear-gradient(to right, #6366f1, #a78bfa)' : 'transparent',
                  color: isActive ? '#fff' : '#e0e7ef',
                  border: 'none',
                  boxShadow: isActive ? '0 2px 8px #a78bfa80' : 'none',
                  transition: 'all 0.2s',
                  textAlign: 'left',
                  cursor: 'pointer',
                }}
              >
                <span style={{fontSize: 18}}>{item.icon}</span>
                <span>{item.label}</span>
                {isActive && (
                  <span style={{marginLeft: 'auto', width: 8, height: 8, background: '#fff', borderRadius: '50%', display: 'inline-block', animation: 'pulse 1s infinite alternate'}} />
                )}
              </button>
            );
          })}
        </nav>

        {/* User Section */}
        <div style={{padding: 16, borderTop: '1px solid rgba(255,255,255,0.1)'}}>
          <div ref={dropdownRef} style={{position: 'relative'}}>
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '12px 18px',
                borderRadius: 12,
                background: 'rgba(255,255,255,0.08)',
                color: '#fff',
                border: 'none',
                fontWeight: 600,
                fontSize: 15,
                cursor: 'pointer',
                textAlign: 'left',
              }}
            >
              <span style={{width: 32, height: 32, background: 'linear-gradient(to right, #6366f1, #a78bfa)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: 15}}>{displayInitial}</span>
              <span style={{flex: 1}}>{displayName}</span>
              <span style={{fontSize: 14, color: '#eee', transform: dropdownOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s'}}>▼</span>
            </button>
            {dropdownOpen && (
              <div style={{position: 'absolute', bottom: '110%', left: 0, right: 0, background: '#fff', color: '#333', borderRadius: 12, boxShadow: '0 2px 12px #0002', border: '1px solid #eee', overflow: 'hidden', zIndex: 100}}>
                <div style={{padding: 16, borderBottom: '1px solid #eee', display: 'flex', alignItems: 'center', gap: 12}}>
                  <span style={{width: 40, height: 40, background: 'linear-gradient(to right, #6366f1, #a78bfa)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: 18}}>{displayInitial}</span>
                  <div>
                    <div style={{fontWeight: 600, color: '#333'}}>{displayName}</div>
                    <div style={{fontSize: 13, color: '#888'}}>Manage account</div>
                  </div>
                </div>
                <div style={{padding: 8}}>
                  <button
                    onClick={() => {
                      onSignout();
                      setDropdownOpen(false);
                    }}
                    style={{width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', color: '#e53e3e', background: 'none', border: 'none', borderRadius: 8, fontWeight: 600, fontSize: 15, cursor: 'pointer', textAlign: 'left'}}
                  >
                    <span style={{fontSize: 16}}>🚪</span>
                    <span>Sign out</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </aside>
      {/* Main Content Spacer */}
      <div style={{marginLeft: 256}} />
    </>
  );
}
