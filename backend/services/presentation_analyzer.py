import re
from typing import List, Dict, Any

class PresentationAnalyzer:
    def __init__(self):
        self.slide_patterns = [
            r'slide\s*(\d+)[:.]?\s*(.*?)(?=slide\s*\d+|$)',
            r'(\d+)\.?\s*(.*?)(?=\d+\.|$)',
            r'•\s*(.*?)(?=•|$)',
            r'-\s*(.*?)(?=-|$)'
        ]
    
    def extract_slides(self, text: str) -> List[Dict[str, Any]]:
        """Extract slide content from presentation text"""
        slides = []
        
        # Split by common slide delimiters
        slide_sections = re.split(r'(?i)slide\s*\d+|^\d+\.', text, flags=re.MULTILINE)
        
        for i, section in enumerate(slide_sections):
            if not section.strip():
                continue
                
            slide_data = self._analyze_slide_content(section.strip(), i + 1)
            if slide_data['content']:
                slides.append(slide_data)
        
        return slides
    
    def _analyze_slide_content(self, content: str, slide_num: int) -> Dict[str, Any]:
        """Analyze individual slide content"""
        lines = [line.strip() for line in content.split('\n') if line.strip()]
        
        # Extract title (usually first line or largest text)
        title = lines[0] if lines else f"Slide {slide_num}"
        
        # Extract bullet points
        bullet_points = []
        main_text = []
        
        for line in lines[1:]:
            if re.match(r'^[•\-\*]\s*', line):
                bullet_points.append(re.sub(r'^[•\-\*]\s*', '', line))
            else:
                main_text.append(line)
        
        return {
            'slide_number': slide_num,
            'title': title,
            'bullet_points': bullet_points,
            'main_text': ' '.join(main_text),
            'content': content
        }
    
    def summarize_slide(self, slide_data: Dict[str, Any]) -> str:
        """Generate concise summary for a slide"""
        title = slide_data['title']
        bullets = slide_data['bullet_points']
        main_text = slide_data['main_text']
        
        summary_parts = []
        
        # Add title context
        if title and not title.startswith('Slide'):
            summary_parts.append(f"covers {title.lower()}")
        
        # Summarize bullet points
        if bullets:
            if len(bullets) <= 2:
                summary_parts.append(f"highlighting {', '.join(bullets[:2])}")
            else:
                summary_parts.append(f"covering {len(bullets)} key points including {bullets[0]}")
        
        # Add main text if significant
        if main_text and len(main_text) > 50:
            summary_parts.append(f"discussing {main_text[:100]}...")
        
        if not summary_parts:
            summary_parts.append("contains presentation content")
        
        return f"Slide {slide_data['slide_number']}: {' '.join(summary_parts)}"
    
    def generate_presentation_summary(self, slides: List[Dict[str, Any]]) -> Dict[str, Any]:
        """Generate complete presentation summary"""
        if not slides:
            return {
                'slide_summaries': [],
                'overall_summary': 'No presentation content found.',
                'total_slides': 0,
                'key_themes': []
            }
        
        slide_summaries = [self.summarize_slide(slide) for slide in slides]
        
        # Extract key themes
        all_text = ' '.join([slide['title'] + ' ' + slide['main_text'] for slide in slides])
        key_themes = self._extract_key_themes(all_text)
        
        # Generate overall summary
        overall_summary = self._generate_overall_summary(slides, key_themes)
        
        return {
            'slide_summaries': slide_summaries,
            'overall_summary': overall_summary,
            'total_slides': len(slides),
            'key_themes': key_themes
        }
    
    def _extract_key_themes(self, text: str) -> List[str]:
        """Extract key themes from presentation text"""
        # Simple keyword extraction (can be enhanced with NLP)
        common_words = {'the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'is', 'are', 'was', 'were', 'be', 'been', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should', 'may', 'might', 'can', 'must', 'shall', 'this', 'that', 'these', 'those', 'a', 'an'}
        
        words = re.findall(r'\b[a-zA-Z]{4,}\b', text.lower())
        word_freq = {}
        
        for word in words:
            if word not in common_words:
                word_freq[word] = word_freq.get(word, 0) + 1
        
        # Return top themes
        return sorted(word_freq.keys(), key=lambda x: word_freq[x], reverse=True)[:5]
    
    def _generate_overall_summary(self, slides: List[Dict[str, Any]], themes: List[str]) -> str:
        """Generate overall presentation summary"""
        total_slides = len(slides)
        
        if not slides:
            return "No presentation content available."
        
        first_slide_title = slides[0]['title'] if slides[0]['title'] else "presentation topic"
        theme_text = f" focusing on {', '.join(themes[:3])}" if themes else ""
        
        return f"This {total_slides}-slide presentation covers {first_slide_title.lower()}{theme_text}, providing comprehensive information and key insights for the audience."