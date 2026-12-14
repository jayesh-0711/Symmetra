# Symmetra — Palindromic & Number-Base Workbench

**Symmetra** is a zero-dependency, browser-native interactive workbench for exploring mathematical symmetry, arbitrary-precision number systems, natural-language palindromes, bitwise logic gates, and generative visual/audio art.

---

## ✨ Key Features

### 1. Numbers & Theory
- **Configuration (Number & Text Modes)**
  - **Number Mode:** Arbitrary-precision `BigInt` parsing and conversion across **bases 2–62** (up to 512 digits), with automatic `0x`, `0b`, and `0o` prefix detection, custom base selectors, and one-click Input/Target base swapping.
  - **Text / Words Mode:** Unicode grapheme-safe (`Intl.Segmenter`) character or word-by-word palindrome checking, with toggles to ignore case, spaces & punctuation, and diacritics/accents.
- **Symmetry Arch Visualizer**
  - Renders SVG mirror arches connecting outer-to-inner pairs—solid emerald arcs for matching tokens and dashed pink arcs for mismatches—along with a pair-by-pair alignment breakdown and Input/Target base toggling.
- **Multi-Base Matrix**
  - Displays the active integer simultaneously across **Binary (2)**, **Octal (8)**, **Decimal (10)**, **Hexadecimal (16)**, **Base 36**, **Base 62**, **Base64**, and your chosen **Target Base**, flagging palindromic representations with one-click copy.
- **Number Theory & Dual-Base Search**
  - **Primality & Special Primes:** Miller-Rabin primality testing (up to 1024-bit), plus **Palindromic Prime** and **Emirp** detection.
  - **Palindrome Navigation:** Jump directly to the nearest previous or next palindrome in your Target Base.
  - **Dual-Base Palindrome Finder:** Search numeric ranges (up to 64 digits) for values palindromic in two bases simultaneously (bases 2–36), with an optional **Primes Only** filter and **CSV** / **JSON** export.

### 2. Interactive Bitwise Laboratory
- Perform binary operations on arbitrary-precision integers: `AND (&)`, `OR (|)`, `XOR (^)`, `NOT (~ A)`, `Left Shift (<<)`, and `Right Shift (>>)`.
- Inspect aligned binary registers with a horizontal **MSB ↔ LSB slider** for wide bit widths.
- Hover over any aligned bit column to trace live high/low signals through an **SVG Logic Gate Simulator**.

### 3. Creative Studio
- **Creative Source Inspector:** Edit numbers or text directly inside Creative Studio, swap bases (2–62), choose between **Entered Number** and **Target Base** output, and inspect the live token strip driving the art and synth.
- **Symmetric Math Mandala:** HTML5 `<canvas>` visualizer that maps active digits/tokens to concentric geometric rings and rotational symmetry folds, featuring adjustable rotation speed and **PNG export**.
- **Audio-Symmetry Synth:** Web Audio API synthesizer that turns active tokens into musical pitches and harmonies—true palindromes sound identical forwards and backwards.
  - **Waveforms:** Sine, Triangle, Sawtooth, Square
  - **Scales:** Pentatonic, Ionian (Major), Aeolian (Minor), Dorian, Harmonic Minor, Whole Tone
  - **Playback:** Forward (`→`), Reverse (`←`), Mirror Echo (`↔`), adjustable tempo (`80–240 BPM`), optional chords, and an 8-bar visualizer

### 4. Workspace & Sharing Tools
- **Focused Workspace Views:** Switch between `Home`, `All Panels`, `Numbers & Theory`, `Bitwise Lab`, and `Creative Studio`, or launch built-in classic presets.
- **Random Palindrome:** Instantly generates numeric or natural-language palindromes.
- **Share Link:** Generates a deep-link URL preserving your current workspace, mode, bases, and input value via query parameters.
- **Security-First Design:** Pure client-side execution with no backend and a strict Content Security Policy (`default-src 'none'`, `script-src 'self'`, `connect-src 'none'`), plus formula-injection-safe CSV export.

---

## 🗂️ Project Structure

```text
symmetra/
├── index.html      # Semantic layout, workspace views, panels, and strict CSP headers
├── styles.css      # Responsive dark-glass UI theme, animations, and panel layouts
├── algorithms.js   # BigInt base 2–62 / Base64 conversion, Unicode normalization, Miller-Rabin, dual-base search, CSV helper
└── app.js          # Application state, URL sharing, SVG arches, Bitwise Lab, Canvas Mandala, and Web Audio Synth
```

---

## 🚀 Getting Started

No build tools, package managers, or backend servers are required.

1. **Clone the repository:**
   ```bash
   git clone https://github.com/jayesh-0711/symmetra.git
   cd symmetra
   ```

2. **Run locally:**
   - Open `index.html` directly in any modern browser, **or**
   - Serve the directory with a static server (recommended):
     ```bash
     # Python
     python -m http.server 8080
     ```
     Then visit `http://localhost:8080`.

---

## 🛠️ Tech Stack

- **HTML5** (Canvas API, SVG, strict CSP)
- **CSS3** (Custom properties, Grid/Flexbox, responsive styling, Google Fonts: *Outfit* & *Space Grotesk*)
- **Vanilla JavaScript (ES6+)** (`BigInt`, `Intl.Segmenter`, Web Audio API, URLSearchParams)

---

## 👤 Author

**Jayesh Sonekar**
- GitHub: [@jayesh-0711](https://github.com/jayesh-0711)
- LinkedIn: [Jayesh Sonekar](https://www.linkedin.com/in/jayesh-sonekar-190311426/)
- Email: jayeshsonekar11@gmail.com

---

Copyright © 2026 Jayesh Sonekar
