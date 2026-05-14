document.addEventListener('DOMContentLoaded', function() {
    initCalculator();
    updateStats();
    updateMemoryDisplay();
    loadHistory();
});

function initCalculator() {
    // Button event listeners
    document.querySelectorAll('.btn, .quick-btn').forEach(btn => {
        btn.addEventListener('click', handleButtonClick);
    });

    document.getElementById('expression-input').addEventListener('input', updateDisplay);
    document.getElementById('expression-input').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') calculateExpression();
    });

    document.getElementById('ai-calculate-btn').addEventListener('click', aiCalculate);
    document.getElementById('clear-btn').addEventListener('click', clearAll);
    document.getElementById('memory-save-btn').addEventListener('click', saveToMemory);
    document.getElementById('memory-recall-btn').addEventListener('click', recallMemory);
    document.getElementById('clear-history').addEventListener('click', clearHistory);

    // Modal
    document.querySelector('.modal-close').addEventListener('click', closeModal);
    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) closeModal();
    });
}

function handleButtonClick(e) {
    const value = e.target.dataset.value;
    if (!value) return;

    const input = document.getElementById('expression-input');
    let current = input.value;

    if (value === '=') {
        calculateExpression();
    } else if (['+', '-', '*', '/', '.', '0','1','2','3','4','5','6','7','8','9'].includes(value)) {
        if (current === '0' && !['.', 'π'].includes(value)) {
            input.value = value;
        } else {
            input.value += value;
        }
    } else {
        handleQuickFunction(value);
    }

    updateDisplay();
}

function handleQuickFunction(func) {
    const input = document.getElementById('expression-input');
    const current = parseFloat(window.AICalculator.result || 0);

    switch(func) {
        case 'sqrt':
            input.value = `sqrt(${current})`;
            calculateExpression();
            break;
        case 'percent':
            input.value = `${current}/100`;
            calculateExpression();
            break;
        case 'pi':
            input.value += 'π';
            break;
        case 'tax15':
            input.value = `(${current} * 0.15)`;
            calculateExpression();
            break;
        case 'discount20':
            input.value = `${current} * 0.8`;
            calculateExpression();
            break;
    }
}

function updateDisplay() {
    document.getElementById('main-display').textContent = 
        document.getElementById('expression-input').value || '0';
}

async function calculateExpression() {
    const input = document.getElementById('expression-input');
    const expression = input.value.trim();
    
    if (!expression) return;

    const result = window.AICalculator.calculate(expression);
    input.value = window.AICalculator.result;
    
    document.getElementById('main-display').textContent = 
        window.AICalculator.formatNumber(window.AICalculator.result);
    
    updateStats();
    updateMemoryDisplay();
    showStructuredOutput(result.structured);
}

async function aiCalculate() {
    const nlInput = document.getElementById('nl-input');
    const expression = nlInput.value.trim();
    
    if (!expression) return;

    document.getElementById('expression-input').value = expression;
    calculateExpression();
    nlInput.value = '';
}

function saveToMemory() {
    const result = window.AICalculator.result;
    window.CalcMemory.save(result);
    updateMemoryDisplay();
    updateMemorySlotsUI();
}

function recallMemory() {
    const memoryValue = window.CalcMemory.recall();
    document.getElementById('expression-input').value = memoryValue;
    updateDisplay();
}

function clearAll() {
    document.getElementById('expression-input').value = '';
    document.getElementById('main-display').textContent = '0';
    window.AICalculator.expression = '0';
}

function clearHistory() {
    window.AICalculator.clearHistory();
    loadHistory();
    updateStats();
}

function updateMemoryDisplay() {
    document.getElementById('memory-display').textContent = 
        `M: ${window.CalcMemory.getMemoryString().slice(0, 20)}...`;
}

function updateMemorySlotsUI() {
    const container = document.getElementById('memory-slots-container');
    container.innerHTML = window.CalcMemory.slots.map((value, i) => `
        <div class="memory-slot" onclick="recallMemorySlot(${i})">
            M${i}: ${value !== null ? window.AICalculator.formatNumber(value) : '-'}
        </div>
    `).join('');
}

window.recallMemorySlot = function(slot) {
    const value = window.CalcMemory.getSlotValue(slot);
    document.getElementById('expression-input').value = value;
    updateDisplay();
};

function loadHistory() {
    const history = window.AICalculator.getHistory();
    const container = document.getElementById('history-list');
    container.innerHTML = history.map(item => `
        <div class="history-item">
            ${item.expression} = ${window.AICalculator.formatNumber(item.result)}
        </div>
    `).join('');
    
    document.getElementById('history-count').textContent = history.length;
}

function updateStats() {
    document.getElementById('operation-count').textContent = window.AICalculator.operationCount;
    document.getElementById('memory-slots').textContent = 
        window.CalcMemory.slots.filter(v => v !== null).length;
    loadHistory();
}

function showStructuredOutput(data) {
    const container = document.getElementById('structured-output');
    container.innerHTML = `
        <div style="font-size: 18px; margin-bottom: 20px;">
            <strong>📊 Input:</strong> ${data.input}
        </div>
        <div style="font-size: 24px; color: #4ade80; margin-bottom: 20px;">
            <strong>✅ Result:</strong> ${data.formatted}
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; font-size: 14px;">
            <div><strong>Precision:</strong> ${data.precision}</div>
            <div><strong>Type:</strong> ${data.operationType}</div>
            <div><strong>Operations:</strong> ${data.stats.operations}</div>
            <div><strong>Digits:</strong> ${data.stats.digits}</div>
            <div><strong>Memory:</strong> ${data.memoryStatus.slice(0, 30)}...</div>
        </div>
    `;
    
    document.getElementById('output-modal').style.display = 'block';
}

function closeModal() {
    document.getElementById('output-modal').style.display = 'none';
}

// Initialize
updateMemorySlotsUI();
updateStats();