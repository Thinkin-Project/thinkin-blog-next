# 更新有安全告警的間接依賴

類型：重構（維護性升級，不改變對外行為）

## 為什麼做

Dependabot 有 8 筆告警，皆來自間接依賴。評估對本站實際影響低、不急，但其中 7 筆只要更新鎖定檔即可解除。`pnpm run upgrade` 只更新直接依賴，所以這些套件會停在舊版。

## 要改什麼

在上層套件允許的版本範圍內更新鎖定檔：

```bash
pnpm update cross-spawn nanoid postcss-selector-parser ws yaml --depth Infinity
```

| 套件                      | 版本變化        | 用途         |
| ------------------------- | --------------- | ------------ |
| `cross-spawn`             | 7.0.6 → 7.1.2   | lint         |
| `nanoid`                  | 5.1.6 → 5.1.16  | 全站搜尋元件 |
| `postcss-selector-parser` | 7.1.1 → 7.2.1   | lint         |
| `ws`                      | 8.21.0 → 8.23.2 | 測試環境     |
| `yaml`                    | 1.10.2 → 1.10.3 | lint         |

版本為 2026-12-12 在專案副本試跑的結果，實作時可能解析到更新的版本。

不處理：

- `postcss-selector-parser` 6.0.10：`@tailwindcss/typography` 鎖定此版本，保留 1 筆 medium 告警
- 不加 `overrides`，不改 `package.json`
- 不做全部間接依賴的更新

## 影響範圍

- `pnpm-lock.yaml`
- `pnpm-workspace.yaml`（pnpm 可能自動加入 `minimumReleaseAgeExclude`）

## 前提與風險

- PR #48 合併後，再從 `main` 開分支，避免鎖定檔衝突。
- `nanoid` 會打包進網站，全站搜尋需實際操作確認。
