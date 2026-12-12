- [x] 確認 PR #48 已合併，從最新的 `main` 開分支
- [x] 執行 `pnpm update`（指令見 proposal），檢查 `pnpm-lock.yaml`、`pnpm-workspace.yaml` 的變更
- [x] 執行 `pnpm audit`，確認只剩 `postcss-selector-parser` 6.0.10 一項
- [x] 驗證 `check`、`lint`、`test`、`build`
- [x] 在 preview 上操作全站搜尋（使用者改以本機操作確認，未在 Vercel preview 測試）

> `lint` 備註：本機 `core.autocrlf=true` 使 11 個未變更的檔案以 CRLF 簽出，`prettier --check` 因此失敗；加上 `--end-of-line auto` 與 `eslint` 皆通過，repo 內容為 LF。

## 驗收條件

- 情境：查看 `git diff`，`package.json` 沒有變更
- 情境：執行 `pnpm audit`，只剩 1 項 medium
- 情境：`check`、`lint`、`test`、`build` 全部通過
- 情境：開啟全站搜尋並輸入關鍵字，顯示結果，可用鍵盤選取並進入文章
