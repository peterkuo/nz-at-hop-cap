# Auckland AT HOP Fare Cap Calculator (`nz-at-hop-cap`)

100% offline Auckland AT HOP 2026 Fare Cap calculator built on `calculator-kit` (exact `BigInt` New Zealand cents, `HALF_UP` / `CEIL`).

## Features
- **Official Auckland Transport (1 February 2026) Zone Fares**: Covers 1 to 4+ chargeable bus/train zones across Adult (NZ$3.00 / $4.90 / $6.50 / $7.90), Tertiary Student 40% concession (NZ$1.55 / $2.90 / $3.90 / $4.75), and Community Connect 50% concession (NZ$1.50 / $2.45 / $3.25 / $3.95). Child (5–15) weekend free-travel rules on registered AT HOP cards are excluded from this uniform-fare estimator.
- **AT HOP NZ$50 7-Day Cap vs Contactless NZ$20 Daily Cap**: Compares Uncapped AT HOP spend, AT HOP NZ$50 rolling 7-day capped spend (including exact trips required to hit the cap), and Contactless bank card / mobile wallet NZ$20 daily capped spend (Adult fares only, no 7-day cap).
- **Clear Ferry Exclusions**: Inner-harbour ferries are included in the NZ$50 7-day cap; mid/outer-harbour & Waiheke Island ferries are clearly disclosed as excluded.
- **Privacy-First & Offline**: Runs 100% locally with default-deny share privacy, UTF-8 CSV export, A4 print layout, and standalone `offline.html`.
