from flask import Blueprint, request, jsonify
from middleware.auth import auth_required
from services.presentation_analyzer import PresentationAnalyzer

presentation_summary_bp = Blueprint("presentation_summary", __name__)

@presentation_summary_bp.route('/analyze-slides', methods=['POST'])
@auth_required
def analyze_presentation_slides(current_user):
    """Analyze and summarize presentation slides"""
    try:
        data = request.get_json()
        slide_content = data.get('content', '')
        
        if not slide_content.strip():
            return jsonify({'error': 'No presentation content provided'}), 400
        
        analyzer = PresentationAnalyzer()
        slides = analyzer.extract_slides(slide_content)
        summary = analyzer.generate_presentation_summary(slides)
        
        return jsonify({
            'success': True,
            'analysis': summary,
            'slides': slides
        }), 200
        
    except Exception as e:
        print(f"[ERROR] Presentation analysis failed: {e}")
        return jsonify({'error': 'Failed to analyze presentation'}), 500

@presentation_summary_bp.route('/quick-summary', methods=['POST'])
@auth_required
def quick_presentation_summary(current_user):
    """Generate quick summary from presentation text"""
    try:
        data = request.get_json()
        content = data.get('content', '')
        
        if not content.strip():
            return jsonify({'error': 'No content provided'}), 400
        
        analyzer = PresentationAnalyzer()
        
        # Simple summary for quick analysis
        lines = [line.strip() for line in content.split('\n') if line.strip()]
        
        summary_points = []
        for i, line in enumerate(lines[:10]):  # First 10 lines
            if line and len(line) > 10:
                summary_points.append(f"Point {i+1}: {line[:100]}...")
        
        return jsonify({
            'success': True,
            'quick_summary': summary_points,
            'total_lines': len(lines)
        }), 200
        
    except Exception as e:
        print(f"[ERROR] Quick summary failed: {e}")
        return jsonify({'error': 'Failed to generate summary'}), 500