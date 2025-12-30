// DOM Elements
const mainForm = document.getElementById('mainForm');
const modeSelect = document.getElementById('modeSelect');
const charactersInput = document.getElementById('charactersInput');
const dynamicField = document.getElementById('dynamicField');
const statusMessage = document.getElementById('statusMessage');
const resultsSection = document.getElementById('resultsSection');
const resultsGrid = document.getElementById('resultsGrid');
const resultsCount = document.getElementById('resultsCount');
const searchResults = document.getElementById('searchResults');
const noResults = document.getElementById('noResults');

let allResults = [];
let dynamicInput = null;

// Mode Change Handler - Show dynamic field based on mode
modeSelect.addEventListener('change', (e) => {
    const mode = e.target.value;
    dynamicField.innerHTML = '';
    statusMessage.className = 'status-message';
    resultsSection.classList.remove('show');
    allResults = [];
    
    if (mode === 'generate') {
        dynamicField.innerHTML = `
            <label for="itemsInput">Number of Items</label>
            <input 
                type="number" 
                id="itemsInput" 
                placeholder="How many items? (1-10000)"
                min="1" 
                max="10000"
                required
            >
            <span class="hint">Maximum 10,000 items</span>
        `;
        dynamicInput = document.getElementById('itemsInput');
        addInputValidation(dynamicInput, 'number');
    } else if (mode === 'getWord') {
        dynamicField.innerHTML = `
            <label for="indexInput">Index Position</label>
            <input 
                type="number" 
                id="indexInput" 
                placeholder="Enter index (starting from 0)"
                min="0"
                required
            >
            <span class="hint">Position starts at 0</span>
        `;
        dynamicInput = document.getElementById('indexInput');
        addInputValidation(dynamicInput, 'number');
    } else if (mode === 'getIndex') {
        dynamicField.innerHTML = `
            <label for="wordInput">Search Word</label>
            <input 
                type="text" 
                id="wordInput" 
                placeholder="Enter word to find"
                required
            >
            <span class="hint">Must use characters from your set</span>
        `;
        dynamicInput = document.getElementById('wordInput');
        addInputValidation(dynamicInput, 'text');
    }
});

// Validation Functions
function validateCharacters(input) {
    if (!input || input.trim() === '') {
        return { valid: false, message: 'Character set cannot be empty' };
    }
    if (input.length < 2) {
        return { valid: false, message: 'Minimum 2 characters required' };
    }
    const uniqueChars = new Set(input.split(''));
    if (uniqueChars.size !== input.length) {
        return { valid: false, message: 'All characters must be unique' };
    }
    return { valid: true };
}

function validateNumber(value, min, max) {
    const num = parseInt(value);
    if (isNaN(num)) {
        return { valid: false, message: 'Please enter a valid number' };
    }
    if (num < min) {
        return { valid: false, message: `Value must be at least ${min}` };
    }
    if (max && num > max) {
        return { valid: false, message: `Value cannot exceed ${max}` };
    }
    return { valid: true, value: num };
}

function validateWord(word, characters) {
    if (!word || word.trim() === '') {
        return { valid: false, message: 'Word cannot be empty' };
    }
    const charSet = new Set(characters.split(''));
    for (let char of word) {
        if (!charSet.has(char)) {
            return { valid: false, message: `Character "${char}" is not in your character set` };
        }
    }
    return { valid: true };
}

// Add real-time validation to inputs
function addInputValidation(input, type) {
    input.addEventListener('input', (e) => {
        const value = e.target.value.trim();
        if (value.length > 0) {
            let isValid = false;
            if (type === 'number') {
                const min = input.id === 'itemsInput' ? 1 : 0;
                const max = input.id === 'itemsInput' ? 10000 : null;
                isValid = validateNumber(value, min, max).valid;
            } else if (type === 'text' && input.id === 'wordInput') {
                const chars = charactersInput.value.trim();
                if (chars.length > 0) {
                    isValid = validateWord(value, chars).valid;
                }
            }
            e.target.className = isValid ? 'valid' : 'invalid';
        } else {
            e.target.className = '';
        }
    });
}

// Characters input validation
charactersInput.addEventListener('input', (e) => {
    const value = e.target.value.trim();
    if (value.length > 0) {
        const validation = validateCharacters(value);
        e.target.className = validation.valid ? 'valid' : 'invalid';
    } else {
        e.target.className = '';
    }
});

// Display Functions
function showMessage(message, isError = false) {
    statusMessage.textContent = message;
    statusMessage.className = `status-message show ${isError ? 'error' : 'success'}`;
}

function displayResults(data, characters) {
    allResults = data;
    resultsGrid.innerHTML = '';
    
    data.forEach((value, index) => {
        const item = document.createElement('div');
        item.className = 'result-row';
        item.innerHTML = `
            <div class="value">${value}</div>
            <div class="index-number">#${index}</div>
        `;
        resultsGrid.appendChild(item);
    });

    resultsCount.textContent = `${data.length} items | "${characters}"`;
    resultsSection.classList.add('show');
    searchResults.value = '';
    noResults.style.display = 'none';
    
    setTimeout(() => {
        resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
}

// Search Functionality
searchResults.addEventListener('input', (e) => {
    const searchTerm = e.target.value.toLowerCase().trim();
    
    if (!searchTerm) {
        // Show all results
        const rows = resultsGrid.querySelectorAll('.result-row');
        rows.forEach(row => row.style.display = '');
        noResults.style.display = 'none';
        return;
    }
    
    let visibleCount = 0;
    const rows = resultsGrid.querySelectorAll('.result-row');
    
    rows.forEach((row, index) => {
        const value = allResults[index];
        if (value.toLowerCase().includes(searchTerm) || index.toString().includes(searchTerm)) {
            row.style.display = '';
            visibleCount++;
        } else {
            row.style.display = 'none';
        }
    });
    
    noResults.style.display = visibleCount === 0 ? 'block' : 'none';
});

// Form Submit Handler
mainForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const mode = modeSelect.value;
    const characters = charactersInput.value.trim();
    
    // Validate characters
    const charValidation = validateCharacters(characters);
    if (!charValidation.valid) {
        showMessage(charValidation.message, true);
        return;
    }
    
    try {
        if (mode === 'generate') {
            const itemsInput = document.getElementById('itemsInput');
            const itemsWanted = itemsInput.value.trim();
            const numValidation = validateNumber(itemsWanted, 1, 10000);
            
            if (!numValidation.valid) {
                showMessage(numValidation.message, true);
                return;
            }
            
            const result = numberSystemGenerator(characters, numValidation.value);
            showMessage(`Successfully generated ${result.length} items`);
            displayResults(result, characters);
            
        } else if (mode === 'getWord') {
            const indexInput = document.getElementById('indexInput');
            const index = indexInput.value.trim();
            const indexValidation = validateNumber(index, 0);
            
            if (!indexValidation.valid) {
                showMessage(indexValidation.message, true);
                return;
            }
            
            const result = getIndexedWord(characters, indexValidation.value);
            showMessage(`Word at index ${indexValidation.value} is: "${result}"`);
            resultsSection.classList.remove('show');
            
        } else if (mode === 'getIndex') {
            const wordInput = document.getElementById('wordInput');
            const word = wordInput.value.trim();
            const wordValidation = validateWord(word, characters);
            
            if (!wordValidation.valid) {
                showMessage(wordValidation.message, true);
                return;
            }
            
            const result = getIndexNumber(characters, word);
            
            if (result === -1) {
                showMessage(`Word "${word}" not found in the system`, true);
            } else {
                showMessage(`Index of "${word}" is: ${result}`);
            }
            resultsSection.classList.remove('show');
        }
    } catch (error) {
        showMessage(`Error: ${error.message}`, true);
    }
});
