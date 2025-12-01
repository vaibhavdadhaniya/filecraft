// Delete PDF Pages Tool
const dropZone = document.getElementById('drop-zone');
const fileInput = document.getElementById('file-input');
const optionsArea = document.getElementById('options-area');
const pagesContainer = document.getElementById('pages-container');
const deleteBtn = document.getElementById('delete-btn');
const downloadArea = document.getElementById('download-area');
const downloadLink = document.getElementById('download-link');
const resetBtn = document.getElementById('reset-btn');

let pdfDoc = null;
let pagesToDelete = new Set();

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
        pageDiv.dataset.pageIndex = i;
        pageDiv.innerHTML = `
            <div style="background: #f3f4f6; height: 150px; display: flex; align-items: center; justify-content: center; margin-bottom: 0.5rem; border-radius: var(--radius-sm); position: relative;">
                <i class="ri-file-pdf-line" style="font-size: 3rem; color: var(--error-color);"></i>
                <div class="delete-indicator" style="display: none; position: absolute; top: 0; left: 0; right: 0; bottom: 0; background: rgba(239, 68, 68, 0.9); align-items: center; justify-content: center; border-radius: var(--radius-sm);">
                    <i class="ri-close-line" style="font-size: 4rem; color: white;"></i>
                </div>
            </div>
            <div style="font-size: 0.875rem; font-weight: 500;">Page ${i + 1}</div>
        `;

        pageDiv.addEventListener('click', () => togglePageSelection(i, pageDiv));
        pagesContainer.appendChild(pageDiv);
    }
}

function togglePageSelection(pageIndex, pageDiv) {
    if (pagesToDelete.has(pageIndex)) {
        pagesToDelete.delete(pageIndex);
        pageDiv.style.borderColor = 'var(--border-color)';
        pageDiv.querySelector('.delete-indicator').style.display = 'none';
    } else {
        pagesToDelete.add(pageIndex);
        pageDiv.style.borderColor = 'var(--error-color)';
        pageDiv.querySelector('.delete-indicator').style.display = 'flex';
    }

    deleteBtn.textContent = `Delete ${pagesToDelete.size} Page${pagesToDelete.size !== 1 ? 's' : ''}`;
}

deleteBtn.addEventListener('click', async () => {
    if (!pdfDoc || pagesToDelete.size === 0) {
        alert('Please select at least one page to delete');
        return;
    }

    if (pagesToDelete.size === pdfDoc.getPageCount()) {
        alert('Cannot delete all pages. At least one page must remain.');
        return;
    }

    deleteBtn.disabled = true;
    deleteBtn.innerHTML = '<i class="ri-loader-4-line ri-spin"></i> Deleting...';

    try {
        const newPdf = await PDFLib.PDFDocument.create();
        const pageCount = pdfDoc.getPageCount();

        for (let i = 0; i < pageCount; i++) {
            if (!pagesToDelete.has(i)) {
                const [copiedPage] = await newPdf.copyPages(pdfDoc, [i]);
                newPdf.addPage(copiedPage);
            }
        }

        const pdfBytes = await newPdf.save();
        const blob = new Blob([pdfBytes], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);

        downloadLink.href = url;
        downloadArea.classList.remove('hidden');
        optionsArea.classList.add('hidden');

        alert(`Successfully deleted ${pagesToDelete.size} page(s)!`);
    } catch (error) {
        console.error(error);
        alert('Error deleting pages');
    } finally {
        deleteBtn.disabled = false;
        deleteBtn.innerHTML = '<i class="ri-delete-bin-line"></i> Delete Selected Pages';
    }
});

resetBtn.addEventListener('click', () => {
    pdfDoc = null;
    pagesToDelete.clear();
    downloadArea.classList.add('hidden');
    dropZone.classList.remove('hidden');
    pagesContainer.innerHTML = '';
});
