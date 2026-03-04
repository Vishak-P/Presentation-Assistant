from datetime import datetime
import numpy as np
from collections import Counter

class PresentationAnalyticsService:
    def __init__(self):
        pass
    
    def calculate_speech_metrics(self, transcript, duration, filler_positions, word_timestamps=None):
        """Calculate comprehensive speech metrics"""
        words = transcript.split()
        total_words = len(words)
        
        # Basic metrics
        words_per_minute = (total_words / duration) * 60 if duration > 0 else 0
        filler_count = len(filler_positions)
        filler_rate = (filler_count / total_words) * 100 if total_words > 0 else 0
        
        # Pace analysis
        pace_category = self.categorize_pace(words_per_minute)
        
        # Filler analysis
        filler_types = Counter([fp['word'] for fp in filler_positions])
        
        # Clarity score (inverse of filler rate)
        clarity_score = max(0, 100 - (filler_rate * 2))
        
        # Overall fluency score
        fluency_score = self.calculate_fluency_score(words_per_minute, filler_rate, clarity_score)
        
        return {
            'duration': duration,
            'total_words': total_words,
            'words_per_minute': round(words_per_minute, 1),
            'filler_count': filler_count,
            'filler_rate': round(filler_rate, 2),
            'filler_types': dict(filler_types),
            'pace_category': pace_category,
            'clarity_score': round(clarity_score, 1),
            'fluency_score': round(fluency_score, 1),
            'recommendations': self.generate_recommendations(words_per_minute, filler_rate)
        }
    
    def categorize_pace(self, wpm):
        """Categorize speaking pace"""
        if wpm < 120:
            return 'slow'
        elif wpm < 160:
            return 'normal'
        elif wpm < 200:
            return 'fast'
        else:
            return 'very_fast'
    
    def calculate_fluency_score(self, wpm, filler_rate, clarity_score):
        """Calculate overall fluency score"""
        # Optimal WPM is around 140-160
        pace_score = 100 - abs(150 - wpm) * 0.5
        pace_score = max(0, min(100, pace_score))
        
        # Combine metrics
        fluency = (pace_score * 0.4) + (clarity_score * 0.6)
        return max(0, min(100, fluency))
    
    def generate_recommendations(self, wpm, filler_rate):
        """Generate personalized recommendations"""
        recommendations = []
        
        if wpm < 120:
            recommendations.append("Try to speak a bit faster to maintain audience engagement")
        elif wpm > 180:
            recommendations.append("Consider slowing down slightly for better clarity")
        
        if filler_rate > 5:
            recommendations.append("Practice reducing filler words like 'um' and 'uh'")
        elif filler_rate > 10:
            recommendations.append("Focus on pausing instead of using filler words")
        
        if filler_rate < 2 and 120 <= wpm <= 160:
            recommendations.append("Excellent fluency! Keep up the great work")
        
        return recommendations
    
    def analyze_session_progress(self, user_sessions):
        """Analyze user's progress over multiple sessions"""
        if not user_sessions:
            return {}
        
        # Sort sessions by date
        sessions = sorted(user_sessions, key=lambda x: x.get('timestamp', datetime.now()))
        
        # Calculate trends
        wpm_trend = [s.get('words_per_minute', 0) for s in sessions]
        filler_trend = [s.get('filler_rate', 0) for s in sessions]
        fluency_trend = [s.get('fluency_score', 0) for s in sessions]
        
        return {
            'total_sessions': len(sessions),
            'average_wpm': round(np.mean(wpm_trend), 1) if wpm_trend else 0,
            'average_filler_rate': round(np.mean(filler_trend), 2) if filler_trend else 0,
            'average_fluency': round(np.mean(fluency_trend), 1) if fluency_trend else 0,
            'wpm_improvement': round(wpm_trend[-1] - wpm_trend[0], 1) if len(wpm_trend) > 1 else 0,
            'filler_improvement': round(filler_trend[0] - filler_trend[-1], 2) if len(filler_trend) > 1 else 0,
            'fluency_improvement': round(fluency_trend[-1] - fluency_trend[0], 1) if len(fluency_trend) > 1 else 0,
            'recent_sessions': sessions[-5:] if len(sessions) > 5 else sessions
        }

# Global instance
analytics_service = PresentationAnalyticsService()