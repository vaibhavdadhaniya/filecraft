// Image Compression Tool
const dropZone = document.getElementById('drop-zone');
const fileInput = document.getElementById('file-input');
const fileList = document.getElementById('file-list');
const optionsArea = document.getElementById('options-area');
const actionArea = document.getElementById('action-area');
const compressBtn = document.getElementById('compress-btn');
const downloadArea = document.getElementById('download-area');
const downloadLinks = document.getElementById('download-links');
const resetBtn = document.getElementById('reset-btn');
const qualitySlider = document.getElementById('quality-slider');
const qualityValue = document.getElementById('quality-value');

let selectedFiles = [];

// Setup drop zone
dropZone.addEventListener('click', () => fileInput.click());
dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.classList.add('drag-over');
});
dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-over'));
dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.classList.remove('drag-over');
    if (e.dataTransfer.files.length > 0) handleFilesSelect(e.dataTransfer.files);
});
fileInput.addEventListener('change', () => {
    if (fileInput.files.length > 0) handleFilesSelect(fileInput.files);
});

qualitySlider.addEventListener('input', (e) => {
    qualityValue.textContent = e.target.value;
});

function handleFilesSelect(files) {
    const newFiles = Array.from(files).filter(file => file.type.startsWith('image/'));

    if (newFiles.length === 0) {
        alert('Please select image files.');
        return;
    }

    for (const file of newFiles) {
        if (file.size > 20 * 1024 * 1024) {
            alert(`File ${file.name} exceeds 20MB limit`);
            return;
        }
    }

    selectedFiles = [...selectedFiles, ...newFiles];
    updateUI();
}

function formatBytes(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

function updateUI() {
    fileList.innerHTML = '';

    if (selectedFiles.length > 0) {
        fileList.classList.remove('hidden');
        optionsArea.classList.remove('hidden');
        actionArea.classList.remove('hidden');
        dropZone.classList.add('hidden');
    } else {
        fileList.classList.add('hidden');
        optionsArea.classList.add('hidden');
        actionArea.classList.add('hidden');
        dropZone.classList.remove('hidden');
    }

    selectedFiles.forEach((file, index) => {
        const item = document.createElement('div');
        item.style.cssText = 'display: flex; align-items: center; justify-content: space-between; padding: 1rem; border: 1px solid var(--border-color); border-radius: var(--radius-md); margin-bottom: 0.5rem;';
        item.innerHTML = `
            <div style="display: flex; align-items: center; gap: 1rem;">
                <i class="ri-image-line" style="font-size: 1.5rem; color: var(--primary-color);"></i>
                <div>
                    <div style="font-weight: 500;">${file.name}</div>
                    <div style="font-size: 0.875rem; color: var(--text-secondary);">${formatBytes(file.size)}</div>
                </div>
            </div>
            <button class="btn-remove" data-index="${index}" style="background: none; border: none; cursor: pointer; color: var(--error-color); font-size: 1.25rem;">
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

compressBtn.addEventListener('click', () => {
    if (selectedFiles.length === 0) return;

    compressBtn.disabled = true;
    compressBtn.innerHTML = '<i class="ri-loader-4-line ri-spin"></i> Compressing...';
    downloadLinks.innerHTML = '';

    let processedCount = 0;
    const quality = parseFloat(qualitySlider.value);

    selectedFiles.forEach(file => {
        // Determine max dimensions based on quality
        // Even at 100% quality, we'll optimize the file
        const maxWidth = quality >= 0.9 ? 4000 : quality >= 0.7 ? 2500 : 1920;
        const maxHeight = quality >= 0.9 ? 4000 : quality >= 0.7 ? 2500 : 1920;

        new Compressor(file, {
            quality: quality,
            maxWidth: maxWidth,
            maxHeight: maxHeight,
            mimeType: 'image/jpeg', // Convert to JPEG for better compression
            convertSize: 0, // Always convert
            checkOrientation: true,
            success(result) {
                const url = URL.createObjectURL(result);
                const reduction = Math.round((1 - result.size / file.size) * 100);

                const linkContainer = document.createElement('div');
                linkContainer.style.cssText = 'border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 1rem; margin-bottom: 0.5rem;';

                linkContainer.innerHTML = `
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem;">
                        <div>
                            <div style="font-weight: 500; margin-bottom: 0.25rem;">${file.name}</div>
                            <div style="font-size: 0.875rem; color: var(--text-secondary);">
                                <span style="color: var(--error-color);">${formatBytes(file.size)}</span>
                                <span> → </span>
                                <span style="color: var(--success-color);">${formatBytes(result.size)}</span>
                                <span style="margin-left: 0.5rem; font-weight: 500; color: var(--success-color);">(-${reduction}%)</span>
                            </div>
                        </div>
                    </div>
                    <a href="${url}" download="compressed_${file.name.replace(/\.[^/.]+$/, '')}.jpg" class="btn btn-secondary" style="width: 100%;">
                        <i class="ri-download-line"></i> Download Compressed
                    </a>
                `;

                downloadLinks.appendChild(linkContainer);

                processedCount++;
                if (processedCount === selectedFiles.length) {
                    finishCompression();
                }
            },
            error(err) {
                console.error(err.message);

                const errorContainer = document.createElement('div');
                errorContainer.style.cssText = 'border: 1px solid var(--error-color); border-radius: var(--radius-md); padding: 1rem; margin-bottom: 0.5rem; background: #FEF2F2;';
                errorContainer.innerHTML = `
                    <div style="font-weight: 500; color: var(--error-color);">${file.name}</div>
                    <div style="font-size: 0.875rem; color: var(--text-secondary); margin-top: 0.25rem;">Failed to compress: ${err.message}</div>
                `;
                downloadLinks.appendChild(errorContainer);

                processedCount++;
                if (processedCount === selectedFiles.length) {
                    finishCompression();
                }
            },
        });
    });
});

function finishCompression() {
    compressBtn.disabled = false;
    compressBtn.innerHTML = '<i class="ri-file-zip-line"></i> Compress Images';
    actionArea.classList.add('hidden');
    optionsArea.classList.add('hidden');
    fileList.classList.add('hidden');
    downloadArea.classList.remove('hidden');
}

resetBtn.addEventListener('click', () => {
    selectedFiles = [];
    downloadArea.classList.add('hidden');
    fileInput.value = '';
    updateUI();
});
