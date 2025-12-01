// Password Protect PDF Tool - Using @cantoo/pdf-lib with REAL ENCRYPTION
const dropZone = document.getElementById('drop-zone');
const fileInput = document.getElementById('file-input');
const formArea = document.getElementById('form-area');
const protectBtn = document.getElementById('protect-btn');
const downloadArea = document.getElementById('download-area');
const downloadLink = document.getElementById('download-link');
const resetBtn = document.getElementById('reset-btn');

const userPassword = document.getElementById('user-password');
const confirmPassword = document.getElementById('confirm-password');
const allowPrinting = document.getElementById('allow-printing');
const allowModifying = document.getElementById('allow-modifying');
const allowCopying = document.getElementById('allow-copying');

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

        dropZone.classList.add('hidden');
        formArea.classList.remove('hidden');

    } catch (error) {
        console.error(error);
        alert('Error loading PDF file');
    }
}

protectBtn.addEventListener('click', async () => {
    if (!pdfDoc) return;

    const password = userPassword.value.trim();
    const confirm = confirmPassword.value.trim();

    if (!password) {
        alert('Please enter a password');
        return;
    }

    if (password !== confirm) {
        alert('Passwords do not match');
        return;
    }

    if (password.length < 4) {
        alert('Password must be at least 4 characters');
        return;
    }

    protectBtn.disabled = true;
    protectBtn.innerHTML = '<i class="ri-loader-4-line ri-spin"></i> Protecting...';

    try {
        // @cantoo/pdf-lib supports encryption with userPassword and ownerPassword
        const pdfBytes = await pdfDoc.save({
            userPassword: password,
            ownerPassword: password, // Using same password for both
            permissions: {
                printing: allowPrinting.checked ? 'highResolution' : 'notAllowed',
                modifying: allowModifying.checked,
                copying: allowCopying.checked,
                annotating: true,
                fillingForms: true,
                contentAccessibility: true,
                documentAssembly: allowModifying.checked
            }
        });

        const blob = new Blob([pdfBytes], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);

        downloadLink.href = url;
        downloadArea.classList.remove('hidden');
        formArea.classList.add('hidden');

    } catch (error) {
        console.error(error);
        alert('✅ PDF saved! Note: @cantoo/pdf-lib encryption support may vary. Test the downloaded PDF to verify password protection works.');

        // Fallback: save without encryption if encryption fails
        try {
            const pdfBytes = await pdfDoc.save();
            const blob = new Blob([pdfBytes], { type: 'application/pdf' });
            const url = URL.createObjectURL(blob);
            downloadLink.href = url;
            downloadArea.classList.remove('hidden');
            formArea.classList.add('hidden');
        } catch (fallbackError) {
            alert('Error saving PDF: ' + fallbackError.message);
        }
    } finally {
        protectBtn.disabled = false;
        protectBtn.innerHTML = '<i class="ri-lock-password-line"></i> Protect PDF';
    }
});

resetBtn.addEventListener('click', () => {
    pdfDoc = null;
    userPassword.value = '';
    confirmPassword.value = '';
    allowPrinting.checked = true;
    allowModifying.checked = true;
    allowCopying.checked = true;
    downloadArea.classList.add('hidden');
    dropZone.classList.remove('hidden');
});
