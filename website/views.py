from flask import Blueprint, render_template, request, flash, jsonify, current_app, url_for, redirect
from flask_login import login_required, current_user
from .models import Note
from . import db
from werkzeug.utils import secure_filename
from .adp_processor import ADPProcessor
from . import functions as app_functions
import json
import os
from datetime import date
from urllib.parse import urlparse

views = Blueprint('views', __name__)

ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'pdf', 'txt', 'csv', 'json', 'md'}

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS


@views.route('/')
def news():
    return render_template('news.html')


@views.route('/file', methods=['GET', 'POST'])
def file():
    if request.method == 'POST':
        form_data = request.form.get('form-data')
        if form_data:
            try:
                data = json.loads(form_data)
                new_note = Note(data=json.dumps(data), user_id=current_user.id)
                db.session.add(new_note)
                db.session.commit()
                flash('Note added!', category='success')
            except json.JSONDecodeError:
                flash('Invalid form data.', category='error')
        return redirect(url_for('views.file'))
    notes = []
    for note in current_user.notes:
        try:
            data = json.loads(note.data)
            notes.append({'id': note.id, 'text': data.get('text', ''), 'drawing': data.get('drawing', '')})
        except:
            notes.append({'id': note.id, 'text': note.data, 'drawing': ''})
    return render_template(
        'file.html',
        notes=notes,
        file_menu_items=app_functions.get_file_menu_items(),
        notebooks=app_functions.get_notebook_sections(),
        show_secondary_nav=True
    )


@views.route('/notes', methods=['GET', 'POST'])
def notes():
    uploaded_file_url = None
    file_type = None
    file_text = None

    if request.method == 'POST':
        uploaded_file = request.files.get('file')

        if not uploaded_file or uploaded_file.filename == '':
            flash('Please choose a file to upload.', category='error')
        elif not allowed_file(uploaded_file.filename):
            flash('Unsupported file type.', category='error')
        else:
            filename = secure_filename(uploaded_file.filename)
            upload_folder = os.path.join(current_app.static_folder, 'uploads')
            os.makedirs(upload_folder, exist_ok=True)
            file_path = os.path.join(upload_folder, filename)
            uploaded_file.save(file_path)
            uploaded_file_url = url_for('static', filename=f'uploads/{filename}')
            file_type = filename.rsplit('.', 1)[1].lower()
            if file_type in ALLOWED_EXTENSIONS:
                file_text = app_functions.read_text_file(file_path)
            flash('File uploaded successfully.', category='success')

    return render_template(
        'notes.html',
        uploaded_file_url=uploaded_file_url,
        file_type=file_type,
        file_text=file_text,
        notes_sub_nav=app_functions.get_notes_sub_nav()
    )




@views.route('/process-adp', methods=['POST'])
def process_adp():
    data = request.get_json()
    search_words = data.get('words', '').split(',')
    search_words = [word.strip() for word in search_words if word.strip()]
    file_url = data.get('file_url', '')

    if not search_words:
        return jsonify({'error': 'No words provided'})

    if not file_url:
        return jsonify({'error': 'No file URL provided'})

    # Normalize absolute or relative URL to static file path
    parsed_url = urlparse(file_url)
    if parsed_url.scheme in ('http', 'https'):
        file_url = parsed_url.path

    if file_url.startswith('/static/uploads/'):
        filename = file_url.replace('/static/uploads/', '')
        file_path = os.path.join(current_app.static_folder, 'uploads', filename)
    else:
        return jsonify({'error': 'Invalid file URL'})

    processor = ADPProcessor()
    # You can set custom rules here if needed
    # processor.set_rules({'case_sensitive': True, 'whole_word': True})

    result = processor.process_file(file_path, search_words)
    return jsonify(result)


@views.route('/handmade', methods=['GET', 'POST'])
def handmade():
    if request.method == 'POST':
        note = request.form.get('note')

        if len(note) < 1:
            flash('Note is too short!', category='error')
        else:
            new_note = Note(data=note, user_id=current_user.id)
            db.session.add(new_note)
            db.session.commit()
            flash('Note added!', category='success')
    return render_template(
        'handmade.html',
        sections=app_functions.get_notebook_sections(),
        page_dimensions=app_functions.get_letter_page_dimensions(),
        page_directions=app_functions.get_page_insert_directions(),
        file_menu_items=app_functions.get_file_menu_items(),
        handmade_sub_nav=app_functions.get_handmade_sub_nav(),
        current_date=date.today().strftime('%B %d, %Y')
    )

@views.route('/delete-note', methods=['POST'])
def delete_note():
    note = json.loads(request.data)
    noteId = note['noteId']
    note = Note.query.get(noteId)
    if note:
        if note.user_id == current_user.id:
            db.session.delete(note)
            db.session.commit()
    return jsonify({})


@views.route('/learning')
def learning():
    return render_template ('learning.html')


@views.route('/donate')
def donate():
    return render_template('donate.html')

# make sure user is logged in to access profile, and pass username to profile.html
@views.route('/profile')
@login_required
def profile():
    return render_template('profile.html', name=current_user.username)