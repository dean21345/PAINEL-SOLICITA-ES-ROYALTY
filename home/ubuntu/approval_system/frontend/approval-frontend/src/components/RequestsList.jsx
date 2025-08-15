import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { 
  Eye, 
  CheckCircle, 
  XCircle, 
  Clock, 
  FileText, 
  User, 
  Mail, 
  Building,
  DollarSign,
  Calendar,
  MessageSquare,
  ArrowRight
} from 'lucide-react';
import ForwardModal from './ForwardModal';

const RequestsList = ({ requests, loading, type, onUpdate, user }) => {
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [showForwardModal, setShowForwardModal] = useState(false);
  const [forwardRequest, setForwardRequest] = useState(null);
  const [error, setError] = useState('');

  const getStatusBadge = (status) => {
    const statusConfig = {
      'pendente_setor': { label: 'Pendente - Gerente de Setor', className: 'status-pendente', icon: Clock },
      'encaminhada': { label: 'Encaminhada', className: 'status-encaminhada', icon: ArrowRight },
      'aprovada': { label: 'Aprovada', className: 'status-aprovada', icon: CheckCircle },
      'rejeitada': { label: 'Rejeitada', className: 'status-rejeitada', icon: XCircle }
    };

    const config = statusConfig[status] || { label: status, className: 'status-pendente', icon: Clock };
    const IconComponent = config.icon;

    return (
      <Badge className={`status-badge ${config.className}`}>
        <IconComponent className="status-icon" />
        {config.label}
      </Badge>
    );
  };

  const getRequestTypeLabel = (type) => {
    const types = {
      'acesso_sistema': 'Acesso a Sistema',
      'compra_material': 'Compra de Material',
      'contratacao': 'Contratação',
      'outros': 'Outros'
    };
    return types[type] || type;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('pt-BR');
  };

  const formatCurrency = (value) => {
    if (!value) return 'N/A';
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const handleApprove = async (requestId, comments = '') => {
    setActionLoading(true);
    setError('');

    try {
      const response = await fetch(`https://j6h5i7cpky5e.manus.space/api/requests/${requestId}/approve`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ comments }),
      });

      const data = await response.json();

      if (response.ok) {
        if (onUpdate) {
          onUpdate();
        }
        setSelectedRequest(null);
      } else {
        setError(data.error || 'Erro ao aprovar solicitação');
      }
    } catch (err) {
      setError('Erro de conexão. Tente novamente.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async (requestId) => {
    setActionLoading(true);
    setError('');

    try {
      const response = await fetch(`https://j6h5i7cpky5e.manus.space/api/requests/${requestId}/reject`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ reason: rejectReason }),
      });

      const data = await response.json();

      if (response.ok) {
        if (onUpdate) {
          onUpdate();
        }
        setSelectedRequest(null);
        setShowRejectDialog(false);
        setRejectReason('');
      } else {
        setError(data.error || 'Erro ao rejeitar solicitação');
      }
    } catch (err) {
      setError('Erro de conexão. Tente novamente.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleForward = (updatedRequest) => {
    if (onUpdate) {
      onUpdate();
    }
    setShowForwardModal(false);
    setForwardRequest(null);
  };

  const openForwardModal = (request) => {
    setForwardRequest(request);
    setShowForwardModal(true);
  };

  const getTitle = () => {
    switch (type) {
      case 'my':
        return 'Minhas Solicitações';
      case 'pending':
        return 'Solicitações Pendentes';
      case 'history':
        return 'Histórico de Aprovações';
      default:
        return 'Solicitações';
    }
  };

  if (loading) {
    return (
      <div className="requests-loading">
        <div className="loading-spinner-large" />
        <p>Carregando solicitações...</p>
      </div>
    );
  }

  return (
    <div className="requests-list-container">
      <div className="requests-header">
        <h2 className="requests-title">
          <FileText className="title-icon" />
          {getTitle()}
        </h2>
        <p className="requests-count">
          {requests.length} {requests.length === 1 ? 'solicitação' : 'solicitações'}
        </p>
      </div>

      {error && (
        <Alert className="error-alert mb-4">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {requests.length === 0 ? (
        <Card className="empty-state">
          <CardContent className="empty-content">
            <FileText className="empty-icon" />
            <h3>Nenhuma solicitação encontrada</h3>
            <p>Não há solicitações para exibir no momento.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="requests-grid">
          {requests.map((request) => (
            <Card key={request.id} className="request-card">
              <CardHeader className="request-header">
                <div className="request-header-top">
                  <CardTitle className="request-title">
                    {getRequestTypeLabel(request.request_type)}
                  </CardTitle>
                  {getStatusBadge(request.status)}
                </div>
                <div className="request-meta">
                  <span className="request-id">#{request.id}</span>
                  <span className="request-date">
                    <Calendar className="meta-icon" />
                    {formatDate(request.created_at)}
                  </span>
                </div>
              </CardHeader>
              
              <CardContent className="request-content">
                <div className="request-info">
                  <div className="info-item">
                    <User className="info-icon" />
                    <div>
                      <label>Solicitante:</label>
                      <span>{request.requester_name}</span>
                    </div>
                  </div>
                  
                  <div className="info-item">
                    <Mail className="info-icon" />
                    <div>
                      <label>Receptor:</label>
                      <span>{request.receiver_name}</span>
                    </div>
                  </div>
                  
                  {request.value && (
                    <div className="info-item">
                      <DollarSign className="info-icon" />
                      <div>
                        <label>Valor:</label>
                        <span>{formatCurrency(request.value)}</span>
                      </div>
                    </div>
                  )}
                </div>
                
                <div className="request-justification">
                  <MessageSquare className="justification-icon" />
                  <p>{request.justification.substring(0, 100)}...</p>
                </div>
                
                <div className="request-actions">
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button 
                        variant="outline" 
                        onClick={() => setSelectedRequest(request)}
                      >
                        <Eye className="button-icon" />
                        Ver Detalhes
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="request-dialog">
                      <DialogHeader>
                        <DialogTitle>
                          Detalhes da Solicitação #{request.id}
                        </DialogTitle>
                      </DialogHeader>
                      
                      {selectedRequest && (
                        <RequestDetails 
                          request={selectedRequest}
                          type={type}
                          onApprove={handleApprove}
                          onReject={() => setShowRejectDialog(true)}
                          actionLoading={actionLoading}
                        />
                      )}
                    </DialogContent>
                  </Dialog>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Dialog de Rejeição */}
      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rejeitar Solicitação</DialogTitle>
          </DialogHeader>
          
          <div className="reject-form">
            <Label htmlFor="reject-reason">Motivo da Rejeição</Label>
            <Textarea
              id="reject-reason"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Descreva o motivo da rejeição..."
              rows={4}
            />
            
            <div className="reject-actions">
              <Button 
                variant="outline" 
                onClick={() => setShowRejectDialog(false)}
                disabled={actionLoading}
              >
                Cancelar
              </Button>
              <Button 
                variant="destructive"
                onClick={() => handleReject(selectedRequest?.id)}
                disabled={actionLoading || !rejectReason.trim()}
              >
                {actionLoading ? 'Rejeitando...' : 'Rejeitar'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

const RequestDetails = ({ request, type, onApprove, onReject, actionLoading }) => {
  const canApprove = type === 'pending' && 
    ['pendente', 'aprovada_receptor'].includes(request.status);

  return (
    <div className="request-details">
      <div className="details-section">
        <h4>Informações do Solicitante</h4>
        <div className="details-grid">
          <div className="detail-item">
            <label>Nome:</label>
            <span>{request.requester_name}</span>
          </div>
          <div className="detail-item">
            <label>E-mail:</label>
            <span>{request.requester_email}</span>
          </div>
          <div className="detail-item">
            <label>Cargo:</label>
            <span>{request.requester_position}</span>
          </div>
          <div className="detail-item">
            <label>Departamento:</label>
            <span>{request.requester_department}</span>
          </div>
        </div>
      </div>

      <div className="details-section">
        <h4>Informações do Receptor</h4>
        <div className="details-grid">
          <div className="detail-item">
            <label>Nome:</label>
            <span>{request.receiver_name}</span>
          </div>
          <div className="detail-item">
            <label>E-mail:</label>
            <span>{request.receiver_email}</span>
          </div>
          <div className="detail-item">
            <label>Cargo:</label>
            <span>{request.receiver_position}</span>
          </div>
          <div className="detail-item">
            <label>Departamento:</label>
            <span>{request.receiver_department}</span>
          </div>
        </div>
      </div>

      {request.manager_name && (
        <div className="details-section">
          <h4>Informações do Gerente</h4>
          <div className="details-grid">
            <div className="detail-item">
              <label>Nome:</label>
              <span>{request.manager_name}</span>
            </div>
            <div className="detail-item">
              <label>E-mail:</label>
              <span>{request.manager_email}</span>
            </div>
          </div>
        </div>
      )}

      <div className="details-section">
        <h4>Detalhes da Solicitação</h4>
        <div className="details-grid">
          <div className="detail-item">
            <label>Tipo:</label>
            <span>{request.request_type}</span>
          </div>
          <div className="detail-item">
            <label>Status:</label>
            <span>{request.status}</span>
          </div>
          {request.value && (
            <div className="detail-item">
              <label>Valor:</label>
              <span>R$ {request.value}</span>
            </div>
          )}
          <div className="detail-item">
            <label>Criado em:</label>
            <span>{new Date(request.created_at).toLocaleString('pt-BR')}</span>
          </div>
        </div>
        
        <div className="detail-item full-width">
          <label>Justificativa:</label>
          <p className="justification-text">{request.justification}</p>
        </div>
        
        {request.observations && (
          <div className="detail-item full-width">
            <label>Observações:</label>
            <p className="observations-text">{request.observations}</p>
          </div>
        )}
      </div>

      {canApprove && (
        <div className="approval-actions">
          <Button 
            onClick={() => onApprove(request.id, 'receiver')}
            disabled={actionLoading}
            className="approve-button"
          >
            <CheckCircle className="button-icon" />
            {actionLoading ? 'Aprovando...' : 'Aprovar'}
          </Button>
          
          <Button 
            variant="destructive"
            onClick={onReject}
            disabled={actionLoading}
          >
            <XCircle className="button-icon" />
            Rejeitar
          </Button>
        </div>
      )}
    </div>
  );
};

export default RequestsList;

