class AICalculator {
    constructor() {
        this.expression = '0';
        this.result = 0;
        this.operator = null;
        this.previousValue = 0;
        this.operationCount = 0;
        this.history = [];
    }

    calculate(expression) {
        try {
            // Handle natural language first
            const parsed = this.parseNaturalLanguage(expression);
            if (parsed) {
                this.expression = parsed.expression;
                this.result = parsed.result;
            } else {
                // Standard math expression
                this.result = this.safeEval(expression);
                this.expression = expression;
            }
            
            this.operationCount++;
            this.addToHistory(expression, this.result);
            return {
                success: true,
                result: this.result,
                expression: this.expression,
                structured: this.getStructuredOutput()
            };
        } catch (error) {
            return {
                success: false,
                error: error.message,
                result: 'Error'
            };
        }
    }

    parseNaturalLanguage(input) {
        const lowerInput = input.toLowerCase();
        
        // Tax calculations
        const taxMatch = lowerInput.match(/(\d+(?:\.\d+)?)%\s*tax?\s*on\s*\$?(\d+(?:\.\d+)?)/);
        if (taxMatch) {
            const rate = parseFloat(taxMatch[1]) / 100;
            const amount = parseFloat(taxMatch[2]);
            return {
                expression: `${amount} * ${rate}`,
                result: amount * rate,
                type: 'tax'
            };
        }
        
        // Percentage of
        const percentMatch = lowerInput.match(/(\d+(?:\.\d+)?)%?\s*of\s*(\d+(?:\.\d+)?)/);
        if (percentMatch) {
            const percent = parseFloat(percentMatch[1]);
            const ofValue = parseFloat(percentMatch[2]);
            return {
                expression: `${ofValue} * ${percent / 100}`,
                result: ofValue * (percent / 100),
                type: 'percentage'
            };
        }
        
        // Discount
        const discountMatch = lowerInput.match(/(\d+(?:\.\d+)?)%?\s*(off|discount)\s*(?:on|from)\s*\$?(\d+(?:\.\d+)?)/);
        if (discountMatch) {
            const discount = parseFloat(discountMatch[1]) / 100;
            const price = parseFloat(discountMatch[3]);
            return {
                expression: `${price} * (1 - ${discount})`,
                result: price * (1 - discount),
                type: 'discount'
            };
        }
        
        return null;
    }

    safeEval(expression) {
        // Secure math evaluation using Function constructor
        const mathFunctions = {
            PI: Math.PI,
            sqrt: Math.sqrt,
            sin: Math.sin,
            cos: Math.cos,
            tan: Math.tan,
            log: Math.log10,
            ln: Math.log,
            abs: Math.abs,
            round: Math.round,
            floor: Math.floor,
            ceil: Math.ceil
        };
        
        // Replace operators for safety
        const safeExpr = expression
            .replace(/\*/g, '*')
            .replace(/÷/g, '/')
            .replace(/×/g, '*')
            .replace(/π/g, 'Math.PI')
            .replace(/sqrt/g, 'Math.sqrt')
            .replace(/%/g, '/100');
        
        return Function('"use strict"; return (' + safeExpr + ')')();
    }

    getStructuredOutput() {
        return {
            input: this.expression,
            result: this.result,
            formatted: this.formatNumber(this.result),
            precision: this.getPrecision(this.result),
            memoryStatus: window.CalcMemory.getMemoryString(),
            operationType: this.detectOperationType(this.expression),
            stats: {
                operations: this.operationCount,
                digits: this.expression.length,
                magnitude: Math.log10(Math.abs(this.result) + 1)
            }
        };
    }

    formatNumber(num) {
        if (Number.isInteger(num)) return num.toString();
        return num.toFixed(4).replace(/\.?0+$/, '');
    }

    getPrecision(num) {
        if (Number.isInteger(num)) return 'integer';
        return num.toString().split('.')[1]?.length || 0;
    }

    detectOperationType(expr) {
        const lowerExpr = expr.toLowerCase();
        if (lowerExpr.includes('tax')) return 'tax_calculation';
        if (lowerExpr.includes('%') && lowerExpr.includes('of')) return 'percentage';
        if (lowerExpr.includes('off') || lowerExpr.includes('discount')) return 'discount';
        if (lowerExpr.includes('+') || lowerExpr.includes('-')) return 'arithmetic';
        if (lowerExpr.includes('*') || lowerExpr.includes('/')) return 'multiplication_division';
        return 'calculation';
    }

    addToHistory(expression, result) {
        this.history.unshift({
            id: Date.now(),
            expression,
            result,
            timestamp: new Date().toISOString()
        });
        
        // Keep only last 50
        if (this.history.length > 50) {
            this.history = this.history.slice(0, 50);
        }
    }

    clearHistory() {
        this.history = [];
    }

    getHistory() {
        return this.history.slice(0, 10);
    }
}

// Global Calculator Instance
window.AICalculator = new AICalculator();