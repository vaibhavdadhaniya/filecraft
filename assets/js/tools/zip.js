import { setupDropZone, formatBytes, validateFileSize, showToast } from '../core/utils.js';

const dropZone = document.getElementById('drop-zone');
const fileList = document.getElementById('file-list');
const actionArea = document.getElementById('action-area');
const zipBtn = document.getElementById('zip-btn');
const downloadArea = document.getElementById('download-area');
const downloadLink = document.getElementById('download-link');
const resetBtn = document.getElementById('reset-btn');
const zipNameInput = document.getElementById('zip-name');

let selectedFiles = [];

setupDropZone('drop-zone', 'file-input', handleFilesSelect);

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
    updateUI();
});
