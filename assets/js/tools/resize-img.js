// Resize Image Tool
const dropZone = document.getElementById('drop-zone');
const fileInput = document.getElementById('file-input');
const editorArea = document.getElementById('editor-area');
const originalImg = document.getElementById('original-img');
const previewCanvas = document.getElementById('preview-canvas');
const widthInput = document.getElementById('width-input');
const heightInput = document.getElementById('height-input');
const lockAspect = document.getElementById('lock-aspect');
const downloadBtn = document.getElementById('download-btn');
const resetBtn = document.getElementById('reset-btn');
const originalSize = document.getElementById('original-size');
const previewSize = document.getElementById('preview-size');

let originalWidth = 0;
let originalHeight = 0;
let aspectRatio = 1;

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
    if (e.dataTransfer.files.length > 0) handleFile(e.dataTransfer.files[0]);
});
fileInput.addEventListener('change', () => {
    if (fileInput.files.length > 0) handleFile(fileInput.files[0]);
});

function handleFile(file) {
    if (!file.type.startsWith('image/')) {
        alert('Please select an image file');
        return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
        originalImg.src = e.target.result;
        originalImg.onload = () => {
            originalWidth = originalImg.naturalWidth;
            originalHeight = originalImg.naturalHeight;
            aspectRatio = originalWidth / originalHeight;

            widthInput.value = originalWidth;
            heightInput.value = originalHeight;
            originalSize.textContent = `${originalWidth} × ${originalHeight}px`;

            updatePreview();
            dropZone.classList.add('hidden');
            editorArea.classList.remove('hidden');
        };
    };
    reader.readAsDataURL(file);
}

function updatePreview() {
    const width = parseInt(widthInput.value) || originalWidth;
    const height = parseInt(heightInput.value) || originalHeight;

    previewCanvas.width = width;
    previewCanvas.height = height;
    previewSize.textContent = `${width} × ${height}px`;

    const ctx = previewCanvas.getContext('2d');
    ctx.drawImage(originalImg, 0, 0, width, height);
}

widthInput.addEventListener('input', () => {
    if (lockAspect.checked) {
        heightInput.value = Math.round(widthInput.value / aspectRatio);
    }
    updatePreview();
});

heightInput.addEventListener('input', () => {
    if (lockAspect.checked) {
        widthInput.value = Math.round(heightInput.value * aspectRatio);
    }
    updatePreview();
});

downloadBtn.addEventListener('click', () => {
    previewCanvas.toBlob((blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `resized-${widthInput.value}x${heightInput.value}.png`;
        a.click();
        URL.revokeObjectURL(url);
    });
});

resetBtn.addEventListener('click', () => {
    editorArea.classList.add('hidden');
    dropZone.classList.remove('hidden');
    fileInput.value = '';
});
