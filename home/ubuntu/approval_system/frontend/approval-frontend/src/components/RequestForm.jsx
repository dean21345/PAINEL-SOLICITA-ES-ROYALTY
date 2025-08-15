import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Label } from '@/components/ui/label';
import { 
  Send, 
  User, 
  FileText, 
  DollarSign,
  MessageSquare,
  CheckCircle,
  ArrowRight
} from 'lucide-react';

const RequestForm = ({ user, onRequestCreated }) => {
  const [formData, setFormData] = useState({
    request_type: '',
    justification: '',
    value: '',
    observations: ''
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [credentials, setCredentials] = useState(null);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    setCredentials(null);

    try {
      const response = await fetch('https://j6h5i7cpky5e.manus.space/api/requests/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess('Solicitação enviada para o gerente de setor com sucesso!');
        if (data.credentials) {
          setCredentials(data.credentials);
        }
        
        // Reset form
        setFormData({
          request_type: '',
          justification: '',
          value: '',
          observations: ''
        });
        
        if (onRequestCreated) {
          onRequestCreated();
        }
      } else {
        setError(data.error || 'Erro ao criar solicitação');
      }
    } catch (err) {
      setError('Erro de conexão. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const requestTypes = [
    { value: 'acesso_sistema', label: 'Acesso a Sistema' },
    { value: 'compra_material', label: 'Compra de Material' },
    { value: 'contratacao', label: 'Contratação' },
    { value: 'outros', label: 'Outros' }
  ];

  const departments = [
    { value: 'trafego', label: 'Tráfego' },
    { value: 'rh', label: 'Recursos Humanos' },
    { value: 'financeiro', label: 'Financeiro' },
    { value: 'geral', label: 'Geral' }
  ];

  const positions = [
    { value: 'gerente', label: 'Gerente' },
    { value: 'supervisor', label: 'Supervisor' },
    { value: 'gestor_trafego', label: 'Gestor de Tráfego' }
  ];

  return (
    <div className="request-form-container">
      <Card className="request-form-card">
        <CardHeader>
          <CardTitle className="form-title">
            <FileText className="title-icon" />
            Nova Solicitação
          </CardTitle>
          <p className="form-description">
            Sua solicitação será enviada automaticamente para o gerente de setor para aprovação.
          </p>
        </CardHeader>
        
        <CardContent>
          {error && (
            <Alert className="error-alert mb-4">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          
          {success && (
            <Alert className="success-alert mb-4">
              <CheckCircle className="alert-icon" />
              <AlertDescription>{success}</AlertDescription>
            </Alert>
          )}

          {credentials && (
            <Alert className="credentials-alert mb-4">
              <AlertDescription>
                <strong>Credenciais geradas para acesso ao sistema:</strong>
                <div className="credentials-info">
                  <div>Usuário: <code>{credentials.username}</code></div>
                  <div>Senha: <code>{credentials.password}</code></div>
                </div>
              </AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="request-form">
            {/* Informações do Solicitante */}
            <div className="form-section">
              <h3 className="section-title">
                <User className="section-icon" />
                Informações do Solicitante
              </h3>
              
              <div className="form-grid">
                <div className="form-group">
                  <Label htmlFor="requester_name">Nome Completo</Label>
                  <Input
                    id="requester_name"
                    value={user.name}
                    disabled
                    className="disabled-input"
                  />
                </div>
                
                <div className="form-group">
                  <Label htmlFor="requester_email">E-mail</Label>
                  <Input
                    id="requester_email"
                    value={user.email}
                    disabled
                    className="disabled-input"
                  />
                </div>
                
                <div className="form-group">
                  <Label htmlFor="requester_position">Cargo</Label>
                  <Input
                    id="requester_position"
                    value={positions.find(p => p.value === user.position)?.label || user.position}
                    disabled
                    className="disabled-input"
                  />
                </div>
                
                <div className="form-group">
                  <Label htmlFor="requester_department">Departamento</Label>
                  <Input
                    id="requester_department"
                    value={departments.find(d => d.value === user.department)?.label || user.department}
                    disabled
                    className="disabled-input"
                  />
                </div>
              </div>
            </div>

            {/* Fluxo de Aprovação */}
            <div className="form-section">
              <h3 className="section-title">
                <ArrowRight className="section-icon" />
                Fluxo de Aprovação
              </h3>
              
              <div className="approval-flow">
                <div className="flow-step">
                  <div className="step-number">1</div>
                  <div className="step-content">
                    <strong>Gerente de Setor</strong>
                    <p>Sua solicitação será enviada automaticamente para aprovação inicial</p>
                  </div>
                </div>
                <ArrowRight className="flow-arrow" />
                <div className="flow-step">
                  <div className="step-number">2</div>
                  <div className="step-content">
                    <strong>Aprovação Final</strong>
                    <p>O gerente pode aprovar diretamente ou encaminhar para outros gerentes</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Detalhes da Solicitação */}
            <div className="form-section">
              <h3 className="section-title">
                <FileText className="section-icon" />
                Detalhes da Solicitação
              </h3>
              
              <div className="form-grid">
                <div className="form-group">
                  <Label htmlFor="request_type">Tipo de Solicitação *</Label>
                  <Select 
                    value={formData.request_type} 
                    onValueChange={(value) => handleInputChange('request_type', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione o tipo" />
                    </SelectTrigger>
                    <SelectContent>
                      {requestTypes.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="form-group">
                  <Label htmlFor="value">Valor (se aplicável)</Label>
                  <div className="input-with-icon">
                    <DollarSign className="input-icon" />
                    <Input
                      id="value"
                      type="number"
                      step="0.01"
                      value={formData.value}
                      onChange={(e) => handleInputChange('value', e.target.value)}
                      placeholder="0.00"
                      className="input-with-icon-field"
                    />
                  </div>
                </div>
              </div>
              
              <div className="form-group">
                <Label htmlFor="justification">Justificativa *</Label>
                <Textarea
                  id="justification"
                  value={formData.justification}
                  onChange={(e) => handleInputChange('justification', e.target.value)}
                  placeholder="Descreva detalhadamente a justificativa para esta solicitação..."
                  rows={4}
                  required
                />
              </div>
              
              <div className="form-group">
                <Label htmlFor="observations">Observações Adicionais</Label>
                <Textarea
                  id="observations"
                  value={formData.observations}
                  onChange={(e) => handleInputChange('observations', e.target.value)}
                  placeholder="Informações adicionais relevantes (opcional)..."
                  rows={3}
                />
              </div>
            </div>

            <div className="form-actions">
              <Button 
                type="submit" 
                className="submit-button"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <div className="loading-spinner" />
                    Enviando...
                  </>
                ) : (
                  <>
                    <Send className="button-icon" />
                    Enviar Solicitação
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default RequestForm;

