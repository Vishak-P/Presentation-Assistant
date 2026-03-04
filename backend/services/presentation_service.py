from pptx import Presentation
import nltk
from nltk.corpus import stopwords
from nltk.tokenize import sent_tokenize, word_tokenize
from collections import Counter
import os
import tempfile

# Download required NLTK data
try:
    nltk.data.find('tokenizers/punkt')
except LookupError:
    nltk.download('punkt')

try:
    nltk.data.find('corpora/stopwords')
except LookupError:
    nltk.download('stopwords')

class PresentationService:
    def __init__(self):
        self.stop_words = set(stopwords.words('english'))
    
    def extract_slide_content(self, pptx_file):
        """Extract text content from PowerPoint slides"""
        try:
            # Save uploaded file temporarily
            with tempfile.NamedTemporaryFile(delete=False, suffix='.pptx') as temp_file:
                temp_file.write(pptx_file.read())
                temp_path = temp_file.name
            
            # Load presentation
            prs = Presentation(temp_path)
            slides_content = []
            
            for i, slide in enumerate(prs.slides):
                slide_text = []
                
                # Extract text from all shapes
                for shape in slide.shapes:
                    if hasattr(shape, "text") and shape.text.strip():
                        slide_text.append(shape.text.strip())
                
                slides_content.append({
                    'slide_number': i + 1,
                    'content': slide_text,
                    'full_text': ' '.join(slide_text)
                })
            
            # Clean up temporary file
            os.unlink(temp_path)
            
            return slides_content
            
        except Exception as e:
            return {'error': str(e)}
    
    def summarize_slide_content(self, slide_content):
        """Generate summary and key points for slide content"""
        try:
            full_text = slide_content.get('full_text', '')
            
            if not full_text:
                return {
                    'summary': '',
                    'key_points': [],
                    'word_count': 0
                }
            
            # Tokenize sentences
            sentences = sent_tokenize(full_text)
            
            # Extract key words (excluding stop words)
            words = word_tokenize(full_text.lower())
            filtered_words = [word for word in words if word.isalnum() and word not in self.stop_words]
            word_freq = Counter(filtered_words)
            
            # Get top keywords
            key_points = [word for word, freq in word_freq.most_common(5)]
            
            # Simple summary (first sentence or truncated text)
            summary = sentences[0] if sentences else full_text[:100] + '...' if len(full_text) > 100 else full_text
            
            return {
                'summary': summary,
                'key_points': key_points,
                'word_count': len(words),
                'sentence_count': len(sentences)
            }
            
        except Exception as e:
            return {
                'summary': '',
                'key_points': [],
                'word_count': 0,
                'error': str(e)
            }
    
    def process_presentation(self, pptx_file):
        """Process entire presentation and return structured data"""
        slides_content = self.extract_slide_content(pptx_file)
        
        if 'error' in slides_content:
            return slides_content
        
        processed_slides = []
        
        for slide in slides_content:
            slide_summary = self.summarize_slide_content(slide)
            
            processed_slide = {
                'slide_number': slide['slide_number'],
                'content': slide['content'],
                'full_text': slide['full_text'],
                'summary': slide_summary['summary'],
                'key_points': slide_summary['key_points'],
                'word_count': slide_summary['word_count'],
                'sentence_count': slide_summary.get('sentence_count', 0)
            }
            
            processed_slides.append(processed_slide)
        
        return {
            'slides': processed_slides,
            'total_slides': len(processed_slides),
            'total_words': sum(slide['word_count'] for slide in processed_slides)
        }

# Global instance
presentation_service = PresentationService()