// EXIF Viewer Tool
const dropZone = document.getElementById('drop-zone');
const fileInput = document.getElementById('file-input');
const resultArea = document.getElementById('result-area');
const previewImg = document.getElementById('preview-img');
const exifData = document.getElementById('exif-data');
const resetBtn = document.getElementById('reset-btn');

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
        previewImg.src = e.target.result;

        const img = new Image();
        img.src = e.target.result;
        img.onload = () => {
            EXIF.getData(img, function () {
                const allTags = EXIF.getAllTags(this);
                displayExifData(allTags);
            });
        };

        dropZone.classList.add('hidden');
        resultArea.classList.remove('hidden');
    };
    reader.readAsDataURL(file);
}

function displayExifData(tags) {
    if (Object.keys(tags).length === 0) {
        exifData.innerHTML = '<p class="text-muted">No EXIF data found in this image.</p>';
        return;
    }

    let html = '<table style="width: 100%; font-size: 0.875rem;">';

    const importantTags = ['Make', 'Model', 'DateTime', 'ExposureTime', 'FNumber', 'ISO', 'FocalLength', 'LensModel', 'Flash', 'WhiteBalance', 'GPSLatitude', 'GPSLongitude'];

    importantTags.forEach(tag => {
        if (tags[tag]) {
            html += `<tr style="border-bottom: 1px solid var(--border-color);">
                <td style="padding: 0.5rem; font-weight: 500;">${tag}</td>
                <td style="padding: 0.5rem;">${formatValue(tag, tags[tag])}</td>
            </tr>`;
        }
    });

    Object.keys(tags).forEach(tag => {
        if (!importantTags.includes(tag)) {
            html += `<tr style="border-bottom: 1px solid var(--border-color);">
                <td style="padding: 0.5rem; font-weight: 500;">${tag}</td>
                <td style="padding: 0.5rem;">${formatValue(tag, tags[tag])}</td>
            </tr>`;
        }
    });

    html += '</table>';
    exifData.innerHTML = html;
}

function formatValue(tag, value) {
    if (typeof value === 'object' && value !== null) {
        return JSON.stringify(value);
    }
    return value.toString();
}

resetBtn.addEventListener('click', () => {
    resultArea.classList.add('hidden');
    dropZone.classList.remove('hidden');
    fileInput.value = '';
    exifData.innerHTML = '';
});
