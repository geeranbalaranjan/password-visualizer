# 🔐 Password Strength Visualizer

A modern React + TypeScript app that analyzes password strength **locally** (no network requests) and provides real-time feedback with entropy calculations, issue detection, and actionable improvement tips.  

It features:
- Entropy-based strength scoring (0–100)
- Detection of common patterns (repeats, sequences, years, common words)
- Segmented strength meter with colors
- Show/Hide and Copy buttons
- Built-in **Generate Strong Passphrase** button
- Dark, glassy UI with responsive design

---

## 🚀 Demo
![screenshot](docs/screenshot.png)

---

## 🛠️ Tech Stack
- [React](https://react.dev/) + [Vite](https://vitejs.dev/) + [TypeScript](https://www.typescriptlang.org/)
- Local state with React hooks (`useState`, `useMemo`)
- Custom password analysis logic (entropy, heuristics)
- Pure CSS for UI (no external dependencies)

---

## 📦 Getting Started

### Prerequisites
- Node.js (>= 18)
- npm or pnpm

### Installation
```bash
git clone https://github.com/yourusername/password-visualizer.git
cd password-visualizer
npm install
```

### Run the dev server
```bash
npm run dev
```
App runs at [http://localhost:5173](http://localhost:5173).

### Build for production
```bash
npm run build
npm run preview
```

---

## 📂 Project Structure
```
password-visualizer/
├─ index.html                # Entry HTML
├─ vite.config.ts            # Vite config
├─ tsconfig.json             # TypeScript config
├─ src/
│  ├─ main.tsx               # React entry point
│  ├─ App.tsx                # Wrapper
│  ├─ PasswordStrengthVisualizer.tsx  # Main component
│  └─ PasswordStrengthVisualizer.css  # Styles
```

---

## 🔎 Features

- **Real-time analysis**
  - Calculates password entropy
  - Penalizes predictable patterns
  - Grades password from *Very Weak → Excellent*
- **Interactive UI**
  - Strength meter with 4 segments
  - “Issues found” with deductions
  - “How to improve” tips as pills
- **Utilities**
  - Show/Hide password
  - Copy to clipboard
  - One-click passphrase generator

---

## 🛡️ Privacy
All checks are done **locally** in the browser.  
Passwords are **never sent over the network**.


