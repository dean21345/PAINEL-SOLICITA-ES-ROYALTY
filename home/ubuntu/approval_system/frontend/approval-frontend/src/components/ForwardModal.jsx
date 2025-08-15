import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Label } from '@/components/ui/label';
import { 
  Send, 
  X,
  ArrowRight,
  MessageSquare
} from 'lucide-react';

const ForwardModal = ({ request, onClose, onForward }) => {
  const [formData, setFormData] = useState({
    manager_type: '',
    comments: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const managerTypes = [
    { value: 'rh', label: 'Gerente de RH' },
    { value: 'financeiro', label: 'Gerente Financeiro' },
    { value: 'geral', label: 'Gerente Geral' }
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch(`https://j6h5i7cpky5e.manus.space/api/requests/${request.id}/forward`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        onForward(data.request);
        onClose();
      } else {
        setError(data.error || 'Erro ao encaminhar solicitação');
      }
    } catch (err) {
      setError('Erro de conexão. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-container">
        <Card className="forward-modal-card">
          <CardHeader>
            <div className="modal-header">
              <CardTitle className="modal-title">
                <ArrowRight className="title-icon" />
                Encaminhar Solicitação
              </CardTitle>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={onClose}
                className="close-button"
              >
                <X className="close-icon" />
              </Button>
            </div>
            <p className="modal-description">
              Encaminhe esta solicitação para outro gerente para aprovação final.
            </p>
          </CardHeader>
          
          <CardContent>
            {error && (
              <Alert className="error-alert mb-4">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="request-summary mb-4">
              <h4 className="summary-title">Resumo da Solicitação</h4>
              <div className="summary-content">
                <p><strong>Solicitante:</strong> {request.requester_name}</p>
                <p><strong>Tipo:</strong> {request.request_type}</p>
                <p><strong>Justificativa:</strong> {request.justification}</p>
                {request.value && <p><strong>Valor:</strong> R$ {request.value}</p>}
              </div>
            </div>

            <form onSubmit={handleSubmit} className="forward-form">
              <div className="form-group">
                <Label htmlFor="manager_type">Encaminhar para *</Label>
                <Select 
                  value={formData.manager_type} 
                  onValueChange={(value) => setFormData(prev => ({ ...prev, manager_type: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o gerente" />
                  </SelectTrigger>
                  <SelectContent>
                    {managerTypes.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="form-group">
                <Label htmlFor="comments">Comentários</Label>
                <Textarea
                  id="comments"
                  value={formData.comments}
                  onChange={(e) => setFormData(prev => ({ ...prev, comments: e.target.value }))}
                  placeholder="Adicione comentários sobre o encaminhamento (opcional)..."
                  rows={3}
                />
              </div>

              <div className="modal-actions">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={onClose}
                  disabled={loading}
                >
                  Cancelar
                </Button>
                <Button 
                  type="submit" 
                  disabled={loading || !formData.manager_type}
                >
                  {loading ? (
                    <>
                      <div className="loading-spinner" />
                      Encaminhando...
                    </>
                  ) : (
                    <>
                      <Send className="button-icon" />
                      Encaminhar
                    </>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ForwardModal;

