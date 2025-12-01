// Word Counter Tool
const textInput = document.getElementById('text-input');
const wordCount = document.getElementById('word-count');
const charCount = document.getElementById('char-count');
const lineCount = document.getElementById('line-count');
const paraCount = document.getElementById('para-count');
const readingTime = document.getElementById('reading-time');

textInput.addEventListener('input', updateCounts);

function updateCounts() {
    const text = textInput.value;

    // Words
    const words = text.trim().split(/\s+/).filter(word => word.length > 0);
    wordCount.textContent = words.length;

    // Characters
    charCount.textContent = text.length;

    // Lines
    const lines = text.split('\n').length;
    lineCount.textContent = lines;

    // Paragraphs
    const paragraphs = text.split(/\n\n+/).filter(para => para.trim().length > 0);
    paraCount.textContent = paragraphs.length;

    // Reading time (average 200 words per minute)
    const minutes = Math.ceil(words.length / 200);
    readingTime.textContent = minutes + ' min';
}
