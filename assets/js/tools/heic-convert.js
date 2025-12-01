// HEIC to JPG Converter
const dropZone = document.getElementById('drop-zone');
const fileInput = document.getElementById('file-input');
const resultArea = document.getElementById('result-area');
const loading = document.getElementById('loading');
const result = document.getElementById('result');
const previewImg = document.getElementById('preview-img');
const downloadBtn = document.getElementById('download-btn');
const resetBtn = document.getElementById('reset-btn');

let convertedBlob = null;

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

async function handleFile(file) {
    if (!file.name.toLowerCase().endsWith('.heic') && !file.name.toLowerCase().endsWith('.heif')) {
        alert('Please select a HEIC/HEIF file');
        return;
    }

    dropZone.classList.add('hidden');
    resultArea.classList.remove('hidden');
    loading.classList.remove('hidden');
    result.classList.add('hidden');

    try {
        // Convert HEIC to JPEG using heic2any
        convertedBlob = await heic2any({
            blob: file,
            toType: 'image/jpeg',
            quality: 0.9
        });

        const url = URL.createObjectURL(convertedBlob);
        previewImg.src = url;

        loading.classList.add('hidden');
        result.classList.remove('hidden');
    } catch (error) {
        console.error(error);
        alert('Error converting HEIC file. Make sure it\'s a valid HEIC image.');
        resetBtn.click();
    }
}

downloadBtn.addEventListener('click', () => {
    if (convertedBlob) {
        const url = URL.createObjectURL(convertedBlob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'converted.jpg';
        a.click();
        URL.revokeObjectURL(url);
    }
});

resetBtn.addEventListener('click', () => {
    resultArea.classList.add('hidden');
    dropZone.classList.remove('hidden');
    fileInput.value = '';
    convertedBlob = null;
});
