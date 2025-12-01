// Watermark PDF Tool
const dropZone = document.getElementById('drop-zone');
const fileInfoArea = document.getElementById('file-info-area');
const fileNameEl = document.getElementById('file-name');
const fileSizeEl = document.getElementById('file-size');
const removeBtn = document.getElementById('remove-btn');
const optionsArea = document.getElementById('options-area');
const actionArea = document.getElementById('action-area');
const watermarkBtn = document.getElementById('watermark-btn');
const downloadArea = document.getElementById('download-area');
const downloadLink = document.getElementById('download-link');
const resetBtn = document.getElementById('reset-btn');
const watermarkInput = document.getElementById('watermark-text');
const positionSelect = document.getElementById('position-select');
const colorSelect = document.getElementById('color-select');
const fileInput = document.getElementById('file-input');

let selectedFile = null;

setupDropZone(dropZone, fileInput, handleFileSelect);

function handleFileSelect(files) {
    if (files.length > 1) {
        showToast('Please select only one PDF file.', 'error');
        return;
    }
    const file = files[0];
    if (file.type !== 'application/pdf') {
        showToast('Please select a PDF file.', 'error');
        return;
    }

    const validation = validateFileSize(file);
    if (!validation.valid) {
        showToast(validation.error, 'error');
        return;
    }

    selectedFile = file;
    fileNameEl.textContent = file.name;
    fileSizeEl.textContent = formatBytes(file.size);

    dropZone.classList.add('hidden');
    fileInfoArea.classList.remove('hidden');
    optionsArea.classList.remove('hidden');
    actionArea.classList.remove('hidden');
}

removeBtn.addEventListener('click', () => {
    selectedFile = null;
    dropZone.classList.remove('hidden');
    fileInfoArea.classList.add('hidden');
    optionsArea.classList.add('hidden');
    actionArea.classList.add('hidden');
    downloadArea.classList.add('hidden');
    watermarkInput.value = '';
    fileInput.value = '';
});

watermarkBtn.addEventListener('click', async () => {
    if (!selectedFile) return;

    const text = watermarkInput.value.trim();
    if (!text) {
        showToast('Please enter watermark text.', 'error');
        return;
    }

    watermarkBtn.disabled = true;
    watermarkBtn.innerHTML = '<i class="ri-loader-4-line ri-spin"></i> Processing...';

    try {
        const arrayBuffer = await selectedFile.arrayBuffer();
        const pdfDoc = await PDFLib.PDFDocument.load(arrayBuffer);
        const pages = pdfDoc.getPages();
        const { width, height } = pages[0].getSize();

        // Embed font
        const font = await pdfDoc.embedFont(PDFLib.StandardFonts.HelveticaBold);

        // Determine color
        let color;
        switch (colorSelect.value) {
            case 'red': color = PDFLib.rgb(1, 0, 0); break;
            case 'blue': color = PDFLib.rgb(0, 0, 1); break;
            case 'grey': color = PDFLib.rgb(0.5, 0.5, 0.5); break;
            case 'black': default: color = PDFLib.rgb(0, 0, 0); break;
        }

        const textSize = 50;
        const textWidth = font.widthOfTextAtSize(text, textSize);
        const textHeight = font.heightAtSize(textSize);

        pages.forEach(page => {
            const { width, height } = page.getSize();
            let x, y;
            let rotate = PDFLib.degrees(0);

            switch (positionSelect.value) {
                case 'top-left': x = 20; y = height - 20 - textHeight; break;
                case 'top-right': x = width - 20 - textWidth; y = height - 20 - textHeight; break;
                case 'bottom-left': x = 20; y = 20; break;
                case 'bottom-right': x = width - 20 - textWidth; y = 20; break;
                case 'center': default:
                    x = width / 2 - textWidth / 2;
                    y = height / 2 - textHeight / 2;
                    rotate = PDFLib.degrees(45);
                    break;
            }

            page.drawText(text, {
                x,
                y,
                size: textSize,
                font: font,
                color: color,
                opacity: 0.5,
                rotate: rotate,
            });
        });

        const pdfBytes = await pdfDoc.save();
        const blob = new Blob([pdfBytes], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);

        downloadLink.href = url;
        downloadArea.classList.remove('hidden');
        actionArea.classList.add('hidden');
        optionsArea.classList.add('hidden');

        showToast('Watermark added successfully!', 'success');

    } catch (error) {
        console.error(error);
        showToast('Error adding watermark.', 'error');
    } finally {
        watermarkBtn.disabled = false;
        watermarkBtn.innerHTML = '<i class="ri-water-flash-line"></i> Add Watermark';
    }
});

resetBtn.addEventListener('click', () => {
    removeBtn.click();
});

// Utility Functions
function setupDropZone(dropZone, fileInput, onFilesSelected) {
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
            onFilesSelected(e.dataTransfer.files);
        }
    });

    fileInput.addEventListener('change', () => {
        if (fileInput.files.length > 0) {
            onFilesSelected(fileInput.files);
        }
    });
}

function formatBytes(bytes, decimals = 2) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

function validateFileSize(file) {
    const MAX_FILE_SIZE = 20 * 1024 * 1024; // 20MB
    if (file.size > MAX_FILE_SIZE) {
        return { valid: false, error: `File ${file.name} exceeds 20MB limit.` };
    }
    return { valid: true };
}

function showToast(message, type = 'info') {
    const container = document.getElementById('alert-container') || createAlertContainer();
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.innerHTML = `
        <i class="ri-${type === 'success' ? 'check-line' : type === 'error' ? 'error-warning-line' : 'information-line'}"></i>
        <span>${message}</span>
    `;

    container.appendChild(alert);

    // Auto dismiss
    setTimeout(() => {
        alert.style.opacity = '0';
        alert.style.transform = 'translateY(20px)';
        setTimeout(() => alert.remove(), 300);
    }, 3000);
}

function createAlertContainer() {
    const container = document.createElement('div');
    container.id = 'alert-container';
    container.className = 'alert-container';
    document.body.appendChild(container);
    return container;
}
