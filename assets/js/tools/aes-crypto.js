// AES Encrypt/Decrypt Tool
const password = document.getElementById('password');
const inputText = document.getElementById('input-text');
const outputText = document.getElementById('output-text');
const processBtn = document.getElementById('process-btn');
const copyBtn = document.getElementById('copy-btn');
const result = document.getElementById('result');
const errorDiv = document.getElementById('error');
const modeRadios = document.querySelectorAll('input[name="mode"]');

processBtn.addEventListener('click', process);

function process() {
    const mode = document.querySelector('input[name="mode"]:checked').value;
    const pass = password.value;
    const text = inputText.value;

    if (!pass) {
        showError('Please enter a password');
        return;
    }

    if (!text) {
        showError('Please enter text to ' + mode);
        return;
    }

    try {
        if (mode === 'encrypt') {
            const encrypted = CryptoJS.AES.encrypt(text, pass).toString();
            outputText.value = encrypted;
        } else {
            const decrypted = CryptoJS.AES.decrypt(text, pass).toString(CryptoJS.enc.Utf8);
            if (!decrypted) {
                throw new Error('Decryption failed - wrong password or invalid encrypted text');
            }
            outputText.value = decrypted;
        }
        result.style.display = 'block';
        errorDiv.style.display = 'none';
    } catch (e) {
        showError(e.message);
    }
}

function showError(message) {
    errorDiv.textContent = message;
    errorDiv.style.display = 'block';
    result.style.display = 'none';
}

copyBtn.addEventListener('click', () => {
    navigator.clipboard.writeText(outputText.value);
    const originalText = copyBtn.innerHTML;
    copyBtn.innerHTML = '<i class="ri-check-line"></i> Copied!';
    setTimeout(() => {
        copyBtn.innerHTML = originalText;
    }, 2000);
});
