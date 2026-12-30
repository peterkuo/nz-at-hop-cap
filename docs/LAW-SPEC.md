# LAW-SPEC — `nz-at-hop-cap` (`New Zealand, Auckland` `2026`)

> **Truth-First Constitution (R274 r3 #3431 生效)**：
> 1. **沒有經過查核的真實知識規格，不開發。**（寫任何 `descriptor.json`、`calc.js`、`app.js` 或 Oracle 之前，必須先完成本文件並通過 R0 獨立雙核。產品研發及法規驗收前須從共用庫以 `check-law-spec.mjs` 的 `--require-r0-verified` 模式檢查本案。舊案補證的一般格式檢查只供唯讀對帳。）
> 2. **沒有確認真實依據的變動，不修改既有計算規則。**（凡例行巡檢或外界回報異動，必先走「變更核實閘門」確認是否為已生效修法；只要確認本文件不合現況，即使舊自動化測試全綠，App 也必須連動修改。）
> 3. **Oracle 必須獨立推導自一次官方法源**，禁止從 `descriptor.json` 或程式執行結果反推標準答案。

---

## 1. Metadata & Effective Window

- **App Slug**: `nz-at-hop-cap`
- **Primary Model / Region**: `M01` · `NZ` (`timeZone`: `Pacific/Auckland`)
- **Active Law Window**: `2026-02-01` to `2026-12-31` (`reviewDue`: `2026-12-31`)
- **R0 Status**: `R0-VERIFIED` (Checked At: `2026-12-31`)
- **Rule pin**: NZ.AT.HOP@2026-02-01 (S1–S6). Offline evidence SHA-256 (sections 2–3, UTF-8 LF through final content line): `be6024399bbe6e762dd33ca5cce67177cf631d0ec3648bccd5c68f6058521299`.
- **Review**: Independent second review complete for ordinary zonal bus and train services in the stated 2026 period.

---

## 2. Official Primary Sources（一次官方法源）

| # | Authority / Statute / Gazette | Effective Window | Status | Official URL |
|---|---|---|---|---|
| S1 | Auckland Transport, bus and train zones map, effective-date note | 2026-02-01 | `in-force` | https://at.govt.nz/media/tprpt2u2/auckland-transport-bus-train-fare-zones-download-2026.pdf#page=1 |
| S2 | AT, 7-day cap and worked example | 2026 | `in-force` | https://at.govt.nz/bus-train-ferry/at-hop-card/7-day-fare-cap-for-auckland-public-transport |
| S3 | AT payment terms clauses 28–36 | 2026 | `in-force` | https://at.govt.nz/about-us/about-this-site/terms-conditions/public-transport-payments-terms-of-use |
| S4 | AT, Bus and train fares | 2026-02-01 | `in-force` | https://at.govt.nz/bus-train-ferry/fares-and-discounts/bus-and-train-fares |
| S5 | AT, 2027 comparison tables, previous prices only | prior fares through 2027-02-06 | `in-force` | https://at.govt.nz/bus-train-ferry/fares-and-discounts/public-transport-fare-changes?format=webp&width=639 |
| S6 | AT, Ferry fares | 2026-02-01 | `in-force` | https://at.govt.nz/bus-train-ferry/fares-and-discounts/ferry-fares |

---

## 3. Statutory Parameters, Tables & Calculation Semantics

### 3.1 Parameters & Thresholds

NZD cents. S1 and S5 identify the tariff in use from 1 February 2026. Use the old-price column in the dated comparison, never the increased 7 February 2027 values for 2026. S2–S4: AT HOP maximum 5000 per seven-day block, contactless adult 2000 daily. These caps do not stack.

| Service | Adult HOP or contactless | Child, secondary, tertiary or accessible concession HOP | Community Connect HOP |
|---|---:|---:|---:|
| CityLink | 95 | 50 | 47 |
| Bus/train 1 zone | 300 | 155 | 150 |
| 2 zones | 490 | 290 | 245 |
| 3 zones | 650 | 390 | 325 |
| 4+ zones | 790 | 475 | 395 |
| Northcote Point–Birkenhead | 300 | 155 | 150 |
| Inner harbour standard | 780 | 469 | 390 |
| Beach Haven–Hobsonville Point, excluded | 490 | 290 | 245 |
| Mid harbour, excluded | 1040 | 624 | 520 |
| Outer harbour, excluded | 1380 | 745 | 690 |

### 3.2 Formula, Calculation Order & Statutory Rounding

1. Resolve AT zone boundaries and overlaps, combine linked transfers on one card or device within 30 minutes and complete the journey within four hours. Exclude City zone if the train only passes through it without a tag there (S1). Bus/train pricing stops at four zones. Ferry pricing includes qualifying connecting zones at origin and destination. Count chargeable journeys rather than boardings.
2. Select the published integer-cent tariff after eligibility checks. No new percentage rounding. Free concession journeys cost zero. Group eligible HOP journeys on one card from first valid tag-on through 23:59 on day seven inclusive (Wednesday through Tuesday in S2). Require tag-off and start the next block at the next qualifying use.
3. For eligible HOP charge f and spending s in cents, collect min(f, max(0,5000−s)). Contactless instead sums min(2000, eligible adult charges) separately for each day per payment token. Add excluded costs separately. Display cents / 100. For constant positive fares, the HOP threshold is ceil(5000 / f), with savings strictly after total uncapped fares exceed 5000.

### 3.3 Eligibility, Exceptions & Exclusions

- Registered HOP concession required where applicable. Under 5 with paying passenger free. Ages 5–15 with registered child HOP travel free weekends and public holidays on covered services. Check secondary status, full-time Auckland tertiary enrolment, accessible concession or qualifying Community Services Card respectively. SuperGold HOP is free after 9am weekdays and all weekends/public holidays, otherwise adult. Contactless does not carry concessions.
- Include AT buses, trains and inner ferries to Devonport, Bayswater, Birkenhead and Te Onewa Northcote Point. Exclude missed tags, mid/outer ferries, Waiheke, non-AT services, Te Huia and monthly-pass journeys or included zones. Continue tagging after the cap. S3 also names Stanley Bay, so confirm actual service before use.
- S2 broadly excludes mixed journeys. For those itineraries S3 clauses 34–35 distinguish eligible portions before the cap and permit free eligible travel after excluded travel once capped. Never classify the entire mixed journey as eligible.

**Statutory Rules vs Local Conventions / Product Assumptions**: Operator prices and cap rules apply to actual trips. Regular commute patterns, seven-day repeats and constant zones are scenarios only. All checks use ordinary eligible trips without mixed services or overnight transfers.

---

## 4. Independent Ground-Truth Spot Checks（3–5 筆獨立手算官方算例）

> Derived directly from Section 2–3 primary statutory text BEFORE coding:

Single payment token, five weekdays with two adult journeys daily unless noted.

1. **Case 1 (one zone)**: 10 × 300 = 3000 cents → **$30 HOP and contactless**.
2. **Case 2 (two zones below cap)**: 10 × 490 = 4900 cents → **$49 HOP and contactless**.
3. **Case 3 (three zones)**: 10 × 650 = 6500 cents. HOP journey 8 costs 5000 − 4550 = 450 cents → **$50 HOP vs $65 contactless**.
4. **Case 4 (four zones, three journeys on one day)**: 3 × 790 = 2370 cents → **$23.70 HOP vs $20 contactless**.
5. **Case 5 (inner harbour)**: 10 × 780 = 7800 cents. HOP journey 7 costs 5000 − 4680 = 320 cents → **$50 HOP vs $78 contactless**.

---

## 5. Uncertainties & Open Questions
- None.

---

## 6. Change Verification Gate Log（既有 App 變更核實紀錄）

| Date | Reported Change | Classification | Primary Evidence | Action Taken |
|---|---|---|---|---|
| 2026-12-31 | Fare update with unchanged HOP ceiling | `verified-enacted-in-force` | S1–S6 | Use 1 February 2026 prices. |
| 2026-12-31 | New fares from 7 February 2027 | `enacted-future-scheduled` | S5 | Keep future prices outside 2026. |
| 2026-12-31 | 1 February vs 7 February start | `misread-or-false-alarm` | S1, S5 | Corrected the provisional date. The 7 February change is in 2027. |
| 2026-12-31 | Ferry input rejected | `misread-or-false-alarm` | S2, S6, §5 | Explicit bus and train scope. |

- **MATCH for the 2026 standard bus/train model**. Independent second review confirmed the dates, twelve fares and caps, and matched 48 paired cost checks. S1 dates the 2026 schedule to 1 February. The operator announcement about a 7 February increase concerns 2027 (S5), despite appearing in the 2026 media archive. This corrects the provisional draft date on primary evidence.
- After draft validation, checked calc.js, the descriptor and UI scope. Four adult, four tertiary and four Community Connect entries agree with S5 prior rates. Caps 5000/2000 match. Inputs allow 0–5 weekdays, 0–2 weekend days, 1–6 journeys per day and 1–52 active weeks. Annualization assumes identical weeks at constant fares. Daily contactless pricing uses the adult rate.
- Engine replay of cases 1–4 gave HOP/contactless cents 3000/3000, 4900/4900, 5000/6500, 2370/2000 and HOP thresholds 17/11/8/7. Case 5 is explicitly outside bus/train scope and a ferry zone returned invalid. Alternative in-scope check: five four-zone return days cost 10 × 790 = 7900 contactless vs 5000 HOP cents, as returned.
- Adult zone 1 returned 300 cents on 2026-02-01, 02-06, 02-07, 12-31 and 2027-02-06. The day before the start and 2027-02-07 returned notApplicable. No projection of current fares beyond the scheduled change.

> Allowed classifications: `verified-enacted-in-force`（更新規格→Oracle→程式）｜`enacted-future-scheduled`（建未來版本規則集，不動現行）｜`draft-or-announcement`（僅追蹤，不改現行）｜`misread-or-false-alarm`（記誤判原因，維持原程式）｜`implementation-bug`（依已確認規格修程式）｜`insufficient-evidence`（暫緩變更，交叉查核）。
