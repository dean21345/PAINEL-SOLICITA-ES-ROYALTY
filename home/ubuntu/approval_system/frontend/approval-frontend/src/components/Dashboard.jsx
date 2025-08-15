import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Bell, 
  LogOut, 
  Plus, 
  FileText, 
  Clock, 
  CheckCircle, 
  XCircle,
  User,
  Building,
  Mail
} from 'lucide-react';
import greenCompanyLogo from '../assets/green-company-logo.png';
import mansaoGreenLogo from '../assets/mansao-green-logo.jpg';
import RequestForm from './RequestForm';
import RequestsList from './RequestsList';
import NotificationsList from './NotificationsList';
import './Dashboard.css';

const Dashboard = ({ user, onLogout }) => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchNotifications();
    fetchRequests();
  }, [user]);

  const fetchNotifications = async () => {
    try {
      const [notificationsRes, countRes] = await Promise.all([
        fetch('https://j6h5i7cpky5e.manus.space/api/notifications/', { credentials: 'include' }),
        fetch('https://j6h5i7cpky5e.manus.space/api/notifications/unread-count', { credentials: 'include' })
      ]);

      if (notificationsRes.ok && countRes.ok) {
        const notificationsData = await notificationsRes.json();
        const countData = await countRes.json();
        setNotifications(notificationsData.notifications);
        setUnreadCount(countData.count);
      }
    } catch (error) {
      console.error('Erro ao buscar notificações:', error);
    }
  };

  const fetchRequests = async () => {
    setLoading(true);
    try {
      let endpoint = 'https://j6h5i7cpky5e.manus.space/api/requests/my-requests';
      
      if (user.role !== 'colaborador') {
        endpoint = 'https://j6h5i7cpky5e.manus.space/api/requests/pending';
      }

      const response = await fetch(endpoint, { credentials: 'include' });
      
      if (response.ok) {
        const data = await response.json();
        setRequests(data.requests);
      }
    } catch (error) {
      console.error('Erro ao buscar solicitações:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('https://j6h5i7cpky5e.manus.space/api/auth/logout', {
        method: 'POST',
        credentials: 'include'
      });
      onLogout();
    } catch (error) {
      console.error('Erro ao fazer logout:', error);
      onLogout();
    }
  };

  const getMenuItems = () => {
    switch (user.role) {
      case 'colaborador':
        return [
          { id: 'dashboard', label: 'Dashboard', icon: Building },
          { id: 'new-request', label: 'Nova Solicitação', icon: Plus },
          { id: 'my-requests', label: 'Minhas Solicitações', icon: FileText }
        ];
      case 'gerente_setor':
      case 'gerente_rh':
      case 'gerente_financeiro':
      case 'gerente_geral':
        return [
          { id: 'dashboard', label: 'Dashboard', icon: Building },
          { id: 'notifications', label: 'Notificações', icon: Bell, badge: unreadCount },
          { id: 'pending-requests', label: 'Solicitações Pendentes', icon: Clock },
          { id: 'approval-history', label: 'Histórico de Aprovações', icon: CheckCircle }
        ];
      default:
        return [];
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardHome user={user} requests={requests} />;
      case 'new-request':
        return <RequestForm user={user} onRequestCreated={fetchRequests} />;
      case 'my-requests':
        return <RequestsList requests={requests} loading={loading} type="my" />;
      case 'notifications':
        return <NotificationsList notifications={notifications} onUpdate={fetchNotifications} />;
      case 'pending-requests':
        return <RequestsList requests={requests} loading={loading} type="pending" onUpdate={fetchRequests} />;
      case 'approval-history':
        return <RequestsList requests={requests} loading={loading} type="history" />;
      default:
        return <DashboardHome user={user} requests={requests} />;
    }
  };

  return (
    <div className="dashboard-container">
      {/* Header */}
      <header className="dashboard-header">
        <div className="header-content">
          <div className="header-left">
            <div className="logos-container">
              <img src={greenCompanyLogo} alt="Green Company" className="header-logo" />
              <img src={mansaoGreenLogo} alt="Mansão Green" className="header-logo" />
            </div>
            <div className="header-title">
              <h1>Sistema de Gestão de Solicitações</h1>
            </div>
          </div>
          
          <div className="header-right">
            <div className="user-info">
              <div className="user-details">
                <span className="user-name">{user.name}</span>
                <span className="user-role">{getRoleLabel(user.role)}</span>
              </div>
              <div className="user-avatar">
                <User className="avatar-icon" />
              </div>
            </div>
            
            <Button 
              variant="outline" 
              onClick={handleLogout}
              className="logout-button"
            >
              <LogOut className="button-icon" />
              Sair
            </Button>
          </div>
        </div>
      </header>

      <div className="dashboard-body">
        {/* Sidebar */}
        <aside className="dashboard-sidebar">
          <nav className="sidebar-nav">
            {getMenuItems().map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
              >
                <item.icon className="nav-icon" />
                <span className="nav-label">{item.label}</span>
                {item.badge > 0 && (
                  <Badge className="nav-badge">{item.badge}</Badge>
                )}
              </button>
            ))}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="dashboard-main">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};

const DashboardHome = ({ user, requests }) => {
  const getStats = () => {
    if (user.role === 'colaborador') {
      return [
        {
          title: 'Total de Solicitações',
          value: requests.length,
          icon: FileText,
          color: 'blue'
        },
        {
          title: 'Pendentes',
          value: requests.filter(r => r.status === 'pendente').length,
          icon: Clock,
          color: 'yellow'
        },
        {
          title: 'Aprovadas',
          value: requests.filter(r => r.status === 'finalizada').length,
          icon: CheckCircle,
          color: 'green'
        },
        {
          title: 'Rejeitadas',
          value: requests.filter(r => r.status === 'rejeitada').length,
          icon: XCircle,
          color: 'red'
        }
      ];
    } else {
      return [
        {
          title: 'Solicitações Pendentes',
          value: requests.filter(r => ['pendente', 'aprovada_receptor'].includes(r.status)).length,
          icon: Clock,
          color: 'yellow'
        },
        {
          title: 'Aprovadas Hoje',
          value: requests.filter(r => r.status === 'finalizada' && 
            new Date(r.updated_at).toDateString() === new Date().toDateString()).length,
          icon: CheckCircle,
          color: 'green'
        },
        {
          title: 'Total Processadas',
          value: requests.filter(r => ['finalizada', 'rejeitada'].includes(r.status)).length,
          icon: FileText,
          color: 'blue'
        }
      ];
    }
  };

  return (
    <div className="dashboard-home">
      <div className="welcome-section">
        <h2>Bem-vindo, {user.name}!</h2>
        <p>Aqui está um resumo das suas atividades no sistema.</p>
      </div>

      <div className="stats-grid">
        {getStats().map((stat, index) => (
          <Card key={index} className={`stat-card stat-${stat.color}`}>
            <CardHeader className="stat-header">
              <CardTitle className="stat-title">
                <stat.icon className="stat-icon" />
                {stat.title}
              </CardTitle>
            </CardHeader>
            <CardContent className="stat-content">
              <div className="stat-value">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="user-profile-card">
        <Card>
          <CardHeader>
            <CardTitle>Informações do Perfil</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="profile-info">
              <div className="profile-item">
                <User className="profile-icon" />
                <div>
                  <label>Nome:</label>
                  <span>{user.name}</span>
                </div>
              </div>
              <div className="profile-item">
                <Mail className="profile-icon" />
                <div>
                  <label>E-mail:</label>
                  <span>{user.email}</span>
                </div>
              </div>
              <div className="profile-item">
                <Building className="profile-icon" />
                <div>
                  <label>Departamento:</label>
                  <span>{getDepartmentLabel(user.department)}</span>
                </div>
              </div>
              <div className="profile-item">
                <FileText className="profile-icon" />
                <div>
                  <label>Cargo:</label>
                  <span>{getPositionLabel(user.position)}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

const getRoleLabel = (role) => {
  const labels = {
    'colaborador': 'Colaborador',
    'gerente_setor': 'Gerente de Setor',
    'gerente_rh': 'Gerente de RH',
    'gerente_financeiro': 'Gerente Financeiro',
    'gerente_geral': 'Gerente Geral'
  };
  return labels[role] || role;
};

const getDepartmentLabel = (department) => {
  const labels = {
    'trafego': 'Tráfego',
    'rh': 'Recursos Humanos',
    'financeiro': 'Financeiro',
    'geral': 'Geral'
  };
  return labels[department] || department;
};

const getPositionLabel = (position) => {
  const labels = {
    'gerente': 'Gerente',
    'supervisor': 'Supervisor',
    'gestor_trafego': 'Gestor de Tráfego'
  };
  return labels[position] || position;
};

export default Dashboard;

