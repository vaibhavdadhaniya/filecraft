// JSON Diff Tool
const json1 = document.getElementById('json1');
const json2 = document.getElementById('json2');
const compareBtn = document.getElementById('compare-btn');
const result = document.getElementById('result');
const diffOutput = document.getElementById('diff-output');
const errorDiv = document.getElementById('error');

compareBtn.addEventListener('click', compareJSON);

function compareJSON() {
    try {
        const obj1 = JSON.parse(json1.value);
        const obj2 = JSON.parse(json2.value);
        
        const diffs = findDifferences(obj1, obj2);
        
        if (diffs.length === 0) {
            diffOutput.innerHTML = '<p style="color: var(--success-color);">✓ No differences found - JSON objects are identical</p>';
        } else {
            let html = '<div style="display: flex; flex-direction: column; gap: 0.5rem;">';
            diffs.forEach(diff => {
                const color = diff.type === 'added' ? '#10B981' : diff.type === 'removed' ? '#EF4444' : '#F59E0B';
                const bg = diff.type === 'added' ? '#D1FAE5' : diff.type === 'removed' ? '#FEE2E2' : '#FEF3C7';
                const symbol = diff.type === 'added' ? '+' : diff.type === 'removed' ? '-' : '~';
                html += `<div style="background: ${bg}; padding: 0.5rem; border-left: 3px solid ${color}; border-radius: var(--radius-sm);">
                    <strong>${symbol} ${diff.path}</strong>: ${diff.message}
                </div>`;
            });
            html += '</div>';
            diffOutput.innerHTML = html;
        }
        
        result.style.display = 'block';
        errorDiv.style.display = 'none';
    } catch (e) {
        errorDiv.textContent = 'Invalid JSON: ' + e.message;
        errorDiv.style.display = 'block';
        result.style.display = 'none';
    }
}

function findDifferences(obj1, obj2, path = '') {
    const diffs = [];
    const keys1 = Object.keys(obj1 || {});
    const keys2 = Object.keys(obj2 || {});
    const allKeys = new Set([...keys1, ...keys2]);
    
    allKeys.forEach(key => {
        const currentPath = path ? `${path}.${key}` : key;
        const val1 = obj1?.[key];
        const val2 = obj2?.[key];
        
        if (!(key in obj1)) {
            diffs.push({ path: currentPath, type: 'added', message: `Added with value: ${JSON.stringify(val2)}` });
        } else if (!(key in obj2)) {
            diffs.push({ path: currentPath, type: 'removed', message: `Removed (was: ${JSON.stringify(val1)})` });
        } else if (typeof val1 === 'object' && val1 !== null && typeof val2 === 'object' && val2 !== null) {
            diffs.push(...findDifferences(val1, val2, currentPath));
        } else if (val1 !== val2) {
            diffs.push({ path: currentPath, type: 'changed', message: `Changed from ${JSON.stringify(val1)} to ${JSON.stringify(val2)}` });
        }
    });
    
    return diffs;
}
