import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { LogIn, Mail, Lock } from 'lucide-react';
import greenCompanyLogo from '../assets/green-company-logo.png';
import mansaoGreenLogo from '../assets/mansao-green-logo.jpg';
import './Login.css';

const Login = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('https://j6h5i7cpky5e.manus.space/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        onLogin(data.user);
      } else {
        setError(data.error || 'Erro ao fazer login');
      }
    } catch (err) {
      setError('Erro de conexão. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-background">
        <div className="login-content">
          <Card className="login-card">
            <CardHeader className="login-header">
              <div className="logos-container">
                <img 
                  src={greenCompanyLogo} 
                  alt="Green Company" 
                  className="logo-image"
                />
                <img 
                  src={mansaoGreenLogo} 
                  alt="Mansão Green" 
                  className="logo-image"
                />
              </div>
              <h1 className="login-title">Sistema de Gestão de Solicitações</h1>
              <p className="login-subtitle">Faça login para acessar o sistema</p>
            </CardHeader>
            
            <CardContent className="login-form-container">
              <form onSubmit={handleSubmit} className="login-form">
                {error && (
                  <Alert className="error-alert">
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}
                
                <div className="form-group">
                  <label htmlFor="email" className="form-label">
                    <Mail className="label-icon" />
                    E-mail
                  </label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Digite seu e-mail"
                    className="form-input"
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label htmlFor="password" className="form-label">
                    <Lock className="label-icon" />
                    Senha
                  </label>
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Digite sua senha"
                    className="form-input"
                    required
                  />
                </div>
                
                <Button 
                  type="submit" 
                  className="login-button"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <div className="loading-spinner" />
                      Entrando...
                    </>
                  ) : (
                    <>
                      <LogIn className="button-icon" />
                      Entrar
                    </>
                  )}
                </Button>
              </form>
              
              <div className="demo-credentials">
                <h3>Credenciais de Demonstração:</h3>
                <div className="credentials-grid">
                  <div className="credential-item">
                    <strong>Colaborador:</strong>
                    <span>colaborador@green.com / senha123</span>
                  </div>
                  <div className="credential-item">
                    <strong>Gerente de Setor:</strong>
                    <span>gerente.setor@green.com / senha123</span>
                  </div>
                  <div className="credential-item">
                    <strong>Gerente de RH:</strong>
                    <span>gerente.rh@green.com / senha123</span>
                  </div>
                  <div className="credential-item">
                    <strong>Gerente Financeiro:</strong>
                    <span>gerente.financeiro@green.com / senha123</span>
                  </div>
                  <div className="credential-item">
                    <strong>Gerente Geral:</strong>
                    <span>gerente.geral@green.com / senha123</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Login;

