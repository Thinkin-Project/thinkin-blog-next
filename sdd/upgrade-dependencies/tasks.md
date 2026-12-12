- [x] 以 `npx npm-check-updates -u --reject mdsvex,typescript` 更新版本，執行 `pnpm install`
- [x] 執行 `pnpm run format`，套用新版格式化結果
- [x] 驗證 `check`、`lint`、`test`、`build`
- [ ] 確認 Vercel preview deployment 建置成功
- [ ] 在 preview 上檢查首頁標題、主題切換鈕、文章頁日期與閱讀時間、標籤頁數量、按鈕樣式

## 驗收條件

- 情境：執行 `pnpm run check`、`lint`、`test`、`build`，全部通過
- 情境：推上分支後，Vercel preview deployment 建置成功
- 情境：瀏覽首頁、文章頁、標籤頁並切換主題，畫面與升級前一致
- 情境：查看 `package.json`，`mdsvex` 仍是 `^0.12.8`、`typescript` 仍是 `~6`
