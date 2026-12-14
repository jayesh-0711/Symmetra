/**
 * Symmetra - Interactive Palindrome & Number-Base Workbench
 * Depends on window.SymmetraAlgo (algorithms.js)
 */

const Algo = window.SymmetraAlgo;

// Security & Performance Limits
const LIMITS = Object.freeze({
    MAX_NUMBER_CHARS: Algo.MAX_NUMBER_DIGITS || 512,
    MAX_TEXT_CHARS: 20000,
    MAX_SEARCH_CHARS: Algo.MAX_SEARCH_DIGITS || 64,
    MAX_BITWISE_CHARS: 256
});

const ALLOWED_WAVE_TYPES = new Set(["sine", "triangle", "sawtooth", "square"]);

// Application State
const state = {
    mode: "number", // "number" | "text"
    workspace: "home", // "home" | "all" | "numbers" | "bitwise" | "creative"
    inputValue: "12B21",
    inputBase: 16,
    outputBase: 10,
    decimalValue: 76577n,
    isValidNumber: true,
    visualizerNumberSource: "target", // "input" | "target"
    visualizerBase: 10,
    targetStr: "76577",
    targetTokens: ["7", "6", "5", "7", "7"],
    activeTokens: [], // Array of token strings currently visualized & analyzed
    activeNormalizedStr: "",
    // Search results
    dualSearchResults: [],
    // Audio & Mandala
    creativeNumberSource: "input", // "input" | "target" (used in Creative Studio number mode)
    isPlayMode: false,
    audioTimeout: null,
    audioContext: null,
    audioMasterGain: null,
    audioSessionId: 0,
    mandalaRotation: 0,
    animationFrameId: null
};

// DOM References
const dom = {
    toastContainer: document.getElementById("toast-container"),
    shareBtn: document.getElementById("share-btn"),
    randomBtn: document.getElementById("random-btn"),
    wsTabs: document.querySelectorAll(".ws-tab"),
    panels: document.querySelectorAll(".app-container > .panel"),
    // Mode & Controls
    modeNumberBtn: document.getElementById("mode-number-btn"),
    modeTextBtn: document.getElementById("mode-text-btn"),
    numberModeControls: document.getElementById("number-mode-controls"),
    textModeControls: document.getElementById("text-mode-controls"),
    numInput: document.getElementById("number-input"),
    inputBaseSelect: document.getElementById("input-base"),
    inputCustomBase: document.getElementById("input-custom-base"),
    outputBaseSelect: document.getElementById("output-base"),
    outputCustomBase: document.getElementById("output-custom-base"),
    swapBasesBtn: document.getElementById("swap-bases-btn"),
    configTargetLabel: document.getElementById("config-target-label"),
    configTargetValue: document.getElementById("config-target-value"),
    configTargetBadge: document.getElementById("config-target-badge"),
    configCopyTargetBtn: document.getElementById("config-copy-target-btn"),
    quickTags: document.querySelectorAll("#number-mode-controls .tag"),
    textInput: document.getElementById("text-input"),
    optIgnoreCase: document.getElementById("opt-ignore-case"),
    optIgnorePunct: document.getElementById("opt-ignore-punct"),
    optIgnoreDiacritics: document.getElementById("opt-ignore-diacritics"),
    textUnitSelect: document.getElementById("text-unit-select"),
    textTags: document.querySelectorAll("#text-mode-controls .text-tag"),
    // Visualizer & Matrix
    visualizerSourceSwitch: document.getElementById("visualizer-source-switch"),
    visSourceInputBtn: document.getElementById("vis-source-input-btn"),
    visSourceTargetBtn: document.getElementById("vis-source-target-btn"),
    symmetryBadge: document.getElementById("symmetry-badge"),
    copyNormalizedBtn: document.getElementById("copy-normalized-btn"),
    archSvg: document.getElementById("arch-svg"),
    digitsContainer: document.getElementById("digits-container"),
    comparisonDetails: document.getElementById("comparison-details"),
    matrixGrid: document.getElementById("matrix-grid"),
    // Number Theory & Dual Search
    theoryBaseMeta: document.getElementById("theory-base-meta"),
    theoryPrimeStatus: document.getElementById("theory-prime-status"),
    theoryPalprimeStatus: document.getElementById("theory-palprime-status"),
    theoryPrevPal: document.getElementById("theory-prev-pal"),
    theoryNextPal: document.getElementById("theory-next-pal"),
    loadPrevPalBtn: document.getElementById("load-prev-pal-btn"),
    loadNextPalBtn: document.getElementById("load-next-pal-btn"),
    searchStart: document.getElementById("search-start"),
    searchEnd: document.getElementById("search-end"),
    searchBaseA: document.getElementById("search-base-a"),
    searchBaseB: document.getElementById("search-base-b"),
    searchPrimesOnly: document.getElementById("search-primes-only"),
    runDualSearchBtn: document.getElementById("run-dual-search-btn"),
    searchResultsMeta: document.getElementById("search-results-meta"),
    searchResultsList: document.getElementById("search-results-list"),
    exportSearchCsv: document.getElementById("export-search-csv"),
    exportSearchJson: document.getElementById("export-search-json"),
    // Mandala & Audio
    creativeSourcePanel: document.getElementById("creative-source-panel"),
    creativeModeNumber: document.getElementById("creative-mode-number"),
    creativeModeText: document.getElementById("creative-mode-text"),
    creativeSymmetryBadge: document.getElementById("creative-symmetry-badge"),
    creativeInputLabel: document.getElementById("creative-input-label"),
    creativeLiveInput: document.getElementById("creative-live-input"),
    creativeEditFullBtn: document.getElementById("creative-edit-full-btn"),
    creativeBaseControls: document.getElementById("creative-base-controls"),
    creativeInputBaseSelect: document.getElementById("creative-input-base"),
    creativeInputCustomBase: document.getElementById("creative-input-custom-base"),
    creativeOutputBaseSelect: document.getElementById("creative-output-base"),
    creativeOutputCustomBase: document.getElementById("creative-output-custom-base"),
    creativeSwapBasesBtn: document.getElementById("creative-swap-bases-btn"),
    creativeSourceInputBtn: document.getElementById("creative-source-input-btn"),
    creativeSourceTargetBtn: document.getElementById("creative-source-target-btn"),
    creativePatternSource: document.getElementById("creative-pattern-source"),
    creativeTargetResultBox: document.getElementById("creative-target-result-box"),
    creativeTargetLabel: document.getElementById("creative-target-label"),
    creativeTargetValue: document.getElementById("creative-target-value"),
    creativeTargetBadge: document.getElementById("creative-target-badge"),
    creativeCopyTargetBtn: document.getElementById("creative-copy-target-btn"),
    creativeConversionInfo: document.getElementById("creative-conversion-info"),
    creativeTokensMeta: document.getElementById("creative-tokens-meta"),
    creativeTokenStrip: document.getElementById("creative-token-strip"),
    artSourceCaption: document.getElementById("art-source-caption"),
    audioSourceCaption: document.getElementById("audio-source-caption"),
    mandalaCanvas: document.getElementById("mandala-canvas"),
    mandalaSpeed: document.getElementById("mandala-speed"),
    downloadArtBtn: document.getElementById("download-art-btn"),
    playAudioBtn: document.getElementById("play-btn"),
    stopAudioBtn: document.getElementById("stop-btn"),
    synthWaveSelect: document.getElementById("synth-wave"),
    synthScaleSelect: document.getElementById("synth-scale"),
    synthDirectionSelect: document.getElementById("synth-direction"),
    synthTempoRange: document.getElementById("synth-tempo"),
    synthTempoVal: document.getElementById("synth-tempo-val"),
    synthChordsToggle: document.getElementById("synth-chords"),
    synthNpNote: document.getElementById("synth-np-note"),
    synthNpMeta: document.getElementById("synth-np-meta"),
    audioVisualizerBar: document.getElementById("audio-visualizer-bar")
};

// --- Utilities ---

function escapeHtml(str) {
    return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function showToast(message, type = "info") {
    if (!dom.toastContainer) return;
    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    dom.toastContainer.appendChild(toast);
    setTimeout(() => {
        toast.classList.add("fade-out");
        setTimeout(() => toast.remove(), 250);
    }, 2400);
}

async function copyToClipboard(text, label = "Copied to clipboard") {
    try {
        await navigator.clipboard.writeText(text);
        showToast(label, "success");
    } catch {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        ta.remove();
        showToast(label, "success");
    }
}

function downloadFile(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.rel = "noopener";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function clampBase(val, fallback = 10) {
    const n = parseInt(val, 10);
    if (Number.isNaN(n)) return fallback;
    return Math.max(2, Math.min(62, n));
}

function getEffectiveBase(selectEl, customEl) {
    if (selectEl.value === "custom") {
        customEl.classList.remove("hidden");
        const b = clampBase(customEl.value, 10);
        customEl.value = b;
        return b;
    }
    customEl.classList.add("hidden");
    return parseInt(selectEl.value, 10);
}

function setBaseSelectors(selectEl, customEl, base) {
    const standard = ["2", "8", "10", "16", "36"];
    const str = String(base);
    if (standard.includes(str)) {
        selectEl.value = str;
        customEl.classList.add("hidden");
    } else {
        selectEl.value = "custom";
        customEl.classList.remove("hidden");
        customEl.value = clampBase(base, 10);
    }
}

function tokenToNumericValue(token) {
    if (!token) return 0;
    if (token.length === 1) {
        const idx = Algo.DIGITS_62.indexOf(token);
        if (idx !== -1) return idx;
    }
    let sum = 0;
    for (let i = 0; i < token.length; i++) {
        sum = (sum + token.charCodeAt(i) * (i + 1)) % 36;
    }
    return sum;
}

// --- Initialization ---

window.addEventListener("DOMContentLoaded", () => {
    bindEvents();
    loadStateFromUrl();
    applyWorkspaceVisibility();
    updateApp();
    if (state.mode === "text") {
        renderMatrix(state.decimalValue);
        renderNumberTheoryPanel(state.decimalValue);
    }
    startMandalaAnimation();
    initBitwiseLab();
    runDualBaseSearch();
});

function bindEvents() {
    // Workspace Tabs
    dom.wsTabs.forEach(tab => {
        tab.addEventListener("click", () => {
            switchWorkspace(tab.dataset.ws);
        });
    });

    // Home Page Workspace & Specific Panel Jumps
    const homeSection = document.getElementById("home-section");
    if (homeSection) {
        homeSection.addEventListener("click", e => {
            const target = e.target.closest("[data-jump-ws]");
            if (!target) return;
            const ws = target.dataset.jumpWs;
            const panelId = target.dataset.jumpPanel;
            switchWorkspace(ws);
            if (panelId) {
                const panelEl = document.getElementById(panelId);
                if (panelEl && !panelEl.classList.contains("hidden")) {
                    setTimeout(() => {
                        panelEl.scrollIntoView({ behavior: "smooth", block: "center" });
                        panelEl.classList.remove("panel-focus-pulse");
                        void panelEl.offsetWidth;
                        panelEl.classList.add("panel-focus-pulse");
                        setTimeout(() => panelEl.classList.remove("panel-focus-pulse"), 1550);
                    }, 50);
                    return;
                }
            }
            window.scrollTo({ top: 0, behavior: "smooth" });
        });
    }

    const homeSurpriseBtn = document.getElementById("home-surprise-btn");
    if (homeSurpriseBtn) {
        homeSurpriseBtn.addEventListener("click", generateRandomPalindrome);
    }

    initHomeOrbitShowcase();

    document.querySelectorAll(".home-preset-pill").forEach(btn => {
        btn.addEventListener("click", () => {
            const presetMode = btn.dataset.presetMode || "number";
            const targetWs = btn.dataset.presetWs || "all";
            if (presetMode === "bitwise") {
                const bitA = document.getElementById("bit-a-input");
                const bitB = document.getElementById("bit-b-input");
                const bitOp = document.getElementById("bit-op-select");
                if (bitA && bitB && bitOp) {
                    bitA.value = btn.dataset.presetA || "170";
                    bitB.value = btn.dataset.presetB || "85";
                    bitOp.value = btn.dataset.presetOp || "XOR";
                    handleBitwiseOpChange();
                }
                switchWorkspace("bitwise");
                window.scrollTo({ top: 0, behavior: "smooth" });
                return;
            }
            if (presetMode === "text") {
                setMode("text", false);
                dom.textInput.value = btn.dataset.presetVal || "";
                dom.textUnitSelect.value = btn.dataset.presetUnit || "char";
            } else {
                setMode("number", false);
                dom.numInput.value = btn.dataset.presetVal || "0";
                setBaseSelectors(dom.inputBaseSelect, dom.inputCustomBase, clampBase(btn.dataset.presetIn, 10));
                setBaseSelectors(dom.outputBaseSelect, dom.outputCustomBase, clampBase(btn.dataset.presetOut, 10));
            }
            switchWorkspace(targetWs);
            updateApp();
            window.scrollTo({ top: 0, behavior: "smooth" });
        });
    });

    // Mode Switcher
    dom.modeNumberBtn.addEventListener("click", () => setMode("number"));
    dom.modeTextBtn.addEventListener("click", () => setMode("text"));

    // Number Mode Controls
    dom.numInput.addEventListener("input", updateApp);
    dom.inputBaseSelect.addEventListener("change", updateApp);
    dom.outputBaseSelect.addEventListener("change", updateApp);
    dom.inputCustomBase.addEventListener("input", updateApp);
    dom.outputCustomBase.addEventListener("input", updateApp);
    dom.swapBasesBtn.addEventListener("click", swapBases);

    dom.quickTags.forEach(tag => {
        tag.addEventListener("click", () => {
            dom.numInput.value = tag.getAttribute("data-val");
            setBaseSelectors(dom.inputBaseSelect, dom.inputCustomBase, parseInt(tag.getAttribute("data-base"), 10));
            const outAttr = tag.getAttribute("data-out");
            if (outAttr) {
                setBaseSelectors(dom.outputBaseSelect, dom.outputCustomBase, parseInt(outAttr, 10));
            }
            updateApp();
        });
    });

    // Text Mode Controls
    dom.textInput.addEventListener("input", updateApp);
    dom.optIgnoreCase.addEventListener("change", updateApp);
    dom.optIgnorePunct.addEventListener("change", updateApp);
    dom.optIgnoreDiacritics.addEventListener("change", updateApp);
    dom.textUnitSelect.addEventListener("change", updateApp);

    dom.textTags.forEach(tag => {
        tag.addEventListener("click", () => {
            dom.textInput.value = tag.getAttribute("data-text");
            dom.textUnitSelect.value = tag.getAttribute("data-unit") || "char";
            updateApp();
        });
    });

    // Header & Visualizer Actions
    dom.randomBtn.addEventListener("click", generateRandomPalindrome);
    dom.shareBtn.addEventListener("click", shareCurrentState);
    dom.copyNormalizedBtn.addEventListener("click", () => {
        if (!state.activeNormalizedStr) return;
        copyToClipboard(state.activeNormalizedStr, "Copied active sequence!");
    });
    dom.visSourceInputBtn.addEventListener("click", () => {
        state.visualizerNumberSource = "input";
        updateApp();
    });
    dom.visSourceTargetBtn.addEventListener("click", () => {
        state.visualizerNumberSource = "target";
        updateApp();
    });

    const copyTargetResult = () => {
        if (!state.isValidNumber || !state.targetStr) return;
        copyToClipboard(state.targetStr, `Copied Target Base ${state.outputBase} result!`);
    };
    dom.configCopyTargetBtn.addEventListener("click", copyTargetResult);
    dom.creativeCopyTargetBtn.addEventListener("click", copyTargetResult);

    // Number Theory Actions
    dom.loadPrevPalBtn.addEventListener("click", () => {
        const val = dom.loadPrevPalBtn.dataset.val;
        if (val !== undefined && val !== "") loadDecimalIntoNumberMode(BigInt(val));
    });
    dom.loadNextPalBtn.addEventListener("click", () => {
        const val = dom.loadNextPalBtn.dataset.val;
        if (val !== undefined && val !== "") loadDecimalIntoNumberMode(BigInt(val));
    });
    dom.runDualSearchBtn.addEventListener("click", runDualBaseSearch);
    dom.exportSearchCsv.addEventListener("click", () => exportDualSearch("csv"));
    dom.exportSearchJson.addEventListener("click", () => exportDualSearch("json"));

    // Mandala & Audio
    dom.downloadArtBtn.addEventListener("click", downloadMandala);
    dom.playAudioBtn.addEventListener("click", playAudioSymmetry);
    dom.stopAudioBtn.addEventListener("click", stopAudioSymmetry);
    if (dom.synthTempoRange && dom.synthTempoVal) {
        dom.synthTempoRange.addEventListener("input", () => {
            dom.synthTempoVal.textContent = `${dom.synthTempoRange.value} BPM`;
        });
    }

    // Creative Source Inspector
    dom.creativeModeNumber.addEventListener("click", () => setMode("number"));
    dom.creativeModeText.addEventListener("click", () => setMode("text"));
    dom.creativeLiveInput.addEventListener("input", () => {
        if (state.mode === "number") {
            dom.numInput.value = dom.creativeLiveInput.value;
        } else {
            dom.textInput.value = dom.creativeLiveInput.value;
        }
        updateApp();
    });
    dom.creativeEditFullBtn.addEventListener("click", () => {
        const targetWs = state.mode === "text" ? "all" : "numbers";
        switchWorkspace(targetWs);
    });
    dom.creativeInputBaseSelect.addEventListener("change", () => {
        const base = getEffectiveBase(dom.creativeInputBaseSelect, dom.creativeInputCustomBase);
        setBaseSelectors(dom.inputBaseSelect, dom.inputCustomBase, base);
        updateApp();
    });
    dom.creativeInputCustomBase.addEventListener("input", () => {
        const base = getEffectiveBase(dom.creativeInputBaseSelect, dom.creativeInputCustomBase);
        setBaseSelectors(dom.inputBaseSelect, dom.inputCustomBase, base);
        updateApp();
    });
    dom.creativeOutputBaseSelect.addEventListener("change", () => {
        const base = getEffectiveBase(dom.creativeOutputBaseSelect, dom.creativeOutputCustomBase);
        setBaseSelectors(dom.outputBaseSelect, dom.outputCustomBase, base);
        state.creativeNumberSource = "target";
        updateApp();
    });
    dom.creativeOutputCustomBase.addEventListener("input", () => {
        const base = getEffectiveBase(dom.creativeOutputBaseSelect, dom.creativeOutputCustomBase);
        setBaseSelectors(dom.outputBaseSelect, dom.outputCustomBase, base);
        state.creativeNumberSource = "target";
        updateApp();
    });
    dom.creativeSwapBasesBtn.addEventListener("click", swapBases);
    dom.creativeSourceInputBtn.addEventListener("click", () => {
        state.creativeNumberSource = "input";
        renderCreativeSource();
    });
    dom.creativeSourceTargetBtn.addEventListener("click", () => {
        state.creativeNumberSource = "target";
        renderCreativeSource();
    });

    // Resize Arches & Font-ready redraw
    window.addEventListener("resize", () => {
        drawSymmetryArches(state.activeTokens);
    });
    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => {
            drawSymmetryArches(state.activeTokens);
        });
    }
}

// --- Home Hero Live Orbit Showcase ---

function initHomeOrbitShowcase() {
    const core = document.getElementById("home-orbit-core");
    const codeEl = document.getElementById("home-orbit-code");
    const subEl = document.getElementById("home-orbit-sub");
    const tagEl = document.getElementById("home-orbit-tag");
    if (!core || !codeEl || !subEl) return;

    const slides = [
        { val: "12B21", inBase: 16, outVal: "76577", outBase: 10, label: "Hex Mirror · Inspect" },
        { val: "313", inBase: 10, outVal: "100111001", outBase: 2, label: "Dual Palprime · Inspect" },
        { val: "585", inBase: 10, outVal: "1001001001", outBase: 2, label: "Dual-Base · Inspect" },
        { val: "73", inBase: 10, outVal: "1001001", outBase: 2, label: "Sheldon Prime · Inspect" },
        { val: "ABA", inBase: 16, outVal: "2746", outBase: 10, label: "Hex Palindrome · Inspect" }
    ];

    let idx = 0;
    let paused = false;

    const renderSlide = (slide) => {
        codeEl.textContent = "";
        codeEl.appendChild(document.createTextNode(slide.val));
        const inSub = document.createElement("sub");
        inSub.textContent = String(slide.inBase);
        codeEl.appendChild(inSub);

        subEl.textContent = "";
        subEl.appendChild(document.createTextNode(slide.outVal));
        const outSub = document.createElement("sub");
        outSub.textContent = String(slide.outBase);
        subEl.appendChild(outSub);

        if (tagEl) tagEl.textContent = slide.label;
    };

    renderSlide(slides[0]);

    core.addEventListener("mouseenter", () => { paused = true; });
    core.addEventListener("mouseleave", () => { paused = false; });
    core.addEventListener("focus", () => { paused = true; });
    core.addEventListener("blur", () => { paused = false; });

    core.addEventListener("click", () => {
        const active = slides[idx];
        setMode("number", false);
        dom.numInput.value = active.val;
        setBaseSelectors(dom.inputBaseSelect, dom.inputCustomBase, active.inBase);
        setBaseSelectors(dom.outputBaseSelect, dom.outputCustomBase, active.outBase);
        switchWorkspace("numbers");
        updateApp();
        window.scrollTo({ top: 0, behavior: "smooth" });
    });

    setInterval(() => {
        if (paused || state.workspace !== "home") return;
        core.classList.add("orbit-switching");
        setTimeout(() => {
            idx = (idx + 1) % slides.length;
            renderSlide(slides[idx]);
            core.classList.remove("orbit-switching");
        }, 220);
    }, 3600);
}

// --- Workspace & Mode Management ---

function switchWorkspace(ws) {
    const valid = ["home", "all", "numbers", "bitwise", "creative"];
    const target = valid.includes(ws) ? ws : "home";
    state.workspace = target;
    dom.wsTabs.forEach(t => t.classList.toggle("active", t.dataset.ws === target));
    if (target === "numbers" && state.mode !== "number") {
        setMode("number", false);
    }
    applyWorkspaceVisibility();
    renderCreativeSource();
}

function setMode(mode, refresh = true) {
    state.mode = mode === "text" ? "text" : "number";
    dom.modeNumberBtn.classList.toggle("active", state.mode === "number");
    dom.modeTextBtn.classList.toggle("active", state.mode === "text");
    dom.creativeModeNumber.classList.toggle("active", state.mode === "number");
    dom.creativeModeText.classList.toggle("active", state.mode === "text");
    dom.numberModeControls.classList.toggle("hidden", state.mode !== "number");
    dom.textModeControls.classList.toggle("hidden", state.mode !== "text");
    if (dom.visualizerSourceSwitch) {
        dom.visualizerSourceSwitch.classList.toggle("hidden", state.mode !== "number");
    }
    applyWorkspaceVisibility();
    if (refresh) updateApp();
}

function applyWorkspaceVisibility() {
    const ws = state.workspace;
    document.body.dataset.activeWs = ws;
    dom.panels.forEach(panel => {
        const list = (panel.dataset.workspaces || "all").split(" ");
        const show = list.includes(ws);
        panel.classList.toggle("hidden", !show);
    });

    // Redraw arches if visualizer is visible
    const visPanel = document.getElementById("visualizer");
    if (visPanel && !visPanel.classList.contains("hidden")) {
        setTimeout(() => drawSymmetryArches(state.activeTokens), 60);
    }
}

function swapBases() {
    if (state.isValidNumber) {
        const oldIn = state.inputBase;
        const oldOut = state.outputBase;
        const converted = Algo.formatBigInt(state.decimalValue, oldOut);
        setBaseSelectors(dom.inputBaseSelect, dom.inputCustomBase, oldOut);
        setBaseSelectors(dom.outputBaseSelect, dom.outputCustomBase, oldIn);
        dom.numInput.value = converted;
    } else {
        const oldIn = getEffectiveBase(dom.inputBaseSelect, dom.inputCustomBase);
        const oldOut = getEffectiveBase(dom.outputBaseSelect, dom.outputCustomBase);
        setBaseSelectors(dom.inputBaseSelect, dom.inputCustomBase, oldOut);
        setBaseSelectors(dom.outputBaseSelect, dom.outputCustomBase, oldIn);
    }
    updateApp();
}

function loadDecimalIntoNumberMode(decVal) {
    setMode("number", false);
    const targetBase = getEffectiveBase(dom.outputBaseSelect, dom.outputCustomBase);
    setBaseSelectors(dom.inputBaseSelect, dom.inputCustomBase, targetBase);
    dom.numInput.value = Algo.formatBigInt(decVal, targetBase);
    updateApp();
    showToast(`Loaded ${decVal.toString()}₁₀ into inspector`, "info");
}

// --- URL State Sharing ---

function loadStateFromUrl() {
    const navEntries = typeof performance !== "undefined" && performance.getEntriesByType
        ? performance.getEntriesByType("navigation")
        : [];
    const isReload = navEntries.length > 0 && navEntries[0].type === "reload";

    const params = new URLSearchParams(window.location.search);
    if (!params.toString()) return;

    if (isReload) {
        state.workspace = "home";
        dom.wsTabs.forEach(t => t.classList.toggle("active", t.dataset.ws === "home"));
        if (params.has("ws")) {
            const cleanUrl = new URL(window.location.href);
            cleanUrl.searchParams.delete("ws");
            window.history.replaceState({}, "", cleanUrl.toString());
        }
    } else {
        const ws = params.get("ws");
        if (ws && ["home", "all", "numbers", "bitwise", "creative"].includes(ws)) {
            state.workspace = ws;
            dom.wsTabs.forEach(t => t.classList.toggle("active", t.dataset.ws === ws));
        } else if (params.has("val") || params.has("mode") || params.has("inBase") || params.has("outBase")) {
            state.workspace = "all";
            dom.wsTabs.forEach(t => t.classList.toggle("active", t.dataset.ws === "all"));
        }
    }

    const mode = params.get("mode");
    if (mode === "text" || mode === "number") {
        setMode(mode, false);
    }

    if (params.has("inBase")) {
        setBaseSelectors(dom.inputBaseSelect, dom.inputCustomBase, clampBase(params.get("inBase"), 10));
    }
    if (params.has("outBase")) {
        setBaseSelectors(dom.outputBaseSelect, dom.outputCustomBase, clampBase(params.get("outBase"), 10));
    }
    const visSrc = params.get("visSrc");
    if (visSrc === "input" || visSrc === "target") {
        state.visualizerNumberSource = visSrc;
    }

    if (params.has("val")) {
        const rawVal = params.get("val") || "";
        if (state.mode === "text") {
            dom.textInput.value = rawVal.slice(0, LIMITS.MAX_TEXT_CHARS);
        } else {
            dom.numInput.value = rawVal.slice(0, LIMITS.MAX_NUMBER_CHARS + 2);
        }
    }

    if (params.has("ic")) dom.optIgnoreCase.checked = params.get("ic") === "1";
    if (params.has("ip")) dom.optIgnorePunct.checked = params.get("ip") === "1";
    if (params.has("id")) dom.optIgnoreDiacritics.checked = params.get("id") === "1";
    if (params.has("unit") && ["char", "word"].includes(params.get("unit"))) {
        dom.textUnitSelect.value = params.get("unit");
    }
}

function shareCurrentState() {
    const url = new URL(window.location.href);
    url.search = "";
    url.searchParams.set("ws", state.workspace);
    url.searchParams.set("mode", state.mode);
    if (state.mode === "number") {
        url.searchParams.set("val", dom.numInput.value);
        url.searchParams.set("inBase", String(state.inputBase));
        url.searchParams.set("outBase", String(state.outputBase));
        url.searchParams.set("visSrc", state.visualizerNumberSource);
    } else {
        url.searchParams.set("val", dom.textInput.value);
        url.searchParams.set("ic", dom.optIgnoreCase.checked ? "1" : "0");
        url.searchParams.set("ip", dom.optIgnorePunct.checked ? "1" : "0");
        url.searchParams.set("id", dom.optIgnoreDiacritics.checked ? "1" : "0");
        url.searchParams.set("unit", dom.textUnitSelect.value);
    }
    copyToClipboard(url.toString(), "Shareable URL copied to clipboard!");
}

// --- Main Coordinator ---

function updateApp() {
    if (state.mode === "number") {
        updateNumberMode();
    } else {
        updateTextMode();
    }
}

function renderTargetBaseReadouts(isValid) {
    const labelText = `Target Base Result (Base ${state.outputBase})`;
    const isPal = isValid && Algo.isTokenPalindrome(state.targetTokens);
    const targets = [
        {
            label: dom.configTargetLabel,
            value: dom.configTargetValue,
            badge: dom.configTargetBadge,
            copyBtn: dom.configCopyTargetBtn
        },
        {
            label: dom.creativeTargetLabel,
            value: dom.creativeTargetValue,
            badge: dom.creativeTargetBadge,
            copyBtn: dom.creativeCopyTargetBtn
        }
    ];

    targets.forEach(t => {
        if (!t.label || !t.value || !t.badge || !t.copyBtn) return;
        t.label.textContent = labelText;
        if (!isValid) {
            t.value.textContent = `Invalid input for Base ${state.inputBase}`;
            t.value.title = "";
            t.value.classList.add("is-invalid");
            t.badge.textContent = "Invalid";
            t.badge.className = "mini-badge badge-inv";
            t.copyBtn.disabled = true;
        } else {
            t.value.textContent = state.targetStr;
            t.value.title = state.targetStr;
            t.value.classList.remove("is-invalid");
            t.badge.textContent = isPal ? "Palindrome" : "Asymmetric";
            t.badge.className = `mini-badge ${isPal ? "badge-pal" : "badge-asym"}`;
            t.copyBtn.disabled = false;
        }
    });
}

function updateNumberMode() {
    if (dom.numInput.value.length > LIMITS.MAX_NUMBER_CHARS + 2) {
        dom.numInput.value = dom.numInput.value.slice(0, LIMITS.MAX_NUMBER_CHARS + 2);
        showToast(`Number input capped at ${LIMITS.MAX_NUMBER_CHARS} characters for safety.`, "info");
    }
    state.inputValue = dom.numInput.value;
    state.inputBase = getEffectiveBase(dom.inputBaseSelect, dom.inputCustomBase);
    state.outputBase = getEffectiveBase(dom.outputBaseSelect, dom.outputCustomBase);

    const useInput = state.visualizerNumberSource === "input";
    const parsed = Algo.parseBigInt(state.inputValue, state.inputBase, true);

    if (dom.visualizerSourceSwitch) {
        dom.visualizerSourceSwitch.classList.remove("hidden");
    }

    if (parsed === null) {
        state.isValidNumber = false;
        state.targetStr = "";
        state.targetTokens = [];
        state.activeTokens = [];
        state.activeNormalizedStr = "";
        state.visualizerBase = state.inputBase;

        dom.visSourceInputBtn.textContent = `Input Base (${state.inputBase})`;
        dom.visSourceTargetBtn.textContent = `Target Base (${state.outputBase})`;
        dom.visSourceInputBtn.classList.toggle("active", useInput);
        dom.visSourceTargetBtn.classList.toggle("active", !useInput);

        renderTargetBaseReadouts(false);

        dom.symmetryBadge.textContent = "Invalid Input";
        dom.symmetryBadge.className = "status-indicator status-not-palindrome";
        dom.digitsContainer.textContent = "";
        const errCard = document.createElement("div");
        errCard.className = "digit-card mismatching digit-card-msg";
        errCard.textContent = `Invalid digit for base ${state.inputBase}`;
        dom.digitsContainer.appendChild(errCard);

        const baseHint =
            `Please enter valid characters for base ${state.inputBase} (0-9` +
            `${state.inputBase > 10 ? ", A-" + Algo.DIGITS_62[Math.min(state.inputBase - 1, 35)] : ""}` +
            `${state.inputBase > 36 ? ", a-" + Algo.DIGITS_62[state.inputBase - 1] : ""}).`;
        dom.comparisonDetails.textContent = baseHint;
        dom.archSvg.innerHTML = "";
        dom.matrixGrid.innerHTML = "";
        renderNumberTheoryPanel(null);
        renderCreativeSource();
        return;
    }

    state.isValidNumber = true;
    state.decimalValue = parsed;
    const entered = getEnteredNumberSequence();
    const convertedValue = Algo.formatBigInt(state.decimalValue, state.outputBase);
    const targetTokens = Array.from(convertedValue);

    state.targetStr = convertedValue;
    state.targetTokens = targetTokens;
    renderTargetBaseReadouts(true);

    dom.visSourceInputBtn.textContent = `Input Base (${entered.base})`;
    dom.visSourceTargetBtn.textContent = `Target Base (${state.outputBase})`;
    dom.visSourceInputBtn.classList.toggle("active", useInput);
    dom.visSourceTargetBtn.classList.toggle("active", !useInput);

    const visTokens = useInput ? entered.tokens : targetTokens;
    const visStr = useInput ? entered.str : convertedValue;
    const visBase = useInput ? entered.base : state.outputBase;
    const visLabel = useInput ? `input base ${entered.base}` : `target base ${state.outputBase}`;

    state.activeTokens = visTokens;
    state.activeNormalizedStr = visStr;
    state.visualizerBase = visBase;

    renderVisualizer(visTokens, visLabel);
    renderMatrix(state.decimalValue);
    renderNumberTheoryPanel(state.decimalValue);
    renderCreativeSource();
}

function updateTextMode() {
    if (dom.textInput.value.length > LIMITS.MAX_TEXT_CHARS) {
        dom.textInput.value = dom.textInput.value.slice(0, LIMITS.MAX_TEXT_CHARS);
        showToast(`Text input capped at ${LIMITS.MAX_TEXT_CHARS.toLocaleString()} characters.`, "info");
    }
    const raw = dom.textInput.value;
    const unit = dom.textUnitSelect.value;
    const tokens = Algo.normalizeTextTokens(raw, {
        ignoreCase: dom.optIgnoreCase.checked,
        ignoreSpacesPunct: dom.optIgnorePunct.checked,
        ignoreDiacritics: dom.optIgnoreDiacritics.checked,
        unit
    });

    state.activeTokens = tokens;
    state.activeNormalizedStr = unit === "word" ? tokens.join(" ") : tokens.join("");

    renderVisualizer(tokens, unit === "word" ? "word mode" : "character mode", unit === "word");
    renderCreativeSource();
}

function getEnteredNumberSequence() {
    let s = (dom.numInput.value || "").trim();
    if (!s) {
        return { tokens: ["0"], str: "0", base: state.inputBase };
    }
    let effectiveBase = state.inputBase;
    const lower = s.toLowerCase();
    if (lower.startsWith("0x") && (state.inputBase === 16 || state.inputBase === 10)) {
        s = s.slice(2);
        effectiveBase = 16;
    } else if (lower.startsWith("0b") && (state.inputBase === 2 || state.inputBase === 10)) {
        s = s.slice(2);
        effectiveBase = 2;
    } else if (lower.startsWith("0o") && (state.inputBase === 8 || state.inputBase === 10)) {
        s = s.slice(2);
        effectiveBase = 8;
    }
    if (effectiveBase <= 36) {
        s = s.toUpperCase();
    }
    return { tokens: Array.from(s), str: s, base: effectiveBase };
}

function getCreativeSequence() {
    if (state.mode !== "number") {
        return {
            tokens: state.activeTokens,
            str: state.activeNormalizedStr,
            base: null,
            sourceKind: "text"
        };
    }
    if (!state.isValidNumber) {
        return { tokens: [], str: "", base: state.inputBase, sourceKind: "invalid" };
    }
    if ((state.workspace === "creative" || state.workspace === "all") && state.creativeNumberSource === "input") {
        const entered = getEnteredNumberSequence();
        return { ...entered, sourceKind: "input" };
    }
    return {
        tokens: state.targetTokens,
        str: state.targetStr,
        base: state.outputBase,
        sourceKind: "target"
    };
}

function renderCreativeSource() {
    const isNumber = state.mode === "number";
    const seq = getCreativeSequence();
    const tokens = seq.tokens;

    dom.creativeModeNumber.classList.toggle("active", isNumber);
    dom.creativeModeText.classList.toggle("active", !isNumber);
    dom.creativeBaseControls.classList.toggle("hidden", !isNumber);
    if (dom.creativePatternSource) dom.creativePatternSource.classList.toggle("hidden", !isNumber);
    if (dom.creativeTargetResultBox) dom.creativeTargetResultBox.classList.toggle("hidden", !isNumber);
    dom.creativeSourceInputBtn.classList.toggle("active", state.creativeNumberSource === "input");
    dom.creativeSourceTargetBtn.classList.toggle("active", state.creativeNumberSource === "target");

    if (isNumber) {
        if (document.activeElement !== dom.creativeInputCustomBase) {
            setBaseSelectors(dom.creativeInputBaseSelect, dom.creativeInputCustomBase, state.inputBase);
        }
        if (document.activeElement !== dom.creativeOutputCustomBase) {
            setBaseSelectors(dom.creativeOutputBaseSelect, dom.creativeOutputCustomBase, state.outputBase);
        }
        dom.creativeInputLabel.textContent = seq.sourceKind === "input"
            ? `Creating art & audio for (Entered Number in Base ${seq.base})`
            : `Creating art & audio for (Base ${state.inputBase} → Target Base ${state.outputBase})`;
        dom.creativeLiveInput.placeholder = "Enter number (supports 0x, 0b, 0o prefixes)...";
    } else {
        dom.creativeInputLabel.textContent =
            `Creating art & audio for (Text • ${dom.textUnitSelect.value === "word" ? "Word Mode" : "Character Mode"})`;
        dom.creativeLiveInput.placeholder = "Type a word, phrase, or sentence...";
    }

    if (document.activeElement !== dom.creativeLiveInput) {
        dom.creativeLiveInput.value = isNumber ? dom.numInput.value : dom.textInput.value;
    }

    if (isNumber && !state.isValidNumber) {
        dom.creativeSymmetryBadge.textContent = "Invalid Input";
        dom.creativeSymmetryBadge.className = "status-indicator status-not-palindrome";
        dom.creativeConversionInfo.textContent = `Invalid digit for Base ${state.inputBase}.`;
        if (dom.creativeTokensMeta) dom.creativeTokensMeta.textContent = "0 tokens";
        dom.creativeTokenStrip.innerHTML = `<span class="empty-inline">Enter a valid number to generate Mandala & Synth notes.</span>`;
        dom.artSourceCaption.textContent = "Generating for: Invalid input";
        dom.audioSourceCaption.textContent = "Synthesizing for: Invalid input";
        drawMandala();
        return;
    }

    if (tokens.length === 0) {
        dom.creativeSymmetryBadge.textContent = "Empty";
        dom.creativeSymmetryBadge.className = "status-indicator status-not-palindrome";
        dom.creativeConversionInfo.textContent = "Nothing entered yet.";
        if (dom.creativeTokensMeta) dom.creativeTokensMeta.textContent = "0 tokens";
        dom.creativeTokenStrip.innerHTML = `<span class="empty-inline">Enter a number or phrase above.</span>`;
        dom.artSourceCaption.textContent = "Generating for: —";
        dom.audioSourceCaption.textContent = "Synthesizing for: —";
        drawMandala();
        return;
    }

    const isPal = Algo.isTokenPalindrome(tokens);
    dom.creativeSymmetryBadge.textContent = isPal ? "Palindrome" : "Asymmetric";
    dom.creativeSymmetryBadge.className = `status-indicator ${isPal ? "status-is-palindrome" : "status-not-palindrome"}`;
    if (dom.creativeTokensMeta) {
        const folds = isPal ? 12 : 8;
        dom.creativeTokensMeta.textContent = `${tokens.length} ${tokens.length === 1 ? "token" : "tokens"} • ${folds}-fold Mandala`;
    }

    if (isNumber) {
        const entered = getEnteredNumberSequence();
        const rawTrim = dom.numInput.value.trim() || "0";
        const outStr = state.targetStr;
        const activeStr = seq.str;
        const shortActive = activeStr.length > 26 ? activeStr.slice(0, 26) + "…" : activeStr;
        const sourceTag = seq.sourceKind === "input" ? "Entered" : "Target";
        dom.creativeConversionInfo.innerHTML =
            `Input: <strong>${escapeHtml(rawTrim)}</strong> (Base ${entered.base}) &nbsp;→&nbsp; ` +
            `Target Base ${state.outputBase}: <strong>${escapeHtml(outStr)}</strong> &nbsp;•&nbsp; ` +
            `Decimal: <strong>${escapeHtml(state.decimalValue.toString(10))}</strong>`;
        dom.artSourceCaption.textContent = `Generating for: ${shortActive} (Base ${seq.base} • ${sourceTag})`;
        dom.audioSourceCaption.textContent = `Synthesizing for: ${shortActive} (Base ${seq.base} • ${sourceTag})`;
    } else {
        const normStr = state.activeNormalizedStr;
        const shortNorm = normStr.length > 36 ? normStr.slice(0, 36) + "…" : normStr;
        dom.creativeConversionInfo.innerHTML =
            `Normalized (${dom.textUnitSelect.value === "word" ? "Words" : "Characters"}): ` +
            `<strong>${escapeHtml(normStr)}</strong> (${tokens.length} tokens)`;
        dom.artSourceCaption.textContent = `Generating for: "${shortNorm}"`;
        dom.audioSourceCaption.textContent = `Synthesizing for: "${shortNorm}"`;
    }

    dom.creativeTokenStrip.innerHTML = "";
    const maxPills = 64;
    const count = Math.min(tokens.length, maxPills);
    for (let i = 0; i < count; i++) {
        const pill = document.createElement("span");
        pill.className = "creative-tok-pill";
        pill.id = `creative-tok-${i}`;
        pill.textContent = tokens[i];
        dom.creativeTokenStrip.appendChild(pill);
    }
    if (tokens.length > maxPills) {
        const more = document.createElement("span");
        more.className = "empty-inline";
        more.textContent = `+${tokens.length - maxPills} more`;
        dom.creativeTokenStrip.appendChild(more);
    }

    drawMandala();
}

// --- Random Palindrome Generator ---

function generateRandomPalindrome() {
    if (state.mode === "text") {
        const samples = [
            { text: "A man, a plan, a canal: Panama!", unit: "char" },
            { text: "Was it a car or a cat I saw?", unit: "char" },
            { text: "Mr. Owl ate my metal worm", unit: "char" },
            { text: "Never odd or even", unit: "char" },
            { text: "Do geese see God?", unit: "char" },
            { text: "King, are you glad you are king?", unit: "word" },
            { text: "Fall leaves after leaves fall", unit: "word" },
            { text: "Able was I ere I saw Elba", unit: "char" }
        ];
        const pick = samples[Math.floor(Math.random() * samples.length)];
        dom.textInput.value = pick.text;
        dom.textUnitSelect.value = pick.unit;
        updateApp();
    } else {
        const bases = [2, 8, 10, 16];
        const chosenBase = bases[Math.floor(Math.random() * bases.length)];
        const len = Math.floor(Math.random() * 5) + 4;
        const chars = [];
        const maxVal = Math.min(chosenBase, 16);

        for (let i = 0; i < Math.ceil(len / 2); i++) {
            const randIndex = Math.floor(Math.random() * (maxVal - (i === 0 ? 1 : 0))) + (i === 0 ? 1 : 0);
            chars.push(Algo.DIGITS_62[randIndex]);
        }
        for (let i = Math.floor(len / 2) - 1; i >= 0; i--) {
            chars.push(chars[i]);
        }

        dom.numInput.value = chars.join("");
        setBaseSelectors(dom.inputBaseSelect, dom.inputCustomBase, chosenBase);
        setBaseSelectors(dom.outputBaseSelect, dom.outputCustomBase, chosenBase);
        updateApp();
    }

    if (state.workspace === "home") {
        switchWorkspace("all");
    }

    dom.symmetryBadge.style.transform = "scale(1.15)";
    setTimeout(() => {
        dom.symmetryBadge.style.transform = "scale(1)";
    }, 200);
}

// --- Symmetry Arch Visualizer ---

function renderVisualizer(tokens, contextLabel, isWordMode = false) {
    dom.digitsContainer.innerHTML = "";
    dom.archSvg.innerHTML = "";

    const len = tokens.length;
    if (len === 0) {
        dom.symmetryBadge.textContent = "Empty";
        dom.symmetryBadge.className = "status-indicator status-not-palindrome";
        dom.comparisonDetails.textContent = "Enter characters or words to inspect symmetry.";
        return;
    }

    const isPal = Algo.isTokenPalindrome(tokens);
    dom.symmetryBadge.textContent = isPal ? "Palindrome" : "Asymmetric";
    dom.symmetryBadge.className = `status-indicator ${isPal ? "status-is-palindrome" : "status-not-palindrome"}`;

    const MAX_VISUAL_CARDS = 48;
    const renderLimited = len > MAX_VISUAL_CARDS;
    const renderCount = renderLimited ? MAX_VISUAL_CARDS : len;

    if (renderLimited) {
        const note = document.createElement("div");
        note.className = "visual-truncation-note";
        note.textContent = `Showing first ${MAX_VISUAL_CARDS} of ${len} tokens in arch view (full sequence analyzed below).`;
        dom.digitsContainer.appendChild(note);
    }

    for (let i = 0; i < renderCount; i++) {
        const card = document.createElement("div");
        card.className = "digit-card";
        if (isWordMode || tokens[i].length > 1) {
            card.classList.add("word-card");
        }
        card.textContent = tokens[i];
        card.id = `digit-idx-${i}`;

        if (!renderLimited) {
            const partnerIdx = len - 1 - i;
            if (i === partnerIdx || tokens[i] === tokens[partnerIdx]) {
                card.classList.add("matching");
            } else {
                card.classList.add("mismatching");
            }
        }
        dom.digitsContainer.appendChild(card);
    }

    const { mismatches, firstMismatch } = Algo.countMismatches(tokens);
    const previewStr = escapeHtml(isWordMode ? tokens.join(" ") : tokens.join(""));
    const displayPreview = previewStr.length > 64 ? previewStr.slice(0, 64) + "…" : previewStr;

    if (isPal) {
        dom.comparisonDetails.innerHTML = `<strong>${displayPreview}</strong> is perfectly symmetrical in <strong>${escapeHtml(contextLabel)}</strong> (${len} ${len === 1 ? "token" : "tokens"}).`;
    } else if (firstMismatch !== -1) {
        const tokA = escapeHtml(tokens[firstMismatch]);
        const tokB = escapeHtml(tokens[len - 1 - firstMismatch]);
        dom.comparisonDetails.innerHTML =
            `Symmetry breaks at position <span class="highlight-pink">${firstMismatch + 1}</span> vs <span class="highlight-pink">${len - firstMismatch}</span>: ` +
            `'<span class="highlight-pink">${tokA}</span>' ≠ '<span class="highlight-pink">${tokB}</span>' (${mismatches} mirror mismatch${mismatches > 1 ? "es" : ""} total).`;
    }

    if (!renderLimited) {
        setTimeout(() => drawSymmetryArches(tokens), 50);
    }
}

function drawSymmetryArches(tokens) {
    dom.archSvg.innerHTML = "";
    const len = tokens ? tokens.length : 0;
    if (len <= 1 || len > 48) return;

    const svgRect = dom.archSvg.getBoundingClientRect();
    if (svgRect.width === 0 || svgRect.height === 0) return;

    for (let i = 0; i < Math.floor(len / 2); i++) {
        const idxA = i;
        const idxB = len - 1 - i;
        const cardA = document.getElementById(`digit-idx-${idxA}`);
        const cardB = document.getElementById(`digit-idx-${idxB}`);
        if (!cardA || !cardB) continue;

        const rectA = cardA.getBoundingClientRect();
        const rectB = cardB.getBoundingClientRect();

        // Skip arches if cards wrapped onto different lines
        if (Math.abs(rectA.top - rectB.top) > 12) continue;

        const x1 = rectA.left - svgRect.left + rectA.width / 2;
        const y1 = rectA.top - svgRect.top;
        const x2 = rectB.left - svgRect.left + rectB.width / 2;
        const y2 = rectB.top - svgRect.top;

        const distance = x2 - x1;
        const peakY = y1 - Math.min(100, distance * 0.4);
        const isMatch = tokens[idxA] === tokens[idxB];

        const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
        path.setAttribute("d", `M ${x1} ${y1} Q ${(x1 + x2) / 2} ${peakY} ${x2} ${y2}`);
        path.setAttribute("class", isMatch ? "arch-path match" : "arch-path mismatch");

        if (isMatch) {
            const approxLen = Math.max(20, distance * 1.5);
            path.style.strokeDasharray = approxLen;
            path.style.strokeDashoffset = approxLen;
            path.style.animation = `drawArch 0.55s ease-out forwards ${i * 0.08}s`;
        }

        dom.archSvg.appendChild(path);
    }
}

// --- Multi-Base Matrix ---

function renderMatrix(decimalVal) {
    dom.matrixGrid.innerHTML = "";

    const matrixEntries = [
        { name: "Binary", base: 2 },
        { name: "Octal", base: 8 },
        { name: "Decimal", base: 10 },
        { name: "Hexadecimal", base: 16 },
        { name: "Alphanumeric", base: 36 }
    ];

    // Add custom input/output bases if not already represented
    [state.inputBase, state.outputBase].forEach(b => {
        if (!matrixEntries.some(e => e.base === b)) {
            matrixEntries.push({ name: `Custom Base ${b}`, base: b });
        }
    });

    matrixEntries.forEach(entry => {
        const valStr = Algo.formatBigInt(decimalVal, entry.base);
        const isPal = Algo.isTokenPalindrome(Array.from(valStr));
        buildMatrixCard(`Base ${entry.base} (${entry.name})`, valStr, isPal);
    });

    // Add Base64 bytes encoding card
    const b64 = Algo.bigIntToBase64(decimalVal);
    const b64Pal = Algo.isTokenPalindrome(Array.from(b64));
    buildMatrixCard("Base64 (BigInt Bytes)", b64, b64Pal);
}

function buildMatrixCard(label, valStr, isPal) {
    const card = document.createElement("div");
    card.className = "matrix-card";

    const top = document.createElement("div");
    const lblRow = document.createElement("div");
    lblRow.className = "card-label";

    const lblSpan = document.createElement("span");
    lblSpan.textContent = label;
    const copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "copy-mini-btn";
    copyBtn.textContent = "Copy";
    copyBtn.addEventListener("click", () => copyToClipboard(valStr, `Copied ${label}!`));

    lblRow.appendChild(lblSpan);
    lblRow.appendChild(copyBtn);

    const valDiv = document.createElement("div");
    valDiv.className = "card-val";
    valDiv.title = valStr;
    valDiv.textContent = valStr;

    top.appendChild(lblRow);
    top.appendChild(valDiv);

    const badge = document.createElement("div");
    badge.className = `card-badge ${isPal ? "is-palindrome" : "not-palindrome"}`;
    badge.textContent = isPal ? "✨ Palindrome" : "Asymmetric";

    card.appendChild(top);
    card.appendChild(badge);
    dom.matrixGrid.appendChild(card);
}

// --- Number Theory & Dual-Base Search ---

function renderNumberTheoryPanel(decimalVal) {
    dom.theoryBaseMeta.textContent = `Target Base: ${state.outputBase}`;
    if (decimalVal === null) {
        dom.theoryPrimeStatus.textContent = "—";
        dom.theoryPalprimeStatus.textContent = "—";
        dom.theoryPrevPal.textContent = "—";
        dom.theoryNextPal.textContent = "—";
        dom.loadPrevPalBtn.disabled = true;
        dom.loadNextPalBtn.disabled = true;
        return;
    }

    const prime = Algo.isPrimeBigInt(decimalVal);
    if (prime === null) {
        dom.theoryPrimeStatus.textContent = "Skipped (> 1024-bit)";
        dom.theoryPrimeStatus.className = "prop-val";
    } else {
        dom.theoryPrimeStatus.textContent = prime ? "Prime" : (decimalVal < 2n ? "Neither (< 2)" : "Composite");
        dom.theoryPrimeStatus.className = `prop-val ${prime ? "text-emerald" : ""}`;
    }

    const outStr = Algo.formatBigInt(decimalVal, state.outputBase);
    const isPalTarget = Algo.isTokenPalindrome(Array.from(outStr));

    let palPrimeText = "No";
    if (prime === null) {
        palPrimeText = "Skipped (> 1024-bit)";
    } else if (prime && isPalTarget) {
        palPrimeText = `Yes (Base ${state.outputBase} Palindromic Prime)`;
    } else if (prime) {
        const decStr = decimalVal.toString(10);
        const revDec = BigInt(decStr.split("").reverse().join(""));
        if (revDec !== decimalVal && Algo.isPrimeBigInt(revDec) === true) {
            palPrimeText = `Emirp (Base 10 reverse ${revDec.toString()} is prime)`;
        }
    }
    dom.theoryPalprimeStatus.textContent = palPrimeText;

    const prevPal = Algo.prevPalindromeBigInt(decimalVal, state.outputBase);
    const nextPal = Algo.nextPalindromeBigInt(decimalVal, state.outputBase);

    if (prevPal === null) {
        dom.theoryPrevPal.textContent = "None";
        dom.loadPrevPalBtn.disabled = true;
        dom.loadPrevPalBtn.dataset.val = "";
    } else {
        dom.theoryPrevPal.textContent = `${Algo.formatBigInt(prevPal, state.outputBase)} (${prevPal.toString()}₁₀)`;
        dom.loadPrevPalBtn.disabled = false;
        dom.loadPrevPalBtn.dataset.val = prevPal.toString();
    }

    dom.theoryNextPal.textContent = `${Algo.formatBigInt(nextPal, state.outputBase)} (${nextPal.toString()}₁₀)`;
    dom.loadNextPalBtn.disabled = false;
    dom.loadNextPalBtn.dataset.val = nextPal.toString();
}

function runDualBaseSearch() {
    const startRaw = dom.searchStart.value.trim().slice(0, LIMITS.MAX_SEARCH_CHARS);
    const endRaw = dom.searchEnd.value.trim().slice(0, LIMITS.MAX_SEARCH_CHARS);
    const startVal = Algo.parseBigInt(startRaw, 10, true);
    const endVal = Algo.parseBigInt(endRaw, 10, true);
    const baseA = clampBase(dom.searchBaseA.value, 10);
    const baseB = clampBase(dom.searchBaseB.value, 2);
    dom.searchBaseA.value = Math.min(36, baseA);
    dom.searchBaseB.value = Math.min(36, baseB);
    const primesOnly = dom.searchPrimesOnly.checked;

    if (startVal === null || endVal === null || endVal < startVal) {
        dom.searchResultsMeta.textContent = "Invalid range. Ensure Start ≤ End in decimal.";
        dom.searchResultsList.innerHTML = "";
        return;
    }

    const { results, truncated, checked, limitExceeded } = Algo.findMultiBasePalindromes({
        start: startVal,
        end: endVal,
        baseA: Math.min(36, baseA),
        baseB: Math.min(36, baseB),
        primesOnly,
        maxResults: 100
    });

    if (limitExceeded) {
        dom.searchResultsMeta.textContent = `Search bounds exceed ${LIMITS.MAX_SEARCH_CHARS} decimal digits.`;
        dom.searchResultsList.innerHTML = "";
        return;
    }

    state.dualSearchResults = results;
    dom.exportSearchCsv.disabled = results.length === 0;
    dom.exportSearchJson.disabled = results.length === 0;

    dom.searchResultsMeta.textContent =
        `Found ${results.length} dual-base palindrome${results.length === 1 ? "" : "s"} (Base ${baseA} & Base ${baseB})` +
        ` after scanning ${checked.toLocaleString()} Base-${baseA} palindromes` +
        (truncated ? " (capped at 100 results / iteration limit)." : ".");

    dom.searchResultsList.innerHTML = "";
    if (results.length === 0) {
        dom.searchResultsList.innerHTML = `<div class="empty-inline">No matches found in this range.</div>`;
        return;
    }

    results.forEach(item => {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "search-result-chip";
        chip.title = `Decimal: ${item.decimal} | Base ${baseA}: ${item.strA} | Base ${baseB}: ${item.strB}`;
        chip.innerHTML =
            `<span class="sr-dec">${escapeHtml(item.decimal.toString())}</span>` +
            `<span class="sr-sub">b${baseA}: ${escapeHtml(item.strA)} • b${baseB}: ${escapeHtml(item.strB)}</span>`;
        chip.addEventListener("click", () => {
            setMode("number", false);
            setBaseSelectors(dom.inputBaseSelect, dom.inputCustomBase, baseA);
            setBaseSelectors(dom.outputBaseSelect, dom.outputCustomBase, baseB);
            dom.numInput.value = item.strA;
            updateApp();
        });
        dom.searchResultsList.appendChild(chip);
    });
}

function exportDualSearch(format) {
    if (!state.dualSearchResults.length) return;
    const baseA = dom.searchBaseA.value;
    const baseB = dom.searchBaseB.value;
    if (format === "json") {
        const payload = state.dualSearchResults.map(r => ({
            decimal: r.decimal.toString(),
            [`base_${baseA}`]: r.strA,
            [`base_${baseB}`]: r.strB,
            isPrime: r.isPrime
        }));
        downloadFile(`symmetra-dual-base-${baseA}-${baseB}.json`, JSON.stringify(payload, null, 2), "application/json");
    } else {
        const headers = ["decimal", `base_${baseA}`, `base_${baseB}`, "is_prime"];
        const rows = state.dualSearchResults.map(r => [
            r.decimal.toString(),
            r.strA,
            r.strB,
            r.isPrime === null ? "" : String(r.isPrime)
        ]);
        downloadFile(`symmetra-dual-base-${baseA}-${baseB}.csv`, Algo.toCSV(headers, rows), "text/csv");
    }
    showToast(`Exported ${state.dualSearchResults.length} matches (${format.toUpperCase()})`, "success");
}

// --- Geometric Mandala Generator (Canvas) ---

function drawMandala() {
    const ctx = dom.mandalaCanvas.getContext("2d");
    const width = dom.mandalaCanvas.width;
    const height = dom.mandalaCanvas.height;
    ctx.clearRect(0, 0, width, height);

    const { tokens } = getCreativeSequence();
    const len = tokens.length;
    if (len === 0) return;

    const cx = width / 2;
    const cy = height / 2;
    const cappedLen = Math.min(len, 40);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(state.mandalaRotation);

    const isPal = Algo.isTokenPalindrome(tokens);
    const folds = isPal ? 12 : 8;

    for (let r = 0; r < cappedLen; r++) {
        const digitVal = tokenToNumericValue(tokens[r]);
        const radius = (r + 1) * (180 / cappedLen);
        const thickness = (digitVal % 5) + 1;
        const colorHue = ((digitVal * 360) / 36) % 360;

        ctx.strokeStyle = `hsla(${colorHue}, 90%, 65%, 0.6)`;
        ctx.lineWidth = thickness;
        ctx.shadowBlur = 8;
        ctx.shadowColor = `hsla(${colorHue}, 90%, 60%, 0.5)`;

        ctx.beginPath();
        for (let i = 0; i < folds; i++) {
            const angle = (i * Math.PI * 2) / folds;
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;

            if (digitVal % 2 === 0) {
                ctx.lineTo(x, y);
            } else {
                ctx.moveTo(x, y);
                ctx.arc(x, y, thickness * 1.5, 0, Math.PI * 2);
            }

            if (isPal) {
                const mirrorAngle = angle + Math.PI / folds;
                const mx = Math.cos(mirrorAngle) * (radius * 0.7);
                const my = Math.sin(mirrorAngle) * (radius * 0.7);
                ctx.lineTo(mx, my);
            }
        }
        ctx.closePath();
        ctx.stroke();
    }

    ctx.restore();
}

function startMandalaAnimation() {
    const artPanel = document.getElementById("art");
    let isArtNearViewport = true;

    function shouldAnimate() {
        if (document.visibilityState === "hidden") return false;
        if (artPanel && artPanel.classList.contains("hidden")) return false;
        if (!isArtNearViewport) return false;
        return parseInt(dom.mandalaSpeed.value, 10) > 0;
    }

    function scheduleNextFrame() {
        if (state.animationFrameId !== null || !shouldAnimate()) return;
        state.animationFrameId = requestAnimationFrame(animate);
    }

    function animate() {
        state.animationFrameId = null;
        if (!shouldAnimate()) return;
        const rawSpeed = Math.max(0, parseInt(dom.mandalaSpeed.value, 10) || 0);
        const maxSpeed = Math.max(1, parseInt(dom.mandalaSpeed.max, 10) || 50);
        const speed = rawSpeed === 0 ? 0 : Math.pow(rawSpeed / maxSpeed, 1.7) * 0.06;
        state.mandalaRotation += speed;
        drawMandala();
        scheduleNextFrame();
    }

    if (artPanel && typeof IntersectionObserver === "function") {
        const observer = new IntersectionObserver(
            entries => {
                isArtNearViewport = entries.some(entry => entry.isIntersecting);
                if (isArtNearViewport) {
                    drawMandala();
                    scheduleNextFrame();
                }
            },
            { rootMargin: "150px 0px" }
        );
        observer.observe(artPanel);
    }

    dom.mandalaSpeed.addEventListener("input", scheduleNextFrame);
    document.addEventListener("visibilitychange", scheduleNextFrame);
    dom.wsTabs.forEach(tab => tab.addEventListener("click", () => {
        drawMandala();
        scheduleNextFrame();
    }));

    drawMandala();
    scheduleNextFrame();
}

function downloadMandala() {
    const dataUrl = dom.mandalaCanvas.toDataURL("image/png");
    const link = document.createElement("a");
    const { str } = getCreativeSequence();
    const slug = (str || "pattern").slice(0, 24).replace(/[^a-zA-Z0-9_-]/g, "_");
    link.download = `symmetra-mandala-${slug}.png`;
    link.href = dataUrl;
    link.click();
}

// --- Audio-Symmetry Web Audio Synthesizer ---

const SYNTH_SCALES = Object.freeze({
    pentatonic: [0, 2, 4, 7, 9],
    major: [0, 2, 4, 5, 7, 9, 11],
    minor: [0, 2, 3, 5, 7, 8, 10],
    dorian: [0, 2, 3, 5, 7, 9, 10],
    harmonic: [0, 2, 3, 5, 7, 8, 11],
    whole: [0, 2, 4, 6, 8, 10]
});

const NOTE_NAMES = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"];

function buildSynthScale(scaleKey, count = 15, baseMidi = 48) {
    const intervals = SYNTH_SCALES[scaleKey] || SYNTH_SCALES.pentatonic;
    const notes = [];
    for (let i = 0; i < count; i++) {
        const octave = Math.floor(i / intervals.length);
        const semitone = intervals[i % intervals.length];
        const midi = baseMidi + octave * 12 + semitone;
        const freq = 440 * Math.pow(2, (midi - 69) / 12);
        const name = `${NOTE_NAMES[midi % 12]}${Math.floor(midi / 12) - 1}`;
        notes.push({ freq, name, midi });
    }
    return notes;
}

function getSynthBus(ctx) {
    if (state.audioMasterGain && state.audioMasterGain.context === ctx) {
        return state.audioMasterGain;
    }

    const masterGain = ctx.createGain();
    masterGain.gain.value = 0.85;

    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -16;
    compressor.knee.value = 18;
    compressor.ratio.value = 4;
    compressor.attack.value = 0.005;
    compressor.release.value = 0.15;

    // Subtle studio delay bus so notes bloom naturally
    const delay = ctx.createDelay(0.5);
    delay.delayTime.value = 0.18;
    const feedback = ctx.createGain();
    feedback.gain.value = 0.2;
    const wetGain = ctx.createGain();
    wetGain.gain.value = 0.16;

    masterGain.connect(compressor);
    masterGain.connect(delay);
    delay.connect(feedback);
    feedback.connect(delay);
    delay.connect(wetGain);
    wetGain.connect(compressor);
    compressor.connect(ctx.destination);

    state.audioMasterGain = masterGain;
    return masterGain;
}

function mapTokenToScaleIndex(token, seq, scaleLen) {
    if (!token) return 0;
    const isBinary = seq.base === 2 || (seq.tokens.length > 0 && seq.tokens.every(t => t === "0" || t === "1"));
    if (isBinary) {
        return token === "1" ? Math.min(scaleLen - 1, 7) : 2;
    }
    if (seq.sourceKind === "text" && dom.textUnitSelect && dom.textUnitSelect.value === "word") {
        let hash = 0;
        for (let i = 0; i < token.length; i++) {
            hash = (hash * 31 + token.charCodeAt(i)) % 997;
        }
        return (hash + token.length) % scaleLen;
    }
    return tokenToNumericValue(token) % scaleLen;
}

function triggerSynthVoice(ctx, bus, opts) {
    const { freq, waveType, durationSec, isWordMode, harmonyFreq, isMatch } = opts;
    const now = ctx.currentTime;

    const noteGain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";

    const oscillators = [];

    if (waveType === "sawtooth") {
        // Dual detuned sawtooth lead with expressive resonant filter sweep
        [-7, 7].forEach(detune => {
            const osc = ctx.createOscillator();
            osc.type = "sawtooth";
            osc.frequency.setValueAtTime(freq, now);
            osc.detune.setValueAtTime(detune, now);
            osc.connect(filter);
            oscillators.push(osc);
        });
        filter.Q.setValueAtTime(3.0, now);
        filter.frequency.setValueAtTime(Math.max(950, freq * 2.2), now);
        filter.frequency.exponentialRampToValueAtTime(Math.min(5200, freq * 7.5), now + Math.min(0.09, durationSec * 0.25));
        filter.frequency.exponentialRampToValueAtTime(Math.max(1200, freq * 2.8), now + durationSec);

        noteGain.gain.setValueAtTime(0.0001, now);
        noteGain.gain.linearRampToValueAtTime(0.14, now + 0.015);
        noteGain.gain.exponentialRampToValueAtTime(0.0008, now + durationSec);
    } else if (waveType === "square") {
        // Crisp 8-bit chiptune square with fast transient & open top end
        const osc = ctx.createOscillator();
        osc.type = "square";
        osc.frequency.setValueAtTime(freq, now);
        osc.connect(filter);
        oscillators.push(osc);

        filter.Q.setValueAtTime(1.4, now);
        filter.frequency.setValueAtTime(5200, now);
        filter.frequency.exponentialRampToValueAtTime(2400, now + durationSec);

        noteGain.gain.setValueAtTime(0.0001, now);
        noteGain.gain.linearRampToValueAtTime(0.13, now + 0.006);
        noteGain.gain.exponentialRampToValueAtTime(0.06, now + durationSec * 0.45);
        noteGain.gain.exponentialRampToValueAtTime(0.0008, now + durationSec);
    } else if (waveType === "sine") {
        // Mellow electric chime: pure fundamental + soft octave shimmer
        const osc = ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now);
        osc.connect(filter);
        oscillators.push(osc);

        const shimmerOsc = ctx.createOscillator();
        const shimmerGain = ctx.createGain();
        shimmerOsc.type = "sine";
        shimmerOsc.frequency.setValueAtTime(freq * 2, now);
        shimmerGain.gain.setValueAtTime(0.18, now);
        shimmerGain.gain.exponentialRampToValueAtTime(0.01, now + durationSec * 0.6);
        shimmerOsc.connect(shimmerGain);
        shimmerGain.connect(filter);
        oscillators.push(shimmerOsc);

        filter.Q.setValueAtTime(0.7, now);
        filter.frequency.setValueAtTime(4200, now);

        noteGain.gain.setValueAtTime(0.0001, now);
        noteGain.gain.linearRampToValueAtTime(0.24, now + 0.014);
        noteGain.gain.exponentialRampToValueAtTime(0.0008, now + durationSec);
    } else {
        // Triangle soft pad/flute
        const osc = ctx.createOscillator();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, now);
        osc.connect(filter);
        oscillators.push(osc);

        filter.Q.setValueAtTime(1.1, now);
        filter.frequency.setValueAtTime(1400, now);
        filter.frequency.exponentialRampToValueAtTime(2900, now + durationSec * 0.7);

        noteGain.gain.setValueAtTime(0.0001, now);
        noteGain.gain.linearRampToValueAtTime(isWordMode ? 0.25 : 0.22, now + 0.028);
        noteGain.gain.exponentialRampToValueAtTime(0.0008, now + durationSec);
    }

    filter.connect(noteGain);
    noteGain.connect(bus);

    // Optional symmetric harmony voice (consonant fifth when mirror-matched, tense color on mismatch)
    if (harmonyFreq) {
        const harmOsc = ctx.createOscillator();
        const harmGain = ctx.createGain();
        harmOsc.type = waveType === "square" ? "triangle" : "sine";
        harmOsc.frequency.setValueAtTime(harmonyFreq, now);
        harmGain.gain.setValueAtTime(0.0001, now);
        harmGain.gain.linearRampToValueAtTime(isMatch ? 0.085 : 0.05, now + 0.02);
        harmGain.gain.exponentialRampToValueAtTime(0.0006, now + durationSec * 0.95);
        harmOsc.connect(harmGain);
        harmGain.connect(bus);
        oscillators.push(harmOsc);
    }

    oscillators.forEach(osc => {
        osc.start(now);
        osc.stop(now + durationSec + 0.02);
    });
}

function updateAudioVisualizerBars(scaleIdx, scaleLen, isMatch, waveType) {
    if (!dom.audioVisualizerBar) return;
    const bars = dom.audioVisualizerBar.querySelectorAll(".bar");
    if (!bars.length) return;

    const center = (scaleIdx / Math.max(1, scaleLen - 1)) * (bars.length - 1);
    const waveEnergy = waveType === "sawtooth" || waveType === "square" ? 1.0 : 0.84;

    bars.forEach((bar, idx) => {
        const dist = Math.abs(idx - center);
        const height = Math.max(10, Math.round((46 - dist * 6.5) * waveEnergy));
        bar.style.height = `${height}px`;
        if (!isMatch) {
            bar.style.backgroundColor = idx % 2 === 0 ? "var(--neon-pink)" : "var(--neon-purple)";
        } else {
            bar.style.backgroundColor = idx % 2 === 0 ? "var(--neon-cyan)" : "var(--neon-emerald)";
        }
    });
}

function resetAudioVisualizerBars() {
    if (!dom.audioVisualizerBar) return;
    dom.audioVisualizerBar.querySelectorAll(".bar").forEach(bar => {
        bar.style.height = "";
        bar.style.backgroundColor = "";
    });
}

function resetDigitCardHighlights() {
    document.querySelectorAll(".digit-card").forEach(c => {
        c.style.transform = "scale(1)";
        if (c.classList.contains("matching")) {
            c.style.borderColor = "var(--neon-emerald)";
        } else if (c.classList.contains("mismatching")) {
            c.style.borderColor = "var(--neon-pink)";
        } else {
            c.style.borderColor = "";
        }
    });
}

function getPlaybackStepOrder(len, direction) {
    const forward = [];
    for (let i = 0; i < len; i++) forward.push(i);
    if (direction === "reverse") return forward.slice().reverse();
    if (direction === "echo" && len > 1) return forward.concat(forward.slice().reverse());
    return forward;
}

function playAudioSymmetry() {
    if (state.isPlayMode) return;
    const initialSeq = getCreativeSequence();
    if (!initialSeq.tokens.length) return;

    if (!state.audioContext) {
        state.audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
    const ctx = state.audioContext;
    if (ctx.state === "suspended") ctx.resume();

    const bus = getSynthBus(ctx);
    const sessionId = ++state.audioSessionId;

    state.isPlayMode = true;
    dom.playAudioBtn.disabled = true;
    dom.stopAudioBtn.disabled = false;
    dom.audioVisualizerBar.classList.add("playing");

    let stepCursor = 0;
    let repeatCount = 0;

    function playNextNote() {
        if (!state.isPlayMode || state.audioSessionId !== sessionId) return;

        const seq = getCreativeSequence();
        const tokens = seq.tokens;
        const len = tokens.length;
        if (!len) {
            stopAudioSymmetry();
            return;
        }

        const direction = dom.synthDirectionSelect ? dom.synthDirectionSelect.value : "forward";
        const stepOrder = getPlaybackStepOrder(len, direction);

        if (stepCursor >= stepOrder.length) {
            repeatCount++;
            if (repeatCount >= 4) {
                stopAudioSymmetry();
                return;
            }
            stepCursor = 0;
        }

        const pos = stepOrder[stepCursor];
        const token = tokens[pos];
        const mirrorPos = len - 1 - pos;
        const isMatch = token === tokens[mirrorPos];
        const isWordMode = seq.sourceKind === "text" && dom.textUnitSelect && dom.textUnitSelect.value === "word";

        const rawWave = dom.synthWaveSelect ? dom.synthWaveSelect.value : "triangle";
        const waveType = ALLOWED_WAVE_TYPES.has(rawWave) ? rawWave : "triangle";
        const scaleKey = dom.synthScaleSelect ? dom.synthScaleSelect.value : "pentatonic";
        const scaleNotes = buildSynthScale(scaleKey);
        const bpm = Math.max(80, Math.min(240, Number(dom.synthTempoRange ? dom.synthTempoRange.value : 140) || 140));
        const intervalMs = Math.round((60 / bpm) * 1000);
        const noteDuration = Math.max(0.18, (intervalMs / 1000) * 0.94);

        const scaleIdx = mapTokenToScaleIndex(token, seq, scaleNotes.length);
        const note = scaleNotes[scaleIdx];
        const chordsEnabled = dom.synthChordsToggle ? dom.synthChordsToggle.checked : true;

        let harmonyFreq = null;
        if (chordsEnabled) {
            harmonyFreq = isMatch
                ? scaleNotes[Math.min(scaleNotes.length - 1, (scaleIdx + 4) % scaleNotes.length)].freq
                : note.freq * 1.4142;
        }

        resetDigitCardHighlights();
        const currentCard = document.getElementById(`digit-idx-${pos}`);
        if (currentCard) {
            currentCard.style.transform = "scale(1.18) translateY(-5px)";
            currentCard.style.borderColor = "var(--neon-cyan)";
        }

        document.querySelectorAll(".creative-tok-pill.playing").forEach(p => p.classList.remove("playing"));
        const currentPill = document.getElementById(`creative-tok-${pos}`);
        if (currentPill) {
            currentPill.classList.add("playing");
        }

        triggerSynthVoice(ctx, bus, {
            freq: note.freq,
            waveType,
            durationSec: noteDuration,
            isWordMode,
            harmonyFreq,
            isMatch
        });

        updateAudioVisualizerBars(scaleIdx, scaleNotes.length, isMatch, waveType);

        if (dom.synthNpNote && dom.synthNpMeta) {
            const shortTok = token.length > 10 ? token.slice(0, 10) + "…" : token;
            dom.synthNpNote.textContent = `${note.name} (${note.freq.toFixed(1)} Hz) • "${shortTok}"`;
            dom.synthNpMeta.textContent = `Step ${pos + 1}/${len} • ${isMatch ? "Mirror Match" : "Mismatch"}`;
            dom.synthNpMeta.className = `synth-np-meta ${isMatch ? "is-match" : "is-mismatch"}`;
        }

        stepCursor++;
        state.audioTimeout = setTimeout(playNextNote, intervalMs);
    }

    playNextNote();
}

function stopAudioSymmetry() {
    state.isPlayMode = false;
    state.audioSessionId++;
    clearTimeout(state.audioTimeout);
    dom.playAudioBtn.disabled = false;
    dom.stopAudioBtn.disabled = true;
    dom.audioVisualizerBar.classList.remove("playing");
    resetAudioVisualizerBars();

    if (dom.synthNpNote && dom.synthNpMeta) {
        dom.synthNpNote.textContent = "Ready";
        dom.synthNpMeta.textContent = "Press Play to hear symmetry";
        dom.synthNpMeta.className = "synth-np-meta";
    }

    document.querySelectorAll(".creative-tok-pill.playing").forEach(p => p.classList.remove("playing"));
    resetDigitCardHighlights();
}

// --- INTERACTIVE BITWISE LABORATORY ---

const bitwiseHoverState = {
    paddedA: "",
    paddedB: "",
    paddedRes: "",
    op: "AND",
    bitCount: 8,
    activeCol: null
};

function initBitwiseLab() {
    const bitAInput = document.getElementById("bit-a-input");
    const bitOpSelect = document.getElementById("bit-op-select");
    const bitBInput = document.getElementById("bit-b-input");
    const copyBitwiseBtn = document.getElementById("copy-bitwise-btn");
    const scrollContainer = document.getElementById("bit-cells-scroll");
    const scrollSlider = document.getElementById("bit-scroll-slider");

    if (bitAInput && bitOpSelect && bitBInput) {
        bitAInput.addEventListener("input", updateBitwiseLab);
        bitOpSelect.addEventListener("change", handleBitwiseOpChange);
        bitBInput.addEventListener("input", updateBitwiseLab);
        if (copyBitwiseBtn) {
            copyBitwiseBtn.addEventListener("click", () => {
                const val = document.querySelector("#bitwise-decimal-result .val-dec")?.textContent || "0";
                copyToClipboard(val, `Copied Bitwise Result (${val})!`);
            });
        }

        if (scrollContainer && scrollSlider) {
            scrollSlider.addEventListener("input", () => {
                scrollContainer.scrollLeft = Number(scrollSlider.value);
            });
            scrollContainer.addEventListener("scroll", () => {
                const targetVal = String(Math.round(scrollContainer.scrollLeft));
                if (scrollSlider.value !== targetVal) {
                    scrollSlider.value = targetVal;
                }
            });
            if (typeof ResizeObserver !== "undefined") {
                const ro = new ResizeObserver(() => syncBitAlignmentSlider());
                ro.observe(scrollContainer);
            } else {
                window.addEventListener("resize", syncBitAlignmentSlider);
            }
        }

        if (scrollContainer) {
            scrollContainer.addEventListener("mouseover", (e) => {
                const cell = e.target.closest(".bit-cell");
                if (!cell || !scrollContainer.contains(cell)) {
                    if (bitwiseHoverState.activeCol !== null) resetBitColumnHighlight();
                    return;
                }
                const colIndex = Number(cell.dataset.index);
                if (!Number.isInteger(colIndex) || colIndex === bitwiseHoverState.activeCol) return;
                clearHoveredBitCells();
                bitwiseHoverState.activeCol = colIndex;
                highlightBitColumn(
                    colIndex,
                    bitwiseHoverState.paddedA[colIndex],
                    bitwiseHoverState.paddedB[colIndex],
                    bitwiseHoverState.paddedRes[colIndex],
                    bitwiseHoverState.op
                );
            });
            scrollContainer.addEventListener("mouseleave", resetBitColumnHighlight);
        }

        updateBitwiseLab();
    }
}

function syncBitAlignmentSlider() {
    const scrollContainer = document.getElementById("bit-cells-scroll");
    const sliderBar = document.getElementById("bit-slider-bar");
    const slider = document.getElementById("bit-scroll-slider");
    const countBadge = document.getElementById("bit-slider-count");
    if (!scrollContainer || !sliderBar || !slider) return;
    if (scrollContainer.clientWidth === 0) return;

    const maxScroll = Math.max(0, scrollContainer.scrollWidth - scrollContainer.clientWidth);
    if (maxScroll <= 1) {
        sliderBar.classList.add("hidden");
        scrollContainer.scrollLeft = 0;
        slider.max = "0";
        slider.value = "0";
        return;
    }

    sliderBar.classList.remove("hidden");
    slider.max = String(maxScroll);
    const clamped = Math.min(maxScroll, Math.max(0, Math.round(scrollContainer.scrollLeft)));
    slider.value = String(clamped);
    if (countBadge) {
        countBadge.textContent = `${bitwiseHoverState.bitCount} bits`;
    }
}

function clearHoveredBitCells() {
    if (bitwiseHoverState.activeCol === null) return;
    const prevIdx = bitwiseHoverState.activeCol;
    ["bit-cells-a", "bit-cells-op", "bit-cells-b", "bit-cells-res"].forEach(id => {
        const el = document.getElementById(id)?.children[prevIdx];
        if (el) el.classList.remove("col-hover");
    });
}

function handleBitwiseOpChange() {
    const op = document.getElementById("bit-op-select").value;
    const bGroup = document.getElementById("bit-b-group");
    if (bGroup) {
        bGroup.style.display = op === "NOT" ? "none" : "block";
    }
    updateBitwiseLab();
}

function parseBitwiseValue(str) {
    str = String(str || "").trim().slice(0, LIMITS.MAX_BITWISE_CHARS).toLowerCase();
    if (!str) return 0n;
    try {
        if (str.startsWith("0x") || str.startsWith("0b") || str.startsWith("0o")) {
            return BigInt(str);
        }
        const cleanStr = str.replace(/[^0-9-]/g, "");
        if (!cleanStr || cleanStr === "-") return 0n;
        return BigInt(cleanStr);
    } catch {
        return 0n;
    }
}

function updateBitwiseLab() {
    const bitAElement = document.getElementById("bit-a-input");
    const bitBElement = document.getElementById("bit-b-input");
    const bitOpElement = document.getElementById("bit-op-select");
    const resultBadge = document.getElementById("bitwise-result-badge");
    if (!bitAElement || !bitBElement || !bitOpElement || !resultBadge) return;

    const a = parseBitwiseValue(bitAElement.value);
    const b = parseBitwiseValue(bitBElement.value);
    const op = bitOpElement.value;

    let res = 0n;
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
        case "LSHIFT": {
            const shiftL = Number(b > 64n ? 64n : b < 0n ? 0n : b);
            res = a << BigInt(shiftL);
            break;
        }
        case "RSHIFT": {
            const shiftR = Number(b > 64n ? 64n : b < 0n ? 0n : b);
            res = a >> BigInt(shiftR);
            break;
        }
    }

    resultBadge.textContent = `Result: ${res.toString(10)} (0x${res.toString(16).toUpperCase()})`;
    const decResultElement = document.querySelector("#bitwise-decimal-result .val-dec");
    if (decResultElement) {
        decResultElement.textContent = res.toString(10);
    }

    renderBitAlignment(a, b, res, op);
    renderLogicGateDiagram(op, null, null, null);
}

function renderBitAlignment(a, b, res, op) {
    const cellsA = document.getElementById("bit-cells-a");
    const cellsOp = document.getElementById("bit-cells-op");
    const cellsB = document.getElementById("bit-cells-b");
    const cellsRes = document.getElementById("bit-cells-res");
    if (!cellsA || !cellsOp || !cellsB || !cellsRes) return;

    function toUnsignedBinary(val, minLen = 8) {
        if (val < 0n) {
            const absBits = (-val).toString(2).length;
            const width = Math.max(32, Math.ceil(absBits / 8) * 8);
            const mask = (1n << BigInt(width)) - 1n;
            val = val & mask;
        }
        let bin = val.toString(2);
        while (bin.length < minLen) bin = "0" + bin;
        return bin;
    }

    const binA = toUnsignedBinary(a);
    const binB = op === "NOT" ? "" : toUnsignedBinary(b);
    const binRes = toUnsignedBinary(res);

    let maxLen = Math.max(binA.length, binB.length, binRes.length);
    maxLen = Math.ceil(maxLen / 8) * 8;
    const MAX_ALIGN_BITS = 1024;
    if (maxLen > MAX_ALIGN_BITS) maxLen = MAX_ALIGN_BITS;

    const paddedA = binA.padStart(maxLen, "0").slice(-maxLen);
    const paddedB = op === "NOT" ? "".padStart(maxLen, " ") : binB.padStart(maxLen, "0").slice(-maxLen);
    const paddedRes = binRes.padStart(maxLen, "0").slice(-maxLen);

    let opSymbol = "&";
    if (op === "OR") opSymbol = "|";
    if (op === "XOR") opSymbol = "^";
    if (op === "NOT") opSymbol = "~";
    if (op === "LSHIFT") opSymbol = "«";
    if (op === "RSHIFT") opSymbol = "»";

    const fragA = document.createDocumentFragment();
    const fragOp = document.createDocumentFragment();
    const fragB = document.createDocumentFragment();
    const fragRes = document.createDocumentFragment();
    const midIndex = Math.floor(maxLen / 2);

    for (let i = 0; i < maxLen; i++) {
        const cellA = document.createElement("div");
        cellA.className = `bit-cell val-${paddedA[i]}`;
        cellA.textContent = paddedA[i];
        cellA.dataset.index = i;
        fragA.appendChild(cellA);

        const cellOp = document.createElement("div");
        cellOp.className = "bit-cell val-op";
        cellOp.textContent = i === midIndex ? opSymbol : "";
        cellOp.dataset.index = i;
        fragOp.appendChild(cellOp);

        const cellB = document.createElement("div");
        if (op === "NOT") {
            cellB.className = "bit-cell val-op";
            cellB.textContent = "-";
        } else {
            cellB.className = `bit-cell val-${paddedB[i]}`;
            cellB.textContent = paddedB[i];
        }
        cellB.dataset.index = i;
        fragB.appendChild(cellB);

        const cellRes = document.createElement("div");
        cellRes.className = `bit-cell val-res val-${paddedRes[i]}`;
        cellRes.textContent = paddedRes[i];
        cellRes.dataset.index = i;
        fragRes.appendChild(cellRes);
    }

    cellsA.replaceChildren(fragA);
    cellsOp.replaceChildren(fragOp);
    cellsB.replaceChildren(fragB);
    cellsRes.replaceChildren(fragRes);

    bitwiseHoverState.paddedA = paddedA;
    bitwiseHoverState.paddedB = paddedB;
    bitwiseHoverState.paddedRes = paddedRes;
    bitwiseHoverState.op = op;
    bitwiseHoverState.bitCount = maxLen;
    bitwiseHoverState.activeCol = null;

    syncBitAlignmentSlider();
    requestAnimationFrame(syncBitAlignmentSlider);
}

function highlightBitColumn(colIndex, bitA, bitB, bitRes, op) {
    ["bit-cells-a", "bit-cells-op", "bit-cells-b", "bit-cells-res"].forEach(id => {
        const el = document.getElementById(id)?.children[colIndex];
        if (el) el.classList.add("col-hover");
    });

    const inputA = bitA === "1" ? 1 : 0;
    const inputB = bitB === "1" ? 1 : bitB === "0" ? 0 : null;
    const output = bitRes === "1" ? 1 : 0;

    renderLogicGateDiagram(op, inputA, inputB, output);

    const tooltip = document.getElementById("gate-tooltip");
    if (!tooltip) return;

    let desc = "";
    if (op === "NOT") desc = "NOT inverts the input signal.";
    else if (op === "AND") desc = "AND outputs 1 ONLY if both inputs are 1.";
    else if (op === "OR") desc = "OR outputs 1 if at least one input is 1.";
    else if (op === "XOR") desc = "XOR outputs 1 if inputs A and B are different.";
    else if (op === "LSHIFT" || op === "RSHIFT") desc = "Shift moves bits. Empty slots fill with 0s.";

    const grid = document.createElement("div");
    grid.className = "tooltip-grid";

    const header = document.createElement("div");
    header.className = "tooltip-header";
    header.textContent = `Column ${Number(colIndex) + 1} State`;
    grid.appendChild(header);

    const addRow = (labelText, val) => {
        const row = document.createElement("div");
        row.className = "tooltip-row";
        const lbl = document.createElement("span");
        lbl.className = "tooltip-label";
        lbl.textContent = labelText;
        const valSpan = document.createElement("span");
        valSpan.className = `tooltip-value value-${val}`;
        valSpan.textContent = String(val);
        row.appendChild(lbl);
        row.appendChild(valSpan);
        grid.appendChild(row);
    };

    addRow("Input A", inputA);
    if (op !== "NOT") {
        addRow("Input B", inputB);
    }

    const divider = document.createElement("div");
    divider.className = "tooltip-row divider";
    grid.appendChild(divider);

    addRow("Output Q", output);

    const descEl = document.createElement("div");
    descEl.className = "tooltip-desc";
    descEl.textContent = desc;
    grid.appendChild(descEl);

    tooltip.textContent = "";
    tooltip.appendChild(grid);
}

function resetBitColumnHighlight() {
    clearHoveredBitCells();
    bitwiseHoverState.activeCol = null;
    const bitOpElement = document.getElementById("bit-op-select");
    const tooltip = document.getElementById("gate-tooltip");
    if (bitOpElement) renderLogicGateDiagram(bitOpElement.value, null, null, null);
    if (tooltip) tooltip.textContent = "Hover over a bit column above to stimulate the logic gate.";
}

function renderLogicGateDiagram(op, valA, valB, valRes) {
    const svg = document.getElementById("gate-svg");
    if (!svg) return;
    svg.innerHTML = "";

    const headerTitle = document.getElementById("gate-header-title");
    if (headerTitle) headerTitle.textContent = `${op} Gate Simulator`;

    function getWireClass(val, isOut = false) {
        if (val === null || val === undefined) return "gate-wire-svg wire-neutral";
        if (val === 1) return isOut ? "gate-wire-svg wire-out-high" : "gate-wire-svg wire-high";
        return isOut ? "gate-wire-svg wire-out-low" : "gate-wire-svg wire-low";
    }

    if (op === "NOT") {
        const wireA = document.createElementNS("http://www.w3.org/2000/svg", "path");
        wireA.setAttribute("d", "M 30 90 L 100 90");
        wireA.setAttribute("class", getWireClass(valA));
        svg.appendChild(wireA);

        const wireOut = document.createElementNS("http://www.w3.org/2000/svg", "path");
        wireOut.setAttribute("d", "M 182 90 L 260 90");
        wireOut.setAttribute("class", getWireClass(valRes, true));
        svg.appendChild(wireOut);

        const gateBody = document.createElementNS("http://www.w3.org/2000/svg", "path");
        gateBody.setAttribute("d", "M 100 50 L 170 90 L 100 130 Z");
        gateBody.setAttribute("class", "gate-body-svg");
        svg.appendChild(gateBody);

        const bubble = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        bubble.setAttribute("cx", "176");
        bubble.setAttribute("cy", "90");
        bubble.setAttribute("r", "6");
        bubble.setAttribute("class", "gate-bubble-svg");
        svg.appendChild(bubble);

        const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
        text.setAttribute("x", "125");
        text.setAttribute("y", "95");
        text.setAttribute("class", "gate-text-svg");
        text.textContent = "NOT";
        svg.appendChild(text);
    } else {
        const wireA = document.createElementNS("http://www.w3.org/2000/svg", "path");
        wireA.setAttribute("d", "M 30 55 L 100 55");
        wireA.setAttribute("class", getWireClass(valA));
        svg.appendChild(wireA);

        const wireB = document.createElementNS("http://www.w3.org/2000/svg", "path");
        wireB.setAttribute("d", "M 30 125 L 100 125");
        wireB.setAttribute("class", getWireClass(valB));
        svg.appendChild(wireB);

        const wireOut = document.createElementNS("http://www.w3.org/2000/svg", "path");
        wireOut.setAttribute("d", "M 200 90 L 260 90");
        wireOut.setAttribute("class", getWireClass(valRes, true));
        svg.appendChild(wireOut);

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
            const backingArc = document.createElementNS("http://www.w3.org/2000/svg", "path");
            backingArc.setAttribute("d", "M 98 40 C 118 65 118 115 98 140");
            backingArc.setAttribute("fill", "none");
            backingArc.setAttribute("stroke", "#fff");
            backingArc.setAttribute("stroke-width", "2.5");
            svg.appendChild(backingArc);
            wireA.setAttribute("d", "M 30 55 L 114 55");
            wireB.setAttribute("d", "M 30 125 L 114 125");
            wireOut.setAttribute("d", "M 210 90 L 260 90");
        } else {
            gateD = "M 100 40 L 200 40 L 200 140 L 100 140 Z";
            gateName = op === "LSHIFT" ? "<<" : ">>";
        }

        gateBody.setAttribute("d", gateD);
        gateBody.setAttribute("class", "gate-body-svg");
        svg.appendChild(gateBody);

        const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
        text.setAttribute("x", op === "XOR" ? "152" : op === "AND" ? "130" : "140");
        text.setAttribute("y", "96");
        text.setAttribute("class", "gate-text-svg");
        text.textContent = gateName;
        svg.appendChild(text);
    }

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
