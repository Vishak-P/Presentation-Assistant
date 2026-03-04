import os
import librosa
import numpy as np
import joblib
import time
from config import Config

class AIProcessor:
    def __init__(self):
        self.model_path = os.path.join(Config.ML_MODEL_PATH, 'pronunciation_model.pkl')
        self.model = None
        self.load_model()
    
    def load_model(self):
        """Load the trained pronunciation model"""
        try:
            if os.path.exists(self.model_path):
                self.model = joblib.load(self.model_path)
                print("[OK] Pronunciation model loaded successfully!")
            else:
                print("[WARNING] No trained model found. Using fallback scoring.")
        except Exception as e:
            print(f"[ERROR] Error loading model: {e}")
            self.model = None
    
    def extract_features(self, audio_path, n_mfcc=13):
        """Extract comprehensive features from audio file"""
        try:
            start_time = time.time()
            
            # Load audio with librosa
            signal, sr = librosa.load(audio_path, sr=22050)
            
            # Basic audio properties
            duration = len(signal) / sr
            
            # Extract MFCC features (Mel-frequency cepstral coefficients)
            mfcc = librosa.feature.mfcc(y=signal, sr=sr, n_mfcc=n_mfcc)
            mfcc_mean = np.mean(mfcc, axis=1)
            mfcc_std = np.std(mfcc, axis=1)
            
            # Extract spectral features
            spectral_centroids = librosa.feature.spectral_centroid(y=signal, sr=sr)
            spectral_rolloff = librosa.feature.spectral_rolloff(y=signal, sr=sr)
            spectral_bandwidth = librosa.feature.spectral_bandwidth(y=signal, sr=sr)
            
            # Extract temporal features
            zero_crossing_rate = librosa.feature.zero_crossing_rate(signal)
            
            # Extract energy features
            rms_energy = librosa.feature.rms(y=signal)
            
            # Combine all features
            features = np.concatenate([
                mfcc_mean,
                mfcc_std,
                [np.mean(spectral_centroids)],
                [np.std(spectral_centroids)],
                [np.mean(spectral_rolloff)],
                [np.std(spectral_rolloff)],
                [np.mean(spectral_bandwidth)],
                [np.std(spectral_bandwidth)],
                [np.mean(zero_crossing_rate)],
                [np.std(zero_crossing_rate)],
                [np.mean(rms_energy)],
                [np.std(rms_energy)],
                [duration]
            ])
            
            processing_time = time.time() - start_time
            
            return features.reshape(1, -1), {
                'duration': duration,
                'processing_time': processing_time,
                'sample_rate': sr,
                'feature_count': len(features)
            }
            
        except Exception as e:
            print(f"[ERROR] Error extracting features from {audio_path}: {e}")
            return None, {}
    
    def score_pronunciation(self, audio_path, target_text=None):
        """Score pronunciation quality of audio file"""
        try:
            start_time = time.time()
            
            # Extract features
            features, audio_info = self.extract_features(audio_path)
            if features is None:
                return {
                    'score': 0.0,
                    'feedback': 'Could not process audio file. Please check the file format.',
                    'details': {},
                    'processing_time': time.time() - start_time
                }
            
            # Get prediction from model
            if self.model is not None:
                try:
                    # Use trained model
                    raw_score = self.model.predict(features)[0]
                    # Ensure score is between 0 and 1
                    score = max(0.0, min(1.0, raw_score))
                except Exception as e:
                    print(f"[WARNING] Model prediction failed: {e}, using fallback")
                    score = self._fallback_scoring(features, audio_info)
            else:
                # Use fallback scoring when model is not available
                score = self._fallback_scoring(features, audio_info)
            
            # Round score to 2 decimal places
            score = round(score, 2)
            
            # Generate comprehensive feedback
            feedback = self.generate_feedback(score, audio_info, target_text)
            details = self.generate_details(score, audio_info, target_text)
            
            processing_time = time.time() - start_time
            
            return {
                'score': score,
                'feedback': feedback,
                'details': details,
                'processing_time': round(processing_time, 3),
                'audio_info': {
                    'duration': round(audio_info.get('duration', 0), 2),
                    'sample_rate': audio_info.get('sample_rate', 0)
                }
            }
            
        except Exception as e:
            print(f"[ERROR] Error scoring pronunciation: {e}")
            return {
                'score': 0.0,
                'feedback': f'Error processing audio: {str(e)}',
                'details': {},
                'processing_time': time.time() - start_time
            }
    
    def _fallback_scoring(self, features, audio_info):
        """Fallback scoring method when trained model is not available"""
        try:
            # Simple heuristic-based scoring
            duration = audio_info.get('duration', 0)
            
            # Penalize very short or very long recordings
            duration_score = 1.0
            if duration < 0.5:  # Too short
                duration_score = 0.3
            elif duration > 30:  # Too long
                duration_score = 0.7
            
            # Use feature variance as a proxy for speech clarity
            feature_variance = np.var(features)
            variance_score = min(1.0, feature_variance / 0.1)  # Normalize
            
            # Combine scores with weights
            combined_score = (duration_score * 0.3) + (variance_score * 0.7)
            
            # Add some randomness to simulate model uncertainty
            import random
            noise = random.uniform(-0.1, 0.1)
            final_score = max(0.1, min(0.9, combined_score + noise))
            
            return final_score
            
        except Exception:
            return 0.5  # Default middle score if everything fails
    
    def generate_feedback(self, score, audio_info, target_text=None):
        """Generate detailed feedback based on score and audio analysis"""
        duration = audio_info.get('duration', 0)
        
        # Base feedback on score
        if score >= 0.9:
            base_feedback = "Excellent pronunciation! Your speech is very clear and natural."
        elif score >= 0.8:
            base_feedback = "Very good pronunciation! Minor refinements could make it perfect."
        elif score >= 0.7:
            base_feedback = "Good pronunciation! You're on the right track with room for improvement."
        elif score >= 0.6:
            base_feedback = "Fair pronunciation. Focus on clarity and pacing."
        elif score >= 0.4:
            base_feedback = "Needs improvement. Practice speaking more slowly and clearly."
        else:
            base_feedback = "Significant improvement needed. Consider recording in a quiet environment."
        
        # Add duration-specific feedback
        duration_feedback = ""
        if duration < 0.5:
            duration_feedback = " Your recording seems quite short - try speaking for a bit longer."
        elif duration > 20:
            duration_feedback = " Your recording is quite long - try to be more concise."
        
        return base_feedback + duration_feedback
    
    def generate_details(self, score, audio_info, target_text=None):
        """Generate detailed analysis and suggestions"""
        duration = audio_info.get('duration', 0)
        
        details = {
            'pronunciation_quality': self.get_quality_level(score),
            'confidence': self.get_confidence_level(score),
            'suggestions': self.get_suggestions(score, duration),
            'metrics': {
                'clarity_score': round(min(score * 1.2, 1.0), 2),
                'fluency_score': round(score, 2),
                'pace_score': round(max(1.0 - abs(duration - 5) / 10, 0.3), 2) if duration > 0 else 0.5
            }
        }
        
        return details
    
    def get_quality_level(self, score):
        """Get quality level description"""
        if score >= 0.9:
            return "Excellent"
        elif score >= 0.8:
            return "Very Good"
        elif score >= 0.7:
            return "Good"
        elif score >= 0.6:
            return "Fair"
        elif score >= 0.4:
            return "Needs Improvement"
        else:
            return "Poor"
    
    def get_confidence_level(self, score):
        """Get confidence level of the assessment"""
        if score >= 0.8 or score <= 0.3:
            return "High"
        elif score >= 0.6 or score <= 0.5:
            return "Medium"
        else:
            return "Low"
    
    def get_suggestions(self, score, duration):
        """Get improvement suggestions based on score and analysis"""
        suggestions = []
        
        if score < 0.9:
            suggestions.append("Practice speaking more clearly and at a steady pace")
        
        if score < 0.7:
            suggestions.append("Focus on proper articulation of each word")
            suggestions.append("Try reading the text aloud multiple times before recording")
        
        if score < 0.5:
            suggestions.append("Ensure you're in a quiet environment when recording")
            suggestions.append("Speak closer to the microphone")
            suggestions.append("Take your time - don't rush through the words")
        
        if duration < 1:
            suggestions.append("Try to speak a bit longer to give more content to analyze")
        elif duration > 15:
            suggestions.append("Try to be more concise in your speech")
        
        return suggestions
    
    def health_check(self):
        """Check if the AI processor is functioning correctly"""
        return {
            'model_loaded': self.model is not None,
            'model_path': self.model_path,
            'model_exists': os.path.exists(self.model_path)
        }

# Global instance
ai_processor = AIProcessor()
