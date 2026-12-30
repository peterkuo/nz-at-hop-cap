# nz-at-hop-cap 專案規則

R232 開工及發布前讀 [產品原創理念](docs/PRODUCT-STORY.md)。主動保留可公開的創作者用語、動機與取捨。私人原話不入庫，交付依同層 webapp-kit/docs/PRODUCT-STORY.md 辦理。

開工先核對 [任務與裝置設定](tools/test-profile.json)、真人定案及領域原則。由 `node ../webapp-kit/tools/test-profile.mjs .` 產生摘要，獨立初審以 `--packet` 提供中性依據。依 R219、R220 記錄主力、次要、待實機、待判定與不適用原因，真實故障仍列。

此為獨立的 GitHub Pages Web App。先讀全域指示指定的共用庫，或相鄰的 ../webapp-kit/AGENTS.md 及其共用章節。無法存取時，讀 [完整規則快照](docs/WEBAPP-RULES.md)。本專案的具體例外優先。用繁體中文溝通。

## 本專案特有需求

- `(A)` 類紐西蘭地區限定（`data-region="NZ"`、`NZ-AUK`、`Pacific/Auckland`），Beta 期採 `[en]` UI ＋ 完整 18 語 `tools/directory-names.json`。
- 依據 Auckland Transport 2026-02-01 生效之 AT HOP 費率（1 至 4+ 區、NZ$50 七日滾動封頂）與 Contactless 感應信用卡 NZ$20 日封頂（限成人票價、無七日封頂），全程以 `BigInt` 紐幣分（`NZD` cents）`HALF_UP`／`CEIL` 精算，並明確揭露中／外港及 Waiheke 渡輪排除條款。
