from flask import Blueprint, request, jsonify, session
from src.models.user import db, User

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/login', methods=['POST'])
def login():
    try:
        data = request.get_json()
        email = data.get('email')
        password = data.get('password')
        
        if not email or not password:
            return jsonify({'error': 'Email e senha são obrigatórios'}), 400
        
        user = User.query.filter_by(email=email).first()
        
        if user and user.check_password(password):
            session['user_id'] = user.id
            return jsonify({
                'message': 'Login realizado com sucesso',
                'user': user.to_dict()
            }), 200
        else:
            return jsonify({'error': 'Credenciais inválidas'}), 401
            
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@auth_bp.route('/logout', methods=['POST'])
def logout():
    session.pop('user_id', None)
    return jsonify({'message': 'Logout realizado com sucesso'}), 200

@auth_bp.route('/me', methods=['GET'])
def get_current_user():
    try:
        user_id = session.get('user_id')
        if not user_id:
            return jsonify({'error': 'Usuário não autenticado'}), 401
        
        user = User.query.get(user_id)
        if not user:
            return jsonify({'error': 'Usuário não encontrado'}), 404
        
        return jsonify({'user': user.to_dict()}), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@auth_bp.route('/init-users', methods=['POST'])
def init_users():
    """Inicializa os usuários pré-configurados do sistema"""
    try:
        # Verifica se já existem usuários
        if User.query.count() > 0:
            return jsonify({'message': 'Usuários já foram inicializados'}), 200
        
        users_data = [
            {
                'name': 'Colaborador Green',
                'email': 'colaborador@green.com',
                'password': 'senha123',
                'role': 'colaborador',
                'department': 'trafego',
                'position': 'gestor_trafego'
            },
            {
                'name': 'Gerente de Setor',
                'email': 'gerente.setor@green.com',
                'password': 'senha123',
                'role': 'gerente_setor',
                'department': 'trafego',
                'position': 'gerente'
            },
            {
                'name': 'Gerente de RH',
                'email': 'gerente.rh@green.com',
                'password': 'senha123',
                'role': 'gerente_rh',
                'department': 'rh',
                'position': 'gerente'
            },
            {
                'name': 'Gerente Financeiro',
                'email': 'gerente.financeiro@green.com',
                'password': 'senha123',
                'role': 'gerente_financeiro',
                'department': 'financeiro',
                'position': 'gerente'
            },
            {
                'name': 'Gerente Geral',
                'email': 'gerente.geral@green.com',
                'password': 'senha123',
                'role': 'gerente_geral',
                'department': 'geral',
                'position': 'gerente'
            }
        ]
        
        for user_data in users_data:
            user = User(
                name=user_data['name'],
                email=user_data['email'],
                role=user_data['role'],
                department=user_data['department'],
                position=user_data['position']
            )
            user.set_password(user_data['password'])
            db.session.add(user)
        
        db.session.commit()
        return jsonify({'message': 'Usuários inicializados com sucesso'}), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

