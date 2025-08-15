import { useState, useEffect } from 'react';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import './App.css';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuthStatus();
    initializeUsers();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const response = await fetch('https://j6h5i7cpky5e.manus.space/api/auth/me', {
        credentials: 'include'
      });

      if (response.ok) {
        const data = await response.json();
        setUser(data.user);
      }
    } catch (error) {
      console.error('Erro ao verificar autenticação:', error);
    } finally {
      setLoading(false);
    }
  };

  const initializeUsers = async () => {
    try {
      await fetch('https://j6h5i7cpky5e.manus.space/api/auth/init-users', {
        method: 'POST',
        credentials: 'include'
      });
    } catch (error) {
      console.error('Erro ao inicializar usuários:', error);
    }
  };

  const handleLogin = (userData) => {
    setUser(userData);
  };

  const handleLogout = () => {
    setUser(null);
  };

  if (loading) {
    return (
      <div className="app-loading">
        <div className="loading-container">
          <div className="loading-spinner-large" />
          <p>Carregando aplicação...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      {user ? (
        <Dashboard user={user} onLogout={handleLogout} />
      ) : (
        <Login onLogin={handleLogin} />
      )}
    </div>
  );
}

export default App;

