// CSV Viewer Tool
const csvInput = document.getElementById('csv-input');
const viewBtn = document.getElementById('view-btn');
const tableContainer = document.getElementById('table-container');

viewBtn.addEventListener('click', viewCSV);

function viewCSV() {
    const csv = csvInput.value.trim();
    if (!csv) {
        alert('Please enter CSV data');
        return;
    }

    const lines = csv.split('\n').filter(line => line.trim());
    if (lines.length === 0) return;

    const headers = lines[0].split(',').map(h => h.trim());
    
    let html = '<table style="width: 100%; border-collapse: collapse; background: white;">';
    html += '<thead><tr>';
    headers.forEach(header => {
        html += `<th style="padding: 0.75rem; text-align: left; background: var(--primary-color); color: white; border: 1px solid var(--border-color);">${escapeHtml(header)}</th>`;
    });
    html += '</tr></thead><tbody>';

    for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(',').map(v => v.trim());
        html += '<tr>';
        values.forEach(value => {
            html += `<td style="padding: 0.75rem; border: 1px solid var(--border-color);">${escapeHtml(value)}</td>`;
        });
        html += '</tr>';
    }

    html += '</tbody></table>';
    tableContainer.innerHTML = html;
    tableContainer.style.display = 'block';
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
