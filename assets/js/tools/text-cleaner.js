// Text Cleaner Tool
const inputText = document.getElementById('input-text');
const outputText = document.getElementById('output-text');
const trimLines = document.getElementById('trim-lines');
const removeExtraSpaces = document.getElementById('remove-extra-spaces');
const removeEmptyLines = document.getElementById('remove-empty-lines');
const removeTabs = document.getElementById('remove-tabs');
const caseConversion = document.getElementById('case-conversion');
const cleanBtn = document.getElementById('clean-btn');
const copyBtn = document.getElementById('copy-btn');

cleanBtn.addEventListener('click', cleanText);

function cleanText() {
    let text = inputText.value;
    if (!text) {
        alert('Please enter some text');
        return;
    }

    let lines = text.split('\n');

    // Trim lines
    if (trimLines.checked) {
        lines = lines.map(line => line.trim());
    }

    // Remove extra spaces
    if (removeExtraSpaces.checked) {
        lines = lines.map(line => line.replace(/\s+/g, ' '));
    }

    // Remove tabs
    if (removeTabs.checked) {
        lines = lines.map(line => line.replace(/\t/g, ' '));
    }

    // Remove empty lines
    if (removeEmptyLines.checked) {
        lines = lines.filter(line => line.length > 0);
    }

    text = lines.join('\n');

    // Case conversion
    switch (caseConversion.value) {
        case 'lowercase':
            text = text.toLowerCase();
            break;
        case 'uppercase':
            text = text.toUpperCase();
            break;
        case 'titlecase':
            text = text.replace(/\w\S*/g, word =>
                word.charAt(0).toUpperCase() + word.substr(1).toLowerCase()
            );
            break;
    }

    outputText.value = text;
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
