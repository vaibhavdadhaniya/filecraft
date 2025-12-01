// Crop Image Tool
const dropZone = document.getElementById('drop-zone');
const fileInput = document.getElementById('file-input');
const editorArea = document.getElementById('editor-area');
const cropCanvas = document.getElementById('crop-canvas');
const cropBtn = document.getElementById('crop-btn');
const resetBtn = document.getElementById('reset-btn');

let img = new Image();
let ctx = cropCanvas.getContext('2d');
let cropArea = { startX: 0, startY: 0, width: 0, height: 0 };
let isDrawing = false;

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
            cropCanvas.width = img.width;
            cropCanvas.height = img.height;
            drawImage();
            dropZone.classList.add('hidden');
            editorArea.classList.remove('hidden');
        };
    };
    reader.readAsDataURL(file);
}

function drawImage() {
    ctx.clearRect(0, 0, cropCanvas.width, cropCanvas.height);
    ctx.drawImage(img, 0, 0);
    
    if (cropArea.width > 0 && cropArea.height > 0) {
        ctx.strokeStyle = '#4F46E5';
        ctx.lineWidth = 2;
        ctx.strokeRect(cropArea.startX, cropArea.startY, cropArea.width, cropArea.height);
        
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(0, 0, cropCanvas.width, cropArea.startY);
        ctx.fillRect(0, cropArea.startY, cropArea.startX, cropArea.height);
        ctx.fillRect(cropArea.startX + cropArea.width, cropArea.startY, cropCanvas.width - (cropArea.startX + cropArea.width), cropArea.height);
        ctx.fillRect(0, cropArea.startY + cropArea.height, cropCanvas.width, cropCanvas.height - (cropArea.startY + cropArea.height));
    }
}

cropCanvas.addEventListener('mousedown', (e) => {
    const rect = cropCanvas.getBoundingClientRect();
    cropArea.startX = e.clientX - rect.left;
    cropArea.startY = e.clientY - rect.top;
    isDrawing = true;
});

cropCanvas.addEventListener('mousemove', (e) => {
    if (!isDrawing) return;
    const rect = cropCanvas.getBoundingClientRect();
    cropArea.width = (e.clientX - rect.left) - cropArea.startX;
    cropArea.height = (e.clientY - rect.top) - cropArea.startY;
    drawImage();
});

cropCanvas.addEventListener('mouseup', () => {
    isDrawing = false;
});

cropBtn.addEventListener('click', () => {
    if (cropArea.width <= 0 || cropArea.height <= 0) {
        alert('Please select a crop area first');
        return;
    }

    const croppedCanvas = document.createElement('canvas');
    croppedCanvas.width = Math.abs(cropArea.width);
    croppedCanvas.height = Math.abs(cropArea.height);
    const croppedCtx = croppedCanvas.getContext('2d');
    
    croppedCtx.drawImage(
        img,
        cropArea.startX, cropArea.startY, cropArea.width, cropArea.height,
        0, 0, cropArea.width, cropArea.height
    );

    croppedCanvas.toBlob((blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'cropped-image.png';
        a.click();
        URL.revokeObjectURL(url);
    });
});

resetBtn.addEventListener('click', () => {
    editorArea.classList.add('hidden');
    dropZone.classList.remove('hidden');
    fileInput.value = '';
    cropArea = { startX: 0, startY: 0, width: 0, height: 0 };
});
