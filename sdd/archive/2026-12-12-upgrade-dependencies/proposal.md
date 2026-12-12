# 升級元件（mdsvex、TypeScript 以外）

類型：重構（維護性升級，不改變對外行為）

> 本紀錄於實作完成後、commit 前補開。

## 為什麼做

`npx npm-check-updates` 顯示多個套件有新版。定期升級可取得修正與相容性，避免版本落差累積。

## 要改什麼

- 全部 patch 與 minor 升級（含 `svelte`、`@sveltejs/kit` 3.5、`vite` 8.4、`vitest` 5.1、`pnpm` 12.29.0）
- Major：`@sveltejs/adapter-auto` 8 → 10、`@trivago/prettier-plugin-sort-imports` 6 → 7、`tailwind-variants` 3 → 4
- 0.x：`@sveltejs/load-config` 0.2.3 → 0.2.4
- 依新版格式化工具重新排版部分 `.svelte` 檔

不升級：

- `mdsvex` 1.x：整個重寫，設定方式與 parser 皆改變，另案處理
- `typescript` 維持 `~6`：`typescript-eslint` 僅支援 `<6.1.0`，TS 7 已透過 `@typescript/native` 使用

## 影響範圍

- `package.json`、`pnpm-lock.yaml`
- `pnpm-workspace.yaml`（pnpm 自動加入 `minimumReleaseAgeExclude`）
- `src/lib/components/Hero.svelte`、`src/lib/components/ThemeToggle.svelte`
- `src/routes/posts/[slug]/+page.svelte`、`src/routes/tags/+page.svelte`

## 風險與假設

- 部署平台為 Vercel；`adapter-auto` 9.0 的 Cloudflare 行為變更不影響。本機 build 偵測不到部署環境，需以 preview deployment 驗證。
- 部分剛發布的版本被加入 `minimumReleaseAgeExclude`，等於略過供應鏈的冷卻期保護。
- `pnpm peers check` 有 3 項警告（`@typescript/native` 版本、`runed` 對 `@sveltejs/kit`、`@melt-ui/svelte` 對 `svelte`），目前未造成任何檢查失敗。
