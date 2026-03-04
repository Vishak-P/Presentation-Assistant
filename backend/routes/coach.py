from flask import Blueprint, request, jsonify
from middleware.auth import token_required
from models.submission import get_user_submissions
from services.coach_service import PronunciationCoachService

coach_bp = Blueprint('coach', __name__)

@coach_bp.route('/coach/analysis', methods=['GET'])
@token_required
def get_coach_analysis(current_user):
    try:
        submissions = get_user_submissions(current_user['id'])
        patterns = PronunciationCoachService.analyze_user_patterns(submissions)
        exercises = PronunciationCoachService.get_personalized_exercises(patterns)
        
        current_score = submissions[-1].get('score', 0) if submissions else 0
        tips = PronunciationCoachService.get_coaching_tips(patterns, current_score)
        
        return jsonify({
            'patterns': dict(patterns),
            'exercises': exercises,
            'tips': tips,
            'skill_level': patterns['skill_level'],
            'progress_trend': patterns['progress_trend']
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500