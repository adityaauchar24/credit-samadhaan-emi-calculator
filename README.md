# Credit Samadhaan – EMI Calculator

A professional, responsive EMI Calculator built with **React.js + Vite** for the Credit Samadhaan software developer internship assignment.

## 📖 Project Overview

This app lets users calculate their **Monthly EMI**, **Total Interest Payable**, and **Total Repayment Amount** for a loan using the standard EMI formula. Inputs are provided as both typed fields and interactive range sliders, kept perfectly synchronized. Results update instantly and are displayed in clean, attractive cards with Indian Rupee (₹) formatting.

## ✨ Features

- **Instant calculation** – results update automatically on every input change.
- **Synchronized inputs & sliders** – each field has a matching range slider.
- **Tenure unit toggle** – switch between Years and Months.
- **Zero-interest handling** – correctly computes EMI when interest = 0%.
- **Full input validation** – rejects negative amounts, invalid rates, and zero/negative tenure.
- **Reset button** – restores all inputs to their defaults.
- **Indian currency formatting** – uses `Intl.NumberFormat("en-IN")`.
- **Visual breakdown** – a bar chart shows the principal vs. interest ratio.
- **Fully responsive** – works on desktop, tablet, and mobile.
- **Accessible** – labels, ARIA roles, focus states, and reduced-motion support.

## 🛠 Technologies Used

| Layer      | Tech                          |
| ---------- | ----------------------------- |
| Framework  | React 18 (functional + hooks) |
| Build tool | Vite 5                        |
| Language   | JavaScript (ES6+)             |
| Markup     | HTML5                         |
| Styling    | CSS3 (custom, no frameworks)  |
| Hooks      | `useState`, `useMemo`         |

No backend, no external APIs, no paid libraries.

## 📂 Project Folder Structure
