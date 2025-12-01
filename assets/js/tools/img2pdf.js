// Image to PDF Tool
const dropZone = document.getElementById('drop-zone');
const fileInput = document.getElementById('file-input');
const fileList = document.getElementById('file-list');
const optionsArea = document.getElementById('options-area');
const actionArea = document.getElementById('action-area');
const convertBtn = document.getElementById('convert-btn');
const downloadArea = document.getElementById('download-area');
const downloadLink = document.getElementById('download-link');
const resetBtn = document.getElementById('reset-btn');
const orientationSelect = document.getElementById('orientation-select');
const sizeSelect = document.getElementById('size-select');

let selectedFiles = [];

// Setup drop zone
dropZone.addEventListener('click', () => fileInput.click());

dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.classList.add('drag-over');
});

dropZone.addEventListener('dragleave', () => {
    dropZone.classList.remove('drag-over');
});

dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.classList.remove('drag-over');
    if (e.dataTransfer.files.length > 0) {
        handleFilesSelect(e.dataTransfer.files);
    }
});

fileInput.addEventListener('change', () => {
    if (fileInput.files.length > 0) {
        handleFilesSelect(fileInput.files);
    }
});

function handleFilesSelect(files) {
    const newFiles = Array.from(files).filter(file => file.type === 'image/jpeg' || file.type === 'image/png');

    if (newFiles.length === 0) {
        alert('Please select JPG or PNG images.');
        return;
    }

    for (const file of newFiles) {
        if (file.size > 20 * 1024 * 1024) {
            alert(`File ${file.name} exceeds 20MB limit.`);
            return;
        }
    }

    selectedFiles = [...selectedFiles, ...newFiles];
    updateUI();
}

function formatBytes(bytes, decimals = 2) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

function updateUI() {
    fileList.innerHTML = '';

    if (selectedFiles.length > 0) {
        fileList.classList.remove('hidden');
        optionsArea.classList.remove('hidden');
        actionArea.classList.remove('hidden');
        dropZone.classList.add('hidden');
    } else {
        fileList.classList.add('hidden');
        optionsArea.classList.add('hidden');
        actionArea.classList.add('hidden');
        dropZone.classList.remove('hidden');
    }

    selectedFiles.forEach((file, index) => {
        const item = document.createElement('div');
        item.className = 'file-item';
        item.innerHTML = `
            <div class="file-info">
                <i class="ri-image-line" style="font-size: 1.5rem; color: var(--primary-color);"></i>
                <div>
                    <div class="file-name">${file.name}</div>
                    <div class="file-size">${formatBytes(file.size)}</div>
                </div>
            </div>
            <button class="btn-remove" data-index="${index}">
                <i class="ri-close-line"></i>
            </button>
        `;
        fileList.appendChild(item);
    });

    document.querySelectorAll('.btn-remove').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const index = parseInt(e.currentTarget.dataset.index);
            selectedFiles.splice(index, 1);
            updateUI();
        });
    });
}

convertBtn.addEventListener('click', async () => {
    if (selectedFiles.length === 0) return;

    convertBtn.disabled = true;
    convertBtn.innerHTML = '<i class="ri-loader-4-line ri-spin"></i> Converting...';

    try {
        const { jsPDF } = window.jspdf;
        const orientation = orientationSelect.value;
        const pageSize = sizeSelect.value;

        // Initialize jsPDF
        // If 'fit' is selected, we'll set the page size for each page dynamically
        const doc = new jsPDF({
            orientation: orientation,
            unit: 'mm',
            format: pageSize === 'fit' ? 'a4' : pageSize
        });

        // If we are not fitting to image, we start with a blank page.
        // If we ARE fitting to image, we'll delete the first page and add new ones.
        if (pageSize === 'fit') {
            doc.deletePage(1);
        }

        for (let i = 0; i < selectedFiles.length; i++) {
            const file = selectedFiles[i];
            const imgData = await readFileAsDataURL(file);

            // Get image properties to calculate dimensions
            const imgProps = doc.getImageProperties(imgData);
            const imgWidth = imgProps.width;
            const imgHeight = imgProps.height;

            if (pageSize === 'fit') {
                // Convert px to mm (1px = 0.264583 mm)
                const imgWidthMm = imgWidth * 0.264583;
                const imgHeightMm = imgHeight * 0.264583;

                doc.addPage([imgWidthMm, imgHeightMm], imgWidthMm > imgHeightMm ? 'l' : 'p');
                doc.addImage(imgData, 'JPEG', 0, 0, imgWidthMm, imgHeightMm);
            } else {
                // Standard page size
                if (i > 0) doc.addPage();

                const pageWidth = doc.internal.pageSize.getWidth();
                const pageHeight = doc.internal.pageSize.getHeight();

                // Calculate aspect ratios
                const imgRatio = imgWidth / imgHeight;
                const pageRatio = pageWidth / pageHeight;

                let finalWidth, finalHeight;

                // Fit image within page margins (10mm)
                const margin = 10;
                const availableWidth = pageWidth - (margin * 2);
                const availableHeight = pageHeight - (margin * 2);

                if (imgRatio > availableWidth / availableHeight) {
                    finalWidth = availableWidth;
                    finalHeight = finalWidth / imgRatio;
                } else {
                    finalHeight = availableHeight;
                    finalWidth = finalHeight * imgRatio;
                }

                const x = (pageWidth - finalWidth) / 2;
                const y = (pageHeight - finalHeight) / 2;

                doc.addImage(imgData, 'JPEG', x, y, finalWidth, finalHeight);
            }
        }

        const pdfBlob = doc.output('blob');
        const url = URL.createObjectURL(pdfBlob);

        downloadLink.href = url;
        downloadArea.classList.remove('hidden');
        actionArea.classList.add('hidden');
        optionsArea.classList.add('hidden');
        fileList.classList.add('hidden');

    } catch (error) {
        console.error(error);
        alert('Error converting images to PDF. Please try again.');
    } finally {
        convertBtn.disabled = false;
        convertBtn.innerHTML = '<i class="ri-file-pdf-line"></i> Convert to PDF';
    }
});

function readFileAsDataURL(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

resetBtn.addEventListener('click', () => {
    selectedFiles = [];
    downloadArea.classList.add('hidden');
    fileInput.value = '';
    updateUI();
});
