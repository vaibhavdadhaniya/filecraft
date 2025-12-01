// Color Extractor Tool
const dropZone = document.getElementById('drop-zone');
const fileInput = document.getElementById('file-input');
const resultArea = document.getElementById('result-area');
const previewImg = document.getElementById('preview-img');
const colorsGrid = document.getElementById('colors-grid');
const resetBtn = document.getElementById('reset-btn');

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

function handleFile(file) {
    if (!file.type.startsWith('image/')) {
        alert('Please select an image file');
        return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
        const img = new Image();
        img.src = e.target.result;
        img.onload = () => {
            previewImg.src = e.target.result;
            extractColors(img);
            dropZone.classList.add('hidden');
            resultArea.classList.remove('hidden');
        };
    };
    reader.readAsDataURL(file);
}

function extractColors(img) {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    // Scale down for faster processing
    const scale = Math.min(1, 100 / Math.max(img.width, img.height));
    canvas.width = img.width * scale;
    canvas.height = img.height * scale;

    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;

    const colorMap = {};

    // Sample every 10th pixel for performance
    for (let i = 0; i < data.length; i += 40) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const a = data[i + 3];

        if (a < 128) continue; // Skip transparent pixels

        // Quantize colors to reduce variations
        const qr = Math.round(r / 32) * 32;
        const qg = Math.round(g / 32) * 32;
        const qb = Math.round(b / 32) * 32;

        const key = `${qr},${qg},${qb}`;
        colorMap[key] = (colorMap[key] || 0) + 1;
    }

    // Sort by frequency and get top 8 colors
    const sortedColors = Object.entries(colorMap)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 8)
        .map(([color]) => {
            const [r, g, b] = color.split(',').map(Number);
            return { r, g, b };
        });

    displayColors(sortedColors);
}

function displayColors(colors) {
    colorsGrid.innerHTML = '';

    colors.forEach(color => {
        const hex = rgbToHex(color.r, color.g, color.b);
        const colorCard = document.createElement('div');
        colorCard.style.cssText = 'border: 1px solid var(--border-color); border-radius: var(--radius-md); overflow: hidden; cursor: pointer;';
        colorCard.innerHTML = `
            <div style="background: ${hex}; height: 100px;"></div>
            <div style="padding: 0.75rem; text-align: center;">
                <p style="font-weight: 500; margin: 0;">${hex}</p>
                <p style="font-size: 0.75rem; color: var(--text-secondary); margin: 0.25rem 0 0 0;">rgb(${color.r}, ${color.g}, ${color.b})</p>
            </div>
        `;

        colorCard.addEventListener('click', () => {
            navigator.clipboard.writeText(hex);
            const originalHTML = colorCard.innerHTML;
            colorCard.innerHTML = '<div style="padding: 2rem; text-align: center;"><p style="color: var(--success-color);">✓ Copied!</p></div>';
            setTimeout(() => {
                colorCard.innerHTML = originalHTML;
            }, 1000);
        });

        colorsGrid.appendChild(colorCard);
    });
}

function rgbToHex(r, g, b) {
    return '#' + [r, g, b].map(x => {
        const hex = x.toString(16);
        return hex.length === 1 ? '0' + hex : hex;
    }).join('');
}

resetBtn.addEventListener('click', () => {
    resultArea.classList.add('hidden');
    dropZone.classList.remove('hidden');
    fileInput.value = '';
    colorsGrid.innerHTML = '';
});
