/**
 * Symmetra - Base-Conversion, Unicode Text Normalization & Number-Theory Helpers
 * Exposed under window.SymmetraAlgo
 */
(function (global) {
    "use strict";

    const DIGITS_62 = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
    const MAX_NUMBER_DIGITS = 512;
    const MAX_PRIME_BITS = 1024n;
    const MAX_SEARCH_DIGITS = 64;
    const MAX_SEARCH_MS = 1500;

    // --- Base Parsing & Formatting (Bases 2 to 62) ---

    function parseBigInt(str, base, autoPrefix = true) {
        if (typeof str !== "string") return null;
        const safeBase = Math.max(2, Math.min(62, Math.trunc(Number(base)) || 10));
        let s = str.trim();
        if (!s) return 0n;

        let effectiveBase = safeBase;
        if (autoPrefix) {
            const lower = s.toLowerCase();
            if (lower.startsWith("0x") && (safeBase === 16 || safeBase === 10)) {
                s = s.slice(2);
                effectiveBase = 16;
            } else if (lower.startsWith("0b") && (safeBase === 2 || safeBase === 10)) {
                s = s.slice(2);
                effectiveBase = 2;
            } else if (lower.startsWith("0o") && (safeBase === 8 || safeBase === 10)) {
                s = s.slice(2);
                effectiveBase = 8;
            }
        }

        if (!s || s.length > MAX_NUMBER_DIGITS) return null;
        if (effectiveBase <= 36) {
            s = s.toUpperCase();
        }

        let result = 0n;
        const b = BigInt(effectiveBase);

        for (let i = 0; i < s.length; i++) {
            const val = DIGITS_62.indexOf(s[i]);
            if (val === -1 || val >= effectiveBase) {
                return null;
            }
            result = result * b + BigInt(val);
        }

        return result;
    }

    function formatBigInt(bigIntVal, base) {
        if (bigIntVal === null || bigIntVal === undefined) return "";
        if (bigIntVal === 0n) return "0";
        if (bigIntVal < 0n) return "-" + formatBigInt(-bigIntVal, base);

        let result = "";
        let temp = bigIntVal;
        const b = BigInt(base);

        while (temp > 0n) {
            const rem = temp % b;
            result = DIGITS_62[Number(rem)] + result;
            temp = temp / b;
        }
        return result;
    }

    function bigIntToBase64(val) {
        if (val === 0n) return "AA==";
        let hex = val.toString(16);
        if (hex.length % 2 === 1) hex = "0" + hex;
        let bin = "";
        for (let i = 0; i < hex.length; i += 2) {
            bin += String.fromCharCode(parseInt(hex.slice(i, i + 2), 16));
        }
        return btoa(bin);
    }

    // --- Unicode & Natural Language Normalization ---

    let graphemeSegmenter = null;
    if (typeof Intl !== "undefined" && typeof Intl.Segmenter === "function") {
        graphemeSegmenter = new Intl.Segmenter("en", { granularity: "grapheme" });
    }

    function splitGraphemes(str) {
        if (!str) return [];
        if (graphemeSegmenter) {
            return Array.from(graphemeSegmenter.segment(str), s => s.segment);
        }
        return Array.from(str);
    }

    function stripDiacritics(str) {
        return str.normalize("NFD").replace(/\p{M}/gu, "").normalize("NFC");
    }

    function normalizeTextTokens(raw, opts = {}) {
        const {
            ignoreCase = true,
            ignoreSpacesPunct = true,
            ignoreDiacritics = true,
            unit = "char"
        } = opts;

        if (!raw) return [];

        let text = ignoreDiacritics ? stripDiacritics(raw) : raw;

        if (unit === "word") {
            let words = text.trim().split(/\s+/).filter(Boolean);
            if (ignoreSpacesPunct) {
                words = words
                    .map(w => w.replace(/^[\p{P}\p{S}]+|[\p{P}\p{S}]+$/gu, ""))
                    .filter(Boolean);
            }
            if (ignoreCase) {
                words = words.map(w => w.toLocaleLowerCase());
            }
            return words;
        }

        // Character / grapheme mode
        let graphemes = splitGraphemes(text);
        if (ignoreSpacesPunct) {
            graphemes = graphemes.filter(g => !/^[\s\p{P}]+$/u.test(g));
        }
        if (ignoreCase) {
            graphemes = graphemes.map(g => g.toLocaleLowerCase());
        }
        return graphemes;
    }

    // --- Token-Based Palindrome Checks ---

    function isTokenPalindrome(tokens) {
        const n = tokens.length;
        if (n === 0) return false;
        for (let i = 0; i < n / 2; i++) {
            if (tokens[i] !== tokens[n - 1 - i]) return false;
        }
        return true;
    }

    function countMismatches(tokens) {
        const n = tokens.length;
        let mismatches = 0;
        let firstMismatch = -1;
        for (let i = 0; i < Math.floor(n / 2); i++) {
            if (tokens[i] !== tokens[n - 1 - i]) {
                if (firstMismatch === -1) firstMismatch = i;
                mismatches++;
            }
        }
        return { mismatches, firstMismatch };
    }

    // --- Number Theory & Multi-Base Palindrome Search (BigInt) ---

    function modPow(base, exp, mod) {
        let result = 1n;
        let b = base % mod;
        let e = exp;
        while (e > 0n) {
            if (e & 1n) result = (result * b) % mod;
            b = (b * b) % mod;
            e >>= 1n;
        }
        return result;
    }

    function isPrimeBigInt(n) {
        if (n < 2n) return false;
        if (n >= (1n << MAX_PRIME_BITS)) return null;
        const smallPrimes = [2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n];
        for (const p of smallPrimes) {
            if (n === p) return true;
            if (n % p === 0n) return false;
        }
        if (n < 1369n) return true; // 37^2

        let d = n - 1n;
        let s = 0n;
        while ((d & 1n) === 0n) {
            d >>= 1n;
            s++;
        }

        for (const a of smallPrimes) {
            if (a >= n) break;
            let x = modPow(a, d, n);
            if (x === 1n || x === n - 1n) continue;
            let composite = true;
            for (let r = 1n; r < s; r++) {
                x = (x * x) % n;
                if (x === n - 1n) {
                    composite = false;
                    break;
                }
            }
            if (composite) return false;
        }
        return true;
    }

    function toDigitsBigInt(n, base) {
        if (n === 0n) return [0];
        const b = BigInt(base);
        let temp = n;
        const digits = [];
        while (temp > 0n) {
            digits.push(Number(temp % b));
            temp /= b;
        }
        digits.reverse();
        return digits;
    }

    function fromDigitsBigInt(digits, base) {
        const b = BigInt(base);
        let res = 0n;
        for (let i = 0; i < digits.length; i++) {
            res = res * b + BigInt(digits[i]);
        }
        return res;
    }

    function isPalindromeDigits(digits) {
        for (let i = 0; i < digits.length / 2; i++) {
            if (digits[i] !== digits[digits.length - 1 - i]) return false;
        }
        return true;
    }

    function nextPalindromeBigInt(n, base) {
        if (n < 0n) return 0n;
        const digits = toDigitsBigInt(n, base);
        const len = digits.length;

        // Check all max-digit case (e.g. 999 -> 1001)
        if (digits.every(d => d === base - 1)) {
            const out = new Array(len + 1).fill(0);
            out[0] = 1;
            out[len] = 1;
            return fromDigitsBigInt(out, base);
        }

        const mirror = digits.slice();
        for (let i = 0; i < Math.floor(len / 2); i++) {
            mirror[len - 1 - i] = mirror[i];
        }

        const mirrorVal = fromDigitsBigInt(mirror, base);
        if (mirrorVal > n) return mirrorVal;

        // Increment middle/left half
        let midLeft = Math.floor((len - 1) / 2);
        let carry = 1;
        while (midLeft >= 0 && carry > 0) {
            const sum = mirror[midLeft] + carry;
            mirror[midLeft] = sum % base;
            carry = Math.floor(sum / base);
            midLeft--;
        }

        for (let i = 0; i < Math.floor(len / 2); i++) {
            mirror[len - 1 - i] = mirror[i];
        }
        return fromDigitsBigInt(mirror, base);
    }

    function prevPalindromeBigInt(n, base) {
        if (n <= 0n) return null;
        if (n === 1n) return 0n;

        const digits = toDigitsBigInt(n, base);
        const len = digits.length;

        const mirror = digits.slice();
        for (let i = 0; i < Math.floor(len / 2); i++) {
            mirror[len - 1 - i] = mirror[i];
        }

        const mirrorVal = fromDigitsBigInt(mirror, base);
        if (mirrorVal < n) return mirrorVal;

        // Decrement middle/left half
        let midLeft = Math.floor((len - 1) / 2);
        let borrow = 1;
        while (midLeft >= 0 && borrow > 0) {
            if (mirror[midLeft] >= borrow) {
                mirror[midLeft] -= borrow;
                borrow = 0;
            } else {
                mirror[midLeft] = base - 1;
                borrow = 1;
            }
            midLeft--;
        }

        if (mirror[0] === 0 && len > 1) {
            const out = new Array(len - 1).fill(base - 1);
            return fromDigitsBigInt(out, base);
        }

        for (let i = 0; i < Math.floor(len / 2); i++) {
            mirror[len - 1 - i] = mirror[i];
        }
        return fromDigitsBigInt(mirror, base);
    }

    function findMultiBasePalindromes({
        start = 0n,
        end = 100000n,
        baseA = 10,
        baseB = 2,
        primesOnly = false,
        maxResults = 100,
        maxIterations = 60000
    }) {
        const results = [];
        if (end < start || start < 0n) return { results, truncated: false, checked: 0 };
        if (start.toString(10).length > MAX_SEARCH_DIGITS || end.toString(10).length > MAX_SEARCH_DIGITS) {
            return { results, truncated: true, checked: 0, limitExceeded: true };
        }

        const startedAt = Date.now();
        let curr = isPalindromeDigits(toDigitsBigInt(start, baseA))
            ? start
            : nextPalindromeBigInt(start, baseA);

        let checked = 0;
        let truncated = false;

        while (curr <= end) {
            checked++;
            if (checked > maxIterations || (checked % 512 === 0 && Date.now() - startedAt > MAX_SEARCH_MS)) {
                truncated = true;
                break;
            }
            const digitsB = toDigitsBigInt(curr, baseB);
            if (isPalindromeDigits(digitsB)) {
                const prime = primesOnly ? isPrimeBigInt(curr) : null;
                if (!primesOnly || prime === true) {
                    results.push({
                        decimal: curr,
                        strA: formatBigInt(curr, baseA),
                        strB: formatBigInt(curr, baseB),
                        isPrime: prime
                    });
                    if (results.length >= maxResults) {
                        truncated = true;
                        break;
                    }
                }
            }
            curr = nextPalindromeBigInt(curr, baseA);
        }

        return { results, truncated, checked };
    }

    // CSV safe quoting (RFC 4180 + CWE-1236 formula injection mitigation)
    function toCSV(headers, rows) {
        const esc = v => {
            let s = v === null || v === undefined ? "" : String(v);
            if (/^[\t\r]/.test(s) || (/^[=+\-@]/.test(s) && !/^-\d+(\.\d+)?$/.test(s))) {
                s = "'" + s;
            }
            if (/[",\r\n]/.test(s)) {
                return `"${s.replace(/"/g, '""')}"`;
            }
            return s;
        };
        const lines = [headers.map(esc).join(",")];
        for (const r of rows) {
            lines.push(r.map(esc).join(","));
        }
        return lines.join("\r\n");
    }

    global.SymmetraAlgo = {
        DIGITS_62,
        MAX_NUMBER_DIGITS,
        MAX_SEARCH_DIGITS,
        parseBigInt,
        formatBigInt,
        bigIntToBase64,
        splitGraphemes,
        stripDiacritics,
        normalizeTextTokens,
        isTokenPalindrome,
        countMismatches,
        isPrimeBigInt,
        nextPalindromeBigInt,
        prevPalindromeBigInt,
        findMultiBasePalindromes,
        toCSV
    };
})(window);
