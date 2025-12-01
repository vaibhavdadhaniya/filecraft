// Text Diff Tool (Simple line-by-line comparison)
const text1 = document.getElementById('text1');
const text2 = document.getElementById('text2');
const compareBtn = document.getElementById('compare-btn');
const result = document.getElementById('result');
const diffOutput = document.getElementById('diff-output');

compareBtn.addEventListener('click', compareTex

ts);

function compareTexts() {
    const lines1 = text1.value.split('\n');
    const lines2 = text2.value.split('\n');
    const maxLines = Math.max(lines1.length, lines2.length);
    
    let html = '';
    
    for (let i = 0; i < maxLines; i++) {
        const line1 = lines1[i] || '';
        const line2 = lines2[i] || '';
        
        if (line1 === line2) {
            html += `<div style="padding: 0.25rem 0;">${escapeHtml(line1)}</div>`;
        } else {
            if (line1) {
                html += `<div style="background: #FEE2E2; padding: 0.25rem 0.5rem; margin: 0.25rem 0; border-left: 3px solid #EF4444;">- ${escapeHtml(line1)}</div>`;
            }
            if (line2) {
                html += `<div style="background: #D1FAE5; padding: 0.25rem 0.5rem; margin: 0.25rem 0; border-left: 3px solid #10B981;">+ ${escapeHtml(line2)}</div>`;
            }
        }
    }
    
    diffOutput.innerHTML = html || 'No differences found';
    result.style.display = 'block';
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
