/**
 * Symmetra - Core Algorithms, Unicode Text Normalization & Number-Theory Helpers
 * Exposed under window.SymmetraAlgo
 */
(function (global) {
    "use strict";

    const DIGITS_62 = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
    const MAX_DP_LEN = 350;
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

    // --- Token-Based Palindrome Algorithms ---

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

    // Manacher's Algorithm in O(n) over arbitrary token array
    function longestPalindromicSubstring(tokens) {
        const n = tokens.length;
        if (n === 0) return { start: 0, end: -1, length: 0, tokens: [] };
        if (n === 1) return { start: 0, end: 0, length: 1, tokens: [tokens[0]] };

        const SENTINEL = Symbol("sep");
        const t = [SENTINEL];
        for (let i = 0; i < n; i++) {
            t.push(tokens[i], SENTINEL);
        }

        const m = t.length;
        const p = new Int32Array(m);
        let center = 0;
        let right = 0;
        let bestLen = 1;
        let bestCenter = 1;

        for (let i = 0; i < m; i++) {
            const mirror = 2 * center - i;
            if (i < right) {
                p[i] = Math.min(right - i, p[mirror]);
            }
            while (
                i + 1 + p[i] < m &&
                i - 1 - p[i] >= 0 &&
                t[i + 1 + p[i]] === t[i - 1 - p[i]]
            ) {
                p[i]++;
            }
            if (i + p[i] > right) {
                center = i;
                right = i + p[i];
            }
            if (p[i] > bestLen) {
                bestLen = p[i];
                bestCenter = i;
            }
        }

        const start = Math.floor((bestCenter - bestLen) / 2);
        const end = start + bestLen - 1;
        return {
            start,
            end,
            length: bestLen,
            tokens: tokens.slice(start, end + 1)
        };
    }

    // DP for Minimum Insertions + Longest Palindromic Subsequence + Constructed Palindrome
    function analyzeInsertionsAndLPSq(tokens) {
        const n = tokens.length;
        if (n === 0) {
            return {
                capped: false,
                minInsertions: 0,
                lpsqLength: 0,
                lpsqTokens: [],
                constructedTokens: [],
                insertedMask: []
            };
        }
        if (n > MAX_DP_LEN) {
            return {
                capped: true,
                maxLen: MAX_DP_LEN,
                minInsertions: null,
                lpsqLength: null,
                lpsqTokens: [],
                constructedTokens: [],
                insertedMask: []
            };
        }

        // dp[i * n + j] = min insertions to make tokens[i..j] a palindrome
        const dp = new Int32Array(n * n);
        for (let len = 2; len <= n; len++) {
            for (let i = 0; i <= n - len; i++) {
                const j = i + len - 1;
                if (tokens[i] === tokens[j]) {
                    dp[i * n + j] = i + 1 <= j - 1 ? dp[(i + 1) * n + (j - 1)] : 0;
                } else {
                    const dropLeft = dp[(i + 1) * n + j];
                    const dropRight = dp[i * n + (j - 1)];
                    dp[i * n + j] = 1 + Math.min(dropLeft, dropRight);
                }
            }
        }

        const minInsertions = dp[0 * n + (n - 1)];
        const lpsqLength = n - minInsertions;

        // Reconstruct both LPSq and Minimal-Insertion Palindrome
        const leftPart = [];
        const rightPart = [];
        const lpsqLeft = [];
        const lpsqRight = [];
        let centerToken = null;
        let centerLpsq = null;

        let i = 0;
        let j = n - 1;
        while (i <= j) {
            if (i === j) {
                centerToken = { token: tokens[i], inserted: false };
                centerLpsq = tokens[i];
                break;
            }
            if (tokens[i] === tokens[j]) {
                leftPart.push({ token: tokens[i], inserted: false });
                rightPart.push({ token: tokens[j], inserted: false });
                lpsqLeft.push(tokens[i]);
                lpsqRight.push(tokens[j]);
                i++;
                j--;
            } else if (dp[(i + 1) * n + j] <= dp[i * n + (j - 1)]) {
                leftPart.push({ token: tokens[i], inserted: false });
                rightPart.push({ token: tokens[i], inserted: true });
                i++;
            } else {
                leftPart.push({ token: tokens[j], inserted: true });
                rightPart.push({ token: tokens[j], inserted: false });
                j--;
            }
        }

        const combined = [...leftPart];
        if (centerToken) combined.push(centerToken);
        for (let k = rightPart.length - 1; k >= 0; k--) {
            combined.push(rightPart[k]);
        }

        const lpsqTokens = [...lpsqLeft];
        if (centerLpsq !== null) lpsqTokens.push(centerLpsq);
        for (let k = lpsqRight.length - 1; k >= 0; k--) {
            lpsqTokens.push(lpsqRight[k]);
        }

        return {
            capped: false,
            minInsertions,
            lpsqLength,
            lpsqTokens,
            constructedTokens: combined.map(x => x.token),
            insertedMask: combined.map(x => x.inserted)
        };
    }

    // Minimum Palindrome Partitioning (DP)
    function minPalindromePartition(tokens) {
        const n = tokens.length;
        if (n === 0) return { capped: false, minCuts: 0, partitions: [] };
        if (n > MAX_DP_LEN) return { capped: true, maxLen: MAX_DP_LEN, minCuts: null, partitions: [] };

        const isPal = new Uint8Array(n * n);
        const cuts = new Int32Array(n);
        const prev = new Int32Array(n);

        for (let i = 0; i < n; i++) {
            let minCut = i;
            let bestStart = 0;
            for (let j = 0; j <= i; j++) {
                if (tokens[j] === tokens[i] && (i - j <= 2 || isPal[(j + 1) * n + (i - 1)])) {
                    isPal[j * n + i] = 1;
                    if (j === 0) {
                        minCut = 0;
                        bestStart = 0;
                    } else if (cuts[j - 1] + 1 < minCut) {
                        minCut = cuts[j - 1] + 1;
                        bestStart = j;
                    }
                }
            }
            cuts[i] = minCut;
            prev[i] = bestStart;
        }

        const partitions = [];
        let end = n - 1;
        while (end >= 0) {
            const start = prev[end];
            partitions.push(tokens.slice(start, end + 1));
            end = start - 1;
        }
        partitions.reverse();

        return {
            capped: false,
            minCuts: cuts[n - 1],
            partitions
        };
    }

    // KMP helper to find longest prefix of arrA that is a suffix of arrB
    function longestPalindromicSuffixLength(tokens) {
        const n = tokens.length;
        if (n <= 1) return n;
        const rev = tokens.slice().reverse();
        const SEP = Symbol("kmp");
        const combined = [...rev, SEP, ...tokens];
        const lps = new Int32Array(combined.length);
        for (let i = 1; i < combined.length; i++) {
            let j = lps[i - 1];
            while (j > 0 && combined[i] !== combined[j]) {
                j = lps[j - 1];
            }
            if (combined[i] === combined[j]) {
                j++;
            }
            lps[i] = j;
        }
        return lps[combined.length - 1];
    }

    function palindromeCompletion(tokens) {
        const n = tokens.length;
        if (n === 0) {
            return { appendTokens: [], prependTokens: [], appendResult: [], prependResult: [] };
        }
        const suffixPalLen = longestPalindromicSuffixLength(tokens);
        const appendTokens = tokens.slice(0, n - suffixPalLen).reverse();

        const revTokens = tokens.slice().reverse();
        const prefixPalLen = longestPalindromicSuffixLength(revTokens);
        const prependTokens = tokens.slice(prefixPalLen).reverse();

        return {
            appendTokens,
            prependTokens,
            appendResult: [...tokens, ...appendTokens],
            prependResult: [...prependTokens, ...tokens]
        };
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
        MAX_DP_LEN,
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
        longestPalindromicSubstring,
        analyzeInsertionsAndLPSq,
        minPalindromePartition,
        palindromeCompletion,
        isPrimeBigInt,
        nextPalindromeBigInt,
        prevPalindromeBigInt,
        findMultiBasePalindromes,
        toCSV
    };
})(window);
