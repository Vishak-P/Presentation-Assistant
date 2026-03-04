import re
import os

class FillerWordDetector:
    def __init__(self):
        self.filler_words = {'um', 'uh', 'like', 'you know', 'so', 'actually', 'basically', 'literally', 'well', 'right', 'okay', 'sort of', 'kind of'}
        

    
    def detect_fillers_in_transcript(self, transcript):
        """Detect filler words in a transcript with word-level annotations"""
        words = re.findall(r'\b\w+\b', transcript.lower())
        filler_positions = []
        
        # Enhanced rule-based detection
        for i, word in enumerate(words):
            # Direct match
            if word in self.filler_words:
                filler_positions.append({
                    'word': word,
                    'position': i,
                    'confidence': 0.95
                })
            # Pattern matching for variations
            elif re.match(r'^(um+|uh+|er+|ah+)$', word):
                filler_positions.append({
                    'word': word,
                    'position': i,
                    'confidence': 0.9
                })
        
        # Check for multi-word fillers
        text_lower = transcript.lower()
        multi_word_fillers = ['you know', 'sort of', 'kind of', 'i mean']
        for filler in multi_word_fillers:
            if filler in text_lower:
                # Find approximate position
                start_pos = len(text_lower[:text_lower.find(filler)].split())
                filler_positions.append({
                    'word': filler,
                    'position': start_pos,
                    'confidence': 0.85
                })
        
        return filler_positions
    


# Initialize global detector instance
filler_detector = FillerWordDetector()