import os
import json
import re
from flask import current_app
from pdfminer.high_level import extract_text
import pytesseract
from PIL import Image

class ADPProcessor:
    def __init__(self):
        self.rules = {
            'exact_match': True,
            'case_sensitive': False,
            'whole_word': False
        }

    def set_rules(self, rules_dict):
        self.rules.update(rules_dict)

    def process_text_file(self, file_path, search_words):
        """Process text file and return highlighted content as JSON"""
        try:
            with open(file_path, 'r', encoding='utf-8-sig') as f:
                content = f.read()
        except UnicodeDecodeError:
            try:
                with open(file_path, 'r', encoding='utf-8') as f:
                    content = f.read()
            except UnicodeDecodeError:
                with open(file_path, 'r', encoding='latin-1') as f:
                    content = f.read()

        highlighted_content = self._highlight_words(content, search_words)
        return {
            'type': 'text',
            'original_content': content,
            'highlighted_content': highlighted_content,
            'found_words': self._find_word_positions(content, search_words)
        }

    def process_pdf_file(self, file_path, search_words):
        """Process PDF file and return highlighted content as JSON"""
        try:
            content = extract_text(file_path)
        except Exception as e:
            return {'error': f'Failed to extract text from PDF: {str(e)}'}

        highlighted_content = self._highlight_words(content, search_words)
        return {
            'type': 'pdf',
            'original_content': content,
            'highlighted_content': highlighted_content,
            'found_words': self._find_word_positions(content, search_words)
        }

    def process_image_file(self, file_path, search_words):
        """Process image file with OCR and return highlighted content as JSON"""
        try:
            image = Image.open(file_path)
            # Get image dimensions
            width, height = image.size
            # Extract text with bounding boxes
            data = pytesseract.image_to_data(image, output_type=pytesseract.Output.DICT)
            content = pytesseract.image_to_string(image)
        except Exception as e:
            return {'error': f'Failed to process image: {str(e)}'}

        highlighted_content = self._highlight_words(content, search_words)
        # Get bounding boxes for words
        word_boxes = self._get_word_boxes(data, search_words, width, height)

        return {
            'type': 'image',
            'original_content': content,
            'highlighted_content': highlighted_content,
            'found_words': self._find_word_positions(content, search_words),
            'word_boxes': word_boxes,
            'image_size': {'width': width, 'height': height}
        }

    def _highlight_words(self, content, search_words):
        """Highlight words in content using HTML spans"""
        highlighted = content
        for word in search_words:
            if not self.rules['case_sensitive']:
                pattern = re.compile(re.escape(word), re.IGNORECASE)
            else:
                pattern = re.compile(re.escape(word))

            if self.rules['whole_word']:
                pattern = re.compile(r'\b' + re.escape(word) + r'\b', re.IGNORECASE if not self.rules['case_sensitive'] else 0)

            highlighted = pattern.sub(f'<span class="highlight">{word}</span>', highlighted)

        return highlighted

    def _find_word_positions(self, content, search_words):
        """Find positions of words in content"""
        positions = {}
        for word in search_words:
            if not self.rules['case_sensitive']:
                matches = list(re.finditer(re.escape(word), content, re.IGNORECASE))
            else:
                matches = list(re.finditer(re.escape(word), content))

            if self.rules['whole_word']:
                if not self.rules['case_sensitive']:
                    matches = list(re.finditer(r'\b' + re.escape(word) + r'\b', content, re.IGNORECASE))
                else:
                    matches = list(re.finditer(r'\b' + re.escape(word) + r'\b', content))

            positions[word] = [{'start': m.start(), 'end': m.end()} for m in matches]

        return positions

    def _get_word_boxes(self, data, search_words, img_width, img_height):
        """Get bounding boxes for search words from OCR data"""
        boxes = {}
        n_boxes = len(data['text'])
        for word in search_words:
            word_boxes = []
            for i in range(n_boxes):
                if int(data['conf'][i]) > 60:  # Confidence threshold
                    text = data['text'][i].strip()
                    if self._matches_word(text, word):
                        x, y, w, h = data['left'][i], data['top'][i], data['width'][i], data['height'][i]
                        # Normalize coordinates (0-1)
                        word_boxes.append({
                            'x': x / img_width,
                            'y': y / img_height,
                            'width': w / img_width,
                            'height': h / img_height
                        })
            boxes[word] = word_boxes
        return boxes

    def _matches_word(self, ocr_text, search_word):
        """Check if OCR text matches search word"""
        if not self.rules['case_sensitive']:
            ocr_text = ocr_text.lower()
            search_word = search_word.lower()
        if self.rules['whole_word']:
            return ocr_text == search_word
        else:
            return search_word in ocr_text

    def process_file(self, file_path, search_words):
        """Main processing method - determines file type and processes accordingly"""
        if not os.path.exists(file_path):
            return {'error': 'File not found'}

        file_ext = os.path.splitext(file_path)[1].lower()

        if file_ext in ['.txt', '.csv', '.json', '.md']:
            return self.process_text_file(file_path, search_words)
        elif file_ext == '.pdf':
            return self.process_pdf_file(file_path, search_words)
        elif file_ext in ['.png', '.jpg', '.jpeg', '.gif']:
            return self.process_image_file(file_path, search_words)
        else:
            return {'error': 'Unsupported file type for ADP'}
        