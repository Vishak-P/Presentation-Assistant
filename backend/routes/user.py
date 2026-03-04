import os, uuid
from flask import Blueprint, request, jsonify, current_app
from middleware.auth import auth_required
from models.submission import Submission
from utils.ai_processor import ai_processor
from config import Config

user_bp = Blueprint("user", __name__)

def allowed_file(fn):
    return '.' in fn and fn.rsplit('.',1)[1].lower() in Config.ALLOWED_EXTENSIONS

@user_bp.route('/dashboard', methods=['GET'])
@auth_required
def dashboard(current_user):
    uid = str(current_user['_id'])
    subs = Submission.get_user_submissions(uid, limit=10)
    total = len(subs)
    avg = Submission.get_average_score(uid) if total > 0 else 0
    best_score = max([s.get('score', 0) for s in subs]) if subs else 0
    
    # Convert scores to percentages if they're decimals
    if avg <= 1.0:
        avg = avg * 100
    if best_score <= 1.0:
        best_score = best_score * 100
    
    for s in subs:
        s['_id'] = str(s['_id'])
        s['user_id'] = str(s['user_id'])
        s['timestamp'] = s['timestamp'].isoformat()
        # Convert score to percentage
        if s.get('score', 0) <= 1.0:
            s['score'] = round(s['score'] * 100)
    
    # Get practice analytics
    practice_analytics = {}
    try:
        from models.practice_session import PracticeSession
        practice_analytics = PracticeSession.get_user_analytics(uid)
    except Exception as e:
        print(f"[WARNING] Failed to get practice analytics: {e}")
    
    return jsonify({
        'user': {
            'id': uid,
            'username': current_user['username'],
            'email': current_user['email'],
            'login_count': current_user.get('login_count', 0),
            'last_login': current_user.get('last_login').isoformat() if current_user.get('last_login') else None,
            'created_at': current_user.get('created_at').isoformat() if current_user.get('created_at') else None,
            'stats': {
                'total_submissions': total,
                'average_score': round(avg, 2),
                'best_score': round(best_score, 2),
                'total_practice_time': practice_analytics.get('total_duration', 0),
                'practice_sessions': practice_analytics.get('practice_sessions', 0),
                'presentation_sessions': practice_analytics.get('presentation_sessions', 0),
                'total_words': practice_analytics.get('total_words', 0),
                'total_fillers': practice_analytics.get('total_fillers', 0),
                'average_wpm': practice_analytics.get('average_wpm', 0),
                'average_clarity': practice_analytics.get('average_clarity', 0)
            }
        },
        'recent_submissions': subs,
        'practice_analytics': practice_analytics,
        'improvement_rate': practice_analytics.get('improvement_rate', 0)
    }), 200

@user_bp.route('/submissions', methods=['GET'])
@auth_required
def get_user_submissions(current_user):
    """Get user's submission history"""
    try:
        user_id = str(current_user['_id'])
        page = request.args.get('page', 1, int)
        limit = min(request.args.get('limit', 20, int), 100)
        skip = (page - 1) * limit
        
        print(f"[DEBUG] Fetching submissions for user: {user_id}")
        
        submissions = Submission.get_user_submissions(user_id, limit=limit, skip=skip)
        total = Submission.get_user_submission_count(user_id)
        
        print(f"[DEBUG] Found {len(submissions)} submissions, total: {total}")
        
        # Format submissions for frontend
        formatted_submissions = []
        for sub in submissions:
            try:
                # Convert score to percentage if it's a decimal
                score = sub.get('score', 0)
                if isinstance(score, (int, float)) and score <= 1.0:
                    score = round(score * 100)
                
                formatted_submissions.append({
                    'id': str(sub['_id']),
                    'target_text': sub.get('target_text', ''),
                    'score': score,
                    'feedback': sub.get('feedback', ''),
                    'duration': sub.get('duration', 0),
                    'timestamp': sub['timestamp'].isoformat() if sub.get('timestamp') else '',
                    'audio_filename': sub.get('audio_filename', ''),
                    'user_profile': sub.get('user_profile', {}),
                    'metadata': sub.get('metadata', {})
                })
            except Exception as format_error:
                print(f"[ERROR] Failed to format submission {sub.get('_id')}: {format_error}")
                continue
        
        return jsonify({
            'submissions': formatted_submissions,
            'total': total,
            'page': page,
            'limit': limit,
            'total_pages': (total + limit - 1) // limit if total > 0 else 1
        }), 200
        
    except Exception as e:
        print(f"[ERROR] Failed to fetch user submissions: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({
            'submissions': [],
            'total': 0,
            'page': 1,
            'limit': 20,
            'total_pages': 1,
            'error': f'Failed to fetch submissions: {str(e)}'
        }), 200  # Return 200 with empty data instead of 500

@user_bp.route('/pronounce', methods=['POST'])
@auth_required
def pronounce(current_user):
    if 'audio' not in request.files:
        return jsonify({'error':'No file'}),400
    f = request.files['audio']
    if f.filename=='' or not allowed_file(f.filename):
        return jsonify({'error':'Bad file'}),400
    filename = f"{uuid.uuid4()}_{f.filename}"
    path = os.path.join(current_app.config['UPLOAD_FOLDER'],'audio',filename)
    f.save(path)
    res = ai_processor.score_pronunciation(path,request.form.get('target_text',''))
    
    # Prepare user profile data to store with submission
    user_profile = {
        'username': current_user.get('username', ''),
        'email': current_user.get('email', ''),
        'role': current_user.get('role', 'user'),
        'first_name': current_user.get('profile', {}).get('first_name', ''),
        'last_name': current_user.get('profile', {}).get('last_name', ''),
        'native_language': current_user.get('profile', {}).get('native_language', ''),
        'skill_level': current_user.get('profile', {}).get('skill_level', 'beginner'),
        'created_at': current_user.get('created_at', '').isoformat() if current_user.get('created_at') else ''
    }
    
    sub = Submission(
        str(current_user['_id']),
        request.form.get('target_text',''),
        filename,
        res['score'],
        res['feedback'],
        res.get('processing_time', 0),
        user_profile
    )
    sub.save()
    
    # Save practice session
    try:
        from models.practice_session import PracticeSession
        session = PracticeSession(
            user_id=str(current_user['_id']),
            session_type='practice',
            content={
                'target_text': request.form.get('target_text', ''),
                'audio_filename': filename
            },
            metrics={
                'score': res['score'],
                'clarity_score': res.get('clarity_score', res['score']),
                'words_per_minute': res.get('words_per_minute', 0),
                'filler_count': res.get('filler_count', 0),
                'filler_rate': res.get('filler_rate', 0),
                'word_count': len(request.form.get('target_text', '').split())
            },
            duration=res.get('processing_time', 0)
        )
        session.save()
    except Exception as e:
        print(f"[WARNING] Failed to save practice session: {e}")
    
    return jsonify(res),200