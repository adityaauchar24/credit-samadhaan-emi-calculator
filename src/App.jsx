import React, { useState, useMemo } from "react";

/* =========================================================
   CONSTANTS & DEFAULTS
   ========================================================= */

// Default values used on first load and when Reset is clicked
const DEFAULTS = {
  loanAmount: 500000,     // ₹5,00,000
  interestRate: 8.5,      // 8.5% per annum
  tenureValue: 5,         // 5
  tenureUnit: "years",    // "years" or "months"
};

// Min / max boundaries used by the range sliders
const LIMITS = {
  loanAmount: { min: 10000, max: 10000000, step: 10000 },
  interestRate: { min: 0, max: 30, step: 0.1 },
  tenureYears: { min: 1, max: 30, step: 1 },
  tenureMonths: { min: 1, max: 360, step: 1 },
};

/* =========================================================
   HELPER FUNCTIONS
   ========================================================= */

/**
 * Format a number as Indian Rupees (₹) with the Indian
 * grouping system (e.g. ₹12,34,567).
 */
function formatINR(value) {
  if (!isFinite(value) || value === null || value === undefined) return "₹0";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Math.round(value));
}

/**
 * Core EMI calculation.
 *
 * Formula:
 *   EMI = P * r * (1 + r)^n / ((1 + r)^n - 1)
 * where:
 *   P = principal
 *   r = monthly interest rate = annualRate / 12 / 100
 *   n = number of monthly instalments
 *
 * Zero-interest case is handled separately:
 *   EMI = P / n
 *
 * Returns an object with:
 *   { emi, totalInterest, totalPayment, months, valid, error }
 */
function calculateEmi(principal, annualRate, months) {
  // ---- Validation -------------------------------------------------
  if (!Number.isFinite(principal) || principal <= 0) {
    return { valid: false, error: "Loan amount must be greater than zero." };
  }
  if (!Number.isFinite(annualRate) || annualRate < 0) {
    return { valid: false, error: "Interest rate cannot be negative." };
  }
  if (!Number.isFinite(months) || months <= 0) {
    return { valid: false, error: "Loan tenure must be greater than zero." };
  }

  // ---- Zero-interest case ----------------------------------------
  if (annualRate === 0) {
    const emi = principal / months;
    return {
      valid: true,
      error: null,
      emi,
      totalInterest: 0,
      totalPayment: principal,
      months,
    };
  }

  // ---- Standard EMI formula --------------------------------------
  const r = annualRate / 12 / 100;         // monthly interest rate
  const power = Math.pow(1 + r, months);   // (1 + r)^n
  const emi = (principal * r * power) / (power - 1);
  const totalPayment = emi * months;
  const totalInterest = totalPayment - principal;

  return {
    valid: true,
    error: null,
    emi,
    totalInterest,
    totalPayment,
    months,
  };
}

/* =========================================================
   MAIN APP COMPONENT
   ========================================================= */

export default function App() {
  /* ---------------- State ---------------- */
  const [loanAmount, setLoanAmount] = useState(DEFAULTS.loanAmount);
  const [interestRate, setInterestRate] = useState(DEFAULTS.interestRate);
  const [tenureValue, setTenureValue] = useState(DEFAULTS.tenureValue);
  const [tenureUnit, setTenureUnit] = useState(DEFAULTS.tenureUnit);

  /* ---------------- Derived values ---------------- */
  // Convert tenure to months so calculations stay consistent
  const months = useMemo(() => {
    return tenureUnit === "years" ? tenureValue * 12 : tenureValue;
  }, [tenureValue, tenureUnit]);

  // Recalculate EMI only when inputs change (useMemo for perf + clarity)
  const result = useMemo(
    () => calculateEmi(loanAmount, interestRate, months),
    [loanAmount, interestRate, months]
  );

  // Slider bounds depend on the tenure unit
  const tenureLimits =
    tenureUnit === "years" ? LIMITS.tenureYears : LIMITS.tenureMonths;

  /* ---------------- Handlers ---------------- */

  // Generic numeric input handler with safe fallbacks
  const handleLoanAmount = (e) => {
    const v = e.target.value === "" ? "" : Number(e.target.value);
    setLoanAmount(v);
  };

  const handleInterestRate = (e) => {
    const v = e.target.value === "" ? "" : Number(e.target.value);
    setInterestRate(v);
  };

  const handleTenure = (e) => {
    const v = e.target.value === "" ? "" : Number(e.target.value);
    setTenureValue(v);
  };

  // When the unit switches, keep the numeric value sensible:
  // convert years <-> months so the user doesn't lose context.
  const handleUnitChange = (unit) => {
    if (unit === tenureUnit) return;
    if (unit === "months") {
      setTenureValue((prev) => Math.min(360, Math.round(Number(prev) * 12) || 12));
    } else {
      setTenureValue((prev) => Math.max(1, Math.round((Number(prev) / 12) * 10) / 10 || 1));
    }
    setTenureUnit(unit);
  };

  const handleReset = () => {
    setLoanAmount(DEFAULTS.loanAmount);
    setInterestRate(DEFAULTS.interestRate);
    setTenureValue(DEFAULTS.tenureValue);
    setTenureUnit(DEFAULTS.tenureUnit);
  };

  /* ---------------- Percentage splits for the bar ---------------- */
  // Used to visualise principal vs interest ratio
  const principalPct =
    result.valid && result.totalPayment > 0
      ? (loanAmount / result.totalPayment) * 100
      : 0;
  const interestPct = result.valid ? 100 - principalPct : 0;

  /* ---------------- Render ---------------- */
  return (
    <div className="app">
      <header className="app-header">
        <h1 className="app-title">EMI Calculator</h1>
        <p className="app-subtitle">
          Calculate your monthly EMI, total interest and total repayment amount
          instantly. Adjust the sliders or type values directly.
        </p>
      </header>

      <main className="app-main">
        {/* ---------------- Input Panel ---------------- */}
        <section className="card input-card" aria-label="Loan inputs">
          <h2 className="card-title">Loan Details</h2>

          {/* ---------- Loan Amount ---------- */}
          <div className="field">
            <div className="field-header">
              <label htmlFor="loanAmount">Loan Amount</label>
              <div className="field-value">
                <span className="prefix">₹</span>
                <input
                  id="loanAmount"
                  type="number"
                  inputMode="numeric"
                  min={LIMITS.loanAmount.min}
                  max={LIMITS.loanAmount.max}
                  step={LIMITS.loanAmount.step}
                  value={loanAmount}
                  onChange={handleLoanAmount}
                  aria-describedby="loanAmountHint"
                />
              </div>
            </div>
            <input
              type="range"
              min={LIMITS.loanAmount.min}
              max={LIMITS.loanAmount.max}
              step={LIMITS.loanAmount.step}
              value={Number.isFinite(loanAmount) ? loanAmount : LIMITS.loanAmount.min}
              onChange={(e) => setLoanAmount(Number(e.target.value))}
              aria-label="Loan amount slider"
            />
            <p id="loanAmountHint" className="hint">
              {formatINR(LIMITS.loanAmount.min)} – {formatINR(LIMITS.loanAmount.max)}
            </p>
          </div>

          {/* ---------- Interest Rate ---------- */}
          <div className="field">
            <div className="field-header">
              <label htmlFor="interestRate">Annual Interest Rate</label>
              <div className="field-value">
                <input
                  id="interestRate"
                  type="number"
                  inputMode="decimal"
                  min={LIMITS.interestRate.min}
                  max={LIMITS.interestRate.max}
                  step={LIMITS.interestRate.step}
                  value={interestRate}
                  onChange={handleInterestRate}
                />
                <span className="suffix">%</span>
              </div>
            </div>
            <input
              type="range"
              min={LIMITS.interestRate.min}
              max={LIMITS.interestRate.max}
              step={LIMITS.interestRate.step}
              value={Number.isFinite(interestRate) ? interestRate : 0}
              onChange={(e) => setInterestRate(Number(e.target.value))}
              aria-label="Interest rate slider"
            />
            <p className="hint">
              {LIMITS.interestRate.min}% – {LIMITS.interestRate.max}% per annum
            </p>
          </div>

          {/* ---------- Tenure ---------- */}
          <div className="field">
            <div className="field-header">
              <label htmlFor="tenure">Loan Tenure</label>
              <div className="field-value">
                <input
                  id="tenure"
                  type="number"
                  inputMode="numeric"
                  min={tenureLimits.min}
                  max={tenureLimits.max}
                  step={tenureLimits.step}
                  value={tenureValue}
                  onChange={handleTenure}
                />
                <div className="unit-toggle" role="group" aria-label="Tenure unit">
                  <button
                    type="button"
                    className={tenureUnit === "years" ? "active" : ""}
                    onClick={() => handleUnitChange("years")}
                  >
                    Yr
                  </button>
                  <button
                    type="button"
                    className={tenureUnit === "months" ? "active" : ""}
                    onClick={() => handleUnitChange("months")}
                  >
                    Mo
                  </button>
                </div>
              </div>
            </div>
            <input
              type="range"
              min={tenureLimits.min}
              max={tenureLimits.max}
              step={tenureLimits.step}
              value={Number.isFinite(tenureValue) ? tenureValue : tenureLimits.min}
              onChange={(e) => setTenureValue(Number(e.target.value))}
              aria-label="Tenure slider"
            />
            <p className="hint">
              {tenureLimits.min} – {tenureLimits.max} {tenureUnit}
            </p>
          </div>

          <button type="button" className="reset-btn" onClick={handleReset}>
            Reset to Defaults
          </button>
        </section>

        {/* ---------------- Results Panel ---------------- */}
        <section className="card results-card" aria-label="Calculation results">
          <h2 className="card-title">Your Results</h2>

          {result.valid ? (
            <>
              {/* Highlighted EMI card */}
              <div className="emi-highlight">
                <span className="emi-label">Monthly EMI</span>
                <span className="emi-value">{formatINR(result.emi)}</span>
                <span className="emi-sub">
                  for {result.months} month{result.months > 1 ? "s" : ""}
                </span>
              </div>

              {/* Split result cards */}
              <div className="result-grid">
                <div className="result-item">
                  <span className="result-label">Principal Amount</span>
                  <span className="result-value">{formatINR(loanAmount)}</span>
                </div>
                <div className="result-item">
                  <span className="result-label">Total Interest</span>
                  <span className="result-value">{formatINR(result.totalInterest)}</span>
                </div>
                <div className="result-item">
                  <span className="result-label">Total Repayment</span>
                  <span className="result-value">{formatINR(result.totalPayment)}</span>
                </div>
              </div>

              {/* Visual breakdown bar */}
              <div className="breakdown">
                <div className="breakdown-bar" aria-hidden="true">
                  <div
                    className="bar-principal"
                    style={{ width: `${principalPct}%` }}
                  />
                  <div
                    className="bar-interest"
                    style={{ width: `${interestPct}%` }}
                  />
                </div>
                <div className="breakdown-legend">
                  <span>
                    <i className="dot dot-principal" /> Principal {principalPct.toFixed(1)}%
                  </span>
                  <span>
                    <i className="dot dot-interest" /> Interest {interestPct.toFixed(1)}%
                  </span>
                </div>
              </div>
            </>
          ) : (
            <div className="error-box" role="alert">
              <strong>Invalid input.</strong>
              <p>{result.error}</p>
              <p className="hint">
                Please enter a positive loan amount, a non-negative interest
                rate, and a tenure greater than zero.
              </p>
            </div>
          )}
        </section>
      </main>

      <footer className="app-footer">
        <p>
          Built for the Credit Samadhaan assignment · React + Vite · EMI
          formula: P × r × (1 + r)<sup>n</sup> / ((1 + r)<sup>n</sup> − 1)
        </p>
      </footer>
    </div>
  );
}