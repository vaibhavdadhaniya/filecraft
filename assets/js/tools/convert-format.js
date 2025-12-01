// Convert Format Tool
const dropZone = document.getElementById('drop-zone');
const fileInput = document.getElementById('file-input');
const editorArea = document.getElementById('editor-area');
const previewImg = document.getElementById('preview-img');
const formatRadios = document.querySelectorAll('input[name="format"]');
const qualityControl = document.getElementById('quality-control');
const qualitySlider = document.getElementById('quality-slider');
const qualityValue = document.getElementById('quality-value');
const convertBtn = document.getElementById('convert-btn');
const resetBtn = document.getElementById('reset-btn');

let currentImage = null;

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
        currentImage = new Image();
        currentImage.src = e.target.result;
        currentImage.onload = () => {
            previewImg.src = e.target.result;
            dropZone.classList.add('hidden');
            editorArea.classList.remove('hidden');
        };
    };
    reader.readAsDataURL(file);
}

formatRadios.forEach(radio => {
    radio.addEventListener('change', () => {
        if (radio.value === 'jpeg' || radio.value === 'webp') {
            qualityControl.classList.remove('hidden');
        } else {
            qualityControl.classList.add('hidden');
        }
    });
});

qualitySlider.addEventListener('input', () => {
    qualityValue.textContent = qualitySlider.value;
});

convertBtn.addEventListener('click', () => {
    const format = document.querySelector('input[name="format"]:checked').value;
    const quality = qualitySlider.value / 100;

    const canvas = document.createElement('canvas');
    canvas.width = currentImage.width;
    canvas.height = currentImage.height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(currentImage, 0, 0);

    const mimeType = format === 'png' ? 'image/png' : format === 'jpeg' ? 'image/jpeg' : 'image/webp';

    canvas.toBlob((blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `converted.${format === 'jpeg' ? 'jpg' : format}`;
        a.click();
        URL.revokeObjectURL(url);
    }, mimeType, quality);
});

resetBtn.addEventListener('click', () => {
    editorArea.classList.add('hidden');
    dropZone.classList.remove('hidden');
    fileInput.value = '';
    currentImage = null;
});
