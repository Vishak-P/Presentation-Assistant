from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from datetime import datetime, timezone
from bson import ObjectId
from extensions import mongo

user_profile_bp = Blueprint('user_profile', __name__)

@user_profile_bp.route('/save-session', methods=['POST'])
@jwt_required()
def save_session():
    """Save transcription session to user profile"""
    try:
        user_id = get_jwt_identity()
        data = request.get_json()
        
        session_data = {
            'user_id': ObjectId(user_id),
            'transcript': data.get('transcript', ''),
            'duration': data.get('duration', 0),
            'word_count': data.get('word_count', 0),
            'filler_count': data.get('filler_count', 0),
            'words_per_minute': data.get('words_per_minute', 0),
            'clarity_score': data.get('clarity_score', 0),
            'fluency_score': data.get('fluency_score', 0),
            'confidence_score': data.get('confidence_score', 0),
            'filler_rate': data.get('filler_rate', 0),
            'recent_fillers': data.get('recent_fillers', []),
            'recommendations': data.get('recommendations', []),
            'timestamp': datetime.now(timezone.utc),
            'session_type': 'live_transcription'
        }
        
        result = mongo.db.speech_sessions.insert_one(session_data)
        
        return jsonify({
            'success': True,
            'session_id': str(result.inserted_id),
            'message': 'Session saved successfully'
        })
        
    except Exception as e:
        return jsonify({'error': f'Failed to save session: {str(e)}'}), 500

@user_profile_bp.route('/history', methods=['GET'])
@jwt_required()
def get_history():
    """Get user's speech session history"""
    try:
        user_id = get_jwt_identity()
        page = int(request.args.get('page', 1))
        limit = int(request.args.get('limit', 10))
        skip = (page - 1) * limit
        
        sessions = list(mongo.db.speech_sessions.find(
            {'user_id': ObjectId(user_id)},
            {'transcript': 0}  # Exclude full transcript for list view
        ).sort('timestamp', -1).skip(skip).limit(limit))
        
        # Convert ObjectId and datetime to strings
        for session in sessions:
            session['_id'] = str(session['_id'])
            session['user_id'] = str(session['user_id'])
            session['timestamp'] = session['timestamp'].isoformat()
        
        total_sessions = mongo.db.speech_sessions.count_documents({'user_id': ObjectId(user_id)})
        
        return jsonify({
            'sessions': sessions,
            'total': total_sessions,
            'page': page,
            'pages': (total_sessions + limit - 1) // limit
        })
        
    except Exception as e:
        return jsonify({'error': f'Failed to get history: {str(e)}'}), 500

@user_profile_bp.route('/session/<session_id>', methods=['GET'])
@jwt_required()
def get_session_details(session_id):
    """Get detailed session information including full transcript"""
    try:
        user_id = get_jwt_identity()
        
        session = mongo.db.speech_sessions.find_one({
            '_id': ObjectId(session_id),
            'user_id': ObjectId(user_id)
        })
        
        if not session:
            return jsonify({'error': 'Session not found'}), 404
        
        session['_id'] = str(session['_id'])
        session['user_id'] = str(session['user_id'])
        session['timestamp'] = session['timestamp'].isoformat()
        
        return jsonify({'session': session})
        
    except Exception as e:
        return jsonify({'error': f'Failed to get session: {str(e)}'}), 500

@user_profile_bp.route('/analytics', methods=['GET'])
@jwt_required()
def get_analytics():
    """Get user's speech analytics and progress"""
    try:
        user_id = get_jwt_identity()
        
        # Aggregate analytics
        pipeline = [
            {'$match': {'user_id': ObjectId(user_id)}},
            {'$group': {
                '_id': None,
                'total_sessions': {'$sum': 1},
                'total_words': {'$sum': '$word_count'},
                'total_duration': {'$sum': '$duration'},
                'avg_wpm': {'$avg': '$words_per_minute'},
                'avg_clarity': {'$avg': '$clarity_score'},
                'avg_fluency': {'$avg': '$fluency_score'},
                'avg_confidence': {'$avg': '$confidence_score'},
                'total_fillers': {'$sum': '$filler_count'},
                'avg_filler_rate': {'$avg': '$filler_rate'}
            }}
        ]
        
        result = list(mongo.db.speech_sessions.aggregate(pipeline))
        analytics = result[0] if result else {}
        
        # Get recent progress (last 10 sessions)
        recent_sessions = list(mongo.db.speech_sessions.find(
            {'user_id': ObjectId(user_id)},
            {
                'timestamp': 1, 'words_per_minute': 1, 'clarity_score': 1,
                'fluency_score': 1, 'filler_rate': 1
            }
        ).sort('timestamp', -1).limit(10))
        
        for session in recent_sessions:
            session['_id'] = str(session['_id'])
            session['timestamp'] = session['timestamp'].isoformat()
        
        return jsonify({
            'analytics': analytics,
            'recent_progress': recent_sessions
        })
        
    except Exception as e:
        return jsonify({'error': f'Failed to get analytics: {str(e)}'}), 500

@user_profile_bp.route('/delete-session/<session_id>', methods=['DELETE'])
@jwt_required()
def delete_session(session_id):
    """Delete a speech session"""
    try:
        user_id = get_jwt_identity()
        
        result = mongo.db.speech_sessions.delete_one({
            '_id': ObjectId(session_id),
            'user_id': ObjectId(user_id)
        })
        
        if result.deleted_count == 0:
            return jsonify({'error': 'Session not found'}), 404
        
        return jsonify({'success': True, 'message': 'Session deleted'})
        
    except Exception as e:
        return jsonify({'error': f'Failed to delete session: {str(e)}'}), 500