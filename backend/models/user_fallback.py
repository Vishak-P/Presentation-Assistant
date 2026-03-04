from extensions import bcrypt
from datetime import datetime, timezone
import uuid

# In-memory storage for when MongoDB is not available
users_storage = {}
user_counter = 1

class UserFallback:
    def __init__(self, username, email, password, role='user'):
        self.username = username
        self.email = email
        self.password = bcrypt.generate_password_hash(password).decode('utf-8')
        self.role = role
        self.is_active = True
        self.created_at = datetime.now(timezone.utc)
        self.profile = {
            'first_name': '',
            'last_name': '',
            'native_language': '',
            'target_languages': [],
            'skill_level': 'beginner'
        }

    def save(self):
        global user_counter
        user_id = str(user_counter)
        users_storage[user_id] = {
            '_id': user_id,
            'username': self.username,
            'email': self.email,
            'password': self.password,
            'role': self.role,
            'is_active': self.is_active,
            'created_at': self.created_at,
            'profile': self.profile
        }
        user_counter += 1
        return type('Result', (), {'inserted_id': user_id})()

    @staticmethod
    def find_by_email(email):
        for user in users_storage.values():
            if user['email'] == email:
                return user
        return None

    @staticmethod
    def find_by_username(username):
        for user in users_storage.values():
            if user['username'] == username:
                return user
        return None

    @staticmethod
    def find_by_id(user_id):
        return users_storage.get(str(user_id))

    @staticmethod
    def verify_password(stored, provided):
        return bcrypt.check_password_hash(stored, provided)

    @staticmethod
    def authenticate(email, password):
        user = UserFallback.find_by_email(email)
        if user and UserFallback.verify_password(user['password'], password):
            return user
        return None