/**
 * Symmetra - Interactive Palindrome & Number-Base Core Logic
 */

// State Management
const state = {
    inputValue: "12B21",
    inputBase: 10,
    outputBase: 16,
    decimalValue: 76577n, // BigInt representation of "12B21" in base 10 (which is 12021 wait - let's check!)
    // Wait, let's write a parser that updates decimalValue correctly
    isPlayMode: false,
    audioTimeout: null,
    audioContext: null,
    mandalaRotation: 0,
    animationFrameId: null
};

// Character lookup for bases up to 36
const DIGITS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";

// DOM Elements
const numInput = document.getElementById("number-input");
const inputBaseSelect = document.getElementById("input-base");
const outputBaseSelect = document.getElementById("output-base");
const randomBtn = document.getElementById("random-btn");
const quickTags = document.querySelectorAll(".quick-bases-bar .tag");
const symmetryBadge = document.getElementById("symmetry-badge");
const archSvg = document.getElementById("arch-svg");
const digitsContainer = document.getElementById("digits-container");
const comparisonDetails = document.getElementById("comparison-details");
const matrixGrid = document.getElementById("matrix-grid");
const runOdysseyBtn = document.getElementById("run-odyssey-btn");
const odysseySteps = document.getElementById("odyssey-steps");
const mandalaCanvas = document.getElementById("mandala-canvas");
const mandalaSpeed = document.getElementById("mandala-speed");
const downloadArtBtn = document.getElementById("download-art-btn");
const playAudioBtn = document.getElementById("play-btn");
const stopAudioBtn = document.getElementById("stop-btn");
const synthWaveSelect = document.getElementById("synth-wave");
const audioVisualizerBar = document.getElementById("audio-visualizer-bar");

// Initial Setup
window.addEventListener("DOMContentLoaded", () => {
    // Event Listeners
    numInput.addEventListener("input", handleInputChange);
    inputBaseSelect.addEventListener("change", handleInputBaseChange);
    outputBaseSelect.addEventListener("change", handleOutputBaseChange);
    randomBtn.addEventListener("click", generateRandomPalindrome);
    runOdysseyBtn.addEventListener("click", runReverseAndAdd);
    downloadArtBtn.addEventListener("click", downloadMandala);
    playAudioBtn.addEventListener("click", playAudioSymmetry);
    stopAudioBtn.addEventListener("click", stopAudioSymmetry);
    
    // Connect quick click tags
    quickTags.forEach(tag => {
        tag.addEventListener("click", () => {
            numInput.value = tag.getAttribute("data-val");
            inputBaseSelect.value = tag.getAttribute("data-base");
            updateApp();
        });
    });

    // Handle Window Resize to update SVG paths
    window.addEventListener("resize", () => {
        const converted = formatBigInt(state.decimalValue, state.outputBase);
        drawSymmetryArches(converted);
    });

    // Initial run
    updateApp();
    startMandalaAnimation();

    // Initialize Bitwise Lab
    initBitwiseLab();
});

// Parse a string in a given base to a BigInt
function parseBigInt(str, base) {
    str = str.trim().toUpperCase();
    if (!str) return 0n;
    
    let result = 0n;
    const b = BigInt(base);
    
    for (let i = 0; i < str.length; i++) {
        const char = str[i];
        const val = DIGITS.indexOf(char);
        
        if (val === -1 || val >= base) {
            return null; // Invalid digit for base
        }
        
        result = result * b + BigInt(val);
    }
    
    return result;
}

// Convert a BigInt into a string in a given base
function formatBigInt(bigIntVal, base) {
    if (bigIntVal === 0n) return "0";
    if (bigIntVal < 0n) return "-" + formatBigInt(-bigIntVal, base);
    
    let result = "";
    let temp = bigIntVal;
    const b = BigInt(base);
    
    while (temp > 0n) {
        const rem = temp % b;
        result = DIGITS[Number(rem)] + result;
        temp = temp / b;
    }
    
    return result;
}

// Check if a string is a palindrome (case insensitive)
function checkPalindrome(str) {
    if (!str) return false;
    const s = str.toUpperCase();
    const len = s.length;
    for (let i = 0; i < len / 2; i++) {
        if (s[i] !== s[len - 1 - i]) return false;
    }
    return true;
}

// Main logic coordinator
function updateApp() {
    state.inputValue = numInput.value;
    state.inputBase = parseInt(inputBaseSelect.value);
    state.outputBase = parseInt(outputBaseSelect.value);

    // Validate and Parse input
    const parsed = parseBigInt(state.inputValue, state.inputBase);
    
    if (parsed === null) {
        // Show validation error
        symmetryBadge.textContent = "Invalid Input";
        symmetryBadge.className = "status-indicator status-not-palindrome";
        digitsContainer.innerHTML = `<div class="digit-card mismatching" style="width: auto; padding: 0 15px;">Invalid digit for base ${state.inputBase}</div>`;
        comparisonDetails.innerHTML = `Please enter valid characters (0-9, A-Z) corresponding to base <strong>${state.inputBase}</strong>.`;
        
        // Clear SVG and other dependents
        archSvg.innerHTML = "";
        matrixGrid.innerHTML = "";
        return;
    }

    state.decimalValue = parsed;
    const convertedValue = formatBigInt(state.decimalValue, state.outputBase);

    // Update Symmetry Visualizer (of the CONVERTED value in the target base)
    renderVisualizer(convertedValue);
    
    // Update Multi-Base Card Grid
    renderMatrix(state.decimalValue);
}

function handleInputChange() {
    updateApp();
}

function handleInputBaseChange() {
    updateApp();
}

function handleOutputBaseChange() {
    updateApp();
}

// Generate a random interesting palindrome number
function generateRandomPalindrome() {
    const bases = [2, 8, 10, 16];
    const chosenBase = bases[Math.floor(Math.random() * bases.length)];
    const len = Math.floor(Math.random() * 5) + 4; // Length 4 to 8
    
    let chars = [];
    const maxVal = Math.min(chosenBase, 16); // cap at hex to make it readable
    
    // Build first half
    for (let i = 0; i < Math.ceil(len / 2); i++) {
        const randIndex = Math.floor(Math.random() * (maxVal - (i === 0 ? 1 : 0))) + (i === 0 ? 1 : 0);
        chars.push(DIGITS[randIndex]);
    }
    
    // Copy to second half
    for (let i = Math.floor(len / 2) - 1; i >= 0; i--) {
        chars.push(chars[i]);
    }
    
    const palindromeStr = chars.join("");
    
    numInput.value = palindromeStr;
    inputBaseSelect.value = chosenBase.toString();
    
    updateApp();
    
    // Animate badge
    symmetryBadge.style.transform = "scale(1.15)";
    setTimeout(() => {
        symmetryBadge.style.transform = "scale(1)";
    }, 200);
}

// Render the Symmetry Arch visualizer
function renderVisualizer(str) {
    digitsContainer.innerHTML = "";
    archSvg.innerHTML = "";

    const len = str.length;
    if (len === 0) return;

    const isPal = checkPalindrome(str);
    
    // Update badge status
    symmetryBadge.textContent = isPal ? "Palindrome" : "Asymmetric";
    symmetryBadge.className = `status-indicator ${isPal ? 'status-is-palindrome' : 'status-not-palindrome'}`;

    // Render floating digit cards
    for (let i = 0; i < len; i++) {
        const card = document.createElement("div");
        card.className = "digit-card";
        card.textContent = str[i];
        card.id = `digit-idx-${i}`;
        
        // Color cards if they participate in a match/mismatch
        const partnerIdx = len - 1 - i;
        if (i !== partnerIdx) {
            if (str[i] === str[partnerIdx]) {
                card.classList.add("matching");
            } else {
                card.classList.add("mismatching");
            }
        } else {
            // Center element in odd length always matches itself
            card.classList.add("matching");
        }
        
        digitsContainer.appendChild(card);
    }

    // Set up comparison text
    let diffInfo = "";
    if (isPal) {
        diffInfo = `The number <strong>${str}</strong> is perfectly symmetrical in base <strong>${state.outputBase}</strong>! ` +
            `Reading it forwards matches reading it backwards.`;
    } else {
        // Find first mismatch
        let firstMismatch = -1;
        for (let i = 0; i < len / 2; i++) {
            if (str[i] !== str[len - 1 - i]) {
                firstMismatch = i;
                break;
            }
        }
        
        if (firstMismatch !== -1) {
            const charA = str[firstMismatch];
            const charB = str[len - 1 - firstMismatch];
            diffInfo = `Symmetry breaks at index <span class="highlight-pink">${firstMismatch + 1}</span> vs <span class="highlight-pink">${len - firstMismatch}</span>: ` +
                `digit '<span class="highlight-pink">${charA}</span>' does not match '<span class="highlight-pink">${charB}</span>'.`;
        }
    }
    comparisonDetails.innerHTML = diffInfo;

    // Draw the arches (Wait 50ms to allow DOM layout to render and position elements)
    setTimeout(() => drawSymmetryArches(str), 50);
}

// Draw arches connecting cards dynamically
function drawSymmetryArches(str) {
    archSvg.innerHTML = "";
    const len = str.length;
    if (len <= 1) return;

    const svgRect = archSvg.getBoundingClientRect();

    for (let i = 0; i < Math.floor(len / 2); i++) {
        const idxA = i;
        const idxB = len - 1 - i;

        const cardA = document.getElementById(`digit-idx-${idxA}`);
        const cardB = document.getElementById(`digit-idx-${idxB}`);

        if (!cardA || !cardB) continue;

        const rectA = cardA.getBoundingClientRect();
        const rectB = cardB.getBoundingClientRect();

        // Calculate center top coordinates relative to SVG
        const x1 = rectA.left - svgRect.left + rectA.width / 2;
        const y1 = rectA.top - svgRect.top;

        const x2 = rectB.left - svgRect.left + rectB.width / 2;
        const y2 = rectB.top - svgRect.top;

        // Curve depth proportional to distance
        const distance = x2 - x1;
        const peakY = y1 - Math.min(100, distance * 0.4);

        const isMatch = str[idxA] === str[idxB];
        const pathClass = isMatch ? "arch-path match" : "arch-path mismatch";

        // Create Path element
        const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
        const d = `M ${x1} ${y1} Q ${(x1 + x2) / 2} ${peakY} ${x2} ${y2}`;
        path.setAttribute("d", d);
        path.setAttribute("class", pathClass);

        // Animate stroke drawing for matches
        if (isMatch) {
            const length = distance * 1.5; // Approximation of curve length
            path.style.strokeDasharray = length;
            path.style.strokeDashoffset = length;
            path.style.animation = `drawArch 0.6s ease-out forwards ${i * 0.1}s`;
        }

        archSvg.appendChild(path);
    }
}

// CSS injection for arch draw animation
const styleSheet = document.createElement("style");
styleSheet.innerText = `
@keyframes drawArch {
    to {
        stroke-dashoffset: 0;
    }
}
`;
document.head.appendChild(styleSheet);

// Render the multi-base conversion matrix
function renderMatrix(decimalVal) {
    matrixGrid.innerHTML = "";
    
    // We display Binary, Octal, Decimal, Hex, and a Custom Base 36
    const matrixBases = [
        { name: "Binary", val: 2 },
        { name: "Octal", val: 8 },
        { name: "Decimal", val: 10 },
        { name: "Hexadecimal", val: 16 },
        { name: "Alphanumeric", val: 36 }
    ];

    matrixBases.forEach(baseObj => {
        const valStr = formatBigInt(decimalVal, baseObj.val);
        const isPal = checkPalindrome(valStr);
        
        const card = document.createElement("div");
        card.className = "matrix-card";
        
        card.innerHTML = `
            <div>
                <div class="card-label">
                    <span>Base ${baseObj.val} (${baseObj.name})</span>
                </div>
                <div class="card-val" title="${valStr}">${valStr}</div>
            </div>
            <div class="card-badge ${isPal ? 'is-palindrome' : 'not-palindrome'}">
                ${isPal ? '✨ Palindrome' : 'Asymmetric'}
            </div>
        `;
        
        matrixGrid.appendChild(card);
    });
}

// Reverse and Add Odyssey (Lychrel sequence generator)
function runReverseAndAdd() {
    odysseySteps.innerHTML = "";
    
    let current = state.decimalValue;
    if (current === 0n) {
        odysseySteps.innerHTML = `<div class="empty-state">Zero is already a palindrome!</div>`;
        return;
    }
    
    let stepCount = 0;
    const maxSteps = 50;
    let sequence = [];
    
    runOdysseyBtn.disabled = true;
    
    const timer = setInterval(() => {
        const currentStr = formatBigInt(current, 10); // Standard Decimal sequence
        const isPal = checkPalindrome(currentStr);
        
        if (isPal && stepCount > 0) {
            // Found a palindrome!
            const stepCard = document.createElement("div");
            stepCard.className = "odyssey-step-card found";
            stepCard.innerHTML = `
                <div class="step-num">✓</div>
                <div class="step-math">Found symmetry in <strong>${stepCount}</strong> steps!</div>
                <div class="step-res">${currentStr}</div>
            `;
            odysseySteps.appendChild(stepCard);
            odysseySteps.scrollTop = odysseySteps.scrollHeight;
            
            clearInterval(timer);
            runOdysseyBtn.disabled = false;
            return;
        }
        
        if (stepCount >= maxSteps) {
            // Lychrel Candidate!
            const stepCard = document.createElement("div");
            stepCard.className = "odyssey-step-card max-limit";
            stepCard.innerHTML = `
                <div class="step-num">✖</div>
                <div class="step-math">Limit reached! Candidate Lychrel number.</div>
                <div class="step-res">${currentStr}</div>
            `;
            odysseySteps.appendChild(stepCard);
            odysseySteps.scrollTop = odysseySteps.scrollHeight;
            
            clearInterval(timer);
            runOdysseyBtn.disabled = false;
            return;
        }
        
        // Reverse digits
        const reversedStr = currentStr.split("").reverse().join("");
        const reversed = BigInt(reversedStr);
        const next = current + reversed;
        
        stepCount++;
        
        const stepCard = document.createElement("div");
        stepCard.className = "odyssey-step-card";
        stepCard.innerHTML = `
            <div class="step-num">${stepCount}</div>
            <div class="step-math">
                <span class="number">${currentStr}</span> + 
                <span class="number">${reversedStr}</span> =
            </div>
            <div class="step-res" style="color: var(--neon-cyan)">${formatBigInt(next, 10)}</div>
        `;
        odysseySteps.appendChild(stepCard);
        odysseySteps.scrollTop = odysseySteps.scrollHeight;
        
        current = next;
    }, 150);
}

// Geometric Mandala Generator (Canvas)
function drawMandala() {
    const ctx = mandalaCanvas.getContext("2d");
    const width = mandalaCanvas.width;
    const height = mandalaCanvas.height;
    
    // Clear canvas
    ctx.clearRect(0, 0, width, height);
    
    // Setup center coordinates
    const cx = width / 2;
    const cy = height / 2;
    
    // Generate values from the current representation
    const valStr = formatBigInt(state.decimalValue, state.outputBase);
    const len = valStr.length;
    if (len === 0) return;
    
    // Save state
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(state.mandalaRotation);
    
    // Palindromic geometry configuration
    // If palindrome, we emphasize mirror symmetry.
    const isPal = checkPalindrome(valStr);
    const folds = isPal ? 12 : 8; // Number of spokes
    
    // Draw concentric pattern
    for (let r = 0; r < len; r++) {
        const char = valStr[r];
        const digitVal = DIGITS.indexOf(char);
        
        // Map digit value to size and colors
        const radius = (r + 1) * (180 / len);
        const thickness = (digitVal % 5) + 1;
        const colorHue = (digitVal * 360 / 36) % 360;
        
        ctx.strokeStyle = `hsla(${colorHue}, 90%, 65%, 0.6)`;
        ctx.lineWidth = thickness;
        ctx.shadowBlur = 8;
        ctx.shadowColor = `hsla(${colorHue}, 90%, 60%, 0.5)`;
        
        ctx.beginPath();
        
        // Draw symmetric spokes/shapes
        for (let i = 0; i < folds; i++) {
            const angle = (i * Math.PI * 2) / folds;
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;
            
            // Connect shapes based on digits
            if (digitVal % 2 === 0) {
                ctx.lineTo(x, y);
            } else {
                ctx.moveTo(x, y);
                ctx.arc(x, y, thickness * 1.5, 0, Math.PI * 2);
            }
            
            // Mirror secondary points for extra symmetry
            if (isPal) {
                const mirrorAngle = angle + (Math.PI / folds);
                const mx = Math.cos(mirrorAngle) * (radius * 0.7);
                const my = Math.sin(mirrorAngle) * (radius * 0.7);
                ctx.lineTo(mx, my);
            }
        }
        ctx.closePath();
        ctx.stroke();
    }
    
    // Restore state
    ctx.restore();
}

// Mandala Animation loop
function startMandalaAnimation() {
    function animate() {
        const speed = parseInt(mandalaSpeed.value) / 10000;
        state.mandalaRotation += speed;
        
        drawMandala();
        state.animationFrameId = requestAnimationFrame(animate);
    }
    animate();
}

// Download Mandala Art
function downloadMandala() {
    const dataUrl = mandalaCanvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.download = `symmetra-mandala-${numInput.value || "pattern"}.png`;
    link.href = dataUrl;
    link.click();
}

// Audio-Symmetry Web Audio Synthesizer
function playAudioSymmetry() {
    if (state.isPlayMode) return;
    
    // Initialize Web Audio context
    if (!state.audioContext) {
        state.audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
    
    const ctx = state.audioContext;
    if (ctx.state === "suspended") {
        ctx.resume();
    }
    
    state.isPlayMode = true;
    playAudioBtn.disabled = true;
    stopAudioBtn.disabled = false;
    audioVisualizerBar.classList.add("playing");
    
    const valStr = formatBigInt(state.decimalValue, state.outputBase);
    const len = valStr.length;
    
    let index = 0;
    let repeatCount = 0;
    const noteDuration = 0.45; // seconds
    const intervalMs = noteDuration * 1000;
    const waveType = synthWaveSelect.value;
    
    // Scale mapping (Pentatonic minor for melodic harmony)
    const baseFreqs = [
        130.81, // C3
        146.83, // D3
        164.81, // E3
        196.00, // G3
        220.00, // A3
        261.63, // C4
        293.66, // D4
        329.63, // E4
        392.00, // G4
        440.00, // A4
        523.25, // C5
        587.33, // D5
        659.25, // E5
        783.99, // G5
        880.00  // A5
    ];
    
    function playNextNote() {
        if (!state.isPlayMode) return;
        
        if (index >= len) {
            repeatCount++;
            if (repeatCount >= 5) {
                stopAudioSymmetry();
                return;
            } else {
                index = 0;
            }
        }
        
        // Highlight active card
        document.querySelectorAll(".digit-card").forEach(c => {
            c.style.transform = "scale(1)";
            // Restore border classes
            if (c.classList.contains("matching")) {
                c.style.borderColor = "var(--neon-emerald)";
            } else if (c.classList.contains("mismatching")) {
                c.style.borderColor = "var(--neon-pink)";
            } else {
                c.style.borderColor = "";
            }
        });
        
        const currentCard = document.getElementById(`digit-idx-${index}`);
        if (currentCard) {
            currentCard.style.transform = "scale(1.2) translateY(-5px)";
            currentCard.style.borderColor = "var(--neon-cyan)";
        }
        
        const char = valStr[index];
        const digitVal = DIGITS.indexOf(char);
        
        // Map digit to scale frequencies
        const freqIndex = digitVal % baseFreqs.length;
        const frequency = baseFreqs[freqIndex];
        
        // Create Synth Nodes
        const osc = ctx.createOscillator();
        const gainNode = ctx.createGain();
        const filterNode = ctx.createBiquadFilter();
        
        osc.type = waveType;
        osc.frequency.value = frequency;
        
        // Filter styling
        filterNode.type = "lowpass";
        filterNode.frequency.setValueAtTime(800, ctx.currentTime);
        filterNode.frequency.exponentialRampToValueAtTime(1500, ctx.currentTime + noteDuration);
        
        // Synthesizer ADSR envelope
        gainNode.gain.setValueAtTime(0, ctx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.2, ctx.currentTime + 0.05); // Attack
        gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + noteDuration); // Decay / Release
        
        // Route
        osc.connect(filterNode);
        filterNode.connect(gainNode);
        gainNode.connect(ctx.destination);
        
        // Start & Stop Osc
        osc.start();
        osc.stop(ctx.currentTime + noteDuration);
        
        index++;
        state.audioTimeout = setTimeout(playNextNote, intervalMs);
    }
    
    playNextNote();
}

function stopAudioSymmetry() {
    state.isPlayMode = false;
    clearTimeout(state.audioTimeout);
    
    // Reset buttons
    playAudioBtn.disabled = false;
    stopAudioBtn.disabled = true;
    audioVisualizerBar.classList.remove("playing");
    
    // Reset card scaling
    document.querySelectorAll(".digit-card").forEach(c => {
        c.style.transform = "scale(1)";
        // Restore border classes
        if (c.classList.contains("matching")) {
            c.style.borderColor = "var(--neon-emerald)";
        } else if (c.classList.contains("mismatching")) {
            c.style.borderColor = "var(--neon-pink)";
        } else {
            c.style.borderColor = "";
        }
    });
}

// --- INTERACTIVE BITWISE LABORATORY ---

function initBitwiseLab() {
    const bitAInput = document.getElementById("bit-a-input");
    const bitOpSelect = document.getElementById("bit-op-select");
    const bitBInput = document.getElementById("bit-b-input");
    
    if (bitAInput && bitOpSelect && bitBInput) {
        bitAInput.addEventListener("input", updateBitwiseLab);
        bitOpSelect.addEventListener("change", handleBitwiseOpChange);
        bitBInput.addEventListener("input", updateBitwiseLab);
        
        // Setup initial state
        updateBitwiseLab();
    }
}

function handleBitwiseOpChange() {
    const op = document.getElementById("bit-op-select").value;
    const bGroup = document.getElementById("bit-b-group");
    
    // Hide B input for unary NOT operator
    if (op === "NOT") {
        if (bGroup) bGroup.style.display = "none";
    } else {
        if (bGroup) bGroup.style.display = "block";
    }
    
    updateBitwiseLab();
}

// Parse value for Bitwise Lab (handles decimal, hex, binary)
function parseBitwiseValue(str) {
    str = str.trim().toLowerCase();
    if (!str) return 0n;
    
    try {
        if (str.startsWith("0x") || str.startsWith("0b") || str.startsWith("0o")) {
            return BigInt(str);
        }
        // Try parsing as decimal, but remove invalid non-numeric chars
        const cleanStr = str.replace(/[^0-9\-]/g, '');
        if (!cleanStr) return 0n;
        return BigInt(cleanStr);
    } catch (e) {
        return 0n;
    }
}

function updateBitwiseLab() {
    const bitAElement = document.getElementById("bit-a-input");
    const bitBElement = document.getElementById("bit-b-input");
    const bitOpElement = document.getElementById("bit-op-select");
    const resultBadge = document.getElementById("bitwise-result-badge");
    
    if (!bitAElement || !bitBElement || !bitOpElement || !resultBadge) return;
    
    const valAStr = bitAElement.value;
    const valBStr = bitBElement.value;
    const op = bitOpElement.value;
    
    const a = parseBitwiseValue(valAStr);
    const b = parseBitwiseValue(valBStr);
    
    let res = 0n;
    
    // Run operation
    switch (op) {
        case "AND":
            res = a & b;
            break;
        case "OR":
            res = a | b;
            break;
        case "XOR":
            res = a ^ b;
            break;
        case "NOT":
            res = ~a;
            break;
        case "LSHIFT":
            // Cap shift at 64 to avoid rendering billions of cells
            const shiftL = Number(b > 64n ? 64n : b < 0n ? 0n : b);
            res = a << BigInt(shiftL);
            break;
        case "RSHIFT":
            const shiftR = Number(b > 64n ? 64n : b < 0n ? 0n : b);
            res = a >> BigInt(shiftR);
            break;
    }
    
    // Display result badge (Decimal and Hex)
    resultBadge.textContent = `Result: ${res.toString(10)} (0x${res.toString(16).toUpperCase()})`;
    
    // Display result in decimal below inputs
    const decResultElement = document.querySelector("#bitwise-decimal-result .val-dec");
    if (decResultElement) {
        decResultElement.textContent = res.toString(10);
    }
    
    // Render the aligned bit matrix rows
    renderBitAlignment(a, b, res, op);
    
    // Render default logic gate diagram
    renderLogicGateDiagram(op, null, null, null);
}

function renderBitAlignment(a, b, res, op) {
    const cellsA = document.getElementById("bit-cells-a");
    const cellsOp = document.getElementById("bit-cells-op");
    const cellsB = document.getElementById("bit-cells-b");
    const cellsRes = document.getElementById("bit-cells-res");
    
    if (!cellsA || !cellsOp || !cellsB || !cellsRes) return;
    
    cellsA.innerHTML = "";
    cellsOp.innerHTML = "";
    cellsB.innerHTML = "";
    cellsRes.innerHTML = "";
    
    // Convert inputs to unsigned binary representation for visualization
    // We treat negative numbers as standard 32-bit two's complement for visual representation
    function toUnsignedBinary(val, minLen = 8) {
        if (val < 0n) {
            // Compute 32-bit two's complement approximation
            const mask = (1n << 32n) - 1n;
            val = val & mask;
        }
        let bin = val.toString(2);
        while (bin.length < minLen) {
            bin = "0" + bin;
        }
        return bin;
    }
    
    const binA = toUnsignedBinary(a);
    const binB = (op === "NOT") ? "" : toUnsignedBinary(b);
    const binRes = toUnsignedBinary(res);
    
    // Align lengths
    let maxLen = Math.max(binA.length, binB.length, binRes.length);
    // Round up to multiple of 8
    maxLen = Math.ceil(maxLen / 8) * 8;
    // Cap display length at 32 for UI sanity
    if (maxLen > 32) maxLen = 32;
    
    const paddedA = binA.padStart(maxLen, "0").slice(-maxLen);
    const paddedB = (op === "NOT") ? "".padStart(maxLen, " ") : binB.padStart(maxLen, "0").slice(-maxLen);
    const paddedRes = binRes.padStart(maxLen, "0").slice(-maxLen);
    
    // Operator symbol representation
    let opSymbol = "&";
    if (op === "OR") opSymbol = "|";
    if (op === "XOR") opSymbol = "^";
    if (op === "NOT") opSymbol = "~";
    if (op === "LSHIFT") opSymbol = "«";
    if (op === "RSHIFT") opSymbol = "»";
    
    // Create elements
    for (let i = 0; i < maxLen; i++) {
        // Bit A
        const cellA = document.createElement("div");
        cellA.className = `bit-cell val-${paddedA[i]}`;
        cellA.textContent = paddedA[i];
        cellA.dataset.index = i;
        cellsA.appendChild(cellA);
        
        // Operator row cells
        const cellOp = document.createElement("div");
        cellOp.className = "bit-cell val-op";
        // Show symbol at center of operation
        if (i === Math.floor(maxLen / 2)) {
            cellOp.textContent = opSymbol;
        } else {
            cellOp.textContent = "";
        }
        cellOp.dataset.index = i;
        cellsOp.appendChild(cellOp);
        
        // Bit B
        const cellB = document.createElement("div");
        if (op === "NOT") {
            cellB.className = "bit-cell val-op";
            cellB.textContent = "-";
        } else {
            cellB.className = `bit-cell val-${paddedB[i]}`;
            cellB.textContent = paddedB[i];
        }
        cellB.dataset.index = i;
        cellsB.appendChild(cellB);
        
        // Result Cell
        const cellRes = document.createElement("div");
        cellRes.className = `bit-cell val-res val-${paddedRes[i]}`;
        cellRes.textContent = paddedRes[i];
        cellRes.dataset.index = i;
        cellsRes.appendChild(cellRes);
        
        // Hover listeners for vertical column synchronization
        [cellA, cellOp, cellB, cellRes].forEach(cell => {
            cell.addEventListener("mouseenter", () => highlightBitColumn(i, paddedA[i], paddedB[i], paddedRes[i], op));
            cell.addEventListener("mouseleave", resetBitColumnHighlight);
        });
    }
}

function highlightBitColumn(colIndex, bitA, bitB, bitRes, op) {
    // Add hovered class to all cells at index colIndex
    document.querySelectorAll(`.bit-cell[data-index="${colIndex}"]`).forEach(c => {
        c.classList.add("col-hover");
    });
    
    // Convert bit characters to integers/booleans
    const inputA = bitA === "1" ? 1 : 0;
    const inputB = bitB === "1" ? 1 : (bitB === "0" ? 0 : null);
    const output = bitRes === "1" ? 1 : 0;
    
    // Stimulate the Logic Gate
    renderLogicGateDiagram(op, inputA, inputB, output);
    
    // Update Tooltip
    const tooltip = document.getElementById("gate-tooltip");
    if (!tooltip) return;
    
    // Choose description
    let desc = "";
    if (op === "NOT") {
        desc = "NOT inverts the input signal.";
    } else if (op === "AND") {
        desc = "AND outputs 1 ONLY if both inputs are 1.";
    } else if (op === "OR") {
        desc = "OR outputs 1 if at least one input is 1.";
    } else if (op === "XOR") {
        desc = "XOR outputs 1 if inputs A and B are different.";
    } else if (op === "LSHIFT" || op === "RSHIFT") {
        desc = `Shift moves bits. Empty slots fill with 0s.`;
    }
    
    // Build structured grid
    let html = `
        <div class="tooltip-grid">
            <div class="tooltip-header">Column ${colIndex + 1} State</div>
            <div class="tooltip-row">
                <span class="tooltip-label">Input A</span>
                <span class="tooltip-value value-${inputA}">${inputA}</span>
            </div>
    `;
    
    if (op !== "NOT") {
        html += `
            <div class="tooltip-row">
                <span class="tooltip-label">Input B</span>
                <span class="tooltip-value value-${inputB}">${inputB}</span>
            </div>
        `;
    }
    
    html += `
            <div class="tooltip-row divider"></div>
            <div class="tooltip-row">
                <span class="tooltip-label">Output Q</span>
                <span class="tooltip-value value-${output}">${output}</span>
            </div>
            <div class="tooltip-desc">${desc}</div>
        </div>
    `;
    
    tooltip.innerHTML = html;
}

function resetBitColumnHighlight() {
    // Remove hover class
    document.querySelectorAll(".bit-cell").forEach(c => {
        c.classList.remove("col-hover");
    });
    
    const bitOpElement = document.getElementById("bit-op-select");
    const tooltip = document.getElementById("gate-tooltip");
    
    if (bitOpElement) {
        renderLogicGateDiagram(bitOpElement.value, null, null, null);
    }
    if (tooltip) {
        tooltip.textContent = "Hover over a bit column above to stimulate the logic gate.";
    }
}

// Render dynamic Logic Gate SVG diagram
function renderLogicGateDiagram(op, valA, valB, valRes) {
    const svg = document.getElementById("gate-svg");
    if (!svg) return;
    svg.innerHTML = "";
    
    const headerTitle = document.getElementById("gate-header-title");
    if (headerTitle) {
        headerTitle.textContent = `${op} Gate Simulator`;
    }
    
    // Wire styling helpers
    function getWireClass(val, isOut = false) {
        if (val === null || val === undefined) return "gate-wire-svg wire-neutral";
        if (val === 1) return isOut ? "gate-wire-svg wire-out-high" : "gate-wire-svg wire-high";
        return isOut ? "gate-wire-svg wire-out-low" : "gate-wire-svg wire-low";
    }
    
    // Draw gate body and wires based on operator
    if (op === "NOT") {
        // Single Input, Single Output
        // Input A wire
        const wireA = document.createElementNS("http://www.w3.org/2000/svg", "path");
        wireA.setAttribute("d", "M 30 90 L 100 90");
        wireA.setAttribute("class", getWireClass(valA));
        svg.appendChild(wireA);
        
        // Output wire
        const wireOut = document.createElementNS("http://www.w3.org/2000/svg", "path");
        wireOut.setAttribute("d", "M 182 90 L 260 90");
        wireOut.setAttribute("class", getWireClass(valRes, true));
        svg.appendChild(wireOut);
        
        // NOT Triangle body
        const gateBody = document.createElementNS("http://www.w3.org/2000/svg", "path");
        gateBody.setAttribute("d", "M 100 50 L 170 90 L 100 130 Z");
        gateBody.setAttribute("class", "gate-body-svg");
        svg.appendChild(gateBody);
        
        // Inverter Bubble
        const bubble = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        bubble.setAttribute("cx", "176");
        bubble.setAttribute("cy", "90");
        bubble.setAttribute("r", "6");
        bubble.setAttribute("class", "gate-bubble-svg");
        svg.appendChild(bubble);
        
        // Text label
        const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
        text.setAttribute("x", "125");
        text.setAttribute("y", "95");
        text.setAttribute("class", "gate-text-svg");
        text.textContent = "NOT";
        svg.appendChild(text);
        
    } else {
        // Two inputs (A and B), One Output
        // Input A wire (Top)
        const wireA = document.createElementNS("http://www.w3.org/2000/svg", "path");
        wireA.setAttribute("d", "M 30 55 L 100 55");
        wireA.setAttribute("class", getWireClass(valA));
        svg.appendChild(wireA);
        
        // Input B wire (Bottom)
        const wireB = document.createElementNS("http://www.w3.org/2000/svg", "path");
        wireB.setAttribute("d", "M 30 125 L 100 125");
        wireB.setAttribute("class", getWireClass(valB));
        svg.appendChild(wireB);
        
        // Output wire
        const wireOut = document.createElementNS("http://www.w3.org/2000/svg", "path");
        wireOut.setAttribute("d", "M 200 90 L 260 90");
        wireOut.setAttribute("class", getWireClass(valRes, true));
        svg.appendChild(wireOut);
        
        // Draw Gate Body Shape
        const gateBody = document.createElementNS("http://www.w3.org/2000/svg", "path");
        let gateD = "";
        let gateName = "";
        
        if (op === "AND") {
            gateD = "M 100 40 L 140 40 A 50 50 0 0 1 140 140 L 100 140 Z";
            gateName = "AND";
        } else if (op === "OR") {
            gateD = "M 100 40 C 120 65 120 115 100 140 C 130 140 160 120 200 90 C 160 60 130 40 100 40 Z";
            gateName = "OR";
        } else if (op === "XOR") {
            gateD = "M 110 40 C 130 65 130 115 110 140 C 140 140 170 120 210 90 C 170 60 140 40 110 40 Z";
            gateName = "XOR";
            
            // Draw secondary backing wire arc for XOR
            const backingArc = document.createElementNS("http://www.w3.org/2000/svg", "path");
            backingArc.setAttribute("d", "M 98 40 C 118 65 118 115 98 140");
            backingArc.setAttribute("fill", "none");
            backingArc.setAttribute("stroke", "#fff");
            backingArc.setAttribute("stroke-width", "2.5");
            svg.appendChild(backingArc);
            
            // Extend input wires slightly to reach the XOR body
            wireA.setAttribute("d", "M 30 55 L 114 55");
            wireB.setAttribute("d", "M 30 125 L 114 125");
            wireOut.setAttribute("d", "M 210 90 L 260 90");
        } else {
            // Shift operations: represented as simple mathematical blocks
            gateD = "M 100 40 L 200 40 L 200 140 L 100 140 Z";
            gateName = op === "LSHIFT" ? "<<" : ">>";
        }
        
        gateBody.setAttribute("d", gateD);
        gateBody.setAttribute("class", "gate-body-svg");
        svg.appendChild(gateBody);
        
        // Text Label
        const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
        text.setAttribute("x", op === "XOR" ? "152" : (op === "AND" ? "130" : "140"));
        text.setAttribute("y", "96");
        text.setAttribute("class", "gate-text-svg");
        text.textContent = gateName;
        svg.appendChild(text);
    }
    
    // Add text labels for Inputs A, B and Output Q
    const labelA = document.createElementNS("http://www.w3.org/2000/svg", "text");
    labelA.setAttribute("x", "8");
    labelA.setAttribute("y", op === "NOT" ? "94" : "59");
    labelA.setAttribute("fill", "var(--text-secondary)");
    labelA.setAttribute("font-family", "var(--font-tech)");
    labelA.setAttribute("font-size", "12px");
    labelA.setAttribute("font-weight", "bold");
    labelA.textContent = "A";
    svg.appendChild(labelA);

    if (valA !== null && valA !== undefined) {
        const valTextA = document.createElementNS("http://www.w3.org/2000/svg", "text");
        valTextA.setAttribute("x", "24");
        valTextA.setAttribute("y", op === "NOT" ? "94" : "59");
        valTextA.setAttribute("fill", valA === 1 ? "var(--neon-cyan)" : "var(--neon-purple)");
        valTextA.setAttribute("font-family", "var(--font-tech)");
        valTextA.setAttribute("font-size", "12px");
        valTextA.setAttribute("font-weight", "bold");
        valTextA.textContent = `= ${valA}`;
        svg.appendChild(valTextA);
    }
    
    if (op !== "NOT") {
        const labelB = document.createElementNS("http://www.w3.org/2000/svg", "text");
        labelB.setAttribute("x", "8");
        labelB.setAttribute("y", "129");
        labelB.setAttribute("fill", "var(--text-secondary)");
        labelB.setAttribute("font-family", "var(--font-tech)");
        labelB.setAttribute("font-size", "12px");
        labelB.setAttribute("font-weight", "bold");
        labelB.textContent = "B";
        svg.appendChild(labelB);

        if (valB !== null && valB !== undefined) {
            const valTextB = document.createElementNS("http://www.w3.org/2000/svg", "text");
            valTextB.setAttribute("x", "24");
            valTextB.setAttribute("y", "129");
            valTextB.setAttribute("fill", valB === 1 ? "var(--neon-cyan)" : "var(--neon-purple)");
            valTextB.setAttribute("font-family", "var(--font-tech)");
            valTextB.setAttribute("font-size", "12px");
            valTextB.setAttribute("font-weight", "bold");
            valTextB.textContent = `= ${valB}`;
            svg.appendChild(valTextB);
        }
    }
    
    const labelQ = document.createElementNS("http://www.w3.org/2000/svg", "text");
    labelQ.setAttribute("x", "266");
    labelQ.setAttribute("y", "94");
    labelQ.setAttribute("fill", "var(--text-secondary)");
    labelQ.setAttribute("font-family", "var(--font-tech)");
    labelQ.setAttribute("font-size", "12px");
    labelQ.setAttribute("font-weight", "bold");
    labelQ.textContent = "Q";
    svg.appendChild(labelQ);

    if (valRes !== null && valRes !== undefined) {
        const valTextQ = document.createElementNS("http://www.w3.org/2000/svg", "text");
        valTextQ.setAttribute("x", "282");
        valTextQ.setAttribute("y", "94");
        valTextQ.setAttribute("fill", "var(--neon-emerald)");
        valTextQ.setAttribute("font-family", "var(--font-tech)");
        valTextQ.setAttribute("font-size", "12px");
        valTextQ.setAttribute("font-weight", "bold");
        valTextQ.textContent = `= ${valRes}`;
        svg.appendChild(valTextQ);
    }
}
