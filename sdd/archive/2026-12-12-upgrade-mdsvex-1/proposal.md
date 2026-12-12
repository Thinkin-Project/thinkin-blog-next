# 升級 mdsvex 0.12 → 1.x

類型：重構（目標是畫面與對外行為不變）

## 為什麼做

跟上 `mdsvex` 1.x。它是整個重寫：改用自有的 PFM 語法與 parser，不再執行 remark／rehype plugin，設定方式改為 Vite plugin。

目前 0.12.8 在現有版本組合下 `build` 與測試皆通過，**升級不急**。1.0.0 於 2026-11-19 發布，仍在快速改版。

## 前提

**`.md` 可小幅修改，但必須維持標準 markdown**（不執行 `@mdsvex/migrate` 轉換文章）。出現無法接受的差異時，停在 0.12.8。

## 要改什麼

| 現況                                      | 1.x 做法                                                       |
| ----------------------------------------- | -------------------------------------------------------------- |
| `preprocess: [mdsvex(...)]`               | `plugins: [mdsvex(...), sveltekit()]`                          |
| `rehype-slug`                             | `heading_ids: true`                                            |
| `remark-toc`                              | 移除（未在文章中找到目錄標題）                                 |
| `mdsvex-relative-images`                  | 移除，內建 `import_images`                                     |
| 圖片 lazy／`zoomable-image` plugin        | 改寫為 mdsvex plugin（`ImageLightBox` 依賴此 class）           |
| 外部連結 plugin                           | 改寫，或用 `@mdsvex/plugin-external-links`                     |
| 閱讀時間 plugin（寫入 `metadata`）        | plugin 只能寫 `plugin_data`，讀取端需合併                      |
| 非同步 Shiki highlighter + `escapeSvelte` | 同步函式，回傳純 HTML；highlighter 在 config 頂層 `await` 建立 |
| 預設開啟 smartypants                      | `smart_punctuation: true`                                      |

## 影響範圍

- `vite.config.ts`、`package.json`、`pnpm-lock.yaml`、`pnpm-workspace.yaml`
- `src/lib/server/posts.ts`、`src/routes/posts/[slug]/+page.ts`、`src/app.d.ts` 及相關測試（閱讀時間）
- 不動：`src/posts/`、`src/content/` 的 `.md`

## 風險與假設

`.md` 不改時，畫面可能不同之處：

- 行尾兩個空白不再換行（掃到 17 行，實際受影響的可能較少）。這是文件明寫的差異，能否用 plugin 補回尚未確認。
- `**粗體**` 會變成雙層 `<strong>`，外觀應相同；中文緊貼時能否解析需實測。
- `<center>` 圖片說明可能多包一層 `<p>`（推測）。
- 單一 `~` 在 PFM 是下標語法，現有兩行預期不受影響。
- 標題 id 改由 `heading_ids` 產生，`+page.ts` 的目錄自行計算 slug，需比對是否一致。
- `smart_punctuation` 的 `--` 意義與舊版不同。
- 閱讀時間數值可能有些微變動。
- 之後寫新文章需留意 PFM 差異（例如單一 `*x*` 是粗體）。

以上為依官方文件與原始碼掃描的靜態評估，**尚未實際試跑**。
