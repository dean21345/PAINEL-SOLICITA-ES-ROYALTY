from flask import Blueprint, request, jsonify, session
from src.models.user import db, User, Request, Notification
from datetime import datetime
import secrets
import string

requests_bp = Blueprint('requests', __name__)

def generate_random_credentials():
    """Gera credenciais aleatórias para o sistema"""
    username = ''.join(secrets.choice(string.ascii_lowercase + string.digits) for _ in range(8))
    password = ''.join(secrets.choice(string.ascii_letters + string.digits + '!@#$%') for _ in range(12))
    return {'username': username, 'password': password}

def create_notification(user_id, request_id, message):
    """Cria uma notificação para um usuário"""
    notification = Notification(
        user_id=user_id,
        request_id=request_id,
        message=message
    )
    db.session.add(notification)

@requests_bp.route('/create', methods=['POST'])
def create_request():
    try:
        user_id = session.get('user_id')
        if not user_id:
            return jsonify({'error': 'Usuário não autenticado'}), 401
        
        user = User.query.get(user_id)
        if not user:
            return jsonify({'error': 'Usuário não encontrado'}), 404
        
        data = request.get_json()
        
        # Validação dos campos obrigatórios
        required_fields = ['request_type', 'justification']
        
        for field in required_fields:
            if not data.get(field):
                return jsonify({'error': f'Campo {field} é obrigatório'}), 400
        
        # Buscar o gerente de setor automaticamente
        sector_manager = User.query.filter_by(role='gerente_setor').first()
        if not sector_manager:
            return jsonify({'error': 'Gerente de setor não encontrado no sistema'}), 400
        
        # Criar nova solicitação
        new_request = Request(
            requester_id=user.id,
            requester_name=user.name,
            requester_email=user.email,
            requester_position=user.position,
            requester_department=user.department,
            sector_manager_id=sector_manager.id,
            sector_manager_name=sector_manager.name,
            sector_manager_email=sector_manager.email,
            request_type=data['request_type'],
            justification=data['justification'],
            value=data.get('value'),
            observations=data.get('observations')
        )
        
        db.session.add(new_request)
        db.session.commit()
        
        # Criar notificação para o gerente de setor
        create_notification(
            sector_manager.id,
            new_request.id,
            f'Nova solicitação de {user.name} aguardando sua aprovação'
        )
        db.session.commit()
        
        # Gerar credenciais aleatórias se for solicitação de acesso a sistema
        credentials = None
        if data['request_type'] == 'acesso_sistema':
            credentials = generate_random_credentials()
        
        response_data = {
            'message': 'Solicitação enviada para o gerente de setor com sucesso',
            'request': new_request.to_dict()
        }
        
        if credentials:
            response_data['credentials'] = credentials
        
        return jsonify(response_data), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@requests_bp.route('/my-requests', methods=['GET'])
def get_my_requests():
    try:
        user_id = session.get('user_id')
        if not user_id:
            return jsonify({'error': 'Usuário não autenticado'}), 401
        
        status_filter = request.args.get('status')
        
        query = Request.query.filter_by(requester_id=user_id)
        
        if status_filter:
            query = query.filter_by(status=status_filter)
        
        requests = query.order_by(Request.created_at.desc()).all()
        
        return jsonify({
            'requests': [req.to_dict() for req in requests]
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@requests_bp.route('/pending', methods=['GET'])
def get_pending_requests():
    try:
        user_id = session.get('user_id')
        if not user_id:
            return jsonify({'error': 'Usuário não autenticado'}), 401
        
        user = User.query.get(user_id)
        if not user:
            return jsonify({'error': 'Usuário não encontrado'}), 404
        
        # Filtrar solicitações baseado no papel do usuário
        if user.role == 'gerente_geral':
            # Gerente geral vê solicitações encaminhadas para ele
            requests = Request.query.filter(
                db.and_(
                    Request.secondary_manager_id == user.id,
                    Request.status == 'encaminhada'
                )
            ).all()
        elif user.role == 'gerente_setor':
            # Gerente de setor vê solicitações pendentes para ele
            requests = Request.query.filter(
                db.and_(
                    Request.sector_manager_id == user.id,
                    Request.status == 'pendente_setor'
                )
            ).all()
        elif user.role in ['gerente_rh', 'gerente_financeiro']:
            # Gerentes específicos veem solicitações encaminhadas para eles
            requests = Request.query.filter(
                db.and_(
                    Request.secondary_manager_id == user.id,
                    Request.status == 'encaminhada'
                )
            ).all()
        else:
            # Colaboradores não veem solicitações pendentes de outros
            requests = []
        
        return jsonify({
            'requests': [req.to_dict() for req in requests]
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@requests_bp.route('/<int:request_id>/approve', methods=['POST'])
def approve_request(request_id):
    try:
        user_id = session.get('user_id')
        if not user_id:
            return jsonify({'error': 'Usuário não autenticado'}), 401
        
        user = User.query.get(user_id)
        req = Request.query.get(request_id)
        
        if not req:
            return jsonify({'error': 'Solicitação não encontrada'}), 404
        
        data = request.get_json()
        comments = data.get('comments', '')
        
        if user.role == 'gerente_setor' and req.sector_manager_id == user.id:
            req.sector_approval = True
            req.sector_comments = comments
            req.status = 'aprovada'
            req.updated_at = datetime.utcnow()
            
            # Notificar o solicitante
            create_notification(
                req.requester_id,
                req.id,
                f'Sua solicitação foi aprovada pelo gerente de setor'
            )
            
        elif user.role in ['gerente_rh', 'gerente_financeiro', 'gerente_geral'] and req.secondary_manager_id == user.id:
            req.secondary_approval = True
            req.secondary_comments = comments
            req.status = 'aprovada'
            req.updated_at = datetime.utcnow()
            
            # Notificar o solicitante
            create_notification(
                req.requester_id,
                req.id,
                f'Sua solicitação foi aprovada por {user.name}'
            )
            
        else:
            return jsonify({'error': 'Você não tem permissão para aprovar esta solicitação'}), 403
        
        db.session.commit()
        
        return jsonify({
            'message': 'Solicitação aprovada com sucesso',
            'request': req.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@requests_bp.route('/<int:request_id>/reject', methods=['POST'])
def reject_request(request_id):
    try:
        user_id = session.get('user_id')
        if not user_id:
            return jsonify({'error': 'Usuário não autenticado'}), 401
        
        user = User.query.get(user_id)
        req = Request.query.get(request_id)
        
        if not req:
            return jsonify({'error': 'Solicitação não encontrada'}), 404
        
        data = request.get_json()
        reason = data.get('reason', 'Sem motivo especificado')
        
        # Verificar se o usuário pode rejeitar
        can_reject = False
        if user.role == 'gerente_setor' and req.sector_manager_id == user.id:
            can_reject = True
            req.sector_comments = reason
        elif user.role in ['gerente_rh', 'gerente_financeiro', 'gerente_geral'] and req.secondary_manager_id == user.id:
            can_reject = True
            req.secondary_comments = reason
        
        if not can_reject:
            return jsonify({'error': 'Você não tem permissão para rejeitar esta solicitação'}), 403
        
        req.status = 'rejeitada'
        req.updated_at = datetime.utcnow()
        
        # Notificar o solicitante
        create_notification(
            req.requester_id,
            req.id,
            f'Sua solicitação foi rejeitada por {user.name}: {reason}'
        )
        
        db.session.commit()
        
        return jsonify({
            'message': 'Solicitação rejeitada com sucesso',
            'request': req.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@requests_bp.route('/<int:request_id>/forward', methods=['POST'])
def forward_request(request_id):
    try:
        user_id = session.get('user_id')
        if not user_id:
            return jsonify({'error': 'Usuário não autenticado'}), 401
        
        user = User.query.get(user_id)
        req = Request.query.get(request_id)
        
        if not req:
            return jsonify({'error': 'Solicitação não encontrada'}), 404
        
        # Apenas gerente de setor pode encaminhar
        if user.role != 'gerente_setor' or req.sector_manager_id != user.id:
            return jsonify({'error': 'Apenas o gerente de setor pode encaminhar solicitações'}), 403
        
        data = request.get_json()
        manager_type = data.get('manager_type')  # 'rh', 'financeiro', 'geral'
        comments = data.get('comments', '')
        
        # Buscar o gerente apropriado
        if manager_type == 'rh':
            target_manager = User.query.filter_by(role='gerente_rh').first()
        elif manager_type == 'financeiro':
            target_manager = User.query.filter_by(role='gerente_financeiro').first()
        elif manager_type == 'geral':
            target_manager = User.query.filter_by(role='gerente_geral').first()
        else:
            return jsonify({'error': 'Tipo de gerente inválido'}), 400
        
        if not target_manager:
            return jsonify({'error': f'Gerente de {manager_type} não encontrado'}), 404
        
        # Atualizar a solicitação
        req.secondary_manager_id = target_manager.id
        req.secondary_manager_name = target_manager.name
        req.secondary_manager_email = target_manager.email
        req.secondary_manager_type = manager_type
        req.sector_comments = comments
        req.status = 'encaminhada'
        req.updated_at = datetime.utcnow()
        
        # Criar notificação para o gerente de destino
        create_notification(
            target_manager.id,
            req.id,
            f'Solicitação de {req.requester_name} encaminhada pelo gerente de setor para sua aprovação'
        )
        
        # Notificar o solicitante
        create_notification(
            req.requester_id,
            req.id,
            f'Sua solicitação foi encaminhada para o gerente de {manager_type}'
        )
        
        db.session.commit()
        
        return jsonify({
            'message': f'Solicitação encaminhada para o gerente de {manager_type} com sucesso',
            'request': req.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@requests_bp.route('/history', methods=['GET'])
def get_approval_history():
    try:
        user_id = session.get('user_id')
        if not user_id:
            return jsonify({'error': 'Usuário não autenticado'}), 401
        
        user = User.query.get(user_id)
        if not user:
            return jsonify({'error': 'Usuário não encontrado'}), 404
        
        # Buscar solicitações onde o usuário foi aprovador
        requests = Request.query.filter(
            db.or_(
                Request.sector_manager_id == user.id,
                Request.secondary_manager_id == user.id
            )
        ).filter(Request.status.in_(['aprovada', 'rejeitada'])).order_by(Request.updated_at.desc()).all()
        
        return jsonify({
            'requests': [req.to_dict() for req in requests]
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@requests_bp.route('/<int:request_id>', methods=['GET'])
def get_request_details(request_id):
    try:
        user_id = session.get('user_id')
        if not user_id:
            return jsonify({'error': 'Usuário não autenticado'}), 401
        
        req = Request.query.get(request_id)
        if not req:
            return jsonify({'error': 'Solicitação não encontrada'}), 404
        
        return jsonify({'request': req.to_dict()}), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

