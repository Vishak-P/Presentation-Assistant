from datetime import datetime, timedelta
from collections import defaultdict

class PronunciationCoachService:
    
    @staticmethod
    def analyze_user_patterns(submissions):
        patterns = {
            'common_mistakes': defaultdict(int),
            'difficulty_areas': [],
            'progress_trend': 'stable',
            'skill_level': 'beginner'
        }
        
        if not submissions:
            return patterns
            
        for submission in submissions:
            text = submission.get('target_text', '').lower()
            score = submission.get('score', 0)
            
            if score < 70:
                if 'th' in text:
                    patterns['common_mistakes']['th_sounds'] += 1
                if any(r in text for r in ['r', 'right', 'red', 'around']):
                    patterns['common_mistakes']['r_sounds'] += 1
                if any(v in text for v in ['v', 'very', 'voice']):
                    patterns['common_mistakes']['v_sounds'] += 1
        
        mistake_counts = dict(patterns['common_mistakes'])
        patterns['difficulty_areas'] = sorted(mistake_counts.keys(), 
                                            key=mistake_counts.get, reverse=True)[:3]
        
        recent_scores = [s.get('score', 0) for s in submissions[-5:]]
        avg_score = sum(recent_scores) / len(recent_scores) if recent_scores else 0
        
        if avg_score >= 85:
            patterns['skill_level'] = 'advanced'
        elif avg_score >= 70:
            patterns['skill_level'] = 'intermediate'
        else:
            patterns['skill_level'] = 'beginner'
            
        if len(submissions) >= 3:
            old_avg = sum(s.get('score', 0) for s in submissions[-6:-3]) / 3
            new_avg = sum(s.get('score', 0) for s in submissions[-3:]) / 3
            if new_avg > old_avg + 5:
                patterns['progress_trend'] = 'improving'
            elif new_avg < old_avg - 5:
                patterns['progress_trend'] = 'declining'
                
        return patterns
    
    @staticmethod
    def get_personalized_exercises(patterns):
        exercises = []
        
        for mistake in patterns['difficulty_areas'][:2]:
            if mistake == 'th_sounds':
                exercises.extend([
                    {'text': 'Think about the weather', 'focus': 'TH sounds', 'difficulty': 'easy'},
                    {'text': 'Three things are better than nothing', 'focus': 'TH sounds', 'difficulty': 'medium'}
                ])
            elif mistake == 'r_sounds':
                exercises.extend([
                    {'text': 'Red roses are really beautiful', 'focus': 'R sounds', 'difficulty': 'easy'},
                    {'text': 'Around the corner runs a river', 'focus': 'R sounds', 'difficulty': 'medium'}
                ])
            elif mistake == 'v_sounds':
                exercises.extend([
                    {'text': 'Very good voice', 'focus': 'V sounds', 'difficulty': 'easy'},
                    {'text': 'Vivian visits every village', 'focus': 'V sounds', 'difficulty': 'medium'}
                ])
        
        if not exercises:
            exercises = [
                {'text': 'Hello, how are you today?', 'focus': 'General', 'difficulty': 'easy'},
                {'text': 'Practice makes perfect pronunciation', 'focus': 'General', 'difficulty': 'medium'}
            ]
            
        return exercises[:4]
    
    @staticmethod
    def get_coaching_tips(patterns, current_score):
        tips = []
        
        if patterns['progress_trend'] == 'improving':
            tips.append("🎉 Great progress! Keep practicing consistently.")
        elif patterns['progress_trend'] == 'declining':
            tips.append("💪 Focus on your weak areas. Consistency is key!")
            
        if current_score < 60:
            tips.append("🎯 Try speaking slower and focus on clear articulation.")
        elif current_score < 80:
            tips.append("📈 You're improving! Work on specific problem sounds.")
        else:
            tips.append("⭐ Excellent! Challenge yourself with longer sentences.")
            
        for mistake in patterns['difficulty_areas'][:1]:
            if mistake == 'th_sounds':
                tips.append("👅 For TH sounds: Place tongue between teeth, blow air gently.")
            elif mistake == 'r_sounds':
                tips.append("🔄 For R sounds: Curl tongue slightly, don't touch roof of mouth.")
            elif mistake == 'v_sounds':
                tips.append("💋 For V sounds: Touch lower lip with upper teeth.")
                
        return tips[:3]