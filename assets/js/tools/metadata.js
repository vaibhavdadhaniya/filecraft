// Edit PDF Metadata Tool
const dropZone = document.getElementById('drop-zone');
const fileInput = document.getElementById('file-input');
const formArea = document.getElementById('form-area');
const saveBtn = document.getElementById('save-btn');
const downloadArea = document.getElementById('download-area');
const downloadLink = document.getElementById('download-link');
const resetBtn = document.getElementById('reset-btn');

const titleInput = document.getElementById('title');
const authorInput = document.getElementById('author');
const subjectInput = document.getElementById('subject');
const keywordsInput = document.getElementById('keywords');
const creatorInput = document.getElementById('creator');

let pdfDoc = null;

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

        // Load existing metadata
        titleInput.value = pdfDoc.getTitle() || '';
        authorInput.value = pdfDoc.getAuthor() || '';
        subjectInput.value = pdfDoc.getSubject() || '';
        keywordsInput.value = pdfDoc.getKeywords() || '';
        creatorInput.value = pdfDoc.getCreator() || '';

        dropZone.classList.add('hidden');
        formArea.classList.remove('hidden');

    } catch (error) {
        console.error(error);
        alert('Error loading PDF file');
    }
}

saveBtn.addEventListener('click', async () => {
    if (!pdfDoc) return;

    saveBtn.disabled = true;
    saveBtn.innerHTML = '<i class="ri-loader-4-line ri-spin"></i> Saving...';

    try {
        // Update metadata
        if (titleInput.value) pdfDoc.setTitle(titleInput.value);
        if (authorInput.value) pdfDoc.setAuthor(authorInput.value);
        if (subjectInput.value) pdfDoc.setSubject(subjectInput.value);
        if (keywordsInput.value) pdfDoc.setKeywords(keywordsInput.value);
        if (creatorInput.value) pdfDoc.setCreator(creatorInput.value);

        pdfDoc.setProducer('FileCraft');
        pdfDoc.setModificationDate(new Date());

        const pdfBytes = await pdfDoc.save();
        const blob = new Blob([pdfBytes], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);

        downloadLink.href = url;
        downloadArea.classList.remove('hidden');
        formArea.classList.add('hidden');

        alert('Metadata updated successfully!');
    } catch (error) {
        console.error(error);
        alert('Error updating metadata');
    } finally {
        saveBtn.disabled = false;
        saveBtn.innerHTML = '<i class="ri-save-line"></i> Save Metadata';
    }
});

resetBtn.addEventListener('click', () => {
    pdfDoc = null;
    titleInput.value = '';
    authorInput.value = '';
    subjectInput.value = '';
    keywordsInput.value = '';
    creatorInput.value = '';
    downloadArea.classList.add('hidden');
    dropZone.classList.remove('hidden');
});
