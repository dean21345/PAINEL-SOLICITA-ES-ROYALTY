# Sistema de Gestão de Solicitações e Aprovações - Green Company

## 🌟 Visão Geral

Sistema completo de gestão de solicitações e aprovações desenvolvido para a Green Company, com diferentes dashboards por perfil de usuário e fluxo completo de aprovação.

## 🚀 Links de Acesso

### 🌐 Aplicação em Produção
- **Frontend**: https://hzisaysc.manus.space
- **Backend API**: https://77h9ikcwmgnp.manus.space

### 👥 Credenciais de Demonstração

| Perfil | E-mail | Senha | Funcionalidades |
|--------|--------|-------|----------------|
| **Colaborador** | colaborador@green.com | senha123 | Criar solicitações, visualizar próprias solicitações |
| **Gerente de Setor** | gerente.setor@green.com | senha123 | Aprovar/rejeitar solicitações do setor |
| **Gerente de RH** | gerente.rh@green.com | senha123 | Aprovar/rejeitar solicitações de RH |
| **Gerente Financeiro** | gerente.financeiro@green.com | senha123 | Aprovar/rejeitar solicitações financeiras |
| **Gerente Geral** | gerente.geral@green.com | senha123 | Visão completa de todas as solicitações |

## 🎯 Funcionalidades Principais

### 🔐 Sistema de Autenticação
- Login seguro com diferentes perfis de usuário
- Dashboards personalizados por tipo de usuário
- Controle de acesso baseado em roles

### 📝 Gestão de Solicitações
- **Formulário Completo**: Informações do solicitante, receptor e gerente
- **Tipos de Solicitação**: Acesso a Sistema, Compra de Material, Contratação, Outros
- **Campos Obrigatórios**: Validação automática de campos essenciais
- **Valores Monetários**: Suporte a solicitações com valores financeiros

### ⚡ Fluxo de Aprovação
- **Aprovação Hierárquica**: Aprovador direto → Gerente (opcional)
- **Notificações**: Sistema de badges para solicitações pendentes
- **Histórico Completo**: Rastreamento de todas as ações
- **Status em Tempo Real**: Pendente, Aprovada, Rejeitada

### 📊 Dashboards Diferenciados

#### 👤 Dashboard do Colaborador
- Nova Solicitação
- Minhas Solicitações
- Resumo de atividades

#### 👔 Dashboard do Gerente de Setor
- Notificações com badges
- Solicitações Pendentes
- Histórico de Aprovações
- Ações de aprovar/rejeitar

#### 🏢 Dashboard do Gerente de RH
- Visualização específica para solicitações de RH
- Controle de contratações e políticas

#### 💰 Dashboard do Gerente Financeiro
- Solicitações com valores monetários
- Controle de orçamento e gastos

#### 🎯 Dashboard do Gerente Geral
- Visão completa do sistema
- Todas as solicitações e aprovações
- Relatórios gerenciais

## 🎨 Design e Interface

### 🌈 Identidade Visual
- **Cores Principais**: Verde (#22c55e) com detalhes em preto
- **Logos**: Green Company e Mansão Green em destaque
- **Tipografia**: Profissional e legível
- **Listra Preta**: Elemento distintivo no topo dos dashboards

### 📱 Responsividade
- **Desktop**: Interface completa e otimizada
- **Mobile**: Adaptação automática para dispositivos móveis
- **Touch Support**: Suporte a interações por toque

## 🛠️ Tecnologias Utilizadas

### Frontend
- **React 18**: Framework principal
- **Vite**: Build tool e desenvolvimento
- **Tailwind CSS**: Estilização e responsividade
- **Lucide React**: Ícones modernos

### Backend
- **Flask**: Framework web Python
- **SQLAlchemy**: ORM para banco de dados
- **SQLite**: Banco de dados
- **Flask-CORS**: Suporte a requisições cross-origin
- **Werkzeug**: Segurança e hash de senhas

## 📋 Estrutura do Projeto

```
approval_system/
├── frontend/
│   └── approval-frontend/
│       ├── src/
│       │   ├── components/
│       │   │   ├── Login.jsx
│       │   │   ├── Dashboard.jsx
│       │   │   ├── RequestForm.jsx
│       │   │   ├── RequestsList.jsx
│       │   │   └── NotificationsList.jsx
│       │   ├── assets/
│       │   └── App.jsx
│       └── dist/ (build de produção)
└── backend/
    └── approval_api/
        ├── src/
        │   ├── models/
        │   ├── routes/
        │   ├── database/
        │   └── main.py
        └── requirements.txt
```

## 🚀 Como Executar Localmente

### Pré-requisitos
- Node.js 18+
- Python 3.11+
- pnpm ou npm

### Backend
```bash
cd approval_system/backend/approval_api
python -m venv venv
source venv/bin/activate  # Linux/Mac
# ou venv\Scripts\activate  # Windows
pip install -r requirements.txt
python src/main.py
```

### Frontend
```bash
cd approval_system/frontend/approval-frontend
pnpm install
pnpm run dev
```

## 📊 Fluxo de Trabalho

1. **Login**: Usuário acessa com suas credenciais
2. **Dashboard**: Visualiza informações específicas do seu perfil
3. **Nova Solicitação**: Colaborador preenche formulário completo
4. **Notificação**: Aprovador recebe notificação com badge
5. **Aprovação**: Gerente analisa e aprova/rejeita
6. **Histórico**: Todas as ações ficam registradas
7. **Relatórios**: Gerentes podem acompanhar métricas

## 🔧 Configurações de Deploy

### Frontend (React)
- Build otimizado com Vite
- Assets comprimidos e otimizados
- Roteamento configurado para SPA

### Backend (Flask)
- Configuração CORS para produção
- Banco de dados SQLite persistente
- Logs de aplicação configurados

## 📈 Métricas e Monitoramento

- **Performance**: Carregamento otimizado
- **Segurança**: Autenticação segura
- **Usabilidade**: Interface intuitiva
- **Escalabilidade**: Arquitetura preparada para crescimento

## 🤝 Suporte e Manutenção

Para suporte técnico ou dúvidas sobre o sistema:
- Documentação completa disponível
- Código bem estruturado e comentado
- Arquitetura modular para fácil manutenção

---

**Desenvolvido com ❤️ para Green Company**
*Sistema completo de gestão de solicitações e aprovações*

