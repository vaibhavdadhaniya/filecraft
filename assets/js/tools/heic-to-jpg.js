// HEIC to JPG Tool
let convertedBlob = null;

const dropZone = document.getElementById('drop-zone');
const fileInput = document.getElementById('file-input');
const processingArea = document.getElementById('processing-area');
const previewArea = document.getElementById('preview-area');
const downloadArea = document.getElementById('download-area');
const previewImage = document.getElementById('preview-image');
const qualitySlider = document.getElementById('quality-slider');
const qualityValue = document.getElementById('quality-value');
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

async function handleFile(file) {
    // Check if it's a HEIC file
    const isHEIC = file.name.toLowerCase().endsWith('.heic') ||
        file.name.toLowerCase().endsWith('.heif') ||
        file.type === 'image/heic' ||
        file.type === 'image/heif';

    if (!isHEIC) {
        alert('Please select a HEIC or HEIF file');
        return;
    }

    dropZone.classList.add('hidden');
    processingArea.classList.remove('hidden');

    try {
        // Convert HEIC to JPEG using heic2any library
        const convertedBlob = await heic2any({
            blob: file,
            toType: 'image/jpeg',
            quality: 0.9
        });

        // Create preview
        const url = URL.createObjectURL(convertedBlob);
        previewImage.src = url;

        // Store the blob for download
        window.convertedImageBlob = convertedBlob;

        processingArea.classList.add('hidden');
        previewArea.classList.remove('hidden');
        downloadArea.classList.remove('hidden');

        // Set up download link
        updateDownloadLink();

    } catch (error) {
        console.error('Conversion error:', error);
        alert('Failed to convert HEIC file. Please make sure the file is a valid HEIC image.');
        processingArea.classList.add('hidden');
        dropZone.classList.remove('hidden');
    }
}

// Quality slider
qualitySlider.addEventListener('input', (e) => {
    qualityValue.textContent = e.target.value;
});

qualitySlider.addEventListener('change', async () => {
    if (!fileInput.files[0]) return;

    const quality = qualitySlider.value / 100;

    try {
        const convertedBlob = await heic2any({
            blob: fileInput.files[0],
            toType: 'image/jpeg',
            quality: quality
        });

        window.convertedImageBlob = convertedBlob;
        updateDownloadLink();
    } catch (error) {
        console.error('Re-conversion error:', error);
    }
});

function updateDownloadLink() {
    if (window.convertedImageBlob) {
        const url = URL.createObjectURL(window.convertedImageBlob);
        downloadLink.href = url;
        downloadLink.download = 'converted.jpg';
    }
}

// Reset
resetBtn.addEventListener('click', () => {
    dropZone.classList.remove('hidden');
    processingArea.classList.add('hidden');
    previewArea.classList.add('hidden');
    downloadArea.classList.add('hidden');
    fileInput.value = '';
    qualitySlider.value = 90;
    qualityValue.textContent = '90';
    window.convertedImageBlob = null;
});
