from flask import Blueprint, request, jsonify
from middleware.auth import auth_required
from models.practice_session import PracticeSession
from datetime import datetime, timezone

practice_bp = Blueprint("practice", __name__)

@practice_bp.route('/save-session', methods=['POST'])
@auth_required
def save_practice_session(current_user):
    try:
        data = request.get_json()
        user_id = str(current_user['_id'])
        
        # Create practice session
        session = PracticeSession(
            user_id=user_id,
            session_type=data.get('session_type', 'practice'),
            content=data.get('content', {}),
            metrics=data.get('metrics', {}),
            duration=data.get('duration', 0)
        )
        
        result = session.save()
        if result:
            return jsonify({
                'message': 'Session saved successfully',
                'session_id': str(result.inserted_id)
            }), 201
        else:
            return jsonify({'error': 'Failed to save session'}), 500
            
    except Exception as e:
        print(f"[ERROR] Save session failed: {e}")
        return jsonify({'error': 'Failed to save session'}), 500

@practice_bp.route('/sessions', methods=['GET'])
@auth_required
def get_user_sessions(current_user):
    try:
        user_id = str(current_user['_id'])
        session_type = request.args.get('type')
        limit = min(request.args.get('limit', 20, int), 100)
        skip = request.args.get('skip', 0, int)
        
        sessions = PracticeSession.get_user_sessions(user_id, session_type, limit, skip)
        
        formatted_sessions = []
        for session in sessions:
            formatted_sessions.append({
                'id': str(session['_id']),
                'session_type': session.get('session_type', 'practice'),
                'content': session.get('content', {}),
                'metrics': session.get('metrics', {}),
                'duration': session.get('duration', 0),
                'timestamp': session['timestamp'].isoformat(),
                'status': session.get('status', 'completed')
            })
        
        return jsonify({
            'sessions': formatted_sessions,
            'total': len(formatted_sessions)
        }), 200
        
    except Exception as e:
        print(f"[ERROR] Get sessions failed: {e}")
        return jsonify({'error': 'Failed to fetch sessions'}), 500

@practice_bp.route('/analytics', methods=['GET'])
@auth_required
def get_user_analytics(current_user):
    try:
        user_id = str(current_user['_id'])
        analytics = PracticeSession.get_user_analytics(user_id)
        
        # Calculate improvement rate
        progress_data = PracticeSession.get_progress_data(user_id, days=7)
        improvement_rate = 0
        if len(progress_data) >= 2:
            recent_avg = sum(d.get('avg_score', 0) for d in progress_data[-3:]) / min(3, len(progress_data))
            older_avg = sum(d.get('avg_score', 0) for d in progress_data[:3]) / min(3, len(progress_data))
            if older_avg > 0:
                improvement_rate = round(((recent_avg - older_avg) / older_avg) * 100, 1)
        
        return jsonify({
            'analytics': {
                'total_sessions': analytics.get('total_sessions', 0),
                'practice_sessions': analytics.get('practice_sessions', 0),
                'presentation_sessions': analytics.get('presentation_sessions', 0),
                'total_duration': analytics.get('total_duration', 0),
                'average_wpm': round(analytics.get('avg_wpm', 0), 1),
                'average_filler_rate': round(analytics.get('avg_filler_rate', 0), 1),
                'average_clarity': round(analytics.get('avg_clarity', 0), 1),
                'total_words': analytics.get('total_words', 0),
                'total_fillers': analytics.get('total_fillers', 0),
                'improvement_rate': improvement_rate
            },
            'progress_data': progress_data
        }), 200
        
    except Exception as e:
        print(f"[ERROR] Get analytics failed: {e}")
        return jsonify({'error': 'Failed to fetch analytics'}), 500