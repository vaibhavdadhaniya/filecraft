import { setupDropZone, formatBytes, validateFileSize, showToast } from '../core/utils.js';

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

let selectedFile = null;

setupDropZone('drop-zone', 'file-input', handleFileSelect);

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
