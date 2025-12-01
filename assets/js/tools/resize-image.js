// Resize Image Tool
let originalImage = null;
let originalWidth = 0;
let originalHeight = 0;
let aspectRatio = 1;

const dropZone = document.getElementById('drop-zone');
const fileInput = document.getElementById('file-input');
const editorArea = document.getElementById('editor-area');
const downloadArea = document.getElementById('download-area');
const previewImage = document.getElementById('preview-image');
const widthInput = document.getElementById('width-input');
const heightInput = document.getElementById('height-input');
const lockAspect = document.getElementById('lock-aspect');
const presetSelect = document.getElementById('preset-select');
const originalSizeText = document.getElementById('original-size');
const resizeBtn = document.getElementById('resize-btn');
const downloadLink = document.getElementById('download-link');
const resetBtn = document.getElementById('reset-btn');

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
            originalWidth = img.width;
            originalHeight = img.height;
            aspectRatio = img.width / img.height;

            previewImage.src = e.target.result;
            widthInput.value = img.width;
            heightInput.value = img.height;
            originalSizeText.textContent = `Original: ${img.width} × ${img.height} px`;

            dropZone.classList.add('hidden');
            editorArea.classList.remove('hidden');
        };
        img.src = e.target.result;
    };
    reader.readAsDataURL(file);
}

// Aspect ratio lock
widthInput.addEventListener('input', () => {
    if (lockAspect.checked && widthInput.value) {
        heightInput.value = Math.round(widthInput.value / aspectRatio);
    }
    presetSelect.value = '';
});

heightInput.addEventListener('input', () => {
    if (lockAspect.checked && heightInput.value) {
        widthInput.value = Math.round(heightInput.value * aspectRatio);
    }
    presetSelect.value = '';
});

// Preset sizes
presetSelect.addEventListener('change', (e) => {
    if (e.target.value) {
        const [width, height] = e.target.value.split(',');
        widthInput.value = width;
        heightInput.value = height;
    }
});

// Resize image
resizeBtn.addEventListener('click', () => {
    const newWidth = parseInt(widthInput.value);
    const newHeight = parseInt(heightInput.value);

    if (!newWidth || !newHeight || newWidth < 1 || newHeight < 1) {
        alert('Please enter valid dimensions');
        return;
    }

    const canvas = document.createElement('canvas');
    canvas.width = newWidth;
    canvas.height = newHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(originalImage, 0, 0, newWidth, newHeight);

    canvas.toBlob((blob) => {
        const url = URL.createObjectURL(blob);
        downloadLink.href = url;
        downloadLink.download = `resized-${newWidth}x${newHeight}.png`;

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
    presetSelect.value = '';
});
