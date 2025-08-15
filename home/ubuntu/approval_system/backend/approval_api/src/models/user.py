from flask_sqlalchemy import SQLAlchemy
from datetime import datetime
from werkzeug.security import generate_password_hash, check_password_hash

db = SQLAlchemy()

class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    role = db.Column(db.String(50), nullable=False)  # colaborador, gerente_setor, gerente_rh, gerente_financeiro, gerente_geral
    department = db.Column(db.String(50), nullable=False)  # trafego, rh, financeiro, geral
    position = db.Column(db.String(50), nullable=False)  # gerente, supervisor, gestor_trafego
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)

    def __repr__(self):
        return f'<User {self.name}>'

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'email': self.email,
            'role': self.role,
            'department': self.department,
            'position': self.position,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

class Request(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    requester_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    requester_name = db.Column(db.String(100), nullable=False)
    requester_email = db.Column(db.String(120), nullable=False)
    requester_position = db.Column(db.String(50), nullable=False)
    requester_department = db.Column(db.String(50), nullable=False)
    
    # Gerente de setor (aprovador inicial)
    sector_manager_id = db.Column(db.Integer, db.ForeignKey('user.id'))
    sector_manager_name = db.Column(db.String(100))
    sector_manager_email = db.Column(db.String(120))
    
    # Gerente secundário (para onde pode ser encaminhado)
    secondary_manager_id = db.Column(db.Integer, db.ForeignKey('user.id'))
    secondary_manager_name = db.Column(db.String(100))
    secondary_manager_email = db.Column(db.String(120))
    secondary_manager_type = db.Column(db.String(50))  # rh, financeiro, geral
    
    request_type = db.Column(db.String(50), nullable=False)  # acesso_sistema, compra_material, contratacao, outros
    justification = db.Column(db.Text, nullable=False)
    value = db.Column(db.Float)
    observations = db.Column(db.Text)
    
    # Status: pendente_setor, encaminhada, aprovada, rejeitada
    status = db.Column(db.String(20), default='pendente_setor')
    sector_approval = db.Column(db.Boolean, default=False)
    secondary_approval = db.Column(db.Boolean, default=False)
    
    # Comentários de aprovação/rejeição
    sector_comments = db.Column(db.Text)
    secondary_comments = db.Column(db.Text)
    
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relacionamentos
    requester = db.relationship('User', foreign_keys=[requester_id], backref='requests')
    sector_manager = db.relationship('User', foreign_keys=[sector_manager_id])
    secondary_manager = db.relationship('User', foreign_keys=[secondary_manager_id])

    def __repr__(self):
        return f'<Request {self.id} - {self.request_type}>'

    def to_dict(self):
        return {
            'id': self.id,
            'requester_id': self.requester_id,
            'requester_name': self.requester_name,
            'requester_email': self.requester_email,
            'requester_position': self.requester_position,
            'requester_department': self.requester_department,
            'sector_manager_id': self.sector_manager_id,
            'sector_manager_name': self.sector_manager_name,
            'sector_manager_email': self.sector_manager_email,
            'secondary_manager_id': self.secondary_manager_id,
            'secondary_manager_name': self.secondary_manager_name,
            'secondary_manager_email': self.secondary_manager_email,
            'secondary_manager_type': self.secondary_manager_type,
            'request_type': self.request_type,
            'justification': self.justification,
            'value': self.value,
            'observations': self.observations,
            'status': self.status,
            'sector_approval': self.sector_approval,
            'secondary_approval': self.secondary_approval,
            'sector_comments': self.sector_comments,
            'secondary_comments': self.secondary_comments,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }

class Notification(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    request_id = db.Column(db.Integer, db.ForeignKey('request.id'), nullable=False)
    message = db.Column(db.Text, nullable=False)
    read = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relacionamentos
    user = db.relationship('User', backref='notifications')
    request = db.relationship('Request', backref='notifications')

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'request_id': self.request_id,
            'message': self.message,
            'read': self.read,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

