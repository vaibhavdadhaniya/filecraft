// Extract Text from PDF Tool
const dropZone = document.getElementById('drop-zone');
const fileInput = document.getElementById('file-input');
const resultArea = document.getElementById('result-area');
const textOutput = document.getElementById('text-output');
const pageCount = document.getElementById('page-count');
const copyBtn = document.getElementById('copy-btn');
const downloadLink = document.getElementById('download-link');
const resetBtn = document.getElementById('reset-btn');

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
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

        let extractedText = '';
        const numPages = pdf.numPages;

        for (let i = 1; i <= numPages; i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            const pageText = textContent.items.map(item => item.str).join(' ');
            extractedText += `\n--- Page ${i} ---\n${pageText}\n`;
        }

        textOutput.value = extractedText.trim();
        pageCount.textContent = `Extracted text from ${numPages} page${numPages !== 1 ? 's' : ''}`;

        // Create download link
        const blob = new Blob([extractedText], { type: 'text/plain' });
        downloadLink.href = URL.createObjectURL(blob);

        dropZone.classList.add('hidden');
        resultArea.classList.remove('hidden');

    } catch (error) {
        console.error(error);
        alert('Error extracting text from PDF');
    }
}

copyBtn.addEventListener('click', () => {
    textOutput.select();
    document.execCommand('copy');
    copyBtn.innerHTML = '<i class="ri-check-line"></i> Copied!';
    setTimeout(() => {
        copyBtn.innerHTML = '<i class="ri-file-copy-line"></i> Copy Text';
    }, 2000);
});

resetBtn.addEventListener('click', () => {
    textOutput.value = '';
    resultArea.classList.add('hidden');
    dropZone.classList.remove('hidden');
});
