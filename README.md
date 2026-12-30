# SwiftCalc

[![Deploy to GitHub Pages](https://github.com/seehiong/swift-calc/actions/workflows/deploy.yml/badge.svg)](https://github.com/seehiong/swift-calc/actions/workflows/deploy.yml)
[![Live Demo](https://img.shields.github.io/badge/demo-live-emerald.svg?style=flat-square)](https://seehiong.github.io/swift-calc/)

🔗 **Live Demo**: [https://seehiong.github.io/swift-calc/](https://seehiong.github.io/swift-calc/)

A comprehensive, professional-grade calculator suite built with React, TypeScript, and Tailwind CSS. SwiftCalc provides multiple calculator modes including Standard, Scientific, Graphing, Financial, and Unit Conversion calculators - all in one swift, elegant interface.

![Calculator Suite](https://images.pexels.com/photos/6238297/pexels-photo-6238297.jpeg?auto=compress&cs=tinysrgb&w=1200&h=400&fit=crop)

## ✨ Features

### 🧮 Calculator Modes
- **Standard Calculator**: Basic arithmetic operations with memory functions
- **Scientific Calculator**: Advanced mathematical functions, trigonometry, logarithms, and more
- **Graphing Calculator**: Plot mathematical functions with customizable viewing windows
- **Financial Calculator**: Loan payments, compound interest, and investment calculations
- **Unit Converter**: Convert between various units (length, weight, temperature, area, volume, time)

### 🎨 User Experience
- **Dark/Light Mode**: Toggle between themes for comfortable viewing
- **Calculation History**: Track and reuse previous calculations
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices
- **Professional UI**: Clean, modern interface with smooth animations
- **Memory Functions**: Store and recall values across calculations

### 🔧 Technical Features
- **Real-time Graphing**: Interactive function plotting with Chart.js
- **Mathematical Expression Parsing**: Powered by Math.js for accurate calculations
- **Type Safety**: Full TypeScript implementation
- **Performance Optimized**: Efficient rendering and state management
- **Accessibility**: Keyboard navigation and screen reader support

## 🚀 Getting Started

### Prerequisites
- Node.js (version 16 or higher)
- npm or yarn package manager

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/seehiong/swift-calc.git
   cd swift-calc
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to `http://localhost:5173` to view the application.

### Building for Production

```bash
# Build the static website
npm run build

# Preview the production build
npm run preview
```

### Running Unit Tests

SwiftCalc uses **Vitest** for unit testing. To execute all unit tests or perform typescript safety check:

```bash
# Run all unit tests
npm run test

# Run typescript compilation typecheck
npm run typecheck
```

## 📱 Usage Guide

### Standard Calculator
- Basic arithmetic operations (+, -, ×, ÷)
- Memory functions (MC, MR, M+, M-)
- Percentage calculations
- Sign toggle and decimal operations

### Scientific Calculator
- Trigonometric functions (sin, cos, tan) with degree/radian modes
- Logarithmic functions (log, ln)
- Power and root operations
- Constants (π, e)
- Factorial and inverse functions
- Arithmetic with decimal operands uses up to 633 significant digits internally. General functions still use JavaScript numbers. The calculator recognizes exact trigonometric values such as `cos(90°) = 0` and `sin(30°) = 0.5` without rounding nearby inputs to those angles.

### Switching modes and using history
- Standard and Scientific share the 50 most recent calculations in the current session. A standalone operation such as `√x` is recorded immediately. A pending chain is recorded once at `=`. Errors, ordinary number entry, recall and repeated presses of `=` add no entries. Evaluating a completed `EXP` expression does create an entry. Entering the same calculation again creates a new entry.
- Scientific entries show the angle setting at evaluation. An angle tag within an expression identifies a trigonometric operand that was evaluated earlier.
- In Scientific mode, pressing `%` after an addition or subtraction fixes the percentage and its base in the current angle mode. For example, entering `sin(30) + 10%` in DEG and switching to RAD before `=` gives `0.55`. History marks the base with `[DEG]`. Further trig functions use the angle mode selected when they are evaluated.
- Switching modes keeps a valid number on the display and drops pending operators and groups. An unevaluated formula, an incomplete number or an error resets to zero. Selecting the active mode leaves input alone. Scientific opens in DEG.
- Clicking a history entry loads its result into the shared calculator display. This clears pending input and INV while preserving the active angle setting, memory and Ans.
- After switching or recalling, a digit or decimal point starts a new number. An operator continues with the stored numeric value, including any precision beyond the displayed digits.

### Graphing Calculator
- Plot multiple functions simultaneously
- The graph accepts implicit multiplication, including `2x`, `x2` and `x0.5`. Use `x^2` for the square of x.
- Customizable viewing window (X/Y min/max)
- Function visibility toggle
- Color-coded function lines
- Interactive zoom and pan

### Financial Calculator
- **Loan Calculator**: Calculate monthly payments, total interest
- **Compound Interest**: Calculate growth with various compounding frequencies
- **Investment Calculator**: Plan future value with regular contributions

#### Financial calculation and display rules
- Loan payments and investments use the annual percentage divided by 1,200 as the monthly rate. Investment contributions arrive at the end of each month. Compound interest uses the selected number of periods per year. Fractional terms are preserved. For example, $40.50 at 4.02% compounded semi-annually over 0.25 years grows by a factor of 1.01 to $40.905, displayed as $40.91.
- At 0% the loan total equals the principal and interest is exactly zero. For other rates the total uses the unrounded payment. Multiplying the displayed monthly amount by the number of months can therefore differ from the displayed total. These estimates do not model installment-by-installment cent rounding or an adjusted final payment.
- Each monetary amount is rounded independently for display to the nearest cent. Exact half-cent ties round away from zero, so $1.005 displays as $1.01. The breakdown omits trailing zeros. Interest and gains use the underlying amounts before display rounding.
- Editing a field clears its previous result. Incomplete or invalid inputs leave the initial $0.00 placeholder and hide the breakdown. If a calculated amount is non-finite or exceeds the finite JavaScript number range, the result area shows **Out of range** with no breakdown.

### Unit Converter
- **Length**: Meters, kilometers, inches, feet, miles, etc.
- **Weight**: Kilograms, pounds, ounces, stones, etc.
- **Temperature**: Celsius, Fahrenheit, Kelvin
- **Area**: Square meters, acres, hectares, etc.
- **Volume**: Liters, gallons, cups, fluid ounces, etc.
- **Time**: Seconds, minutes, hours, days, years, etc.

## 🛠️ Technology Stack

- **Frontend Framework**: React 18
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Mathematical Engine**: Math.js
- **Charting**: Chart.js with React-Chart.js-2
- **Icons**: Lucide React
- **Build Tool**: Vite
- **Linting**: ESLint with TypeScript support

## 📁 Project Structure

```
src/
├── components/
│   ├── calculators/
│   │   ├── StandardCalculator.tsx
│   │   ├── ScientificCalculator.tsx
│   │   ├── GraphingCalculator.tsx
│   │   ├── FinancialCalculator.tsx
│   │   └── ConversionCalculator.tsx
│   ├── CalculatorButton.tsx
│   ├── Display.tsx
│   ├── History.tsx
│   └── ModeSelector.tsx
├── hooks/
│   └── useCalculator.ts
├── types/
│   └── calculator.ts
├── App.tsx
├── index.ts
└── main.tsx
```

## 🧮 **Complete Scientific Calculator Button Test Cases**

### **Row 1 - Trigonometric & Logarithmic Functions**
| Button | Test Input | Expected Result | Expression Shown |
|--------|------------|-----------------|------------------|
| **sin** | `30` → `sin` → `=` | `0.5` (DEG mode) | `sin(30)` |
| **sin⁻¹** | `INV` → `0.5` → `sin` → `=` | `30` (DEG mode) | `asin(0.5)` |
| **cos** | `60` → `cos` → `=` | `0.5` (DEG mode) | `cos(60)` |
| **cos⁻¹** | `INV` → `0.5` → `cos` → `=` | `60` (DEG mode) | `acos(0.5)` |
| **tan** | `45` → `tan` → `=` | `1` (DEG mode) | `tan(45)` |
| **tan⁻¹** | `INV` → `1` → `tan` → `=` | `45` (DEG mode) | `atan(1)` |
| **log** | `100` → `log` → `=` | `2` | `log10(100)` |
| **10ˣ** | `INV` → `2` → `log` → `=` | `100` | `10^(2)` |
| **ln** | `e` → `ln` → `=` | `1` | `log(e)` |
| **eˣ** | `INV` → `1` → `ln` → `=` | `2.71828...` | `exp(1)` |
| **x!** | `5` → `x!` → `=` | `120` | `5!` |

### **Row 2 - Constants & Powers**
| Button | Test Input | Expected Result | Expression Shown |
|--------|------------|-----------------|------------------|
| **π** | `π` → `=` | `3.14159265359` | `pi` |
| **e** | `e` → `=` | `2.71828182846` | `e` |
| **x²** | `5` → `x²` | `25` (immediate) | - |
| **√x** | `9` → `√x` | `3` (immediate) | - |
| **xʸ** | `2` → `xʸ` → `3` → `=` | `8` | `2^3` |
| **(** | `5` → `(` → `2` → `+` → `3` → `)` → `=` | `25` | `5(2 + 3)` |

### **Row 3 - Clear & Basic Operations**
| Button | Test Input | Expected Result | Notes |
|--------|------------|-----------------|-------|
| **AC** | Any calculation → `AC` | `0`, clears all | Resets everything |
| **C** | `123` → `C` | `0` | Clears display only |
| **)** | `(` → `2` → `+` → `3` → `)` | Shows in expression | Closes parentheses |
| **÷** | `10` → `÷` → `2` → `=` | `5` | `10 / 2` |
| **×** | `6` → `×` → `7` → `=` | `42` | `6 * 7` |
| **DEL** | `123` → `DEL` | `12` | Removes last digit |

### **Row 4 - Numbers & Operations**
| Button | Test Input | Expected Result | Expression Shown |
|--------|------------|-----------------|------------------|
| **7,8,9** | `789` | `789` | Number input |
| **−** | `10` → `−` → `3` → `=` | `7` | `10 - 3` |
| **%** | `50` → `%` | `0.5` (immediate) | Converts to decimal |
| **1/x** | `4` → `1/x` | `0.25` (immediate) | Reciprocal |

### **Row 5 - Numbers & Operations**
| Button | Test Input | Expected Result | Expression Shown |
|--------|------------|-----------------|------------------|
| **4,5,6** | `456` | `456` | Number input |
| **+** | `5` → `+` → `3` → `=` | `8` | `5 + 3` |
| **±** | `5` → `±` | `-5` (immediate) | Sign toggle |
| **EXP** | `1.5` → `EXP` → `10` | `1.5e10` | Scientific notation |

### **Row 6 - Numbers & Special Functions**
| Button | Test Input | Expected Result | Expression Shown |
|--------|------------|-----------------|------------------|
| **1,2,3** | `123` | `123` | Number input |
| **=** | Any expression → `=` | Calculated result | Executes calculation |
| **Ans** | Previous result → `Ans` | Last answer | Recalls last result |
| **mod** | `10` → `mod` → `3` → `=` | `1` | `10 mod 3` |

### **Row 7 - Zero, Decimal & Advanced**
| Button | Test Input | Expected Result | Expression Shown |
|--------|------------|-----------------|------------------|
| **Rand** | `Rand` | `0.xxxxx` | Random number 0-1 |
| **0** | `0` or `120` | `0` or `1200` | Number input (spans 2 cols) |
| **.** | `5` → `.` → `25` | `5.25` | Decimal point |
| **\|x\|** | `-5` → `\|x\|` | `5` (immediate) | Absolute value |

### **Mode Toggles**
| Button | Test | Expected Result |
|--------|------|-----------------|
| **DEG/RAD** | `π` → `sin` → `=` | DEG: `≈0.05480367`, RAD: `0` |
| **INV** | Toggle → functions change | sin↔sin⁻¹, etc. |

## 🧪 **Complex Test Cases**
1. **Nested Functions**: `cos(sin(45))` → DEG mode → `0.99992384661`
2. **Mixed Operations**: `2^3 + sqrt(16) - log(100)` → `8 + 4 - 2 = 10`
3. **Parentheses**: `(2 + 3) * (4 - 1)` → `5 * 3 = 15`
4. **Constants**: `π * e^2` → `≈22.87`
5. **Pi with Functions**: `sin(cos(π))` → DEG mode → `0.017426180743`
6. **Scientific Notation**: `1.5e3 + 500` → `2000`

### **Additional Complex Function Tests**
| Input Sequence | Expected Result | Notes |
|----------------|-----------------|-------|
| `45` → `sin` → `cos` → `=` | `0.99992384661` | cos(sin(45°)) in DEG mode |
| `45` → `cos` → `sin` → `=` | `0.012341028215` | sin(cos(45°)) in DEG mode |
| `π` → `cos` → `sin` → `=` | `0.017426180743` | sin(cos(π°)) in DEG mode |
| `30` → `cos` → `sin` → `tan` → `=` | `0.0002637963853` | tan(sin(cos(30°))) in DEG mode |
| `π` → `sin` → `cos` → `=` | TBD | cos(sin(π°)) in DEG mode |

## 🎯 Key Components

### Calculator Hook (`useCalculator.ts`)
Central state management for all calculator operations, including:
- Display state management
- Memory operations
- Calculation history
- Mode switching
- Theme toggling

### Calculator Components
Each calculator mode is implemented as a separate component with specialized functionality:
- Modular design for easy maintenance
- Consistent UI patterns across modes
- Optimized performance for complex calculations

## 🔧 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## 🌟 Features in Detail

### Memory Functions
- **MC (Memory Clear)**: Clear stored memory
- **MR (Memory Recall)**: Recall stored value
- **M+ (Memory Add)**: Add current display to memory
- **M- (Memory Subtract)**: Subtract current display from memory

### Scientific Functions
- Trigonometric: sin, cos, tan (with inverse functions)
- Logarithmic: log (base 10), ln (natural log)
- Power operations: x², x^y, √x
- Constants: π (pi), e (Euler's number)
- Special functions: factorial (!), absolute value

### Graph Features
- Multiple function plotting
- Real-time function updates
- Customizable axis ranges
- Function visibility controls
- Color-coded function identification

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📦 Reusable Library Component (NPM)

SwiftCalc can be compiled as a library and published to NPM. Once published, you can import and embed any of its calculators into other React applications (like text-forge or administrative portals).

### Build Library
To compile the library bundle with TypeScript definitions, run:
```bash
npm run build:lib
```
This generates ESM and UMD outputs in `dist/` and types in `dist/types/`. Both bundles include the Math.js functions needed for decimal arithmetic. The UMD build does not require a separate Math.js global.

### Import & Usage
Add the package to your React project:
```bash
npm install swift-calc
```
Then import the hook, components, and library styles:
```tsx
import { StandardCalculator, useCalculator } from 'swift-calc';
import 'swift-calc/style.css'; // Import styles

function App() {
  const calculator = useCalculator();
  
  return (
    <StandardCalculator
      display={calculator.display}
      operand={calculator.operand}
      addToHistory={calculator.addToHistory}
      recallVersion={calculator.recallVersion}
      setDisplay={calculator.setDisplay}
      memory={calculator.memory}
      calculate={calculator.calculate}
      clearDisplay={calculator.clearDisplay}
      clearAll={calculator.clearAll}
      memoryAdd={calculator.memoryAdd}
      memorySubtract={calculator.memorySubtract}
      memoryRecall={calculator.memoryRecall}
      memoryClear={calculator.memoryClear}
    />
  );
}
```

Use `calculator.calculate(expression)` for formatted results. Pass `operand` to the calculator components to continue from the underlying decimal value. A custom scientific evaluator can use ordinary Math.js syntax and should handle non-finite results as errors.

For a mode selector and history panel, use `calculator.changeMode(mode)` and `calculator.recallHistoryItem(item)`. Pass `recallVersion` to both arithmetic calculators so selecting the same value again also resets pending input.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Developed by [seehiong](https://github.com/seehiong)
- Mathematical calculations powered by [Math.js](https://mathjs.org/)
- Charts rendered with [Chart.js](https://www.chartjs.org/)
- Icons provided by [Lucide React](https://lucide.dev/)
- Styling with [Tailwind CSS](https://tailwindcss.com/)

## 📞 Support

If you encounter any issues or have questions, please:
1. Check the existing [issues on GitHub](https://github.com/seehiong/swift-calc/issues)
2. Create a [new issue](https://github.com/seehiong/swift-calc/issues/new) with detailed information
3. Include steps to reproduce any bugs

---
