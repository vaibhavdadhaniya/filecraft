// Rotate PDF Pages Tool
const dropZone = document.getElementById('drop-zone');
const fileInput = document.getElementById('file-input');
const optionsArea = document.getElementById('options-area');
const pagesContainer = document.getElementById('pages-container');
const applyBtn = document.getElementById('apply-btn');
const downloadArea = document.getElementById('download-area');
const downloadLink = document.getElementById('download-link');
const resetBtn = document.getElementById('reset-btn');

let pdfDoc = null;
let pageRotations = {}; // Track rotation for each page
let currentRotation = 90; // Default rotation

// Setup drop zone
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

// Rotation buttons
document.getElementById('rotate-90').addEventListener('click', () => setRotation(90));
document.getElementById('rotate-180').addEventListener('click', () => setRotation(180));
document.getElementById('rotate-270').addEventListener('click', () => setRotation(270));

function setRotation(degrees) {
    currentRotation = degrees;
    document.querySelectorAll('#options-area .btn-secondary').forEach(btn => {
        btn.style.backgroundColor = '';
        btn.style.color = '';
    });
    event.target.style.backgroundColor = 'var(--primary-color)';
    event.target.style.color = 'white';
}

async function handleFile(file) {
    if (file.type !== 'application/pdf') {
        alert('Please select a PDF file');
        return;
    }
    if (file.size > 20 * 1024 * 1024) {
        alert('File exceeds 20MB limit');
        return;
    }

    try {
        const arrayBuffer = await file.arrayBuffer();
        pdfDoc = await PDFLib.PDFDocument.load(arrayBuffer);

        dropZone.classList.add('hidden');
        optionsArea.classList.remove('hidden');

        displayPages();
    } catch (error) {
        console.error(error);
        alert('Error loading PDF file');
    }
}

function displayPages() {
    pagesContainer.innerHTML = '';
    const pageCount = pdfDoc.getPageCount();

    for (let i = 0; i < pageCount; i++) {
        const pageDiv = document.createElement('div');
        pageDiv.style.cssText = 'border: 2px solid var(--border-color); border-radius: var(--radius-md); padding: 0.5rem; text-align: center; cursor: pointer; transition: all 0.2s;';
        pageDiv.innerHTML = `
            <div style="background: #f3f4f6; height: 150px; display: flex; align-items: center; justify-content: center; margin-bottom: 0.5rem; border-radius: var(--radius-sm); position: relative;">
                <i class="ri-file-pdf-line" style="font-size: 3rem; color: var(--error-color);"></i>
                <div id="rotation-indicator-${i}" style="position: absolute; top: 5px; right: 5px; background: var(--primary-color); color: white; padding: 2px 6px; border-radius: 4px; font-size: 0.75rem;">0°</div>
            </div>
            <div style="font-size: 0.875rem; font-weight: 500;">Page ${i + 1}</div>
        `;

        pageDiv.addEventListener('click', () => rotatePage(i));
        pagesContainer.appendChild(pageDiv);
        pageRotations[i] = 0;
    }
}

function rotatePage(pageIndex) {
    pageRotations[pageIndex] = (pageRotations[pageIndex] + currentRotation) % 360;
    document.getElementById(`rotation-indicator-${pageIndex}`).textContent = pageRotations[pageIndex] + '°';
}

applyBtn.addEventListener('click', async () => {
    if (!pdfDoc) return;

    applyBtn.disabled = true;
    applyBtn.innerHTML = '<i class="ri-loader-4-line ri-spin"></i> Rotating...';

    try {
        const pages = pdfDoc.getPages();

        for (let i = 0; i < pages.length; i++) {
            if (pageRotations[i] !== 0) {
                pages[i].setRotation(PDFLib.degrees(pageRotations[i]));
            }
        }

        const pdfBytes = await pdfDoc.save();
        const blob = new Blob([pdfBytes], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);

        downloadLink.href = url;
        downloadArea.classList.remove('hidden');
        optionsArea.classList.add('hidden');

        alert('PDF rotated successfully!');
    } catch (error) {
        console.error(error);
        alert('Error rotating PDF');
    } finally {
        applyBtn.disabled = false;
        applyBtn.innerHTML = '<i class="ri-check-line"></i> Apply Rotation';
    }
});

resetBtn.addEventListener('click', () => {
    pdfDoc = null;
    pageRotations = {};
    downloadArea.classList.add('hidden');
    dropZone.classList.remove('hidden');
    pagesContainer.innerHTML = '';
});
