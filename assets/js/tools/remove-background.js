// Remove Background Tool
let originalImage = null;
let canvas, ctx;

const dropZone = document.getElementById('drop-zone');
const fileInput = document.getElementById('file-input');
const editorArea = document.getElementById('editor-area');
const downloadArea = document.getElementById('download-area');
const previewCanvas = document.getElementById('preview-canvas');
const thresholdSlider = document.getElementById('threshold');
const thresholdValue = document.getElementById('threshold-value');
const smoothingSlider = document.getElementById('smoothing');
const smoothingValue = document.getElementById('smoothing-value');
const whiteBgBtn = document.getElementById('white-bg-btn');
const blackBgBtn = document.getElementById('black-bg-btn');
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
            removeBackground();

            dropZone.classList.add('hidden');
            editorArea.classList.remove('hidden');
        };
        img.src = e.target.result;
    };
    reader.readAsDataURL(file);
}

function removeBackground() {
    if (!originalImage) return;

    const threshold = parseInt(thresholdSlider.value);
    const smoothing = parseInt(smoothingSlider.value);

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(originalImage, 0, 0);

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;

    // Remove background based on threshold
    for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];

        // Calculate brightness
        const brightness = (r + g + b) / 3;

        // If brightness is above threshold, make transparent
        if (brightness > threshold) {
            data[i + 3] = 0; // Set alpha to 0 (transparent)
        }
    }

    // Apply smoothing if needed
    if (smoothing > 0) {
        for (let y = smoothing; y < canvas.height - smoothing; y++) {
            for (let x = smoothing; x < canvas.width - smoothing; x++) {
                const idx = (y * canvas.width + x) * 4;

                if (data[idx + 3] > 0 && data[idx + 3] < 255) {
                    // Smooth edge pixels
                    let alphaSum = 0;
                    let count = 0;

                    for (let dy = -smoothing; dy <= smoothing; dy++) {
                        for (let dx = -smoothing; dx <= smoothing; dx++) {
                            const nIdx = ((y + dy) * canvas.width + (x + dx)) * 4;
                            alphaSum += data[nIdx + 3];
                            count++;
                        }
                    }

                    data[idx + 3] = alphaSum / count;
                }
            }
        }
    }

    ctx.putImageData(imageData, 0, 0);
}

// Threshold slider
thresholdSlider.addEventListener('input', (e) => {
    thresholdValue.textContent = e.target.value;
    removeBackground();
});

// Smoothing slider
smoothingSlider.addEventListener('input', (e) => {
    smoothingValue.textContent = e.target.value;
    removeBackground();
});

// Quick presets
whiteBgBtn.addEventListener('click', () => {
    thresholdSlider.value = 200;
    thresholdValue.textContent = '200';
    removeBackground();
});

blackBgBtn.addEventListener('click', () => {
    thresholdSlider.value = 50;
    thresholdValue.textContent = '50';
    removeBackground();
});

// Apply and download
applyBtn.addEventListener('click', () => {
    canvas.toBlob((blob) => {
        const url = URL.createObjectURL(blob);
        downloadLink.href = url;
        downloadLink.download = 'no-background.png';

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
    thresholdSlider.value = 128;
    thresholdValue.textContent = '128';
    smoothingSlider.value = 0;
    smoothingValue.textContent = '0';
});
