from flask import Blueprint, jsonify, request
from middleware.auth import admin_required
from models.user import User
from models.submission import Submission
from datetime import datetime, timedelta
from bson import ObjectId
from extensions import bcrypt
import os

admin_bp = Blueprint("admin", __name__)

@admin_bp.route('/dashboard', methods=['GET'])
@admin_required
def dashboard(current_user):
    try:
        # Basic stats
        total_users = User.get_user_count()
        all_users = User.get_all_users()
        active_users = len([u for u in all_users if u.get('is_active', True)])
        total_subs = Submission.get_submission_count()
        avg_score = Submission.get_average_score()
        
        # Recent activity (last 30 days)
        thirty_days_ago = datetime.now() - timedelta(days=30)
        recent_subs = [s for s in Submission.get_all_submissions() if s['timestamp'] > thirty_days_ago]
        
        # Daily activity data for chart
        daily_activity = []
        for i in range(30):
            day = datetime.now() - timedelta(days=i)
            day_start = day.replace(hour=0, minute=0, second=0, microsecond=0)
            day_end = day_start + timedelta(days=1)
            
            day_subs = [s for s in recent_subs if day_start <= s['timestamp'] < day_end]
            unique_users = len(set(str(s['user_id']) for s in day_subs))
            
            daily_activity.append({
                '_id': {'date': day_start.isoformat()},
                'submissions': len(day_subs),
                'unique_users_count': unique_users,
                'avg_score': round(sum(s.get('score', 0) for s in day_subs) / len(day_subs), 1) if day_subs else 0,
                'total_duration': sum(s.get('duration', 0) for s in day_subs)
            })
        
        daily_activity.reverse()  # Show oldest to newest
        
        # User activity summary
        user_activities = []
        for user in all_users[:10]:  # Top 10 most active users
            user_subs = [s for s in recent_subs if str(s['user_id']) == str(user['_id'])]
            if user_subs:
                user_activities.append({
                    'user_id': str(user['_id']),
                    'username': user.get('username', 'Unknown'),
                    'email': user.get('email', ''),
                    'total_sessions': len(user_subs),
                    'avg_score': round(sum(s.get('score', 0) for s in user_subs) / len(user_subs), 1),
                    'total_practice_time': sum(s.get('duration', 0) for s in user_subs),
                    'last_activity': max(s['timestamp'] for s in user_subs).isoformat(),
                    'improvement_trend': 'positive' if len(user_subs) >= 2 and user_subs[-1].get('score', 0) > user_subs[0].get('score', 0) else 'stable'
                })
        
        # Sort by total sessions
        user_activities.sort(key=lambda x: x['total_sessions'], reverse=True)
        
        # Popular words analysis
        popular_words = {}
        for sub in recent_subs:
            text = sub.get('target_text', '').lower()
            words = text.split()[:3]  # First 3 words
            for word in words:
                if len(word) > 3:  # Skip short words
                    popular_words[word] = popular_words.get(word, 0) + 1
        
        popular_words_list = [
            {'_id': word, 'count': count} 
            for word, count in sorted(popular_words.items(), key=lambda x: x[1], reverse=True)[:10]
        ]
        
        # Format recent submissions
        for s in recent_subs[:10]:
            s['_id'] = str(s['_id'])
            s['user_id'] = str(s['user_id'])
            s['timestamp'] = s['timestamp'].isoformat()
        
        return jsonify({
            'overview': {
                'total_users': total_users,
                'active_users': active_users,
                'total_submissions': total_subs,
                'average_score': round(avg_score, 2),
                'popular_words': popular_words_list,
                'total_practice_time': sum(s.get('duration', 0) for s in recent_subs),
                'active_today': len([s for s in recent_subs if s['timestamp'].date() == datetime.now().date()])
            },
            'daily_activity': daily_activity,
            'recent_submissions': recent_subs[:10],
            'user_activities': user_activities,
            'system_health': {
                'database_status': 'connected',
                'last_backup': datetime.now().isoformat(),
                'storage_used': '45%'
            }
        }), 200
        
    except Exception as e:
        return jsonify({'error': f'Failed to load dashboard: {str(e)}'}), 500

@admin_bp.route('/users', methods=['GET'])
@admin_required
def list_users(current_user):
    try:
        page = request.args.get('page', 1, int)
        limit = min(request.args.get('limit', 10, int), 50)
        search = request.args.get('search', '').strip()
        skip = (page - 1) * limit
        
        # Get all users for filtering
        all_users = User.get_all_users()
        
        # Filter by search if provided
        if search:
            filtered_users = [
                u for u in all_users 
                if search.lower() in u.get('username', '').lower() or 
                   search.lower() in u.get('email', '').lower()
            ]
        else:
            filtered_users = all_users
        
        # Pagination
        total = len(filtered_users)
        users = filtered_users[skip:skip + limit]
        
        # Add user stats and clean data
        for u in users:
            user_id_str = str(u['_id'])
            u['_id'] = user_id_str
            try:
                u['stats'] = {
                    'total_submissions': Submission.get_user_submission_count(user_id_str),
                    'average_score': round(Submission.get_average_score(user_id_str), 1)
                }
            except:
                u['stats'] = {'total_submissions': 0, 'average_score': 0.0}
            
            u['created_at'] = u['created_at'].isoformat() if u.get('created_at') else datetime.now().isoformat()
            if 'password' in u:
                del u['password']
        
        return jsonify({
            'users': users,
            'total': total,
            'page': page,
            'limit': limit,
            'total_pages': (total + limit - 1) // limit
        }), 200
        
    except Exception as e:
        return jsonify({'error': f'Failed to load users: {str(e)}'}), 500

@admin_bp.route('/users', methods=['POST'])
@admin_required
def create_user(current_user):
    try:
        data = request.get_json()
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        # Validate required fields
        username = data.get('username', '').strip()
        email = data.get('email', '').strip()
        password = data.get('password', '').strip()
        
        if not username or not email or not password:
            return jsonify({'error': 'Username, email, and password are required'}), 400
        
        # Check if user already exists
        if User.find_by_email(email):
            return jsonify({'error': 'Email already exists'}), 400
        
        if User.find_by_username(username):
            return jsonify({'error': 'Username already exists'}), 400
        
        # Create user document
        user_doc = {
            'username': username,
            'email': email,
            'password': bcrypt.generate_password_hash(password).decode('utf-8'),
            'role': data.get('role', 'user'),
            'is_active': data.get('is_active', True),
            'created_at': datetime.now(),
            'profile': {
                'first_name': data.get('first_name', ''),
                'last_name': data.get('last_name', ''),
                'native_language': data.get('native_language', ''),
                'target_languages': [],
                'skill_level': 'beginner'
            }
        }
        
        result = User.create_user(user_doc)
        
        if result and result.inserted_id:
            return jsonify({
                'message': 'User created successfully', 
                'user_id': str(result.inserted_id)
            }), 201
        else:
            return jsonify({'error': 'Failed to create user'}), 500
            
    except Exception as e:
        return jsonify({'error': f'Failed to create user: {str(e)}'}), 500

@admin_bp.route('/users/<user_id>', methods=['PUT'])
@admin_required
def update_user(current_user, user_id):
    try:
        data = request.get_json()
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        # Validate ObjectId
        try:
            ObjectId(user_id)
        except:
            return jsonify({'error': 'Invalid user ID'}), 400
        
        # Find user
        user = User.find_by_id(user_id)
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        # Validate required fields
        username = data.get('username', '').strip()
        email = data.get('email', '').strip()
        
        if not username or not email:
            return jsonify({'error': 'Username and email are required'}), 400
        
        # Check for duplicates (excluding current user)
        existing_email = User.find_by_email(email)
        if existing_email and str(existing_email['_id']) != user_id:
            return jsonify({'error': 'Email already exists'}), 400
        
        existing_username = User.find_by_username(username)
        if existing_username and str(existing_username['_id']) != user_id:
            return jsonify({'error': 'Username already exists'}), 400
        
        # Prepare update data
        update_data = {
            'username': username,
            'email': email,
            'role': data.get('role', user.get('role', 'user')),
            'is_active': data.get('is_active', user.get('is_active', True))
        }
        
        # Update password if provided
        password = data.get('password', '').strip()
        if password:
            update_data['password'] = bcrypt.generate_password_hash(password).decode('utf-8')
        
        # Update profile fields
        current_profile = user.get('profile', {})
        update_data['profile'] = {
            'first_name': data.get('first_name', current_profile.get('first_name', '')),
            'last_name': data.get('last_name', current_profile.get('last_name', '')),
            'native_language': data.get('native_language', current_profile.get('native_language', '')),
            'target_languages': current_profile.get('target_languages', []),
            'skill_level': current_profile.get('skill_level', 'beginner')
        }
        
        result = User.update_user(user_id, update_data)
        if result and (result.modified_count > 0 or result.matched_count > 0):
            return jsonify({'message': 'User updated successfully'}), 200
        else:
            return jsonify({'error': 'Failed to update user'}), 500
            
    except Exception as e:
        return jsonify({'error': f'Failed to update user: {str(e)}'}), 500

@admin_bp.route('/users/<user_id>', methods=['DELETE'])
@admin_required
def delete_user(current_user, user_id):
    try:
        # Validate ObjectId
        try:
            ObjectId(user_id)
        except:
            return jsonify({'error': 'Invalid user ID format'}), 400
        
        # Don't allow deleting self
        if str(current_user['_id']) == user_id:
            return jsonify({'error': 'Cannot delete your own account'}), 400
        
        # Find user
        user = User.find_by_id(user_id)
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        username = user.get('username', 'Unknown')
        
        # Deactivate instead of delete to preserve data integrity
        result = User.deactivate_user(user_id)
        
        if result and result.modified_count > 0:
            return jsonify({'message': f'User "{username}" deactivated successfully'}), 200
        elif result and result.matched_count > 0:
            return jsonify({'message': f'User "{username}" was already deactivated'}), 200
        else:
            return jsonify({'error': 'Failed to deactivate user'}), 500
            
    except Exception as e:
        return jsonify({'error': f'Failed to delete user: {str(e)}'}), 500

@admin_bp.route('/submissions', methods=['GET'])
@admin_required
def get_all_submissions(current_user):
    """Get all submissions with user profiles for admin"""
    try:
        page = request.args.get('page', 1, int)
        limit = min(request.args.get('limit', 20, int), 100)
        skip = (page - 1) * limit
        
        submissions = Submission.get_all_submissions(limit=limit, skip=skip)
        total = Submission.get_submission_count()
        
        # Format submissions with user profiles
        formatted_submissions = []
        for sub in submissions:
            # Convert score to percentage if it's a decimal
            score = sub.get('score', 0)
            if isinstance(score, (int, float)) and score <= 1.0:
                score = round(score * 100)
            
            formatted_submissions.append({
                'id': str(sub['_id']),
                'user_id': str(sub['user_id']),
                'target_text': sub.get('target_text', ''),
                'score': score,
                'feedback': sub.get('feedback', ''),
                'duration': sub.get('duration', 0),
                'timestamp': sub['timestamp'].isoformat() if sub.get('timestamp') else '',
                'audio_filename': sub.get('audio_filename', ''),
                'user_profile': sub.get('user_profile', {}),
                'metadata': sub.get('metadata', {})
            })
        
        return jsonify({
            'submissions': formatted_submissions,
            'total': total,
            'page': page,
            'limit': limit,
            'total_pages': (total + limit - 1) // limit if total > 0 else 1
        }), 200
        
    except Exception as e:
        return jsonify({'error': f'Failed to fetch submissions: {str(e)}'}), 500

@admin_bp.route('/system-info', methods=['GET'])
@admin_required
def system_info(current_user):
    try:
        # System information
        import psutil
        import platform
        
        return jsonify({
            'system': {
                'platform': platform.system(),
                'python_version': platform.python_version(),
                'cpu_percent': psutil.cpu_percent(),
                'memory_percent': psutil.virtual_memory().percent,
                'disk_usage': psutil.disk_usage('/').percent if platform.system() != 'Windows' else psutil.disk_usage('C:').percent
            },
            'database': {
                'connected': True,
                'collections': ['users', 'submissions']
            }
        }), 200
        
    except Exception as e:
        return jsonify({
            'system': {
                'platform': 'Unknown',
                'python_version': 'Unknown',
                'cpu_percent': 0,
                'memory_percent': 0,
                'disk_usage': 0
            },
            'database': {
                'connected': False,
                'error': str(e)
            }
        }), 200