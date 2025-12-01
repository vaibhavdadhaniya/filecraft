// Split PDF Tool
const dropZone = document.getElementById('drop-zone');
const fileInfoArea = document.getElementById('file-info-area');
const fileNameEl = document.getElementById('file-name');
const fileSizeEl = document.getElementById('file-size');
const removeBtn = document.getElementById('remove-btn');
const optionsArea = document.getElementById('options-area');
const splitBtn = document.getElementById('split-btn');
const downloadArea = document.getElementById('download-area');
const downloadLink = document.getElementById('download-link');
const resetBtn = document.getElementById('reset-btn');
const rangeInputContainer = document.getElementById('range-input-container');
const rangeInput = document.getElementById('range-input');
const totalPagesEl = document.getElementById('total-pages');
const splitModeRadios = document.querySelectorAll('input[name="split-mode"]');
const fileInput = document.getElementById('file-input');

let selectedFile = null;
let pdfDoc = null;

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
    loadFile(file);
}

async function loadFile(file) {
    try {
        const arrayBuffer = await file.arrayBuffer();
        pdfDoc = await PDFLib.PDFDocument.load(arrayBuffer);

        fileNameEl.textContent = file.name;
        fileSizeEl.textContent = formatBytes(file.size);
        totalPagesEl.textContent = pdfDoc.getPageCount();

        dropZone.classList.add('hidden');
        fileInfoArea.classList.remove('hidden');
        optionsArea.classList.remove('hidden');
    } catch (error) {
        console.error(error);
        showToast('Error loading PDF file.', 'error');
    }
}

removeBtn.addEventListener('click', () => {
    selectedFile = null;
    pdfDoc = null;
    dropZone.classList.remove('hidden');
    fileInfoArea.classList.add('hidden');
    optionsArea.classList.add('hidden');
    downloadArea.classList.add('hidden');
    rangeInput.value = '';
    fileInput.value = '';
});

splitModeRadios.forEach(radio => {
    radio.addEventListener('change', (e) => {
        if (e.target.value === 'range') {
            rangeInputContainer.classList.remove('hidden');
        } else {
            rangeInputContainer.classList.add('hidden');
        }
    });
});

splitBtn.addEventListener('click', async () => {
    if (!pdfDoc) return;

    splitBtn.disabled = true;
    splitBtn.innerHTML = '<i class="ri-loader-4-line ri-spin"></i> Splitting...';

    try {
        const zip = new JSZip();
        const mode = document.querySelector('input[name="split-mode"]:checked').value;
        const totalPages = pdfDoc.getPageCount();
        let pagesToExtract = [];

        if (mode === 'all') {
            for (let i = 0; i < totalPages; i++) pagesToExtract.push(i);
        } else {
            // Parse range
            const range = rangeInput.value.trim();
            if (!range) {
                showToast('Please enter a page range.', 'error');
                splitBtn.disabled = false;
                splitBtn.innerHTML = '<i class="ri-scissors-cut-line"></i> Split PDF';
                return;
            }
            // Simple parser: 1-5, 8
            const parts = range.split(',');
            for (const part of parts) {
                if (part.includes('-')) {
                    const [start, end] = part.split('-').map(n => parseInt(n.trim()) - 1);
                    if (isNaN(start) || isNaN(end)) continue;
                    for (let i = start; i <= end; i++) {
                        if (i >= 0 && i < totalPages) pagesToExtract.push(i);
                    }
                } else {
                    const page = parseInt(part.trim()) - 1;
                    if (!isNaN(page) && page >= 0 && page < totalPages) pagesToExtract.push(page);
                }
            }
            // Deduplicate and sort
            pagesToExtract = [...new Set(pagesToExtract)].sort((a, b) => a - b);
        }

        if (pagesToExtract.length === 0) {
            showToast('No valid pages selected.', 'error');
            splitBtn.disabled = false;
            splitBtn.innerHTML = '<i class="ri-scissors-cut-line"></i> Split PDF';
            return;
        }

        // Create individual PDFs
        for (const pageIndex of pagesToExtract) {
            const newPdf = await PDFLib.PDFDocument.create();
            const [copiedPage] = await newPdf.copyPages(pdfDoc, [pageIndex]);
            newPdf.addPage(copiedPage);
            const pdfBytes = await newPdf.save();
            zip.file(`page_${pageIndex + 1}.pdf`, pdfBytes);
        }

        const zipContent = await zip.generateAsync({ type: 'blob' });
        const url = URL.createObjectURL(zipContent);

        downloadLink.href = url;
        downloadArea.classList.remove('hidden');
        optionsArea.classList.add('hidden');

        showToast('PDF split successfully!', 'success');

    } catch (error) {
        console.error(error);
        showToast('An error occurred while splitting PDF.', 'error');
    } finally {
        splitBtn.disabled = false;
        splitBtn.innerHTML = '<i class="ri-scissors-cut-line"></i> Split PDF';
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
