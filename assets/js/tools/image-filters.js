// Image Filters Tool
let originalImage = null;
let canvas, ctx;

const dropZone = document.getElementById('drop-zone');
const fileInput = document.getElementById('file-input');
const editorArea = document.getElementById('editor-area');
const downloadArea = document.getElementById('download-area');
const previewCanvas = document.getElementById('preview-canvas');
const brightnessSlider = document.getElementById('brightness');
const brightnessValue = document.getElementById('brightness-value');
const contrastSlider = document.getElementById('contrast');
const contrastValue = document.getElementById('contrast-value');
const saturationSlider = document.getElementById('saturation');
const saturationValue = document.getElementById('saturation-value');
const blurSlider = document.getElementById('blur');
const blurValue = document.getElementById('blur-value');
const grayscaleSlider = document.getElementById('grayscale');
const grayscaleValue = document.getElementById('grayscale-value');
const sepiaSlider = document.getElementById('sepia');
const sepiaValue = document.getElementById('sepia-value');
const resetFiltersBtn = document.getElementById('reset-filters-btn');
const applyBtn = document.getElementById('apply-btn');
const downloadLink = document.getElementById('download-link');
const resetBtn = document.getElementById('reset-btn');

canvas = previewCanvas;
ctx = canvas.getContext('2d');

// File selection
dropZone.addEventListener('click', () => fileInput.click());
dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.classList.add('drag-over');
});
dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-over'));
dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.classList.remove('drag-over');
    if (e.dataTransfer.files.length) handleFile(e.dataTransfer.files[0]);
});
fileInput.addEventListener('change', (e) => {
    if (e.target.files.length) handleFile(e.target.files[0]);
});

function handleFile(file) {
    if (!file.type.startsWith('image/')) {
        alert('Please select an image file');
        return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
            originalImage = img;
            canvas.width = img.width;
            canvas.height = img.height;
            applyFilters();

            dropZone.classList.add('hidden');
            editorArea.classList.remove('hidden');
        };
        img.src = e.target.result;
    };
    reader.readAsDataURL(file);
}

function applyFilters() {
    if (!originalImage) return;

    const brightness = brightnessSlider.value;
    const contrast = contrastSlider.value;
    const saturation = saturationSlider.value;
    const blur = blurSlider.value;
    const grayscale = grayscaleSlider.value;
    const sepia = sepiaSlider.value;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Apply CSS filters
    ctx.filter = `
        brightness(${brightness}%)
        contrast(${contrast}%)
        saturate(${saturation}%)
        blur(${blur}px)
        grayscale(${grayscale}%)
        sepia(${sepia}%)
    `;

    ctx.drawImage(originalImage, 0, 0);
    ctx.filter = 'none';
}

// Filter sliders
brightnessSlider.addEventListener('input', (e) => {
    brightnessValue.textContent = e.target.value;
    applyFilters();
});

contrastSlider.addEventListener('input', (e) => {
    contrastValue.textContent = e.target.value;
    applyFilters();
});

saturationSlider.addEventListener('input', (e) => {
    saturationValue.textContent = e.target.value;
    applyFilters();
});

blurSlider.addEventListener('input', (e) => {
    blurValue.textContent = e.target.value;
    applyFilters();
});

grayscaleSlider.addEventListener('input', (e) => {
    grayscaleValue.textContent = e.target.value;
    applyFilters();
});

sepiaSlider.addEventListener('input', (e) => {
    sepiaValue.textContent = e.target.value;
    applyFilters();
});

// Reset filters
resetFiltersBtn.addEventListener('click', () => {
    brightnessSlider.value = 100;
    brightnessValue.textContent = '100';
    contrastSlider.value = 100;
    contrastValue.textContent = '100';
    saturationSlider.value = 100;
    saturationValue.textContent = '100';
    blurSlider.value = 0;
    blurValue.textContent = '0';
    grayscaleSlider.value = 0;
    grayscaleValue.textContent = '0';
    sepiaSlider.value = 0;
    sepiaValue.textContent = '0';
    applyFilters();
});

// Apply and download
applyBtn.addEventListener('click', () => {
    canvas.toBlob((blob) => {
        const url = URL.createObjectURL(blob);
        downloadLink.href = url;
        downloadLink.download = 'filtered-image.png';

        editorArea.classList.add('hidden');
        downloadArea.classList.remove('hidden');
    }, 'image/png');
});

// Reset
resetBtn.addEventListener('click', () => {
    dropZone.classList.remove('hidden');
    editorArea.classList.add('hidden');
    downloadArea.classList.add('hidden');
    fileInput.value = '';
    resetFiltersBtn.click();
});
