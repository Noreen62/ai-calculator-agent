class CalculatorMemory {
    constructor() {
        this.slots = new Array(5).fill(null); // 5 memory slots
        this.currentSlot = 0;
    }

    save(value) {
        this.slots[this.currentSlot] = value;
        this.nextSlot();
        return value;
    }

    recall(slot = null) {
        const targetSlot = slot !== null ? slot : this.currentSlot;
        return this.slots[targetSlot] || 0;
    }

    nextSlot() {
        this.currentSlot = (this.currentSlot + 1) % this.slots.length;
    }

    clearAll() {
        this.slots.fill(null);
        this.currentSlot = 0;
    }

    getMemoryString() {
        return this.slots.map((val, i) => 
            val !== null ? `M${i}: ${val}` : `M${i}: -`
        ).join(' | ');
    }

    getActiveSlot() {
        return this.currentSlot;
    }

    getSlotValue(slot) {
        return this.slots[slot] || 0;
    }
}

// Global Memory Instance
window.CalcMemory = new CalculatorMemory();