# 相依套件注意事項

記錄目前**仍有效**的版本限制與暫緩處理的安全告警。升級相依套件前先讀；解除條件成立時，處理後刪掉該列。

最後檢查日期：2027-01-01

## 版本限制

| 套件                 | 維持版本                   | 原因                                                                                                                                                    | 解除條件                                    |
| -------------------- | -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| `typescript`         | `~6`                       | `typescript-eslint` 8.79.0 的 peer 範圍為 `<6.1.0`，TypeScript 7 改由 `@typescript/native` 使用                                                         | `typescript-eslint` 支援 TypeScript 7       |
| `@typescript/native` | 7.0.x（lockfile 為 7.0.2） | 7.1.2 讓 `pnpm check` 失敗，訊息要求設定 `contentMappers`；加上 `@sveltejs/ts-content-mapper` 0.2.2 後仍出現 `Unknown compiler option 'contentMappers'` | `contentMappers` 設定可讓 `pnpm check` 通過 |

`package.json` 中 `@typescript/native` 的範圍是 `^7.0.2`，而 `pnpm run upgrade` 會同時升級上述兩項。執行後需手動調回，並確認實際安裝版本：

```powershell
pnpm list typescript '@typescript/native' --depth 0
```

## 暫緩的安全告警

| 套件                             | 告警                                                                                                                                                           | 原因                                                             | 實際風險                           | 解除條件                                       |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- | ---------------------------------- | ---------------------------------------------- |
| `postcss-selector-parser` 6.0.10 | [GHSA-rj75-hqrm-r3gf](https://github.com/advisories/GHSA-rj75-hqrm-r3gf)、[GHSA-67xj-gfww-g738](https://github.com/advisories/GHSA-67xj-gfww-g738)（moderate） | `@tailwindcss/typography` 0.5.20 鎖定此版本，修正版為 6.1.6 以上 | 低：僅在建置流程處理專案自身的樣式 | `@tailwindcss/typography` 放寬或更新此相依版本 |
