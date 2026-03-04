from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
import re
from models.user import User
from models.user_fallback import UserFallback

auth_bp = Blueprint("auth", __name__)

def validate_email(email):
    return re.match(r'^[\w\.\-]+@[\w\.\-]+\.\w+$', email)

@auth_bp.route('/register', methods=['POST'])
def register():
    try:
        print(f"[DEBUG] Registration attempt started")
        data = request.get_json() or {}
        username = data.get('username','').strip()
        email    = data.get('email','').strip().lower()
        password = data.get('password','')
        role     = data.get('role','user')
        
        print(f"[DEBUG] Registration data: username={username}, email={email}, role={role}")

        if not username or not email or not password:
            print(f"[ERROR] Missing fields: username={bool(username)}, email={bool(email)}, password={bool(password)}")
            return jsonify({'error':'All fields are required'}),400
        if not validate_email(email):
            print(f"[ERROR] Invalid email format: {email}")
            return jsonify({'error':'Invalid email format'}),400
        if len(password)<6:
            print(f"[ERROR] Password too short: {len(password)}")
            return jsonify({'error':'Password must be at least 6 characters'}),400
        if len(username)<3:
            print(f"[ERROR] Username too short: {len(username)}")
            return jsonify({'error':'Username must be at least 3 characters'}),400
        # Try MongoDB first, fallback to in-memory
        try:
            if User.find_by_email(email):
                return jsonify({'error':'Email exists'}),409
            if User.find_by_username(username):
                return jsonify({'error':'Username taken'}),409
            user = User(username,email,password,role)
            res = user.save()
            print(f"[SUCCESS] User registered with MongoDB: {res.inserted_id}")
        except Exception as mongo_error:
            print(f"[WARNING] MongoDB failed, using fallback: {mongo_error}")
            # Use fallback storage
            if UserFallback.find_by_email(email):
                return jsonify({'error':'Email exists'}),409
            if UserFallback.find_by_username(username):
                return jsonify({'error':'Username taken'}),409
            user = UserFallback(username,email,password,role)
            res = user.save()
            print(f"[SUCCESS] User registered with fallback: {res.inserted_id}")
        return jsonify({'message':'Registered','user_id':str(res.inserted_id)}),201
    except Exception as e:
        print(f"[ERROR] Register failed: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({'error':'Registration failed'}),500

@auth_bp.route('/login', methods=['POST'])
def login():
    try:
        data = request.get_json() or {}
        email = data.get('email','').strip().lower()
        pwd   = data.get('password','')
        if not email or not pwd:
            return jsonify({'error':'Email and password are required'}),400
        if not validate_email(email):
            return jsonify({'error':'Invalid email format'}),400
        # Try MongoDB first, fallback to in-memory
        try:
            user = User.authenticate(email,pwd)
            if user:
                print(f"[SUCCESS] User authenticated with MongoDB: {user['email']}")
        except Exception as mongo_error:
            print(f"[WARNING] MongoDB auth failed, using fallback: {mongo_error}")
            user = UserFallback.authenticate(email,pwd)
            if user:
                print(f"[SUCCESS] User authenticated with fallback: {user['email']}")
        if not user:
            return jsonify({'error':'Invalid email or password'}),401
        if not user.get('is_active',True):
            return jsonify({'error':'Account has been deactivated'}),403

        token = create_access_token(identity=str(user['_id']))
        return jsonify({'access_token':token,'user':{
            'id':str(user['_id']),
            'username':user['username'],
            'email':user['email'],
            'role':user['role']
        }}),200
    except Exception as e:
        print(f"[ERROR] Login failed: {e}")
        return jsonify({'error':'Login failed'}),500

@auth_bp.route('/me', methods=['GET'])
@jwt_required()
def me():
    uid = get_jwt_identity()
    try:
        user = User.find_by_id(uid)
    except Exception as mongo_error:
        print(f"[WARNING] MongoDB user lookup failed, using fallback: {mongo_error}")
        user = UserFallback.find_by_id(uid)
    if not user:
        return jsonify({'error':'Not found'}),404
    return jsonify({'user':{
        'id':str(user['_id']),
        'username':user['username'],
        'email':user['email'],
        'role':user['role'],
        'profile':user.get('profile',{}),
        'created_at':user['created_at'].isoformat()
    }}),200
