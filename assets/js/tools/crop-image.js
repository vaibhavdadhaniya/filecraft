// Crop Image Tool
let originalImage = null;
let canvas, ctx;
let isDrawing = false;
let startX, startY, endX, endY;
let selectedAspectRatio = 'free';

const dropZone = document.getElementById('drop-zone');
const fileInput = document.getElementById('file-input');
const editorArea = document.getElementById('editor-area');
const downloadArea = document.getElementById('download-area');
const cropCanvas = document.getElementById('crop-canvas');
const aspectRatioSelect = document.getElementById('aspect-ratio');
const selectionInfo = document.getElementById('selection-info');
const cropBtn = document.getElementById('crop-btn');
const downloadLink = document.getElementById('download-link');
const resetBtn = document.getElementById('reset-btn');

canvas = cropCanvas;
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
            drawImage();

            dropZone.classList.add('hidden');
            editorArea.classList.remove('hidden');
        };
        img.src = e.target.result;
    };
    reader.readAsDataURL(file);
}

function drawImage() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(originalImage, 0, 0);

    if (startX !== undefined && startY !== undefined && endX !== undefined && endY !== undefined) {
        // Draw semi-transparent overlay
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Clear selected area
        const x = Math.min(startX, endX);
        const y = Math.min(startY, endY);
        const w = Math.abs(endX - startX);
        const h = Math.abs(endY - startY);

        ctx.clearRect(x, y, w, h);
        ctx.drawImage(originalImage, x, y, w, h, x, y, w, h);

        // Draw selection border
        ctx.strokeStyle = '#4F46E5';
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, w, h);

        selectionInfo.textContent = `${Math.round(w)} × ${Math.round(h)} px`;
    }
}

// Mouse events for selection
canvas.addEventListener('mousedown', (e) => {
    const rect = canvas.getBoundingClientRect();
    startX = (e.clientX - rect.left) * (canvas.width / rect.width);
    startY = (e.clientY - rect.top) * (canvas.height / rect.height);
    isDrawing = true;
});

canvas.addEventListener('mousemove', (e) => {
    if (!isDrawing) return;

    const rect = canvas.getBoundingClientRect();
    let newEndX = (e.clientX - rect.left) * (canvas.width / rect.width);
    let newEndY = (e.clientY - rect.top) * (canvas.height / rect.height);

    // Apply aspect ratio constraint
    if (selectedAspectRatio !== 'free') {
        const [ratioW, ratioH] = selectedAspectRatio.split(':').map(Number);
        const ratio = ratioW / ratioH;
        const width = Math.abs(newEndX - startX);
        const height = width / ratio;
        newEndY = startY + (newEndY > startY ? height : -height);
    }

    endX = newEndX;
    endY = newEndY;
    drawImage();
});

canvas.addEventListener('mouseup', () => {
    isDrawing = false;
});

// Aspect ratio change
aspectRatioSelect.addEventListener('change', (e) => {
    selectedAspectRatio = e.target.value;
    // Reset selection when changing aspect ratio
    startX = startY = endX = endY = undefined;
    selectionInfo.textContent = 'No selection';
    drawImage();
});

// Crop image
cropBtn.addEventListener('click', () => {
    if (startX === undefined || endX === undefined) {
        alert('Please select an area to crop');
        return;
    }

    const x = Math.min(startX, endX);
    const y = Math.min(startY, endY);
    const w = Math.abs(endX - startX);
    const h = Math.abs(endY - startY);

    const croppedCanvas = document.createElement('canvas');
    croppedCanvas.width = w;
    croppedCanvas.height = h;
    const croppedCtx = croppedCanvas.getContext('2d');
    croppedCtx.drawImage(originalImage, x, y, w, h, 0, 0, w, h);

    croppedCanvas.toBlob((blob) => {
        const url = URL.createObjectURL(blob);
        downloadLink.href = url;
        downloadLink.download = `cropped-${Math.round(w)}x${Math.round(h)}.png`;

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
    startX = startY = endX = endY = undefined;
    aspectRatioSelect.value = 'free';
    selectedAspectRatio = 'free';
    selectionInfo.textContent = 'No selection';
});
