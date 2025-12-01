// Duplicate Line Remover Tool
const inputText = document.getElementById('input-text');
const outputText = document.getElementById('output-text');
const caseSensitive = document.getElementById('case-sensitive');
const removeBtn = document.getElementById('remove-btn');
const copyBtn = document.getElementById('copy-btn');
const stats = document.getElementById('stats');
const removedCount = document.getElementById('removed-count');

removeBtn.addEventListener('click', removeDuplicates);

function removeDuplicates() {
    const text = inputText.value;
    if (!text.trim()) {
        alert('Please enter some text');
        return;
    }

    const lines = text.split('\n');
    const seen = new Set();
    const unique = [];

    lines.forEach(line => {
        const key = caseSensitive.checked ? line : line.toLowerCase();
        if (!seen.has(key)) {
            seen.add(key);
            unique.push(line);
        }
    });

    outputText.value = unique.join('\n');
    const removed = lines.length - unique.length;
    removedCount.textContent = removed;
    stats.style.display = 'block';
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
