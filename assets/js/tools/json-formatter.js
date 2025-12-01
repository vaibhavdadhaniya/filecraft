// JSON Formatter Tool
const inputJson = document.getElementById('input-json');
const outputJson = document.getElementById('output-json');
const indentSlider = document.getElementById('indent-slider');
const indentValue = document.getElementById('indent-value');
const formatBtn = document.getElementById('format-btn');
const minifyBtn = document.getElementById('minify-btn');
const copyBtn = document.getElementById('copy-btn');
const errorDiv = document.getElementById('error');

indentSlider.addEventListener('input', () => {
    indentValue.textContent = indentSlider.value;
});

formatBtn.addEventListener('click', () => {
    try {
        const json = JSON.parse(inputJson.value);
        const indent = parseInt(indentSlider.value);
        outputJson.value = JSON.stringify(json, null, indent);
        errorDiv.style.display = 'none';
    } catch (e) {
        errorDiv.textContent = 'Invalid JSON: ' + e.message;
        errorDiv.style.display = 'block';
    }
});

minifyBtn.addEventListener('click', () => {
    try {
        const json = JSON.parse(inputJson.value);
        outputJson.value = JSON.stringify(json);
        errorDiv.style.display = 'none';
    } catch (e) {
        errorDiv.textContent = 'Invalid JSON: ' + e.message;
        errorDiv.style.display = 'block';
    }
});

copyBtn.addEventListener('click', () => {
    if (!outputJson.value) {
        alert('No output to copy');
        return;
    }
    navigator.clipboard.writeText(outputJson.value);
    const originalText = copyBtn.innerHTML;
    copyBtn.innerHTML = '<i class="ri-check-line"></i> Copied!';
    setTimeout(() => {
        copyBtn.innerHTML = originalText;
    }, 2000);
});
