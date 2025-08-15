import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Bell, 
  Check, 
  CheckCheck, 
  Clock, 
  FileText,
  Trash2
} from 'lucide-react';

const NotificationsList = ({ notifications, onUpdate }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const markAsRead = async (notificationId) => {
    setLoading(true);
    setError('');

    try {
      const response = await fetch(`https://j6h5i7cpky5e.manus.space/api/notifications/${notificationId}/mark-read`, {
        method: 'POST',
        credentials: 'include'
      });

      if (response.ok) {
        if (onUpdate) {
          onUpdate();
        }
      } else {
        const data = await response.json();
        setError(data.error || 'Erro ao marcar notificação como lida');
      }
    } catch (err) {
      setError('Erro de conexão. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const markAllAsRead = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await fetch('https://j6h5i7cpky5e.manus.space/api/notifications/mark-all-read', {
        method: 'POST',
        credentials: 'include'
      });

      if (response.ok) {
        if (onUpdate) {
          onUpdate();
        }
      } else {
        const data = await response.json();
        setError(data.error || 'Erro ao marcar todas as notificações como lidas');
      }
    } catch (err) {
      setError('Erro de conexão. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now - date) / (1000 * 60 * 60));
    
    if (diffInHours < 1) {
      const diffInMinutes = Math.floor((now - date) / (1000 * 60));
      return diffInMinutes <= 1 ? 'Agora' : `${diffInMinutes} min atrás`;
    } else if (diffInHours < 24) {
      return `${diffInHours}h atrás`;
    } else {
      return date.toLocaleDateString('pt-BR');
    }
  };

  const unreadNotifications = notifications.filter(n => !n.read);

  return (
    <div className="notifications-container">
      <div className="notifications-header">
        <h2 className="notifications-title">
          <Bell className="title-icon" />
          Notificações
          {unreadNotifications.length > 0 && (
            <Badge className="unread-badge">
              {unreadNotifications.length} não lidas
            </Badge>
          )}
        </h2>
        
        {unreadNotifications.length > 0 && (
          <Button 
            variant="outline" 
            onClick={markAllAsRead}
            disabled={loading}
            className="mark-all-button"
          >
            <CheckCheck className="button-icon" />
            Marcar todas como lidas
          </Button>
        )}
      </div>

      {error && (
        <Alert className="error-alert mb-4">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {notifications.length === 0 ? (
        <Card className="empty-state">
          <CardContent className="empty-content">
            <Bell className="empty-icon" />
            <h3>Nenhuma notificação</h3>
            <p>Você não possui notificações no momento.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="notifications-list">
          {notifications.map((notification) => (
            <Card 
              key={notification.id} 
              className={`notification-card ${!notification.read ? 'unread' : 'read'}`}
            >
              <CardContent className="notification-content">
                <div className="notification-main">
                  <div className="notification-icon">
                    {!notification.read ? (
                      <div className="unread-indicator" />
                    ) : (
                      <Check className="read-icon" />
                    )}
                  </div>
                  
                  <div className="notification-body">
                    <div className="notification-message">
                      {notification.message}
                    </div>
                    
                    <div className="notification-meta">
                      <span className="notification-time">
                        <Clock className="time-icon" />
                        {formatDate(notification.created_at)}
                      </span>
                      
                      <span className="notification-request">
                        <FileText className="request-icon" />
                        Solicitação #{notification.request_id}
                      </span>
                    </div>
                  </div>
                  
                  <div className="notification-actions">
                    {!notification.read && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => markAsRead(notification.id)}
                        disabled={loading}
                        className="mark-read-button"
                      >
                        <Check className="button-icon" />
                        Marcar como lida
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default NotificationsList;

