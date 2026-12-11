import React, { useState, useMemo } from "react";

const DEFAULTS = {
  loanAmount: 1200000,
  interestRate: 9,
  tenureValue: 4,
};

export default function App() {
  const [loanAmount, setLoanAmount] = useState(DEFAULTS.loanAmount);
  const [interestRate, setInterestRate] = useState(DEFAULTS.interestRate);
  const [tenureValue, setTenureValue] = useState(DEFAULTS.tenureValue);
  const [loanType, setLoanType] = useState("Personal loan");
  const [activeNav, setActiveNav] = useState("Calculator"); // Tracks active nav link

  const months = useMemo(() => tenureValue * 12, [tenureValue]);

  const result = useMemo(() => {
    if (loanAmount <= 0 || interestRate < 0 || months <= 0) {
      return { valid: false, emi: 0, totalInterest: 0, totalPayment: 0 };
    }
    if (interestRate === 0) {
      const emi = loanAmount / months;
      return { valid: true, emi, totalInterest: 0, totalPayment: loanAmount };
    }
    const r = interestRate / 12 / 100;
    const power = Math.pow(1 + r, months);
    const emi = (loanAmount * r * power) / (power - 1);
    const totalPayment = emi * months;
    const totalInterest = totalPayment - loanAmount;
    return { valid: true, emi, totalInterest, totalPayment };
  }, [loanAmount, interestRate, months]);

  const principalPct = result.valid && result.totalPayment > 0 
    ? (loanAmount / result.totalPayment) * 100 
    : 0;
  const interestPct = result.valid ? 100 - principalPct : 0;

  const formatINR = (val) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(Math.round(val));
  };

  const handleTypeChange = (type) => {
    setLoanType(type);
    if (type === "Car loan") {
      setLoanAmount(800000);
      setInterestRate(8.5);
      setTenureValue(5);
    } else if (type === "Home loan") {
      setLoanAmount(3000000);
      setInterestRate(7.5);
      setTenureValue(20);
    } else {
      setLoanAmount(1200000);
      setInterestRate(9);
      setTenureValue(4);
    }
  };

  return (
    <div className="app-container">
      <div className="calculator-wrapper">
        
        {/* Top Navigation */}
        <nav className="top-nav">
          <div className="logo">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
            </svg>
          </div>
          <div className="nav-links">
            {["Home", "Services", "Finances", "Calculator"].map((link) => (
              <button
                key={link}
                className={`nav-link ${activeNav === link ? "active" : ""}`}
                onClick={() => setActiveNav(link)}
              >
                {link}
              </button>
            ))}
          </div>
          <div className="nav-actions">
            <button className="btn-dark">Apply Loan</button>
            <button className="btn-dark">Dashboard</button>
          </div>
        </nav>

        <div className="main-content">
          {/* Left Panel - Inputs */}
          <div className="input-panel">
            <h2>Calculate interests on loan</h2>

            <div className="loan-tabs">
              {["Personal loan", "Car loan", "Home loan"].map((type) => (
                <button
                  key={type}
                  className={`tab ${loanType === type ? "active" : ""}`}
                  onClick={() => handleTypeChange(type)}
                >
                  {type}
                </button>
              ))}
            </div>

            {/* Loan Amount Input */}
            <div className="slider-group">
              <label>Loan Amount</label>
              <div className="value-display">{formatINR(loanAmount)}</div>
              <input
                type="range"
                min="10000"
                max="10000000"
                step="10000"
                value={loanAmount}
                onChange={(e) => setLoanAmount(Number(e.target.value))}
                style={{ backgroundSize: `${(loanAmount / 10000000) * 100}% 100%` }}
              />
            </div>

            {/* Interest Rate Input */}
            <div className="slider-group">
              <label>Interest Rate</label>
              <div className="value-display">{interestRate}%</div>
              <input
                type="range"
                min="1"
                max="20"
                step="0.1"
                value={interestRate}
                onChange={(e) => setInterestRate(Number(e.target.value))}
                style={{ backgroundSize: `${(interestRate / 20) * 100}% 100%` }}
              />
            </div>

            {/* Tenure Input */}
            <div className="slider-group">
              <label>Loan Tenure</label>
              <div className="value-display">{tenureValue} Years</div>
              <input
                type="range"
                min="1"
                max="30"
                step="1"
                value={tenureValue}
                onChange={(e) => setTenureValue(Number(e.target.value))}
                style={{ backgroundSize: `${(tenureValue / 30) * 100}% 100%` }}
              />
            </div>
          </div>

          {/* Right Panel - Results & Chart */}
          <div className="results-panel">
            <div className="chart-container">
              <div 
                className="donut-chart"
                style={{
                  background: `conic-gradient(#2563eb 0% ${principalPct}%, #ff1493 ${principalPct}% 100%)`
                }}
              >
                <div className="chart-inner">
                  <span>Loan EMI</span>
                  <strong>{formatINR(result.emi)}</strong>
                </div>
              </div>
            </div>

            <div className="result-details">
              <div className="result-row">
                <span>Loan Amount</span>
                <span className="val-blue">{formatINR(loanAmount)}</span>
              </div>
              <div className="result-row">
                <span>Total Interest Payable</span>
                <span className="val-pink">{formatINR(result.totalInterest)}</span>
              </div>
              <div className="result-row">
                <span>Total Payment</span>
                <span className="val-black">{formatINR(result.totalPayment)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}