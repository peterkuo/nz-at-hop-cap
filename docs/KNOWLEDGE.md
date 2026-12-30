# Knowledge (`nz-at-hop-cap`)

## 🎯 願景、憲法與真人原話
- 協助奧克蘭通勤族、大專生與旅客 100% 離線快速試算「AT HOP NZ$50 七日封頂」與「Contactless 感應卡 NZ$20 日封頂（僅成人票價）」的週／年真實花費差距、達封頂門檻趟數與單趟實付成本。

## 💡 給人看的技術真相與決策依據
- **為什麼保留 Contactless 勝出情境**：AT HOP 只有「7 日 NZ$50 封頂」而無「單日 NZ$20 封頂」，因此在單週僅 1–2 天、但每天搭 3–4 趟長程（4+ 區）時，Contactless 的 NZ$20 日封頂反而比 AT HOP 便宜（例如 1 天 4 趟 4+ 區：Contactless NZ$20.00 vs AT HOP NZ$31.60）。系統以有號差額與獨立 `verdictCode=3` 如實呈現此交叉點。
- **為什麼以 4+ 區為最高檔**：Auckland Transport 雖將大奧克蘭劃分為 9 個地理費率區，但公車／火車跨區票價自 2026 年 2 月費率起於 4+ 區即封頂（成人 NZ$7.90）。

## ⭐ 核心決策與踩坑解法
- 全程採用 `calculator-kit` 宣告式管線與 `BigInt` 紐幣分（`NZD` cents），`tripsToHitCap` 採 `CEIL`、`effectiveCostPerTripCents` 與 `hopMonthlyEqCents` 採 `HALF_UP`。
- `DERIVED_OUTPUT_IDS` 納入 `traceRuleVal` 與所有衍生輸出欄位，無效輸入即時退回 `'—'`。

## 📥 近期收件區
- `v001` 初版建置完成（2026-12-30）。
