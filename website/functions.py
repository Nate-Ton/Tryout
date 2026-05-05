import json
import os
from urllib.parse import urlparse
from .adp_processor import ADPProcessor

TEXT_FILE_EXTENSIONS = {'txt', 'csv', 'json', 'md'}


def nav_display_style(show_secondary_nav=False):
    """Return the CSS display style for the secondary navigation."""
    return 'flex' if show_secondary_nav else 'none'


def delete_note_payload(note_id):
    """Create the payload that would be sent for a delete note request."""
    return {'noteId': note_id}


def set_tool(tool, current_color='#000000', current_size=2):
    """Return the editor state after selecting a drawing tool."""
    state = {
        'current_tool': tool,
        'pointer_events_canvas': 'auto',
        'pointer_events_editor': 'none',
        'stroke_style': current_color,
        'line_width': current_size,
        'composite_operation': 'source-over'
    }

    if tool == 'mouse':
        state['pointer_events_canvas'] = 'none'
        state['pointer_events_editor'] = 'auto'
    elif tool == 'highlighter':
        state['stroke_style'] = '#ffff00'
    elif tool == 'laser-pointer':
        state['stroke_style'] = '#ff0000'
    elif tool == 'fountain-pen':
        state['stroke_style'] = '#333333'
    elif tool == 'brush-pen':
        state['stroke_style'] = '#555555'
    elif tool == 'pen':
        state['stroke_style'] = '#000000'
    elif tool == 'eraser':
        state['composite_operation'] = 'destination-out'

    return state


def change_background(bg):
    """Return background CSS settings for a given page background selection."""
    if bg == 'rule-lines':
        return {
            'background_image': 'repeating-linear-gradient(0deg, transparent, transparent 24px, #ccc 24px, #ccc 25px)',
            'background_size': None
        }
    elif bg == 'grid-lines':
        return {
            'background_image': 'linear-gradient(#ccc 1px, transparent 1px), linear-gradient(90deg, #ccc 1px, transparent 1px)',
            'background_size': '25px 25px'
        }
    return {
        'background_image': 'none',
        'background_size': None
    }


def change_background_color(color):
    """Return a style dict for a background color change."""
    return {'background_color': color}


def insert_image(url):
    """Return HTML for an inserted image."""
    return f'<img src="{url}" alt="Inserted Image" />'


def insert_table():
    """Return HTML for a simple inserted table."""
    return '<table border="1"><tr><td>Cell</td><td>Cell</td></tr><tr><td>Cell</td><td>Cell</td></tr></table>'


def insert_link(url):
    """Return HTML for an inserted link."""
    return f'<a href="{url}" target="_blank">{url}</a>'


def prepare_form_data(editor_html, drawing_data_url):
    """Prepare the JSON payload for saving a note from the editor."""
    return json.dumps({
        'text': editor_html,
        'drawing': drawing_data_url
    })


def read_text_file(file_path):
    """Read a text file and return its contents."""
    if not os.path.exists(file_path):
        return None
    try:
        with open(file_path, 'r', encoding='utf-8-sig') as f:
            return f.read()
    except UnicodeDecodeError:
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                return f.read()
        except UnicodeDecodeError:
            with open(file_path, 'r', encoding='latin-1') as f:
                return f.read()


def process_adp(words_input, file_url, static_folder):
    """Process an ADP request using the ADPProcessor."""
    search_words = [word.strip() for word in words_input.split(',') if word.strip()]
    if not search_words:
        return {'error': 'No words provided'}

    parsed_url = urlparse(file_url)
    if parsed_url.scheme in ('http', 'https'):
        file_url = parsed_url.path

    if file_url.startswith('/static/uploads/'):
        filename = file_url.replace('/static/uploads/', '')
        file_path = os.path.join(static_folder, 'uploads', filename)
    else:
        return {'error': 'Invalid file URL'}

    processor = ADPProcessor()
    return processor.process_file(file_path, search_words)


def update_results_html(inputs, outputs):
    """Create HTML for ADP results from inputs and outputs."""
    input_items = ''.join(f'<li class="input-item">{item}</li>' for item in inputs)
    output_items = ''.join(f'<li>{item}</li>' for item in outputs)
    return f'<h4>Inputs:</h4><ul id="inputs-list">{input_items}</ul><h4>Outputs:</h4><ul>{output_items}</ul>'


def overlay_highlights(word_boxes, image_size):
    """Return normalized highlight boxes for an image."""
    boxes = []
    for word, word_box_list in word_boxes.items():
        for box in word_box_list:
            boxes.append({
                'word': word,
                'left': box['x'] * image_size.get('width', 1),
                'top': box['y'] * image_size.get('height', 1),
                'width': box['width'] * image_size.get('width', 1),
                'height': box['height'] * image_size.get('height', 1)
            })
    return boxes


def get_letter_page_dimensions():
    """Return the approximate pixel dimensions for a US letter page."""
    return {'width': 816, 'height': 1056, 'unit': 'px'}


def get_page_border_style():
    """Return a border style string for letter-sized pages."""
    return 'border: 1px dashed #999; background-color: #fff; box-shadow: 0 0 0 1px rgba(0,0,0,0.05);'


def get_file_menu_items():
    """Return the fixed file menu entries for the page manager."""
    return [
        {'id': 'create-notebook', 'name': '+ Notebook', 'action': 'create-notebook'},
        {'id': 'open-notebook', 'name': 'Open', 'action': 'open-notebook'},
        {'id': 'export-notebook', 'name': 'Export', 'action': 'export-notebook'}
    ]


def get_page_insert_directions():
    """Return the available directions to insert a new page."""
    return [
        {'direction': 'down', 'label': 'Add page down'},
        {'direction': 'right', 'label': 'Add page right'},
        {'direction': 'left', 'label': 'Add page left'}
    ]


def get_notebook_sections():
    """Return a sample notebook sidebar structure for navigation."""
    return [
        {'name': 'Notebook 1', 'pages': [{'id': 1, 'title': 'Page 1'}, {'id': 2, 'title': 'Page 2'}]},
        {'name': 'Notebook 2', 'pages': [{'id': 3, 'title': 'Notes'}, {'id': 4, 'title': 'Page 2'}]}
    ]








def get_handmade_sub_nav():
    """Return sub navigation items for handmade page."""
    return ['text', 'insert', 'draw']


def get_notes_sub_nav():
    """Return sub navigation items for notes page."""
    return ['file', 'paper', 'YT']
