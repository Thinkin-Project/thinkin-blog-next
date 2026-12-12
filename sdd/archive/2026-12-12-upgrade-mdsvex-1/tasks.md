- [x] 試跑：在專案副本安裝 `mdsvex` 1.x，不改任何 `.md`，做最小設定後 build，與升級前的 HTML 比對；回報差異清單，由使用者決定是否繼續
- [x] `vite.config.ts` 改用 Vite plugin 寫法，設定 `heading_ids`、`smart_punctuation`，移除三個舊 plugin 套件
- [x] highlighter 改為同步 Shiki 函式
- [x] 改寫圖片與外部連結 plugin
- [x] 改寫閱讀時間 plugin，讀取端合併 `plugin_data`，更新測試
- [x] 使用者審閱 `md-changes.patch` 後套用（`git apply sdd/upgrade-mdsvex-1/md-changes.patch`）
- [x] 比對升級前後的 HTML：內文、換行、標題 id 與目錄錨點、圖片、連結、程式碼區塊、閱讀時間
- [x] 驗證 `check`、`lint`、`test`、`build` 與 Vercel preview

## 試跑結果（2026-12-12，mdsvex 1.2.0，55 頁比對）

- `.md` 完全不改時 build 失敗：`[[IIS][ASP.net] …](url)` 被當成未定義的 reference。以下結果是在暫存副本替該行加跳脫後取得。
- 連結文字含中括號時不成為連結，原始語法直接顯示在頁面上（連結比對有 7 頁差異）。
- 行尾兩個空白的換行消失（4 頁）。
- 程式碼區塊的反斜線變成兩倍（3 頁）。單獨呼叫 `compile()` 無法重現，原因未確認。
- `<center>` 內文字多包一層 `<p>`（23 頁）。
- 未發現差異：粗體範圍、標題 id 與目錄錨點。
- 未比對：閱讀時間（試跑未移植）、深色模式與實際版面。

### 第二輪：前提改為「`.md` 可小幅修改，但須維持標準 markdown」

- 中括號跳脫（6 處連結，另加 build 失敗的 1 行）與行尾改 `\`（13 行）後，內文連結與換行差異消失。段落最後一行不可加 `\`。
- 反斜線變兩倍仍存在（3 頁）。改用內建上色一樣發生，與自訂 highlighter 無關；以 `&#92;` 實體繞過無效。研判是 `mdsvex` 1.2.0 Vite plugin 的 bug，尚未定位到原始碼，上游未搜尋到相關回報。
- `...` 與 `…` 的轉換和舊版不完全一致（開或關 `smart_punctuation` 都有少數差異）。
- `<center>` 多出的 `<p>` 預期可用 CSS 處理，未驗證。

**更正（第三輪）**：反斜線不是 `mdsvex` 1.x 的 bug。原始檔寫的就是 `\\`，0.12.8 的 highlighter（`{@html}` template literal）會吃掉一層反斜線；1.x 依原文顯示。把 `herdr-first-month-agent-workflow`、`mailkit-smtp-tls-connection-modes` 共 5 行改回單一 `\` 後，只剩 `net-core-3-to-implement-worker-service` 有差異，且新版才是正確的。這 5 行必須與升級一起改，先改會讓目前的站台少掉反斜線。

**結論**：已知阻礙都有解法。待處理：`<center>` 樣式、閱讀時間移植、版面與深色模式確認。

### 最終結果

已套用 `.md` 修改（中括號跳脫 6 行、行尾 `\` 13 行、反斜線 5 行），正式專案的 `check`、`lint`、`test`、`build` 通過。使用者於 Vercel preview 驗收通過。

之後寫文章：換行用行尾 `\`（兩個空白無效）、單一 `*文字*` 是粗體、連結標題的中括號需跳脫。

## 驗收條件

- 情境：查看 `git diff`，`.md` 只有跳脫與換行的小幅修改，在一般 markdown 閱讀器顯示正常
- 情境：開啟任一文章，內文、粗體、換行、程式碼上色（含深色模式）與升級前一致
- 情境：點擊文章目錄項目，捲動到對應標題
- 情境：點擊文章圖片，燈箱開啟；圖片仍為 lazy loading
- 情境：點擊外部連結，以新分頁開啟
- 情境：首頁與文章頁顯示閱讀時間
- 情境：`check`、`lint`、`test`、`build` 與 Vercel preview 全部通過
