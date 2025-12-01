// Password Generator Tool
const lengthSlider = document.getElementById('length-slider');
const lengthValue = document.getElementById('length-value');
const uppercaseCheck = document.getElementById('uppercase');
const lowercaseCheck = document.getElementById('lowercase');
const numbersCheck = document.getElementById('numbers');
const symbolsCheck = document.getElementById('symbols');
const generateBtn = document.getElementById('generate-btn');
const passwordOutput = document.getElementById('password-output');
const passwordText = document.getElementById('password-text');
const copyBtn = document.getElementById('copy-btn');

const UPPERCASE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const LOWERCASE = 'abcdefghijklmnopqrstuvwxyz';
const NUMBERS = '0123456789';
const SYMBOLS = '!@#$%^&*()_+-=[]{}|;:,.<>?';

lengthSlider.addEventListener('input', () => {
    lengthValue.textContent = lengthSlider.value;
});

generateBtn.addEventListener('click', generatePassword);

function generatePassword() {
    const length = parseInt(lengthSlider.value);
    let charset = '';

    if (uppercaseCheck.checked) charset += UPPERCASE;
    if (lowercaseCheck.checked) charset += LOWERCASE;
    if (numbersCheck.checked) charset += NUMBERS;
    if (symbolsCheck.checked) charset += SYMBOLS;

    if (charset === '') {
        alert('Please select at least one character type');
        return;
    }

    let password = '';
    const array = new Uint32Array(length);
    crypto.getRandomValues(array);

    for (let i = 0; i < length; i++) {
        password += charset[array[i] % charset.length];
    }

    passwordText.textContent = password;
    passwordOutput.style.display = 'block';
}

copyBtn.addEventListener('click', () => {
    navigator.clipboard.writeText(passwordText.textContent);
    const originalText = copyBtn.innerHTML;
    copyBtn.innerHTML = '<i class="ri-check-line"></i> Copied!';
    setTimeout(() => {
        copyBtn.innerHTML = originalText;
    }, 2000);
});
