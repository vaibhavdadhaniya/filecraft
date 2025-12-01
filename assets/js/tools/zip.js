// Zip Tool
const dropZone = document.getElementById('drop-zone');
const fileList = document.getElementById('file-list');
const actionArea = document.getElementById('action-area');
const zipBtn = document.getElementById('zip-btn');
const downloadArea = document.getElementById('download-area');
const downloadLink = document.getElementById('download-link');
const resetBtn = document.getElementById('reset-btn');
const zipNameInput = document.getElementById('zip-name');
const fileInput = document.getElementById('file-input');

let selectedFiles = [];

setupDropZone(dropZone, fileInput, handleFilesSelect);

function handleFilesSelect(files) {
    const newFiles = Array.from(files);

    if (newFiles.length === 0) {
        showToast('Please select files.', 'error');
        return;
    }

    for (const file of newFiles) {
        const validation = validateFileSize(file);
        if (!validation.valid) {
            showToast(validation.error, 'error');
            return;
        }
    }

    selectedFiles = [...selectedFiles, ...newFiles];
    updateUI();
}

function updateUI() {
    fileList.innerHTML = '';

    if (selectedFiles.length > 0) {
        fileList.classList.remove('hidden');
        actionArea.classList.remove('hidden');
        dropZone.classList.add('hidden');
    } else {
        fileList.classList.add('hidden');
        actionArea.classList.add('hidden');
        dropZone.classList.remove('hidden');
    }

    selectedFiles.forEach((file, index) => {
        const item = document.createElement('div');
        item.className = 'file-item';
        item.innerHTML = `
            <div class="file-info">
                <i class="ri-file-line" style="font-size: 1.5rem; color: var(--text-secondary);"></i>
                <div>
                    <div class="file-name">${file.name}</div>
                    <div class="file-size">${formatBytes(file.size)}</div>
                </div>
            </div>
            <button class="btn-remove" data-index="${index}">
                <i class="ri-close-line"></i>
            </button>
        `;
        fileList.appendChild(item);
    });

    document.querySelectorAll('.btn-remove').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const index = parseInt(e.currentTarget.dataset.index);
            selectedFiles.splice(index, 1);
            updateUI();
        });
    });
}

zipBtn.addEventListener('click', async () => {
    if (selectedFiles.length === 0) return;

    zipBtn.disabled = true;
    zipBtn.innerHTML = '<i class="ri-loader-4-line ri-spin"></i> Zipping...';

    try {
        const zip = new JSZip();

        selectedFiles.forEach(file => {
            zip.file(file.name, file);
        });

        const content = await zip.generateAsync({ type: 'blob' });
        const url = URL.createObjectURL(content);

        const name = zipNameInput.value.trim() || 'archive';
        downloadLink.download = `${name}.zip`;
        downloadLink.href = url;

        downloadArea.classList.remove('hidden');
        actionArea.classList.add('hidden');
        fileList.classList.add('hidden');

        showToast('ZIP created successfully!', 'success');

    } catch (error) {
        console.error(error);
        showToast('Error creating ZIP archive.', 'error');
    } finally {
        zipBtn.disabled = false;
        zipBtn.innerHTML = '<i class="ri-file-zip-line"></i> Create ZIP';
    }
});

resetBtn.addEventListener('click', () => {
    selectedFiles = [];
    downloadArea.classList.add('hidden');
    fileInput.value = '';
    updateUI();
});

// Utility Functions
function setupDropZone(dropZone, fileInput, onFilesSelected) {
    dropZone.addEventListener('click', () => fileInput.click());

    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.classList.add('drag-over');
    });

    dropZone.addEventListener('dragleave', () => {
        dropZone.classList.remove('drag-over');
    });

    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.classList.remove('drag-over');
        if (e.dataTransfer.files.length > 0) {
            onFilesSelected(e.dataTransfer.files);
        }
    });

    fileInput.addEventListener('change', () => {
        if (fileInput.files.length > 0) {
            onFilesSelected(fileInput.files);
        }
    });
}

function formatBytes(bytes, decimals = 2) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

function validateFileSize(file) {
    const MAX_FILE_SIZE = 20 * 1024 * 1024; // 20MB
    if (file.size > MAX_FILE_SIZE) {
        return { valid: false, error: `File ${file.name} exceeds 20MB limit.` };
    }
    return { valid: true };
}

function showToast(message, type = 'info') {
    const container = document.getElementById('alert-container') || createAlertContainer();
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.innerHTML = `
        <i class="ri-${type === 'success' ? 'check-line' : type === 'error' ? 'error-warning-line' : 'information-line'}"></i>
        <span>${message}</span>
    `;

    container.appendChild(alert);

    // Auto dismiss
    setTimeout(() => {
        alert.style.opacity = '0';
        alert.style.transform = 'translateY(20px)';
        setTimeout(() => alert.remove(), 300);
    }, 3000);
}

function createAlertContainer() {
    const container = document.createElement('div');
    container.id = 'alert-container';
    container.className = 'alert-container';
    document.body.appendChild(container);
    return container;
}
