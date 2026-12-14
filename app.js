/**
 * Symmetra - Interactive Palindrome, Algorithmic & Number-Base Workbench
 * Depends on window.SymmetraAlgo (algorithms.js)
 */

const Algo = window.SymmetraAlgo;

// Security & Performance Limits
const LIMITS = Object.freeze({
    MAX_NUMBER_CHARS: Algo.MAX_NUMBER_DIGITS || 512,
    MAX_TEXT_CHARS: 20000,
    MAX_SEARCH_CHARS: Algo.MAX_SEARCH_DIGITS || 64,
    MAX_BITWISE_CHARS: 256,
    MAX_UPLOAD_BYTES: 1024 * 1024, // 1 MB
    MAX_BATCH_LINES: 5000,
    MAX_BATCH_LINE_CHARS: 2000,
    MAX_TABLE_RENDER_ROWS: 500
});

const ALLOWED_UPLOAD_MIMES = new Set([
    "text/plain",
    "text/csv",
    "application/csv",
    "application/vnd.ms-excel",
    "text/comma-separated-values"
]);

const DANGEROUS_DOUBLE_EXT_RE = /\.(exe|dll|bat|cmd|com|scr|msi|msp|vbs|vbe|js|jse|wsf|wsh|ps1|psm1|sh|bash|zsh|py|rb|pl|php|asp|aspx|jsp|html|htm|svg|xml|xhtml|hta|jar|apk|elf|so|dylib|bin|sys|drv|lnk|pif|reg|docm|xlsm|pptm)\.(txt|csv)$/i;
const ALLOWED_WAVE_TYPES = new Set(["sine", "triangle", "sawtooth", "square"]);

// Application State
const state = {
    mode: "number", // "number" | "text"
    workspace: "home", // "home" | "all" | "numbers" | "text" | "batch" | "bitwise" | "creative"
    inputValue: "12B21",
    inputBase: 16,
    outputBase: 10,
    decimalValue: 76577n,
    isValidNumber: true,
    activeTokens: [], // Array of token strings currently visualized & analyzed
    activeNormalizedStr: "",
    lastCompletion: null,
    // Search & Batch results
    dualSearchResults: [],
    batchResults: [],
    batchFilter: "all",
    // Audio & Mandala
    creativeNumberSource: "input", // "input" | "target" (used in Creative Studio number mode)
    isPlayMode: false,
    audioTimeout: null,
    audioContext: null,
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
    quickTags: document.querySelectorAll("#number-mode-controls .tag"),
    textInput: document.getElementById("text-input"),
    optIgnoreCase: document.getElementById("opt-ignore-case"),
    optIgnorePunct: document.getElementById("opt-ignore-punct"),
    optIgnoreDiacritics: document.getElementById("opt-ignore-diacritics"),
    textUnitSelect: document.getElementById("text-unit-select"),
    textTags: document.querySelectorAll("#text-mode-controls .text-tag"),
    // Visualizer & Matrix
    symmetryBadge: document.getElementById("symmetry-badge"),
    copyNormalizedBtn: document.getElementById("copy-normalized-btn"),
    archSvg: document.getElementById("arch-svg"),
    digitsContainer: document.getElementById("digits-container"),
    comparisonDetails: document.getElementById("comparison-details"),
    matrixGrid: document.getElementById("matrix-grid"),
    // Algorithm Toolkit
    algoTokenCount: document.getElementById("algo-token-count"),
    algoLpsMetric: document.getElementById("algo-lps-metric"),
    algoLpsVal: document.getElementById("algo-lps-val"),
    algoLpsSub: document.getElementById("algo-lps-sub"),
    algoLpsqMetric: document.getElementById("algo-lpsq-metric"),
    algoLpsqVal: document.getElementById("algo-lpsq-val"),
    algoLpsqSub: document.getElementById("algo-lpsq-sub"),
    algoEditsMetric: document.getElementById("algo-edits-metric"),
    algoEditsVal: document.getElementById("algo-edits-val"),
    algoEditsSub: document.getElementById("algo-edits-sub"),
    algoPartMetric: document.getElementById("algo-part-metric"),
    algoPartVal: document.getElementById("algo-part-val"),
    algoPartSub: document.getElementById("algo-part-sub"),
    algoCompAppend: document.getElementById("algo-comp-append"),
    algoCompPrepend: document.getElementById("algo-comp-prepend"),
    applyCompletionBtn: document.getElementById("apply-completion-btn"),
    copyCompletionBtn: document.getElementById("copy-completion-btn"),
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
    creativeConversionInfo: document.getElementById("creative-conversion-info"),
    creativeTokenStrip: document.getElementById("creative-token-strip"),
    artSourceCaption: document.getElementById("art-source-caption"),
    audioSourceCaption: document.getElementById("audio-source-caption"),
    mandalaCanvas: document.getElementById("mandala-canvas"),
    mandalaSpeed: document.getElementById("mandala-speed"),
    downloadArtBtn: document.getElementById("download-art-btn"),
    playAudioBtn: document.getElementById("play-btn"),
    stopAudioBtn: document.getElementById("stop-btn"),
    synthWaveSelect: document.getElementById("synth-wave"),
    audioVisualizerBar: document.getElementById("audio-visualizer-bar"),
    // Batch
    batchMode: document.getElementById("batch-mode"),
    batchInBase: document.getElementById("batch-in-base"),
    batchOutBase: document.getElementById("batch-out-base"),
    batchTextarea: document.getElementById("batch-textarea"),
    batchFileInput: document.getElementById("batch-file-input"),
    batchSampleBtn: document.getElementById("batch-sample-btn"),
    batchRunBtn: document.getElementById("batch-run-btn"),
    batchExportCsv: document.getElementById("batch-export-csv"),
    batchExportJson: document.getElementById("batch-export-json"),
    batchFilters: document.querySelectorAll(".filter-chip"),
    batchThead: document.getElementById("batch-thead"),
    batchTbody: document.getElementById("batch-tbody"),
    bsTotal: document.getElementById("bs-total"),
    bsPal: document.getElementById("bs-pal"),
    bsAsym: document.getElementById("bs-asym"),
    bsInv: document.getElementById("bs-inv")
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

    document.querySelectorAll(".home-preset-pill").forEach(btn => {
        btn.addEventListener("click", () => {
            const presetMode = btn.dataset.presetMode === "text" ? "text" : "number";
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
            switchWorkspace("all");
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

    // Algorithm Completion Actions
    dom.applyCompletionBtn.addEventListener("click", applyCompletionSuffix);
    dom.copyCompletionBtn.addEventListener("click", () => {
        if (!state.lastCompletion) return;
        const sep = state.mode === "text" && dom.textUnitSelect.value === "word" ? " " : "";
        copyToClipboard(state.lastCompletion.appendResult.join(sep), "Copied completed palindrome!");
    });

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
        const targetWs = state.mode === "text" ? "text" : "numbers";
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

    // Batch Analyzer
    dom.batchMode.addEventListener("change", updateBatchModeUI);
    dom.batchRunBtn.addEventListener("click", runBatchAnalysis);
    dom.batchSampleBtn.addEventListener("click", loadBatchSample);
    dom.batchFileInput.addEventListener("change", handleBatchFileUpload);
    dom.batchExportCsv.addEventListener("click", () => exportBatchResults("csv"));
    dom.batchExportJson.addEventListener("click", () => exportBatchResults("json"));
    dom.batchFilters.forEach(btn => {
        btn.addEventListener("click", () => {
            state.batchFilter = btn.dataset.filter;
            dom.batchFilters.forEach(b => b.classList.toggle("active", b === btn));
            renderBatchTable();
        });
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

// --- Workspace & Mode Management ---

function switchWorkspace(ws) {
    const valid = ["home", "all", "numbers", "text", "batch", "bitwise", "creative"];
    const target = valid.includes(ws) ? ws : "home";
    state.workspace = target;
    dom.wsTabs.forEach(t => t.classList.toggle("active", t.dataset.ws === target));
    if (target === "text" && state.mode !== "text") {
        setMode("text", false);
    } else if (target === "numbers" && state.mode !== "number") {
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
    applyWorkspaceVisibility();
    if (refresh) updateApp();
}

function applyWorkspaceVisibility() {
    const ws = state.workspace;
    document.body.dataset.activeWs = ws;
    dom.panels.forEach(panel => {
        const list = (panel.dataset.workspaces || "all").split(" ");
        let show = list.includes(ws);

        // In "all" view, hide number-only panels when in Text mode so the view stays clean
        if (ws === "all" && state.mode === "text") {
            if (["conversions", "number-theory"].includes(panel.id)) {
                show = false;
            }
        }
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
        if (ws && ["home", "all", "numbers", "text", "batch", "bitwise", "creative"].includes(ws)) {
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

function updateNumberMode() {
    if (dom.numInput.value.length > LIMITS.MAX_NUMBER_CHARS + 2) {
        dom.numInput.value = dom.numInput.value.slice(0, LIMITS.MAX_NUMBER_CHARS + 2);
        showToast(`Number input capped at ${LIMITS.MAX_NUMBER_CHARS} characters for safety.`, "info");
    }
    state.inputValue = dom.numInput.value;
    state.inputBase = getEffectiveBase(dom.inputBaseSelect, dom.inputCustomBase);
    state.outputBase = getEffectiveBase(dom.outputBaseSelect, dom.outputCustomBase);

    const parsed = Algo.parseBigInt(state.inputValue, state.inputBase, true);

    if (parsed === null) {
        state.isValidNumber = false;
        state.activeTokens = [];
        state.activeNormalizedStr = "";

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
        renderAlgorithmToolkit([]);
        renderNumberTheoryPanel(null);
        renderCreativeSource();
        return;
    }

    state.isValidNumber = true;
    state.decimalValue = parsed;
    const convertedValue = Algo.formatBigInt(state.decimalValue, state.outputBase);
    const tokens = Array.from(convertedValue);

    state.activeTokens = tokens;
    state.activeNormalizedStr = convertedValue;

    renderVisualizer(tokens, `base ${state.outputBase}`);
    renderMatrix(state.decimalValue);
    renderAlgorithmToolkit(tokens);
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
    renderAlgorithmToolkit(tokens);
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
    if (state.workspace === "creative" && state.creativeNumberSource === "input") {
        const entered = getEnteredNumberSequence();
        return { ...entered, sourceKind: "input" };
    }
    return {
        tokens: state.activeTokens,
        str: state.activeNormalizedStr,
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
        dom.creativeTokenStrip.innerHTML = `<span class="empty-inline">Enter a number or phrase above.</span>`;
        dom.artSourceCaption.textContent = "Generating for: —";
        dom.audioSourceCaption.textContent = "Synthesizing for: —";
        drawMandala();
        return;
    }

    const isPal = Algo.isTokenPalindrome(tokens);
    dom.creativeSymmetryBadge.textContent = isPal ? "Palindrome" : "Asymmetric";
    dom.creativeSymmetryBadge.className = `status-indicator ${isPal ? "status-is-palindrome" : "status-not-palindrome"}`;

    if (isNumber) {
        const rawTrim = dom.numInput.value.trim() || "0";
        const outStr = state.activeNormalizedStr;
        const activeStr = seq.str;
        const shortActive = activeStr.length > 26 ? activeStr.slice(0, 26) + "…" : activeStr;
        const sourceTag = seq.sourceKind === "input" ? "Entered" : "Target";
        dom.creativeConversionInfo.innerHTML =
            `Input: <strong>${escapeHtml(rawTrim)}</strong> (Base ${state.inputBase}) &nbsp;→&nbsp; ` +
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

// --- String Palindrome Algorithm Toolkit ---

function renderAlgorithmToolkit(tokens) {
    const n = tokens.length;
    dom.algoTokenCount.textContent = `${n} ${n === 1 ? "token" : "tokens"}`;

    if (n === 0) {
        dom.algoLpsMetric.textContent = "Len: 0";
        dom.algoLpsVal.textContent = "—";
        dom.algoLpsSub.textContent = "Range: —";
        dom.algoLpsqMetric.textContent = "Len: 0";
        dom.algoLpsqVal.textContent = "—";
        dom.algoEditsMetric.textContent = "0 insertions";
        dom.algoEditsVal.textContent = "—";
        dom.algoEditsSub.textContent = "Substitutions: 0";
        dom.algoPartMetric.textContent = "0 cuts";
        dom.algoPartVal.textContent = "—";
        dom.algoCompAppend.textContent = "—";
        dom.algoCompPrepend.textContent = "—";
        state.lastCompletion = null;
        return;
    }

    const joiner = state.mode === "text" && dom.textUnitSelect.value === "word" ? " " : "";

    // 1. Manacher's LPS
    const lps = Algo.longestPalindromicSubstring(tokens);
    dom.algoLpsMetric.textContent = `Len: ${lps.length}`;
    renderHighlightedSlice(dom.algoLpsVal, tokens, lps.start, lps.end, joiner);
    dom.algoLpsSub.textContent = `Indices [${lps.start + 1}..${lps.end + 1}] • "${lps.tokens.join(joiner)}"`;

    // 2. DP LPSq & Min Insertions
    const dpRes = Algo.analyzeInsertionsAndLPSq(tokens);
    const { mismatches } = Algo.countMismatches(tokens);
    if (dpRes.capped) {
        dom.algoLpsqMetric.textContent = "Capped";
        dom.algoLpsqVal.textContent = `Input exceeds ${dpRes.maxLen} tokens`;
        dom.algoEditsMetric.textContent = "Capped";
        dom.algoEditsVal.textContent = `Substitutions needed: ${mismatches}`;
        dom.algoEditsSub.textContent = `DP edit reconstruction capped at ${dpRes.maxLen} tokens`;
    } else {
        dom.algoLpsqMetric.textContent = `Len: ${dpRes.lpsqLength}`;
        dom.algoLpsqVal.textContent = dpRes.lpsqTokens.join(joiner) || "—";
        dom.algoLpsqSub.textContent = `Preserves ${dpRes.lpsqLength} of ${n} tokens`;

        dom.algoEditsMetric.textContent = `${dpRes.minInsertions} insertion${dpRes.minInsertions === 1 ? "" : "s"}`;
        renderConstructedPalindrome(dom.algoEditsVal, dpRes.constructedTokens, dpRes.insertedMask, joiner);
        dom.algoEditsSub.textContent = `Min Substitutions (same length): ${mismatches}`;
    }

    // 3. Min Palindrome Partitioning
    const partRes = Algo.minPalindromePartition(tokens);
    if (partRes.capped) {
        dom.algoPartMetric.textContent = "Capped";
        dom.algoPartVal.textContent = `Input exceeds ${partRes.maxLen} tokens`;
    } else {
        dom.algoPartMetric.textContent = `${partRes.minCuts} cut${partRes.minCuts === 1 ? "" : "s"}`;
        dom.algoPartVal.innerHTML = "";
        partRes.partitions.forEach(chunk => {
            const chip = document.createElement("span");
            chip.className = "part-chip";
            chip.textContent = chunk.join(joiner);
            dom.algoPartVal.appendChild(chip);
        });
    }

    // 4. KMP Completion Helper
    const comp = Algo.palindromeCompletion(tokens);
    state.lastCompletion = comp;
    if (comp.appendTokens.length === 0) {
        dom.algoCompAppend.innerHTML = `<span class="comp-done">Already a palindrome (0 needed)</span>`;
        dom.algoCompPrepend.innerHTML = `<span class="comp-done">Already a palindrome (0 needed)</span>`;
        dom.applyCompletionBtn.disabled = true;
    } else {
        dom.applyCompletionBtn.disabled = false;
        dom.algoCompAppend.innerHTML =
            `<span class="comp-base">${escapeHtml(tokens.join(joiner))}</span>` +
            `<span class="comp-added">${joiner ? " " : ""}${escapeHtml(comp.appendTokens.join(joiner))}</span>`;
        dom.algoCompPrepend.innerHTML =
            `<span class="comp-added">${escapeHtml(comp.prependTokens.join(joiner))}${joiner ? " " : ""}</span>` +
            `<span class="comp-base">${escapeHtml(tokens.join(joiner))}</span>`;
    }
}

function renderHighlightedSlice(container, tokens, start, end, joiner) {
    container.innerHTML = "";
    const maxRender = 80;
    const list = tokens.length > maxRender ? tokens.slice(start, end + 1) : tokens;
    const offset = tokens.length > maxRender ? start : 0;

    list.forEach((tok, idx) => {
        const realIdx = idx + offset;
        const span = document.createElement("span");
        span.className = realIdx >= start && realIdx <= end ? "tok-hl" : "tok-dim";
        span.textContent = tok + (joiner && idx < list.length - 1 ? joiner : "");
        container.appendChild(span);
    });
}

function renderConstructedPalindrome(container, tokens, insertedMask, joiner) {
    container.innerHTML = "";
    tokens.forEach((tok, idx) => {
        const span = document.createElement("span");
        span.className = insertedMask[idx] ? "tok-inserted" : "tok-kept";
        span.textContent = tok + (joiner && idx < tokens.length - 1 ? joiner : "");
        container.appendChild(span);
    });
}

function applyCompletionSuffix() {
    if (!state.lastCompletion || state.lastCompletion.appendTokens.length === 0) return;

    if (state.mode === "text") {
        const isWord = dom.textUnitSelect.value === "word";
        const suffix = state.lastCompletion.appendTokens.join(isWord ? " " : "");
        const curr = dom.textInput.value.trimEnd();
        dom.textInput.value = isWord ? `${curr} ${suffix}` : `${curr}${suffix}`;
        updateApp();
    } else {
        const completed = state.lastCompletion.appendResult.join("");
        setBaseSelectors(dom.inputBaseSelect, dom.inputCustomBase, state.outputBase);
        dom.numInput.value = completed;
        updateApp();
    }
    showToast("Applied palindromic suffix completion!", "success");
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

// --- Batch / Bulk Analyzer & Export ---

function updateBatchModeUI() {
    const isNum = dom.batchMode.value === "number";
    document.querySelectorAll(".batch-num-only").forEach(el => {
        el.classList.toggle("hidden", !isNum);
    });
}

function loadBatchSample() {
    if (dom.batchMode.value === "number") {
        dom.batchTextarea.value = "121\n196\n585\n0x12B21\n7337\n1234\n9009\n89\n0b101101";
    } else {
        dom.batchTextarea.value =
            "A man, a plan, a canal: Panama!\n" +
            "Was it a car or a cat I saw?\n" +
            "Hello world\n" +
            "Never odd or even\n" +
            "algorithm\n" +
            "Crème brûlée";
    }
    runBatchAnalysis();
}

function hasBinaryOrExecutableSignature(bytes) {
    const startsWith = sig => sig.every((b, idx) => bytes[idx] === b);
    const signatures = [
        [0x4d, 0x5a], // PE / EXE / DLL / SCR (MZ)
        [0x7f, 0x45, 0x4c, 0x46], // ELF binary
        [0xfe, 0xed, 0xfa, 0xce], // Mach-O 32
        [0xfe, 0xed, 0xfa, 0xcf], // Mach-O 64
        [0xce, 0xfa, 0xed, 0xfe], // Mach-O rev 32
        [0xcf, 0xfa, 0xed, 0xfe], // Mach-O rev 64
        [0xca, 0xfe, 0xba, 0xbe], // Java class / Mach-O fat
        [0x50, 0x4b, 0x03, 0x04], // ZIP / JAR / APK / DOCX / XLSM
        [0x50, 0x4b, 0x05, 0x06], // ZIP empty
        [0x50, 0x4b, 0x01, 0x02], // ZIP central
        [0x25, 0x50, 0x44, 0x46, 0x2d], // PDF
        [0x52, 0x61, 0x72, 0x21], // RAR
        [0x37, 0x7a, 0xbc, 0xaf, 0x27, 0x1c], // 7z
        [0x1f, 0x8b], // GZIP
        [0x42, 0x5a, 0x68], // BZIP2
        [0xfd, 0x37, 0x7a, 0x58, 0x5a, 0x00], // XZ
        [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1], // OLE2 Office (.doc/.xls)
        [0x4c, 0x00, 0x00, 0x00, 0x01, 0x14, 0x02, 0x00], // Windows .lnk
        [0x89, 0x50, 0x4e, 0x47], // PNG
        [0xff, 0xd8, 0xff], // JPEG
        [0x47, 0x49, 0x46, 0x38], // GIF
        [0x23, 0x21], // Shebang script (#!)
        [0xff, 0xfe], // UTF-16 LE BOM
        [0xfe, 0xff], // UTF-16 BE BOM
        [0x00, 0x00, 0xfe, 0xff] // UTF-32 BE BOM
    ];
    return signatures.some(sig => bytes.length >= sig.length && startsWith(sig));
}

function validateAndDecodeTextFile(file, buffer) {
    const bytes = new Uint8Array(buffer);
    if (bytes.length === 0) {
        return { ok: false, error: "Blocked: Uploaded file is empty." };
    }
    if (hasBinaryOrExecutableSignature(bytes)) {
        return { ok: false, error: "Blocked: Binary, archive, or executable file signature detected." };
    }

    for (let i = 0; i < bytes.length; i++) {
        const b = bytes[i];
        if (b === 0x00 || b === 0x7f || (b < 0x20 && b !== 0x09 && b !== 0x0a && b !== 0x0d)) {
            return { ok: false, error: "Blocked: File contains binary or disallowed control bytes." };
        }
    }

    let text;
    try {
        text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    } catch {
        return { ok: false, error: "Blocked: File is not valid UTF-8 plain text." };
    }

    // Strip UTF-8 BOM, Trojan Source bidi overrides, and C1 control characters
    text = text
        .replace(/^\uFEFF/, "")
        .replace(/[\u202A-\u202E\u2066-\u2069\u0080-\u009F]/g, "");

    if (/<script[\s>]|<!doctype\s+html|<html[\s>]|<\?php|<iframe[\s>]|<object[\s>]|<embed[\s>]/i.test(text)) {
        return { ok: false, error: "Blocked: Disguised HTML, PHP, or active script content detected." };
    }

    const rawLines = text.split(/\r?\n/);
    if (rawLines.length > LIMITS.MAX_BATCH_LINES) {
        text = rawLines.slice(0, LIMITS.MAX_BATCH_LINES).join("\n");
        showToast(`Loaded first ${LIMITS.MAX_BATCH_LINES.toLocaleString()} lines (safety limit).`, "info");
    }

    return { ok: true, text };
}

function handleBatchFileUpload(event) {
    const file = event.target.files && event.target.files[0];
    event.target.value = "";
    if (!file) return;

    const name = file.name || "";
    if (!/\.(txt|csv)$/i.test(name) || DANGEROUS_DOUBLE_EXT_RE.test(name)) {
        showToast("Blocked: Only plain .txt or .csv files are permitted.", "error");
        return;
    }
    if (file.type && !ALLOWED_UPLOAD_MIMES.has(file.type.toLowerCase())) {
        showToast(`Blocked: Unsupported file MIME type (${file.type}).`, "error");
        return;
    }
    if (file.size === 0 || file.size > LIMITS.MAX_UPLOAD_BYTES) {
        showToast("Blocked: File must be between 1 byte and 1 MB.", "error");
        return;
    }

    const reader = new FileReader();
    reader.onerror = () => {
        showToast("Could not read the selected file.", "error");
    };
    reader.onload = () => {
        const result = validateAndDecodeTextFile(file, reader.result);
        if (!result.ok) {
            showToast(result.error, "error");
            return;
        }
        dom.batchTextarea.value = result.text;
        runBatchAnalysis();
        showToast(`Safely loaded ${name}`, "success");
    };
    reader.readAsArrayBuffer(file);
}

function runBatchAnalysis() {
    const raw = dom.batchTextarea.value || "";
    const mode = dom.batchMode.value;
    const allLines = raw.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    let lines = allLines;
    if (allLines.length > LIMITS.MAX_BATCH_LINES) {
        lines = allLines.slice(0, LIMITS.MAX_BATCH_LINES);
        showToast(`Batch analysis capped at ${LIMITS.MAX_BATCH_LINES.toLocaleString()} lines.`, "info");
    }

    const results = [];
    let palCount = 0;
    let asymCount = 0;
    let invCount = 0;

    if (mode === "number") {
        const inBaseVal = dom.batchInBase.value;
        const outBase = parseInt(dom.batchOutBase.value, 10) || 10;

        lines.forEach((rawItem, idx) => {
            const item = rawItem.slice(0, LIMITS.MAX_BATCH_LINE_CHARS);
            let effectiveBase = inBaseVal === "auto" ? 10 : parseInt(inBaseVal, 10);
            const parsed = Algo.parseBigInt(item, effectiveBase, inBaseVal === "auto");
            if (parsed === null) {
                invCount++;
                results.push({
                    index: idx + 1,
                    input: item,
                    status: "invalid",
                    isPalindrome: false,
                    converted: "Invalid",
                    decimal: "",
                    extra: `Invalid or >${LIMITS.MAX_NUMBER_CHARS} digits for base ${inBaseVal}`
                });
                return;
            }
            const converted = Algo.formatBigInt(parsed, outBase);
            const isPal = Algo.isTokenPalindrome(Array.from(converted));
            if (isPal) palCount++;
            else asymCount++;

            const isPrime = Algo.isPrimeBigInt(parsed);
            const nextPal = Algo.formatBigInt(Algo.nextPalindromeBigInt(parsed, outBase), outBase);
            const primeLabel = isPrime === null ? "Large (>1024b)" : (isPrime ? "Prime" : (parsed < 2n ? "< 2" : "Composite"));
            const extra = `${primeLabel} • Next: ${nextPal}`;

            results.push({
                index: idx + 1,
                input: item,
                status: isPal ? "palindrome" : "asymmetric",
                isPalindrome: isPal,
                converted,
                decimal: parsed.toString(10),
                isPrime,
                nextPalindrome: nextPal,
                extra,
                baseOut: outBase
            });
        });
    } else {
        const unit = dom.textUnitSelect.value;
        const normOpts = {
            ignoreCase: dom.optIgnoreCase.checked,
            ignoreSpacesPunct: dom.optIgnorePunct.checked,
            ignoreDiacritics: dom.optIgnoreDiacritics.checked,
            unit
        };
        const joiner = unit === "word" ? " " : "";

        lines.forEach((rawItem, idx) => {
            const item = rawItem.slice(0, LIMITS.MAX_BATCH_LINE_CHARS);
            const tokens = Algo.normalizeTextTokens(item, normOpts);
            if (tokens.length === 0) {
                invCount++;
                results.push({
                    index: idx + 1,
                    input: item,
                    status: "invalid",
                    isPalindrome: false,
                    converted: "",
                    extra: "Empty after normalization"
                });
                return;
            }
            const isPal = Algo.isTokenPalindrome(tokens);
            if (isPal) palCount++;
            else asymCount++;

            const lps = Algo.longestPalindromicSubstring(tokens);
            const comp = Algo.palindromeCompletion(tokens);
            const dp = tokens.length <= 180 ? Algo.analyzeInsertionsAndLPSq(tokens) : { capped: true };
            const editsStr = dp.capped ? "n/a" : `${dp.minInsertions} ins`;

            results.push({
                index: idx + 1,
                input: item,
                status: isPal ? "palindrome" : "asymmetric",
                isPalindrome: isPal,
                converted: tokens.join(joiner),
                lpsLen: lps.length,
                minInsertions: editsStr,
                completion: comp.appendTokens.length ? `+${comp.appendTokens.join(joiner)}` : "None",
                extra: `LPS: ${lps.length} | ${editsStr} | Suffix: ${comp.appendTokens.length ? comp.appendTokens.join(joiner) : "—"}`
            });
        });
    }

    state.batchResults = results;
    dom.bsTotal.textContent = String(results.length);
    dom.bsPal.textContent = String(palCount);
    dom.bsAsym.textContent = String(asymCount);
    dom.bsInv.textContent = String(invCount);

    const hasRows = results.length > 0;
    dom.batchExportCsv.disabled = !hasRows;
    dom.batchExportJson.disabled = !hasRows;

    renderBatchTable();
}

function renderBatchTable() {
    const isNum = dom.batchMode.value === "number";
    const safeOutBase = clampBase(dom.batchOutBase.value, 10);
    dom.batchThead.innerHTML = isNum
        ? `<tr><th>#</th><th>Input</th><th>Converted</th><th>Status</th><th>Theory (Base ${safeOutBase})</th><th>Action</th></tr>`
        : `<tr><th>#</th><th>Input</th><th>Normalized</th><th>Status</th><th>Analysis</th><th>Action</th></tr>`;

    const filtered = state.batchResults.filter(r => {
        if (state.batchFilter === "palindrome") return r.status === "palindrome";
        if (state.batchFilter === "asymmetric") return r.status === "asymmetric";
        return true;
    });

    dom.batchTbody.innerHTML = "";
    if (filtered.length === 0) {
        dom.batchTbody.innerHTML = `<tr><td colspan="6" class="empty-td">No matching items.</td></tr>`;
        return;
    }

    const displayRows = filtered.slice(0, LIMITS.MAX_TABLE_RENDER_ROWS);
    displayRows.forEach(r => {
        const tr = document.createElement("tr");
        const statusCls = r.status === "palindrome" ? "badge-pal" : (r.status === "asymmetric" ? "badge-asym" : "badge-inv");
        const statusTxt = r.status === "palindrome" ? "Palindrome" : (r.status === "asymmetric" ? "Asymmetric" : "Invalid");

        tr.innerHTML = `
            <td>${r.index}</td>
            <td class="mono-cell" title="${escapeHtml(r.input)}">${escapeHtml(r.input)}</td>
            <td class="mono-cell" title="${escapeHtml(r.converted)}">${escapeHtml(r.converted || "—")}</td>
            <td><span class="mini-badge ${statusCls}">${statusTxt}</span></td>
            <td class="mono-cell">${escapeHtml(r.extra)}</td>
            <td><button type="button" class="btn btn-secondary btn-xs">Inspect</button></td>
        `;

        const btn = tr.querySelector("button");
        if (r.status === "invalid") {
            btn.disabled = true;
        } else {
            btn.addEventListener("click", () => {
                if (isNum) {
                    setMode("number", false);
                    setBaseSelectors(dom.inputBaseSelect, dom.inputCustomBase, 10);
                    setBaseSelectors(dom.outputBaseSelect, dom.outputCustomBase, r.baseOut || 10);
                    dom.numInput.value = r.decimal;
                } else {
                    setMode("text", false);
                    dom.textInput.value = r.input;
                }
                updateApp();
                window.scrollTo({ top: 0, behavior: "smooth" });
            });
        }

        dom.batchTbody.appendChild(tr);
    });

    if (filtered.length > LIMITS.MAX_TABLE_RENDER_ROWS) {
        const noteTr = document.createElement("tr");
        const noteTd = document.createElement("td");
        noteTd.colSpan = 6;
        noteTd.className = "empty-td";
        noteTd.textContent = `Showing first ${LIMITS.MAX_TABLE_RENDER_ROWS} of ${filtered.length} rows. Export CSV or JSON for full results.`;
        noteTr.appendChild(noteTd);
        dom.batchTbody.appendChild(noteTr);
    }
}

function exportBatchResults(format) {
    if (!state.batchResults.length) return;
    if (format === "json") {
        downloadFile("symmetra-batch-results.json", JSON.stringify(state.batchResults, null, 2), "application/json");
    } else {
        const headers = ["index", "input", "status", "normalized_or_converted", "details"];
        const rows = state.batchResults.map(r => [r.index, r.input, r.status, r.converted, r.extra]);
        downloadFile("symmetra-batch-results.csv", Algo.toCSV(headers, rows), "text/csv");
    }
    showToast(`Exported ${state.batchResults.length} rows (${format.toUpperCase()})`, "success");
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
        const speed = parseInt(dom.mandalaSpeed.value, 10) / 10000;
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

function playAudioSymmetry() {
    if (state.isPlayMode) return;
    const { tokens } = getCreativeSequence();
    if (!tokens.length) return;

    if (!state.audioContext) {
        state.audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
    const ctx = state.audioContext;
    if (ctx.state === "suspended") ctx.resume();

    state.isPlayMode = true;
    dom.playAudioBtn.disabled = true;
    dom.stopAudioBtn.disabled = false;
    dom.audioVisualizerBar.classList.add("playing");

    const len = tokens.length;
    let index = 0;
    let repeatCount = 0;
    const noteDuration = 0.42;
    const intervalMs = noteDuration * 1000;
    const rawWave = dom.synthWaveSelect.value;
    const waveType = ALLOWED_WAVE_TYPES.has(rawWave) ? rawWave : "triangle";

    const baseFreqs = [
        130.81, 146.83, 164.81, 196.0, 220.0,
        261.63, 293.66, 329.63, 392.0, 440.0,
        523.25, 587.33, 659.25, 783.99, 880.0
    ];

    function playNextNote() {
        if (!state.isPlayMode) return;
        if (index >= len) {
            repeatCount++;
            if (repeatCount >= 4) {
                stopAudioSymmetry();
                return;
            }
            index = 0;
        }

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

        const currentCard = document.getElementById(`digit-idx-${index}`);
        if (currentCard) {
            currentCard.style.transform = "scale(1.18) translateY(-5px)";
            currentCard.style.borderColor = "var(--neon-cyan)";
        }

        document.querySelectorAll(".creative-tok-pill.playing").forEach(p => p.classList.remove("playing"));
        const currentPill = document.getElementById(`creative-tok-${index}`);
        if (currentPill) {
            currentPill.classList.add("playing");
        }

        const digitVal = tokenToNumericValue(tokens[index]);
        const frequency = baseFreqs[digitVal % baseFreqs.length];

        const osc = ctx.createOscillator();
        const gainNode = ctx.createGain();
        const filterNode = ctx.createBiquadFilter();

        osc.type = waveType;
        osc.frequency.value = frequency;

        filterNode.type = "lowpass";
        filterNode.frequency.setValueAtTime(800, ctx.currentTime);
        filterNode.frequency.exponentialRampToValueAtTime(1500, ctx.currentTime + noteDuration);

        gainNode.gain.setValueAtTime(0, ctx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.2, ctx.currentTime + 0.05);
        gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + noteDuration);

        osc.connect(filterNode);
        filterNode.connect(gainNode);
        gainNode.connect(ctx.destination);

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
    dom.playAudioBtn.disabled = false;
    dom.stopAudioBtn.disabled = true;
    dom.audioVisualizerBar.classList.remove("playing");

    document.querySelectorAll(".creative-tok-pill.playing").forEach(p => p.classList.remove("playing"));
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

// --- INTERACTIVE BITWISE LABORATORY ---

function initBitwiseLab() {
    const bitAInput = document.getElementById("bit-a-input");
    const bitOpSelect = document.getElementById("bit-op-select");
    const bitBInput = document.getElementById("bit-b-input");
    const copyBitwiseBtn = document.getElementById("copy-bitwise-btn");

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
        updateBitwiseLab();
    }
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

    cellsA.innerHTML = "";
    cellsOp.innerHTML = "";
    cellsB.innerHTML = "";
    cellsRes.innerHTML = "";

    function toUnsignedBinary(val, minLen = 8) {
        if (val < 0n) {
            const mask = (1n << 32n) - 1n;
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
    if (maxLen > 32) maxLen = 32;

    const paddedA = binA.padStart(maxLen, "0").slice(-maxLen);
    const paddedB = op === "NOT" ? "".padStart(maxLen, " ") : binB.padStart(maxLen, "0").slice(-maxLen);
    const paddedRes = binRes.padStart(maxLen, "0").slice(-maxLen);

    let opSymbol = "&";
    if (op === "OR") opSymbol = "|";
    if (op === "XOR") opSymbol = "^";
    if (op === "NOT") opSymbol = "~";
    if (op === "LSHIFT") opSymbol = "«";
    if (op === "RSHIFT") opSymbol = "»";

    for (let i = 0; i < maxLen; i++) {
        const cellA = document.createElement("div");
        cellA.className = `bit-cell val-${paddedA[i]}`;
        cellA.textContent = paddedA[i];
        cellA.dataset.index = i;
        cellsA.appendChild(cellA);

        const cellOp = document.createElement("div");
        cellOp.className = "bit-cell val-op";
        cellOp.textContent = i === Math.floor(maxLen / 2) ? opSymbol : "";
        cellOp.dataset.index = i;
        cellsOp.appendChild(cellOp);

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

        const cellRes = document.createElement("div");
        cellRes.className = `bit-cell val-res val-${paddedRes[i]}`;
        cellRes.textContent = paddedRes[i];
        cellRes.dataset.index = i;
        cellsRes.appendChild(cellRes);

        [cellA, cellOp, cellB, cellRes].forEach(cell => {
            cell.addEventListener("mouseenter", () => highlightBitColumn(i, paddedA[i], paddedB[i], paddedRes[i], op));
            cell.addEventListener("mouseleave", resetBitColumnHighlight);
        });
    }
}

function highlightBitColumn(colIndex, bitA, bitB, bitRes, op) {
    document.querySelectorAll(`.bit-cell[data-index="${colIndex}"]`).forEach(c => {
        c.classList.add("col-hover");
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
    document.querySelectorAll(".bit-cell").forEach(c => c.classList.remove("col-hover"));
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
