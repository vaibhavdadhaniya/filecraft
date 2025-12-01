// Image Filters Tool
const dropZone = document.getElementById('drop-zone');
const fileInput = document.getElementById('file-input');
const editorArea = document.getElementById('editor-area');
const previewCanvas = document.getElementById('preview-canvas');
const brightnessSlider = document.getElementById('brightness-slider');
const contrastSlider = document.getElementById('contrast-slider');
const blurSlider = document.getElementById('blur-slider');
const brightnessValue = document.getElementById('brightness-value');
const contrastValue = document.getElementById('contrast-value');
const blurValue = document.getElementById('blur-value');
const resetFiltersBtn = document.getElementById('reset-filters-btn');
const downloadBtn = document.getElementById('download-btn');
const resetBtn = document.getElementById('reset-btn');

let originalImg = new Image();
let ctx = previewCanvas.getContext('2d');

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
            previewCanvas.width = originalImg.width;
            previewCanvas.height = originalImg.height;
            applyFilters();
            dropZone.classList.add('hidden');
            editorArea.classList.remove('hidden');
        };
    };
    reader.readAsDataURL(file);
}

function applyFilters() {
    const brightness = brightnessSlider.value;
    const contrast = contrastSlider.value;
    const blur = blurSlider.value;

    ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) blur(${blur}px)`;
    ctx.drawImage(originalImg, 0, 0);
    ctx.filter = 'none';
}

brightnessSlider.addEventListener('input', () => {
    brightnessValue.textContent = brightnessSlider.value;
    applyFilters();
});

contrastSlider.addEventListener('input', () => {
    contrastValue.textContent = contrastSlider.value;
    applyFilters();
});

blurSlider.addEventListener('input', () => {
    blurValue.textContent = blurSlider.value;
    applyFilters();
});

resetFiltersBtn.addEventListener('click', () => {
    brightnessSlider.value = 100;
    contrastSlider.value = 100;
    blurSlider.value = 0;
    brightnessValue.textContent = '100';
    contrastValue.textContent = '100';
    blurValue.textContent = '0';
    applyFilters();
});

downloadBtn.addEventListener('click', () => {
    previewCanvas.toBlob((blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'filtered-image.png';
        a.click();
        URL.revokeObjectURL(url);
    });
});

resetBtn.addEventListener('click', () => {
    editorArea.classList.add('hidden');
    dropZone.classList.remove('hidden');
    fileInput.value = '';
    resetFiltersBtn.click();
});
