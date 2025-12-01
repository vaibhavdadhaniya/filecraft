// PDF Viewer Tool
const dropZone = document.getElementById('drop-zone');
const viewerContainer = document.getElementById('viewer-container');
const fileNameEl = document.getElementById('file-name');
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');
const pageNumEl = document.getElementById('page-num');
const pageCountEl = document.getElementById('page-count');
const canvas = document.getElementById('the-canvas');
const ctx = canvas.getContext('2d');
const closeBtn = document.getElementById('close-btn');
const fileInput = document.getElementById('file-input');

let pdfDoc = null;
let pageNum = 1;
let pageRendering = false;
let pageNumPending = null;
const scale = 1.5;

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

    fileNameEl.textContent = file.name;
    const fileReader = new FileReader();
    fileReader.onload = function () {
        const typedarray = new Uint8Array(this.result);
        loadPdf(typedarray);
    };
    fileReader.readAsArrayBuffer(file);
}

function loadPdf(data) {
    pdfjsLib.getDocument(data).promise.then(function (pdfDoc_) {
        pdfDoc = pdfDoc_;
        pageCountEl.textContent = pdfDoc.numPages;

        dropZone.classList.add('hidden');
        viewerContainer.classList.remove('hidden');

        pageNum = 1;
        renderPage(pageNum);
    }).catch(function (error) {
        console.error('Error loading PDF:', error);
        showToast('Error loading PDF file.', 'error');
    });
}

function renderPage(num) {
    pageRendering = true;
    // Fetch page
    pdfDoc.getPage(num).then(function (page) {
        const viewport = page.getViewport({ scale: scale });
        canvas.height = viewport.height;
        canvas.width = viewport.width;

        // Render PDF page into canvas context
        const renderContext = {
            canvasContext: ctx,
            viewport: viewport
        };
        const renderTask = page.render(renderContext);

        // Wait for render to finish
        renderTask.promise.then(function () {
            pageRendering = false;
            if (pageNumPending !== null) {
                renderPage(pageNumPending);
                pageNumPending = null;
            }
        });
    });

    // Update page counters
    pageNumEl.textContent = num;
}

function queueRenderPage(num) {
    if (pageRendering) {
        pageNumPending = num;
    } else {
        renderPage(num);
    }
}

function onPrevPage() {
    if (pageNum <= 1) {
        return;
    }
    pageNum--;
    queueRenderPage(pageNum);
}

function onNextPage() {
    if (pageNum >= pdfDoc.numPages) {
        return;
    }
    pageNum++;
    queueRenderPage(pageNum);
}

prevBtn.addEventListener('click', onPrevPage);
nextBtn.addEventListener('click', onNextPage);

closeBtn.addEventListener('click', () => {
    pdfDoc = null;
    pageNum = 1;
    dropZone.classList.remove('hidden');
    viewerContainer.classList.add('hidden');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    fileInput.value = '';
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
