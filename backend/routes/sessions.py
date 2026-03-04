from flask import Blueprint, request, jsonify
from middleware.auth import token_required
from models.user import User
from datetime import datetime
from bson import ObjectId
import os

sessions_bp = Blueprint('sessions', __name__)

@sessions_bp.route('/save-session', methods=['POST'])
@token_required
def save_session(current_user):
    try:
        data = request.get_json()
        
        session_doc = {
            'user_id': ObjectId(current_user['_id']),
            'session_type': data.get('session_type', 'practice'),
            'transcript': data.get('transcript', ''),
            'duration': data.get('duration', 0),
            'word_count': data.get('word_count', 0),
            'filler_count': data.get('filler_count', 0),
            'words_per_minute': data.get('words_per_minute', 0),
            'filler_rate': data.get('filler_rate', 0),
            'confidence_score': data.get('confidence_score', 0),
            'clarity_score': data.get('clarity_score', 0),
            'fluency_score': data.get('fluency_score', 0),
            'sentence_count': data.get('sentence_count', 0),
            'avg_words_per_sentence': data.get('avg_words_per_sentence', 0),
            'recent_fillers': data.get('recent_fillers', []),
            'recommendations': data.get('recommendations', []),
            'presentation_duration': data.get('presentation_duration'),
            'timestamp': datetime.now()
        }
        
        # Save to database
        from extensions import mongo
        result = mongo.db.sessions.insert_one(session_doc)
        
        return jsonify({
            'message': 'Session saved successfully',
            'session_id': str(result.inserted_id)
        }), 201
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@sessions_bp.route('/user-progress', methods=['GET'])
@token_required
def get_user_progress(current_user):
    try:
        from extensions import mongo
        user_id = ObjectId(current_user['_id'])
        
        # Get all sessions for user
        sessions = list(mongo.db.sessions.find({'user_id': user_id}))
        
        if not sessions:
            return jsonify({
                'progress': {
                    'total_sessions': 0,
                    'total_presentations': 0,
                    'total_filler_words': 0,
                    'average_wpm': 0,
                    'total_duration': 0,
                    'average_clarity': 0,
                    'improvement_rate': 0
                }
            }), 200
        
        # Calculate statistics
        practice_sessions = [s for s in sessions if s.get('session_type') == 'practice']
        presentation_sessions = [s for s in sessions if s.get('session_type') == 'presentation']
        
        total_sessions = len(sessions)
        total_presentations = len(presentation_sessions)
        total_filler_words = sum(s.get('filler_count', 0) for s in sessions)
        total_duration = sum(s.get('duration', 0) for s in sessions)
        
        # Calculate averages
        avg_wpm = round(sum(s.get('words_per_minute', 0) for s in sessions) / total_sessions) if total_sessions > 0 else 0
        avg_clarity = round(sum(s.get('clarity_score', 0) for s in sessions) / total_sessions) if total_sessions > 0 else 0
        
        # Calculate improvement rate (compare first 3 vs last 3 sessions)
        improvement_rate = 0
        if total_sessions >= 6:
            first_three = sessions[:3]
            last_three = sessions[-3:]
            first_avg = sum(s.get('clarity_score', 0) for s in first_three) / 3
            last_avg = sum(s.get('clarity_score', 0) for s in last_three) / 3
            improvement_rate = round(((last_avg - first_avg) / first_avg) * 100) if first_avg > 0 else 0
        
        return jsonify({
            'progress': {
                'total_sessions': total_sessions,
                'total_presentations': total_presentations,
                'total_filler_words': total_filler_words,
                'average_wpm': avg_wpm,
                'total_duration': total_duration,
                'average_clarity': avg_clarity,
                'improvement_rate': improvement_rate
            }
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@sessions_bp.route('/history', methods=['GET'])
@token_required
def get_session_history(current_user):
    try:
        from extensions import mongo
        user_id = ObjectId(current_user['_id'])
        
        # Get sessions with pagination
        page = request.args.get('page', 1, type=int)
        limit = request.args.get('limit', 20, type=int)
        skip = (page - 1) * limit
        
        sessions = list(mongo.db.sessions.find(
            {'user_id': user_id}
        ).sort('timestamp', -1).skip(skip).limit(limit))
        
        # Format sessions for frontend
        formatted_sessions = []
        for session in sessions:
            formatted_sessions.append({
                '_id': str(session['_id']),
                'session_type': session.get('session_type', 'practice'),
                'duration': session.get('duration', 0),
                'word_count': session.get('word_count', 0),
                'words_per_minute': session.get('words_per_minute', 0),
                'filler_count': session.get('filler_count', 0),
                'filler_rate': session.get('filler_rate', 0),
                'clarity_score': session.get('clarity_score', 0),
                'fluency_score': session.get('fluency_score', 0),
                'confidence_score': session.get('confidence_score', 0),
                'timestamp': session['timestamp'].isoformat(),
                'transcript': session.get('transcript', ''),
                'recommendations': session.get('recommendations', [])
            })
        
        total = mongo.db.sessions.count_documents({'user_id': user_id})
        
        return jsonify({
            'sessions': formatted_sessions,
            'total': total,
            'page': page,
            'limit': limit,
            'total_pages': (total + limit - 1) // limit
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@sessions_bp.route('/session/<session_id>', methods=['GET'])
@token_required
def get_session_details(current_user, session_id):
    try:
        from extensions import mongo
        user_id = ObjectId(current_user['_id'])
        
        session = mongo.db.sessions.find_one({
            '_id': ObjectId(session_id),
            'user_id': user_id
        })
        
        if not session:
            return jsonify({'error': 'Session not found'}), 404
        
        session['_id'] = str(session['_id'])
        session['user_id'] = str(session['user_id'])
        session['timestamp'] = session['timestamp'].isoformat()
        
        return jsonify({'session': session}), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500