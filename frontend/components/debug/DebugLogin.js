'use client';

import { useState } from 'react';

export default function DebugLogin() {
  const [result, setResult] = useState('');

  const testBackend = async () => {
    try {
      const response = await fetch('http://localhost:4000/api/health');
      const data = await response.json();
      setResult('Backend health: ' + JSON.stringify(data));
    } catch (error) {
      setResult('Backend error: ' + error.message);
    }
  };

  const testLogin = async () => {
    try {
      const response = await fetch('http://localhost:4000/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username: 'admin', password: 'admin123' })
      });
      const data = await response.json();
      setResult('Login test: ' + JSON.stringify(data));
    } catch (error) {
      setResult('Login error: ' + error.message);
    }
  };

  const clearAllSessions = () => {
    localStorage.clear();
    setResult('Todas las sesiones limpiadas');
    window.location.reload();
  };

  return (
    <div style={{ padding: '20px', backgroundColor: '#333', color: 'white' }}>
      <h3>Debug Panel</h3>
      <button onClick={testBackend} style={{ margin: '5px', padding: '10px' }}>
        Test Backend Health
      </button>
      <button onClick={testLogin} style={{ margin: '5px', padding: '10px' }}>
        Test Login
      </button>
      <button onClick={clearAllSessions} style={{ margin: '5px', padding: '10px', backgroundColor: '#dc3545' }}>
        Limpiar Sesiones
      </button>
      <div style={{ marginTop: '20px', backgroundColor: '#222', padding: '10px' }}>
        <pre>{result}</pre>
      </div>
    </div>
  );
}
