// Remove Background Tool
const dropZone = document.getElementById('drop-zone');
const fileInput = document.getElementById('file-input');
const editorArea = document.getElementById('editor-area');
const originalImg = document.getElementById('original-img');
const resultCanvas = document.getElementById('result-canvas');
const thresholdSlider = document.getElementById('threshold-slider');
const thresholdValue = document.getElementById('threshold-value');
const downloadBtn = document.getElementById('download-btn');
const resetBtn = document.getElementById('reset-btn');

let img = new Image();
let ctx = resultCanvas.getContext('2d');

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
        img.src = e.target.result;
        img.onload = () => {
            originalImg.src = e.target.result;
            resultCanvas.width = img.width;
            resultCanvas.height = img.height;
            removeBackground();
            dropZone.classList.add('hidden');
            editorArea.classList.remove('hidden');
        };
    };
    reader.readAsDataURL(file);
}

function removeBackground() {
    const threshold = parseInt(thresholdSlider.value);

    // Clear canvas first
    ctx.clearRect(0, 0, resultCanvas.width, resultCanvas.height);

    // Draw image
    ctx.drawImage(img, 0, 0);
    const imageData = ctx.getImageData(0, 0, resultCanvas.width, resultCanvas.height);
    const data = imageData.data;

    // Sample corner pixels to detect background color
    const cornerSamples = [
        [0, 0], // top-left
        [resultCanvas.width - 1, 0], // top-right
        [0, resultCanvas.height - 1], // bottom-left
        [resultCanvas.width - 1, resultCanvas.height - 1] // bottom-right
    ];

    let bgR = 0, bgG = 0, bgB = 0;
    cornerSamples.forEach(([x, y]) => {
        const idx = (y * resultCanvas.width + x) * 4;
        bgR += data[idx];
        bgG += data[idx + 1];
        bgB += data[idx + 2];
    });
    bgR = Math.round(bgR / 4);
    bgG = Math.round(bgG / 4);
    bgB = Math.round(bgB / 4);

    // Remove pixels similar to background color
    for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];

        // Calculate color difference from background
        const diff = Math.sqrt(
            Math.pow(r - bgR, 2) +
            Math.pow(g - bgG, 2) +
            Math.pow(b - bgB, 2)
        );

        // If pixel is similar to background, make it transparent
        if (diff < threshold) {
            data[i + 3] = 0; // Make transparent
        }
    }

    ctx.clearRect(0, 0, resultCanvas.width, resultCanvas.height);
    ctx.putImageData(imageData, 0, 0);
}

thresholdSlider.addEventListener('input', () => {
    thresholdValue.textContent = thresholdSlider.value;
    removeBackground();
});

downloadBtn.addEventListener('click', () => {
    resultCanvas.toBlob((blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'no-background.png';
        a.click();
        URL.revokeObjectURL(url);
    });
});

resetBtn.addEventListener('click', () => {
    editorArea.classList.add('hidden');
    dropZone.classList.remove('hidden');
    fileInput.value = '';
    thresholdSlider.value = 50;
    thresholdValue.textContent = '50';
});
