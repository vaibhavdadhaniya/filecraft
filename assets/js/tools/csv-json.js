// CSV ↔ JSON Converter
const inputText = document.getElementById('input-text');
const outputText = document.getElementById('output-text');
const convertBtn = document.getElementById('convert-btn');
const copyBtn = document.getElementById('copy-btn');
const errorDiv = document.getElementById('error');
const directionRadios = document.querySelectorAll('input[name="direction"]');

convertBtn.addEventListener('click', convert);

function convert() {
    const direction = document.querySelector('input[name="direction"]:checked').value;
    
    try {
        if (direction === 'csv-to-json') {
            csvToJson();
        } else {
            jsonToCsv();
        }
        errorDiv.style.display = 'none';
    } catch (e) {
        errorDiv.textContent = 'Error: ' + e.message;
        errorDiv.style.display = 'block';
    }
}

function csvToJson() {
    const csv = inputText.value.trim();
    if (!csv) throw new Error('Please enter CSV data');
    
    const lines = csv.split('\n');
    const headers = lines[0].split(',').map(h => h.trim());
    const result = [];
    
    for (let i = 1; i < lines.length; i++) {
        if (!lines[i].trim()) continue;
        const values = lines[i].split(',').map(v => v.trim());
        const obj = {};
        headers.forEach((header, index) => {
            obj[header] = values[index] || '';
        });
        result.push(obj);
    }
    
    outputText.value = JSON.stringify(result, null, 2);
}

function jsonToCsv() {
    const json = JSON.parse(inputText.value);
    if (!Array.isArray(json)) throw new Error('JSON must be an array of objects');
    if (json.length === 0) throw new Error('JSON array is empty');
    
    const headers = Object.keys(json[0]);
    let csv = headers.join(',') + '\n';
    
    json.forEach(obj => {
        const values = headers.map(header => {
            const value = obj[header] || '';
            return typeof value === 'string' && value.includes(',') ? `"${value}"` : value;
        });
        csv += values.join(',') + '\n';
    });
    
    outputText.value = csv;
}

copyBtn.addEventListener('click', () => {
    if (!outputText.value) {
        alert('No output to copy');
        return;
    }
    navigator.clipboard.writeText(outputText.value);
    const originalText = copyBtn.innerHTML;
    copyBtn.innerHTML = '<i class="ri-check-line"></i> Copied!';
    setTimeout(() => {
        copyBtn.innerHTML = originalText;
    }, 2000);
});
