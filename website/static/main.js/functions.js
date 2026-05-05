/**
 * =====================================================================
 * KelpNote Document Automation Processing (ADP) System
 * =====================================================================
 * 
 * OVERVIEW:
 * This application implements a comprehensive ADP system with rule-based
 * document processing capabilities. The system allows users to:
 * 
 * 1. Upload documents (images, PDFs, text files)
 * 2. Select highlighting mode (Question/Answer/Multiple Choice)
 * 3. Highlight text in documents:
 *    - Blue highlighting for INPUT/QUESTION content
 *    - Green highlighting for OUTPUT/ANSWER content
 * 4. Move highlighted text to organized input/output boxes
 * 5. Search and filter through captured content
 * 6. Edit text with formatting options (bold, italic, underline, fonts)
 * 
 * WORKFLOW:
 * Step 1: User uploads a document via file upload form
 * Step 2: Document content is loaded and displayed in editable format
 * Step 3: User clicks "Question" button for input mode or "Answer" for output mode
 * Step 4: User selects text from the document (text turns blue/green)
 * Step 5: User clicks "Enter" button or presses Enter to move text to boxes
 * Step 6: Text appears in input-box (left) or output-box (right)
 * Step 7: User can search boxes using search input or delete selected items
 * 
 * TEXT FORMATTING FEATURES:
 * - Font selection (Arial, Georgia, Times New Roman, Verdana, Roboto, Google Sans)
 * - Font size adjustment (3-400px)
 * - Bold, Italic, Underline formatting with visual feedback
 * - Font color customization
 * - Text alignment (left, center, right, justify)
 * 
 * SEARCH & FILTER:
 * The search input filters both input and output boxes in real-time
 * Hidden items reappear when search term is cleared or updated
 * 
 * DELETE FUNCTIONALITY:
 * Users can click on any input or output item to select it
 * Click "Delete" button to remove selected item from its box
 * 
 * =====================================================================
 */

// JavaScript code to handle form submission and submenu interactions
document.addEventListener('DOMContentLoaded', function() {
    let currentFont = 'Arial';
    let currentFontSize = '12';
    let currentBold = false;
    let currentItalic = false;
    let currentUnderline = false;
    const editor = document.getElementById('editor');
    const canvas = document.getElementById('drawing-canvas');
    if (editor && canvas) {
        const ctx = canvas.getContext('2d');
        let isDrawing = false;
        let currentTool = 'mouse';
        let currentColor = '#000000';
        let currentSize = 2;

        function resizeCanvas() {
            canvas.width = editor.offsetWidth;
            canvas.height = editor.offsetHeight;
        }
        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);

        canvas.addEventListener('mousedown', startDrawing);
        canvas.addEventListener('mousemove', draw);
        canvas.addEventListener('mouseup', stopDrawing);
        canvas.addEventListener('mouseout', stopDrawing);

        function startDrawing(e) {
            if (currentTool === 'mouse') return;
            isDrawing = true;
            ctx.beginPath();
            ctx.moveTo(e.offsetX, e.offsetY);
        }

        function draw(e) {
            if (!isDrawing || currentTool === 'mouse') return;
            ctx.lineTo(e.offsetX, e.offsetY);
            ctx.stroke();
        }

        function stopDrawing() {
            isDrawing = false;
            ctx.beginPath();
        }

        window.setTool = function(tool) {
            currentTool = tool;
            if (tool === 'mouse') {
                canvas.style.pointerEvents = 'none';
                editor.style.pointerEvents = 'auto';
            } else {
                canvas.style.pointerEvents = 'auto';
                editor.style.pointerEvents = 'none';
                ctx.strokeStyle = currentColor;
                ctx.lineWidth = currentSize;
                ctx.lineCap = 'round';
                ctx.lineJoin = 'round';
                if (tool === 'eraser') {
                    ctx.globalCompositeOperation = 'destination-out';
                } else {
                    ctx.globalCompositeOperation = 'source-over';
                    if (tool === 'highlighter') currentColor = '#ffff00';
                    else if (tool === 'laser-pointer') currentColor = '#ff0000';
                    else if (tool === 'pen') currentColor = '#000000';
                    // etc.
                    ctx.strokeStyle = currentColor;
                }
            }
        };

        window.changeBackground = function(bg) {
            if (bg === 'rule-lines') {
                editor.style.backgroundImage = 'repeating-linear-gradient(0deg, transparent, transparent 24px, #ccc 24px, #ccc 25px)';
            } else if (bg === 'grid-lines') {
                editor.style.backgroundImage = 'linear-gradient(#ccc 1px, transparent 1px), linear-gradient(90deg, #ccc 1px, transparent 1px)';
                editor.style.backgroundSize = '25px 25px';
            } else {
                editor.style.backgroundImage = 'none';
            }
        };

        window.changeBackgroundColor = function(color) {
            editor.style.backgroundColor = color;
        };

        window.insertImage = function() {
            const url = prompt('Enter image URL');
            if (url) document.execCommand('insertImage', false, url);
        };

        window.insertTable = function() {
            const html = '<table border="1"><tr><td>Cell</td><td>Cell</td></tr><tr><td>Cell</td><td>Cell</td></tr></table>';
            document.execCommand('insertHTML', false, html);
        };

        window.insertLink = function() {
            const url = prompt('Enter URL');
            if (url) document.execCommand('createLink', false, url);
        };

        const form = document.querySelector('form[action="/file"]');
        if (form) {
            form.addEventListener('submit', function(e) {
                const formDataInput = document.getElementById('form-data');
                if (formDataInput) {
                    formDataInput.value = JSON.stringify({
                        text: editor.innerHTML,
                        drawing: canvas.toDataURL()
                    });
                }
            });
        }
    }

    // Secondary navigation functionality
    const subNavBtns = document.querySelectorAll('.sub-nav-btns a');
    function getEditableTarget() {
        return document.activeElement.closest('.container-body, .floating-container, .note-canvas, .note-title, .note-date') || document.querySelector('.container-body, .note-canvas');
    }

    function execCanvasCommand(command, value = null) {
        const target = getEditableTarget();
        if (!target) return;
        target.focus();
        document.execCommand('styleWithCSS', false, true);
        document.execCommand(command, false, value);
    }

    function insertCanvasHtml(html) {
        const target = getEditableTarget();
        if (!target) return;
        target.focus();
        document.execCommand('insertHTML', false, html);
    }

    function toggleCanvasBackground() {
        const canvas = document.querySelector('.note-canvas');
        if (!canvas) return;
        canvas.classList.toggle('note-canvas-muted');
    }

    function appendNewPageSection() {
        const contentArea = document.querySelector('.handmade-content');
        if (!contentArea) return;
        const newSection = document.createElement('div');
        newSection.className = 'note-canvas';
        newSection.contentEditable = 'true';
        newSection.innerHTML = '<p>New page section. Start typing here...</p>';
        contentArea.appendChild(newSection);
        newSection.scrollIntoView({ behavior: 'smooth' });
    }

    const secondaryNav = document.getElementById('secondary-nav');
    const submenuItems = document.querySelectorAll('#secondary-nav .submenu-list li a');

    subNavBtns.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            const id = this.id;
            const submenu = document.getElementById(id + '-submenu');
            if (submenu) {
                document.querySelectorAll('.submenu-list').forEach(list => {
                    list.style.display = 'none';
                });
                submenu.style.display = 'flex';
                if (secondaryNav) {
                    secondaryNav.style.display = 'flex';
                }
            }
        });
    });

    submenuItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const action = this.id;
            const event = e;
            switch (action) {
                case 'bold': {
                    // Apply bold formatting to selected text or focused element
                    execCanvasCommand('bold');
                    // Toggle visual active state of the button
                    this.classList.toggle('active');
                    break;
                }
                case 'italic': {
                    // Apply italic formatting to selected text or focused element
                    execCanvasCommand('italic');
                    // Toggle visual active state of the button
                    this.classList.toggle('active');
                    break;
                }
                case 'underline': {
                    // Apply underline formatting to selected text or focused element
                    execCanvasCommand('underline');
                    // Toggle visual active state of the button
                    this.classList.toggle('active');
                    break;
                }
                case 'font': {
                    // Open font selector dropdown for the floating container
                    createFontSelector();
                    break;
                }
                case 'font-size': {
                    // Open font size control for the floating container
                    createFontSizeControl();
                    break;
                }
                case 'minus': {
                    // Decrease font size
                    const selectMinus = document.getElementById('fontsizeSelector');
                    if (selectMinus && selectMinus.selectedIndex > 0) {
                        selectMinus.selectedIndex--;
                        changeFontsize();
                    }
                    break;
                }
                case 'plus': {
                    // Increase font size
                    const selectPlus = document.getElementById('fontsizeSelector');
                    if (selectPlus && selectPlus.selectedIndex < selectPlus.options.length - 1) {
                        selectPlus.selectedIndex++;
                        changeFontsize();
                    }
                    break;
                }
                case 'font-color': {
                    // Prompt user for color and apply to selected text
                    const color = prompt('Enter font color (name or hex):', '#000000');
                    if (color) execCanvasCommand('foreColor', color);
                    break;
                }
                case 'list': {
                    // Insert unordered list
                    execCanvasCommand('insertUnorderedList');
                    break;
                }
                case 'alignment': {
                    // Prompt user for text alignment and apply
                    const alignment = prompt('Choose alignment: left, center, right, justify', 'left');
                    if (alignment && ['left', 'center', 'right', 'justify'].includes(alignment.toLowerCase())) {
                        const cmd = alignment.toLowerCase() === 'justify' ? 'justifyFull' : 'justify' + alignment.toLowerCase();
                        execCanvasCommand(cmd);
                    }
                    break;
                }
                case 'equation': {
                    // Insert equation placeholder
                    insertCanvasHtml('<span class="equation-placeholder">⎡ equation ⎤</span>');
                    break;
                }
                case 'image': {
                    // Prompt for image URL and insert
                    const url = prompt('Enter image URL:');
                    if (url) execCanvasCommand('insertImage', url);
                    break;
                }
                case 'file-viewer': {
                    // Insert file viewer placeholder
                    insertCanvasHtml('<div class="inserted-file-viewer">[File viewer placeholder]</div>');
                    break;
                }
                case 'table': {
                    // Insert table with 2x2 cells
                    insertCanvasHtml('<table class="inserted-table" border="1"><tr><td>Cell</td><td>Cell</td></tr><tr><td>Cell</td><td>Cell</td></tr></table>');
                    break;
                }
                case 'chart': {
                    // Insert chart placeholder
                    insertCanvasHtml('<div class="inserted-chart">[Chart placeholder]</div>');
                    break;
                }
                case 'reference': {
                    // Insert reference/blockquote placeholder
                    insertCanvasHtml('<blockquote class="inserted-reference">Reference text...</blockquote>');
                    break;
                }
                case 'link': {
                    // Prompt for URL and link text, then insert
                    const url = prompt('Enter link URL:');
                    const text = prompt('Enter link text:', url);
                    if (url && text) insertCanvasHtml(`<a href="${url}" target="_blank">${text}</a>`);
                    break;
                }
                case 'add-page': {
                    // Add a new page section to the handmade content
                    appendNewPageSection();
                    break;
                }
                case 'background': {
                    // Toggle background style for the canvas
                    toggleCanvasBackground();
                    break;
                }
                case 'mouse': {
                    // Activate mouse/selection mode (informational alert)
                    alert('Mouse mode is active. Use the canvas to select and edit content.');
                    break;
                }
                case 'draw-tools': {
                    // Draw tools not available on text canvas (informational alert)
                    alert('Draw tools are not available on the text canvas yet.');
                    break;
                }
                case 'insert-space': {
                    // Insert a space/paragraph
                    insertCanvasHtml('<p>&nbsp;</p>');
                    break;
                }
                case 'question':
                case 'answer':
                case 'mult-choice':
                case 'audio':
                case 'hint': {
                    // Insert placeholder for ADP modes (these are handled by setMode function)
                    insertCanvasHtml(`<p>[${action.replace('-', ' ')} placeholder]</p>`);
                    break;
                }
                default:
                    break;
            }
        });
    });


    // OneNote-style free-form canvas editing
    const onenoteCanvas = document.getElementById('onenote-canvas');
    if (onenoteCanvas) {
        let selectedContainer = null;

        onenoteCanvas.addEventListener('click', function(e) {
            // If clicking on title/date or an existing container, don't create a new one
            if (e.target.closest('.note-title, .note-date, .floating-container')) {
                if (e.target.closest('.floating-container')) {
                    selectedContainer = e.target.closest('.floating-container');
                }
                return;
            }

            // Don't create container if clicking on secondary nav or submenu
            if (e.target.closest('#secondary-nav') || e.target.closest('.submenu-list')) {
                return;
            }

            // Create new floating container at click position
            const rect = onenoteCanvas.getBoundingClientRect();
            const canvasRect = onenoteCanvas.getBoundingClientRect();
            const x = e.clientX - canvasRect.left;
            const y = e.clientY - canvasRect.top;

            const container = document.createElement('span');
            container.className = 'floating-container focused';
            container.tabIndex = 0;
            container.style.left = x + 'px';
            container.style.top = y + 'px';
            container.innerHTML = '<span class="drag-tooltip">Drag to move</span><span class="container-body" contenteditable="true"></span>';

            onenoteCanvas.appendChild(container);
            const body = container.querySelector('.container-body');
            body.focus();

            // Set current font and size
            const fontSelector = document.getElementById('fontSelector');
            const fontsizeSelector = document.getElementById('fontsizeSelector');
            body.style.fontFamily = fontSelector.value;
            body.style.fontSize = fontsizeSelector.value + 'px';

            // Make container draggable and auto-delete if empty
            makeContainerDraggable(container);

            container.addEventListener('focusin', function() {
                container.classList.add('focused');
            });

            container.addEventListener('focusout', function() {
                setTimeout(() => {
                    if (!container.contains(document.activeElement) && body.textContent.trim() === '') {
                        container.remove();
                    }
                    container.classList.remove('focused');
                }, 10);
            });
        });

        // Make existing containers draggable
        document.querySelectorAll('.floating-container:not(.onenote-header)').forEach(makeContainerDraggable);

        function makeContainerDraggable(container) {
            let isDragging = false;
            let offsetX = 0;
            let offsetY = 0;

            container.addEventListener('mousedown', function(e) {
                // Prevent drag while editing text
                if (window.getSelection().toString()) return;

                isDragging = true;
                const rect = container.getBoundingClientRect();
                const canvasRect = onenoteCanvas.getBoundingClientRect();
                offsetX = e.clientX - rect.left;
                offsetY = e.clientY - rect.top;
                container.style.cursor = 'grabbing';
            });

            document.addEventListener('mousemove', function(e) {
                if (!isDragging) return;

                const canvasRect = onenoteCanvas.getBoundingClientRect();
                const x = e.clientX - canvasRect.left - offsetX;
                const y = e.clientY - canvasRect.top - offsetY;

                container.style.left = Math.max(0, x) + 'px';
                container.style.top = Math.max(0, y) + 'px';
            });

            document.addEventListener('mouseup', function() {
                if (isDragging) {
                    isDragging = false;
                    container.style.cursor = 'text';
                }
            });

            container.addEventListener('keydown', function(e) {
                // Delete container with Delete key when nothing is selected
                if (e.key === 'Delete' && !window.getSelection().toString()) {
                    container.remove();
                }
                // Deselect on Escape
                if (e.key === 'Escape') {
                    container.blur();
                    selectedContainer = null;
                }
            });
        }
    }

    // =====================================================================
    // ADP Mode Selection Handlers
    // When user clicks question button, set mode to 'input' for blue highlighting
    // When user clicks answer or multiple choice, set mode to 'output' for green highlighting
    // =====================================================================
    const questionBtn = document.getElementById('question');
    if (questionBtn) {
        questionBtn.addEventListener('click', (e) => {
            e.preventDefault();
            // Toggle input mode on/off
            currentMode = currentMode === 'input' ? null : 'input';
            setMode(currentMode);
        });
    }

    const answerBtn = document.getElementById('answer');
    if (answerBtn) {
        answerBtn.addEventListener('click', (e) => {
            e.preventDefault();
            // Toggle output mode on/off
            currentMode = currentMode === 'output' ? null : 'output';
            setMode(currentMode);
        });
    }

    const multChoiceBtn = document.getElementById('mult-choice');
    if (multChoiceBtn) {
        multChoiceBtn.addEventListener('click', (e) => {
            e.preventDefault();
            // Toggle output mode on/off (same as answer button)
            currentMode = currentMode === 'output' ? null : 'output';
            setMode(currentMode);
        });
    }

    // Modal close
    const modal = document.getElementById('outputs-modal');
    const closeBtn = document.querySelector('.close');
    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            modal.style.display = 'none';
        });
    }
    if (modal) {
        window.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.style.display = 'none';
            }
        });
    }

    const processBtn = document.getElementById('process-adp-btn');
    if (processBtn) {
        processBtn.addEventListener('click', processADP);
    }
    loadTextFilePreview();
});

// =====================================================================
// ADP (Document Automation Processing) System with Rule-Based Highlighting
// =====================================================================
// This system allows users to highlight text from documents using different modes
// (input/output) and automatically move them to corresponding boxes for processing.
// =====================================================================

let currentMode = null; // Tracks the current highlighting mode: 'input' (blue) or 'output' (green)
let adpInputs = []; // Array to store all input items added by user
let adpOutputs = []; // Array to store all output items added by user

// Function to set the highlighting mode and update UI feedback
function setMode(mode) {
  currentMode = mode;
  // Change cursor to indicate highlighting mode is active
  document.body.style.cursor = currentMode ? "crosshair" : "default";
  
  // Visual feedback: highlight the active button
  const questionBtn = document.getElementById('question');
  const answerBtn = document.getElementById('answer');
  const multChoiceBtn = document.getElementById('mult-choice');
  
  if (questionBtn) questionBtn.classList.toggle('adp-active', mode === 'input');
  if (answerBtn) answerBtn.classList.toggle('adp-active', mode === 'output');
  if (multChoiceBtn) multChoiceBtn.classList.toggle('adp-active', mode === 'output');
}

// Function to add a new input box to the input container
function addInputBox(text) {
  const inputBox = document.getElementById('input-box');
  if (!inputBox) return;
  
  const li = document.createElement('li');
  li.textContent = text;
  li.dataset.type = 'input';
  li.dataset.text = text;
  
  // Allow user to click and select the box
  li.addEventListener('click', function() {
    document.querySelectorAll('#card-content-container li').forEach(item => {
      item.classList.remove('selected');
    });
    this.classList.add('selected');
  });
  
  inputBox.appendChild(li);
  adpInputs.push(text);
}

// Function to add a new output box to the output container
function addOutputBox(text) {
  const outputBox = document.getElementById('output-box');
  if (!outputBox) return;
  
  const li = document.createElement('li');
  li.textContent = text;
  li.dataset.type = 'output';
  li.dataset.text = text;
  
  // Allow user to click and select the box
  li.addEventListener('click', function() {
    document.querySelectorAll('#card-content-container li').forEach(item => {
      item.classList.remove('selected');
    });
    this.classList.add('selected');
  });
  
  outputBox.appendChild(li);
  adpOutputs.push(text);
}

// Function to delete selected input or output box
function deleteSelectedBox() {
  const selectedBox = document.querySelector('#card-content-container li.selected');
  if (selectedBox) {
    const type = selectedBox.dataset.type;
    const text = selectedBox.dataset.text;
    
    // Remove from corresponding array
    if (type === 'input') {
      adpInputs = adpInputs.filter(item => item !== text);
    } else {
      adpOutputs = adpOutputs.filter(item => item !== text);
    }
    
    // Remove the DOM element
    selectedBox.remove();
  }
}

// Function to close the output popup
function closePopup() { 
  const popup = document.getElementById('output-popup');
  if (popup) popup.style.display = 'none'; 
}

// Initialize ADP event listeners when document is ready
document.addEventListener('DOMContentLoaded', function() {
  // =====================================================================
  // SEARCH FUNCTIONALITY FOR INPUT AND OUTPUT BOXES
  // Allows users to filter visible boxes by search text
  // =====================================================================
  const searchInput = document.getElementById('search-input');
  if (searchInput) {
    searchInput.addEventListener('input', function(e) {
      const searchTerm = e.target.value.toLowerCase();
      const allBoxes = document.querySelectorAll('#card-content-container li');
      
      // Show/hide boxes based on search term matching
      allBoxes.forEach(box => {
        const text = box.textContent.toLowerCase();
        if (text.includes(searchTerm)) {
          box.style.display = 'flex';
        } else {
          box.style.display = 'none';
        }
      });
    });
  }
  
  // Get reference to file text content for highlighting
  const fileTextContent = document.getElementById('file-text-content');
  
  if (fileTextContent) {
    // Handle text selection and highlighting based on current mode
    fileTextContent.addEventListener('mouseup', function() {
      const selection = window.getSelection();
      const selectedText = selection.toString().trim();
      
      // Only proceed if text is selected and a mode is active
      if (selectedText && currentMode) {
        try {
          // Get the range of selected text
          const range = selection.getRangeAt(0);
          const span = document.createElement('span');
          
          // Apply color based on mode
          if (currentMode === 'input') {
            span.style.color = '#0066cc'; // Dark blue text for input
            span.style.fontWeight = 'bold';
            span.className = 'highlight-input';
          } else if (currentMode === 'output') {
            span.style.color = '#006633'; // Dark green text for output
            span.style.fontWeight = 'bold';
            span.className = 'highlight-output';
          }
          
          // Wrap the selected text with the span
          range.surroundContents(span);
          
          // Store the text temporarily for enter key handling
          fileTextContent.dataset.lastHighlighted = selectedText;
          fileTextContent.dataset.lastHighlightMode = currentMode;
        } catch (error) {
          console.log('Selection wrapping limitation - this is normal for complex selections');
        }
      }
    });
  }
  
  // Get reference to enter button
  const enterBtn = document.getElementById('enter-btn');
  if (enterBtn) {
    enterBtn.addEventListener('click', function() {
      const fileTextContent = document.getElementById('file-text-content');
      if (!fileTextContent) return;
      
      const selectedText = fileTextContent.dataset.lastHighlighted;
      const mode = fileTextContent.dataset.lastHighlightMode;
      
      if (selectedText && mode) {
        if (mode === 'input') {
          addInputBox(selectedText);
        } else if (mode === 'output') {
          addOutputBox(selectedText);
        }
        
        // Clear the temporary storage
        fileTextContent.dataset.lastHighlighted = '';
        fileTextContent.dataset.lastHighlightMode = '';
      }
    });
  }
  
  // Get reference to delete button
  const deleteBtn = document.getElementById('delete-btn');
  if (deleteBtn) {
    deleteBtn.addEventListener('click', deleteSelectedBox);
  }
  
  // Handle enter key on the file text content
  if (fileTextContent) {
    fileTextContent.addEventListener('keydown', function(e) {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        const selectedText = fileTextContent.dataset.lastHighlighted;
        const mode = fileTextContent.dataset.lastHighlightMode;
        
        if (selectedText && mode) {
          if (mode === 'input') {
            addInputBox(selectedText);
          } else if (mode === 'output') {
            addOutputBox(selectedText);
          }
          
          fileTextContent.dataset.lastHighlighted = '';
          fileTextContent.dataset.lastHighlightMode = '';
        }
      }
    });
  }
});



// Font selector and font size control implementations
// NOTE: Removed changeSelectedTextStyle() function as it used Google Apps Script API
// which is not available in web-based notes app. Font changes are now handled via
// execCanvasCommand() and document.execCommand() for contentEditable elements.
function createFontSelector() {
    let existingSelector = document.getElementById('font-selector');
    if (existingSelector) {
        existingSelector.remove();
    }
    
    const selector = document.createElement('div');
    selector.id = 'font-selector';
    selector.className = 'font-selector visible';
    
    const fonts = ['Arial', 'Georgia', 'Times New Roman', 'Verdana', 'Roboto', 'Google Sans'];
    const fontMap = {
        'Arial': 'Arial, sans-serif',
        'Georgia': 'Georgia, serif',
        'Times New Roman': '"Times New Roman", Times, serif',
        'Verdana': 'Verdana, sans-serif',
        'Roboto': '"Roboto", sans-serif',
        'Google Sans': '"Google Sans", sans-serif'
    };
    
    fonts.forEach(font => {
        const option = document.createElement('div');
        option.className = 'font-option';
        option.textContent = font;
        option.style.fontFamily = fontMap[font];
        option.style.fontSize = '12px';
        
        option.addEventListener('click', function() {
            const target = getEditableTarget();
            if (target) {
                target.style.fontFamily = fontMap[font];
            }
            // Update the Font button text to show selected font
            document.getElementById('font').textContent = font;
            selector.remove();
        });
        
        selector.appendChild(option);
    });
    
    document.body.appendChild(selector);
    
    const closeFontSelector = function(e) {
        if (selector && !selector.contains(e.target) && e.target.id !== 'font') {
            selector.remove();
            document.removeEventListener('click', closeFontSelector);
        }
    };
    
    setTimeout(() => document.addEventListener('click', closeFontSelector), 50);
    return selector;
}

function createFontSizeControl() {
    let existingControl = document.getElementById('font-size-control');
    if (existingControl) {
        existingControl.remove();
    }
    
    const control = document.createElement('div');
    control.id = 'font-size-control';
    control.className = 'font-size-control visible';
    control.dataset.currentSize = '(default) 12pt';
    
    // Minus button
    const minusBtn = document.createElement('button');
    minusBtn.className = 'font-size-btn';
    minusBtn.textContent = '−';
    minusBtn.type = 'button';
    
    // Size input
    const sizeInput = document.createElement('input');
    sizeInput.type = 'number';
    sizeInput.className = 'font-size-display';
    sizeInput.value = control.dataset.currentSize;
    sizeInput.min = '3';
    sizeInput.max = '400';
    sizeInput.style.width = '60px';
    sizeInput.style.textAlign = 'center';
    sizeInput.style.fontWeight = '600';
    sizeInput.style.border = '1px solid #ddd';
    sizeInput.style.borderRadius = '4px';
    sizeInput.style.padding = '6px';
    sizeInput.style.background = '#fafafa';
    
    sizeInput.addEventListener('input', function() {
        const newSize = parseInt(this.value);
        if (newSize >= 3 && newSize <= 400) {
            control.dataset.currentSize = newSize;
            const target = getEditableTarget();
            if (target) {
                target.style.fontSize = newSize + 'px';
            }
        }
    });
    
    // Plus button
    const plusBtn = document.createElement('button');
    plusBtn.className = 'font-size-btn';
    plusBtn.textContent = '+';
    plusBtn.type = 'button';
    
    // Dropdown for sizes (preset options)
    const sizeDropdown = document.createElement('div');
    sizeDropdown.className = 'font-size-dropdown';
    sizeDropdown.style.display = 'none';
    sizeDropdown.style.position = 'absolute';
    sizeDropdown.style.background = 'white';
    sizeDropdown.style.border = '1px solid #ccc';
    sizeDropdown.style.borderRadius = '4px';
    sizeDropdown.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
    sizeDropdown.style.zIndex = '1000';
    sizeDropdown.style.padding = '8px 0';
    sizeDropdown.style.minWidth = '60px';
    
    const presetSizes = [8, 9, 10, 11, 12, 14, 16, 18, 20, 22, 24, 26, 28, 36, 48, 72];
    
    presetSizes.forEach(size => {
        const option = document.createElement('div');
        option.className = 'font-size-option';
        option.textContent = size;
        option.style.padding = '6px 12px';
        option.style.cursor = 'pointer';
        option.style.fontSize = '12px';
        
        option.addEventListener('click', function() {
            const newSize = size;
            sizeInput.value = newSize;
            control.dataset.currentSize = newSize;
            const target = getEditableTarget();
            if (target) target.style.fontSize = newSize + 'px';
            sizeDropdown.style.display = 'none';
        });
        
        option.addEventListener('mouseover', function() {
            option.style.backgroundColor = '#f0f0f0';
        });
        
        option.addEventListener('mouseout', function() {
            option.style.backgroundColor = '';
        });
        
        sizeDropdown.appendChild(option);
    });
    
    // Show dropdown when clicking size input
    sizeInput.addEventListener('click', function() {
        sizeDropdown.style.display = sizeDropdown.style.display === 'none' ? 'block' : 'none';
    });
    
    minusBtn.addEventListener('click', function() {
        let currentSize = parseInt(sizeInput.value);
        if (currentSize > 3) {
            currentSize -= 1;
            sizeInput.value = currentSize;
            control.dataset.currentSize = currentSize;
            const target = getEditableTarget();
            if (target) target.style.fontSize = currentSize + 'px';
        }
    });
    
    plusBtn.addEventListener('click', function() {
        let currentSize = parseInt(sizeInput.value);
        if (currentSize < 400) {
            currentSize += 1;
            sizeInput.value = currentSize;
            control.dataset.currentSize = currentSize;
            const target = getEditableTarget();
            if (target) target.style.fontSize = currentSize + 'px';
        }
    });
    
    control.appendChild(minusBtn);
    control.appendChild(sizeInput);
    control.appendChild(plusBtn);
    control.appendChild(sizeDropdown);
    document.body.appendChild(control);
    
    const closeFontSizeControl = function(e) {
        if (control && !control.contains(e.target) && e.target.id !== 'font-size') {
            control.remove();
            document.removeEventListener('click', closeFontSizeControl);
        }
    };
    
    setTimeout(() => document.addEventListener('click', closeFontSizeControl), 50);
    return control;
}


// =====================================================================
// FILE PREVIEW AND LOADING
// =====================================================================

function loadTextFilePreview() {
    const fileTextContainer = document.getElementById('file-text-container');
    if (!fileTextContainer) return;

    const fileUrl = fileTextContainer.dataset.fileUrl;
    if (!fileUrl) return;

    fetch(fileUrl)
        .then(response => response.text())
        .then(text => {
            const fileTextContent = document.getElementById('file-text-content');
            if (fileTextContent) {
                fileTextContent.textContent = text;
                // Make content editable so users can select and highlight text
                fileTextContent.contentEditable = true;
            }
        })
        .catch(error => {
            console.error('Failed to load file text preview:', error);
            const fileTextContent = document.getElementById('file-text-content');
            if (fileTextContent) {
                fileTextContent.textContent = 'Unable to load file content.';
            }
        });
}

function processADP() {
    const wordsInput = document.getElementById('adp-words').value;
    const fileViewer = document.querySelector('.file-viewer');
    const fileImg = fileViewer.querySelector('img');
    const fileIframe = fileViewer.querySelector('iframe');
    const fileLink = fileViewer.querySelector('.file-link a');

    const normalizeUrl = (url) => {
        try {
            return new URL(url, window.location.origin).pathname;
        } catch (e) {
            return url;
        }
    };

    let fileUrl = '';
    if (fileImg) {
        fileUrl = normalizeUrl(fileImg.src);
    } else if (fileIframe) {
        fileUrl = normalizeUrl(fileIframe.src);
    } else if (fileLink) {
        fileUrl = normalizeUrl(fileLink.href);
    }

    if (!fileUrl) {
        alert('Please upload a file first.');
        return;
    }

    if (!wordsInput.trim()) {
        alert('Please enter words to search.');
        return;
    }

    fetch('/process-adp', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            words: wordsInput,
            file_url: fileUrl
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.error) {
            alert('Error: ' + data.error);
            return;
        }

        const resultsDiv = document.getElementById('adp-results');
        const highlightedDiv = document.getElementById('highlighted-content');

        if (data.type === 'text') {
            const fileTextContent = document.getElementById('file-text-content');
            if (fileTextContent) {
                fileTextContent.innerHTML = data.highlighted_content.replace(/\n/g, '<br>');
            }
            highlightedDiv.innerHTML = data.highlighted_content.replace(/\n/g, '<br>');
            resultsDiv.style.display = 'block';
        } else if (data.type === 'pdf') {
            highlightedDiv.innerHTML = data.highlighted_content.replace(/\n/g, '<br>');
            resultsDiv.style.display = 'block';
        } else if (data.type === 'image') {
            // For images, show highlighted text and overlay highlights on the image
            highlightedDiv.innerHTML = data.highlighted_content.replace(/\n/g, '<br>');
            resultsDiv.style.display = 'block';
            overlayHighlightsOnImage(data.word_boxes, data.image_size);
        } else {
            alert('ADP processing for this file type is not yet implemented.');
        }
    })
    .catch(error => {
        console.error('Error:', error);
        alert('An error occurred while processing ADP.');
    });
}

function overlayHighlightsOnImage(wordBoxes, imageSize) {
    const fileViewer = document.querySelector('.file-viewer');
    const img = fileViewer.querySelector('img');
    if (!img) return;

    // Remove existing overlays
    const existingOverlays = fileViewer.querySelectorAll('.highlight-overlay');
    existingOverlays.forEach(overlay => overlay.remove());

    // Create overlay container
    const overlayContainer = document.createElement('div');
    overlayContainer.className = 'highlight-overlay-container';
    overlayContainer.style.position = 'absolute';
    overlayContainer.style.top = '0';
    overlayContainer.style.left = '0';
    overlayContainer.style.width = '100%';
    overlayContainer.style.height = '100%';
    overlayContainer.style.pointerEvents = 'none';

    // Position relative to img
    const imgRect = img.getBoundingClientRect();
    overlayContainer.style.width = imgRect.width + 'px';
    overlayContainer.style.height = imgRect.height + 'px';

    // Add highlights
    for (const word in wordBoxes) {
        wordBoxes[word].forEach(box => {
            const highlight = document.createElement('div');
            highlight.className = 'highlight-overlay';
            highlight.style.position = 'absolute';
            highlight.style.left = (box.x * 100) + '%';
            highlight.style.top = (box.y * 100) + '%';
            highlight.style.width = (box.width * 100) + '%';
            highlight.style.height = (box.height * 100) + '%';
            highlight.style.backgroundColor = 'rgba(255, 255, 0, 0.5)';
            highlight.style.border = '1px solid yellow';
            overlayContainer.appendChild(highlight);
        });
    }

    // Position the container over the image
    fileViewer.style.position = 'relative';
    fileViewer.appendChild(overlayContainer);
}


function updateResults() {
    const resultsDiv = document.getElementById('adp-results');
    if (!resultsDiv) return;
    const contentDiv = resultsDiv.querySelector('.container-fluid');
    if (!contentDiv) return;
    let html = '<h4>Inputs:</h4><ul id="inputs-list">';
    inputs.forEach(input => {
        html += `<li class="input-item">${input}</li>`;
    });
    html += '</ul>';
    html += '<h4>Outputs:</h4><ul>';
    outputs.forEach(output => {
        html += `<li>${output}</li>`;
    });
    html += '</ul>';
    contentDiv.innerHTML = html;
    resultsDiv.style.display = 'block';
    // Add click listeners
    document.querySelectorAll('.input-item').forEach(item => {
        item.addEventListener('click', () => showOutputsPopup());
    });
}

function showOutputsPopup() {
    const modal = document.getElementById('outputs-modal');
    const content = document.getElementById('modal-content');
    content.innerHTML = '<h4>Outputs:</h4><ul>' + outputs.map(o => `<li>${o}</li>`).join('') + '</ul>';
    modal.style.display = 'block';
}

// =====================================================================
// FONT MANAGEMENT FUNCTIONS
// These functions handle font selection and size changes for the note canvas
// =====================================================================

// Change the font of selected text or current editable target to the selected font
function changeFont() {
    const fontSelector = document.getElementById('fontSelector');
    if (!fontSelector) return;
    const selectedFont = fontSelector.value;
    // Apply font to the active editable element
    execCanvasCommand('fontName', selectedFont);
}

// Change the font size of selected text or current editable target
function changeFontsize() {
    const fontsizeSelector = document.getElementById('fontsizeSelector');
    if (!fontsizeSelector) return;
    const selectedSize = fontsizeSelector.value;
    // Apply font size to the active editable element
    execCanvasCommand('fontSize', selectedSize);
}