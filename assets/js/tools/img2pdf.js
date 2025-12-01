import { setupDropZone, formatBytes, validateFileSize, showToast } from '../core/utils.js';

const dropZone = document.getElementById('drop-zone');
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

setupDropZone('drop-zone', 'file-input', handleFilesSelect);

function handleFilesSelect(files) {
    const newFiles = Array.from(files).filter(file => file.type === 'image/jpeg' || file.type === 'image/png');

    if (newFiles.length === 0) {
        showToast('Please select JPG or PNG images.', 'error');
        return;
    }

    for (const file of newFiles) {
        const validation = validateFileSize(file);
        if (!validation.valid) {
            showToast(validation.error, 'error');
            return;
        }
    }

    selectedFiles = [...selectedFiles, ...newFiles];
    updateUI();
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
        const doc = new jsPDF({
            orientation: orientation,
            unit: 'mm',
            format: pageSize === 'fit' ? 'a4' : pageSize // Default to A4 for init, will change if fit
        });

        // Remove the default first page if we are going to add pages manually or if fit mode
        // Actually jsPDF starts with one page. We can edit it or add new ones.

        for (let i = 0; i < selectedFiles.length; i++) {
            const file = selectedFiles[i];
            const imgData = await readFileAsDataURL(file);
            const imgProps = doc.getImageProperties(imgData);

            if (i > 0) doc.addPage();

            const pageWidth = doc.internal.pageSize.getWidth();
            const pageHeight = doc.internal.pageSize.getHeight();

            if (pageSize === 'fit') {
                // Resize page to match image
                // Convert px to mm (approx 1px = 0.264583 mm)
                const imgWidthMm = imgProps.width * 0.264583;
                const imgHeightMm = imgProps.height * 0.264583;
                doc.deletePage(i + 1); // Delete the current blank page
                doc.addPage([imgWidthMm, imgHeightMm], imgWidthMm > imgHeightMm ? 'l' : 'p');
                doc.addImage(imgData, 'JPEG', 0, 0, imgWidthMm, imgHeightMm);
            } else {
                // Fit image to page
                const ratio = Math.min(pageWidth / imgProps.width, pageHeight / imgProps.height);
                const imgWidth = imgProps.width * ratio; // This logic is wrong for jsPDF addImage which expects mm or units
                // jsPDF addImage(data, format, x, y, w, h)
                // We need to calculate w and h in mm to fit the page

                // Better approach:
                // Calculate aspect ratio
                const imgRatio = imgProps.width / imgProps.height;
                const pageRatio = pageWidth / pageHeight;

                let w, h;
                if (imgRatio > pageRatio) {
                    w = pageWidth - 20; // 10mm margin
                    h = w / imgRatio;
                } else {
                    h = pageHeight - 20;
                    w = h * imgRatio;
                }

                const x = (pageWidth - w) / 2;
                const y = (pageHeight - h) / 2;

                doc.addImage(imgData, 'JPEG', x, y, w, h);
            }
        }

        const pdfBlob = doc.output('blob');
        const url = URL.createObjectURL(pdfBlob);

        downloadLink.href = url;
        downloadArea.classList.remove('hidden');
        actionArea.classList.add('hidden');
        optionsArea.classList.add('hidden');
        fileList.classList.add('hidden');

        showToast('PDF created successfully!', 'success');

    } catch (error) {
        console.error(error);
        showToast('Error converting images to PDF.', 'error');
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
    updateUI();
});
