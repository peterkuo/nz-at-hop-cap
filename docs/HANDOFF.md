# Handoff (`nz-at-hop-cap`)

- **版本**：`v001 · Beta`
- **地區與分類**：`(A)` 類硬法規地區限定（`data-region="NZ"`、`NZ-AUK`、`Pacific/Auckland`），Beta 期採 `[en]` UI ＋ 完整 18 語 `tools/directory-names.json`。
- **測試矩陣**：[tools/test-profile.json](../tools/test-profile.json)（`status: "confirmed"`, `v001`）。
- **官方依據**：Auckland Transport 2026-02-01 生效之 AT HOP 費率與上下限（`at.govt.nz/bus-train-ferry/fares-discounts/bus-and-train-fares`）：
  - **AT HOP 7-Day Rolling Fare Cap**：NZ$50.00（涵蓋 AT 公車、火車、內港渡輪與 AT Local）。
  - **Contactless 感應信用卡／手機錢包**：NZ$20.00 日上限、無 7 日上限、僅適用成人票價（無學生／Community Connect 優惠）。
  - **公車／火車分區單程票（最高 4+ 區）**：Adult NZ$3.00 / $4.90 / $6.50 / $7.90；Tertiary Student (40% off) NZ$1.55 / $2.90 / $3.90 / $4.75（兒童 5–15 歲享週末免費搭乘，未納入本單一週票價估算器）；Community Connect (CSC 50% off) NZ$1.50 / $2.45 / $3.25 / $3.95。
  - **明確排除**：中／外港渡輪（Half Moon Bay、Hobsonville Point、Pine Harbour、Gulf Harbour 等）與 Waiheke / Rakino 島商業渡輪均不計入封頂。
- **狀態**：已完成 Codex Round-2 獨立官方法規與程式碼審核（`94/100 PASS: 0 P0 / 0 P1`）、本機 `main` commit 與 Local `catalog.mjs` 登記，待 GH 發布員單線建倉、推送與投遞 `directory-queue`。
