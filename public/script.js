document.addEventListener('DOMContentLoaded', function() {
    // Navigation functionality
    const navLinks = document.querySelectorAll('nav a');
    const sections = document.querySelectorAll('.tool-section');
    
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Remove active class from all links and sections
            navLinks.forEach(l => l.classList.remove('active'));
            sections.forEach(s => s.classList.remove('active'));
            
            // Add active class to clicked link
            this.classList.add('active');
            
            // Show corresponding section
            const toolName = this.getAttribute('data-tool');
            document.getElementById(`${toolName}-tool`).classList.add('active');
        });
    });
    
    // Set the first tool as active by default
    if (navLinks.length > 0) {
        navLinks[0].classList.add('active');
        sections[0].classList.add('active');
    }
    
    // Form submission handlers
    setupFormHandlers();
    
    // File upload area interactions
    setupUploadAreas();
});

function setupFormHandlers() {
    // Merge form handler
    document.getElementById('merge-form').addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const formData = new FormData(this);
        const files = document.getElementById('merge-files').files;
        
        if (files.length < 2) {
            showMessage('Por favor selecciona al menos 2 archivos PDF', 'error');
            return;
        }
        
        for (let i = 0; i < files.length; i++) {
            formData.append('files', files[i]);
        }
        
        await submitForm('/api/merge', formData, 'Los PDFs se han unido correctamente');
    });
    
    // Split form handler
    document.getElementById('split-form').addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const formData = new FormData(this);
        await submitForm('/api/split', formData, 'El PDF se ha dividido correctamente');
    });
    
    // Compress form handler
    document.getElementById('compress-form').addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const formData = new FormData(this);
        await submitForm('/api/compress', formData, 'El PDF se ha comprimido correctamente');
    });
    
    // Rotate form handler
    document.getElementById('rotate-form').addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const formData = new FormData(this);
        await submitForm('/api/rotate', formData, 'El PDF se ha rotado correctamente');
    });
    
    // Protect form handler
    document.getElementById('protect-form').addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const formData = new FormData(this);
        await submitForm('/api/protect', formData, 'El PDF se ha protegido correctamente');
    });
    
    // Unlock form handler
    document.getElementById('unlock-form').addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const formData = new FormData(this);
        await submitForm('/api/unlock', formData, 'El PDF se ha desbloqueado correctamente');
    });
    
    // Organize form handler
    document.getElementById('organize-form').addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const formData = new FormData(this);
        const pageOrderInput = document.getElementById('page-order').value;
        
        try {
            // Parse the page order string to an array
            const pageOrder = pageOrderInput.split(',').map(num => parseInt(num.trim()));
            formData.set('pageOrder', JSON.stringify(pageOrder));
        } catch (error) {
            showMessage('Formato de orden de páginas inválido. Usa números separados por comas.', 'error');
            return;
        }
        
        await submitForm('/api/organize', formData, 'Las páginas del PDF se han organizado correctamente');
    });
    
    // Convert form handler
    document.getElementById('convert-form').addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const formData = new FormData(this);
        const format = document.getElementById('convert-format').value;
        
        await submitForm(`/api/convert/${format}`, formData, `El archivo se ha convertido a ${format} correctamente`);
    });
    
    // PDF/A form handler
    document.getElementById('pdfa-form').addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const formData = new FormData(this);
        await submitForm('/api/convert-to-pdfa', formData, 'El PDF se ha convertido a PDF/A correctamente');
    });
}

function setupUploadAreas() {
    const uploadAreas = document.querySelectorAll('.upload-area');
    
    uploadAreas.forEach(area => {
        // Prevent default drag behaviors
        ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
            area.addEventListener(eventName, preventDefaults, false);
            document.body.addEventListener(eventName, preventDefaults, false);
        });
        
        // Highlight drop area when item is dragged over it
        ['dragenter', 'dragover'].forEach(eventName => {
            area.addEventListener(eventName, highlight, false);
        });
        
        ['dragleave', 'drop'].forEach(eventName => {
            area.addEventListener(eventName, unhighlight, false);
        });
        
        // Handle dropped files
        area.addEventListener('drop', handleDrop, false);
    });
    
    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }
    
    function highlight(e) {
        e.target.closest('.upload-area').style.backgroundColor = '#e3f2fd';
        e.target.closest('.upload-area').style.borderColor = '#2196f3';
    }
    
    function unhighlight(e) {
        e.target.closest('.upload-area').style.backgroundColor = '#fafafa';
        e.target.closest('.upload-area').style.borderColor = '#ccc';
    }
    
    function handleDrop(e) {
        const dt = e.dataTransfer;
        const files = dt.files;
        
        // Find the file input inside this upload area
        const fileInput = e.target.closest('.upload-area').querySelector('input[type="file"]');
        
        if (fileInput) {
            // Create a new DataTransfer object to set the files
            const newDt = new DataTransfer();
            for (let i = 0; i < files.length; i++) {
                newDt.items.add(files[i]);
            }
            fileInput.files = newDt.files;
            
            // Update the display text
            updateUploadDisplay(fileInput, files);
        }
    }
    
    function updateUploadDisplay(fileInput, files) {
        const uploadArea = fileInput.closest('.upload-area');
        const pElement = uploadArea.querySelector('p');
        
        if (files.length === 1) {
            pElement.textContent = `Archivo seleccionado: ${files[0].name}`;
        } else if (files.length > 1) {
            pElement.textContent = `${files.length} archivos seleccionados`;
        } else {
            pElement.textContent = 'Arrastra y suelta tus archivos PDF aquí o haz clic para seleccionar';
        }
    }
    
    // Also handle regular file selection
    const fileInputs = document.querySelectorAll('input[type="file"]');
    fileInputs.forEach(input => {
        input.addEventListener('change', function() {
            const uploadArea = this.closest('.upload-area');
            const pElement = uploadArea.querySelector('p');
            
            if (this.files.length === 1) {
                pElement.textContent = `Archivo seleccionado: ${this.files[0].name}`;
            } else if (this.files.length > 1) {
                pElement.textContent = `${this.files.length} archivos seleccionados`;
            } else {
                pElement.textContent = 'Arrastra y suelta tus archivos PDF aquí o haz clic para seleccionar';
            }
        });
    });
}

async function submitForm(url, formData, successMessage) {
    try {
        // Show loading state
        const submitButton = formData.get('file') ? 
            document.querySelector(`form[action="${url}"] button`) : 
            document.querySelector(`form:has([name="file"]) button`);
        
        const originalText = submitButton.innerHTML;
        submitButton.innerHTML = '<span class="loading"></span> Procesando...';
        submitButton.disabled = true;
        
        const response = await fetch(url, {
            method: 'POST',
            body: formData
        });
        
        if (response.ok) {
            // Trigger download of the processed file
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            
            // Try to get the filename from the Content-Disposition header
            const disposition = response.headers.get('Content-Disposition');
            let filename = 'download.pdf';
            if (disposition && disposition.indexOf('attachment') !== -1) {
                const filenameRegex = /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/;
                const matches = filenameRegex.exec(disposition);
                if (matches != null && matches[1]) {
                    filename = matches[1].replace(/['"]/g, '');
                }
            }
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            
            // Clean up
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
            
            showMessage(successMessage, 'success');
        } else {
            const errorData = await response.json();
            showMessage(errorData.error || 'Ocurrió un error al procesar el archivo', 'error');
        }
    } catch (error) {
        console.error('Error submitting form:', error);
        showMessage('Ocurrió un error de red. Por favor inténtalo de nuevo.', 'error');
    } finally {
        // Restore button state
        const buttons = document.querySelectorAll('button');
        buttons.forEach(button => {
            if (button.innerHTML.includes('Procesando...')) {
                button.innerHTML = 'Procesar archivo';
                button.disabled = false;
            }
        });
    }
}

function showMessage(message, type) {
    // Remove any existing messages
    const existingMessages = document.querySelectorAll('.message');
    existingMessages.forEach(msg => msg.remove());
    
    // Create new message element
    const messageEl = document.createElement('div');
    messageEl.className = `message ${type}`;
    messageEl.textContent = message;
    
    // Insert after the header
    const header = document.querySelector('header');
    header.insertAdjacentElement('afterend', messageEl);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (messageEl.parentNode) {
            messageEl.remove();
        }
    }, 5000);
}