---
title: 'Home Repo Pattern：為 AI Agent 建立一個共同的家'
description: '從 Matt Pocock 的 Home Repo Pattern 出發，探討如何集中管理 Skills、共用知識與工具，讓 AI Agent 在 Multi-repo 環境中有效工作，並建立可持續維護的協作方式'
slug: 'home-repo-pattern-ai-agents'
date: '2026-11-30'
drafted: false
featured: false
topic: 'artificial-intelligence'
tags: ['ai-agent', 'agentic-workflow', 'agent-skill', 'context-engineering', 'software-engineering']
authors: ['neil-tsai', 'chatgpt']
---

Matt Pocock 在 X 上分享 Home Repo Pattern 時提到，這套做法他已經用了好幾個月。對他來說，這方法太理所當然，原本覺得沒什麼好特地發文的。

他也在另一則貼文裡提到，自己曾在課堂上聊到這套做法，學員反應很好。

💡 **有時候，真正能改善開發流程的，不一定是什麼複雜的技術，而是重新思考我們如何組織既有的資源。**

Home Repo Pattern 就是這樣的一個例子。

當我們逐漸將 AI Agent 融入日常開發，開始撰寫自己的 Skills、建立 `AGENTS.md`，甚至為 Agent 準備專屬工具與知識文件時，一個原本不太明顯的問題也會隨之浮現：

❓ **當 AI Agent 不再只服務於單一專案，我們該如何管理它的工作方式？**

## 當 AI Agent 開始在多個 Repo 工作

一開始，我們通常會在各自的 Repository 中建立 AI Agent 所需要的資源。

例如：

- `AGENTS.md`：描述專案規範與開發注意事項。
- Skills：定義特定任務的執行方式。
- Docs：提供架構、領域知識與技術決策。
- Scripts：協助 Agent 執行特定操作。

這樣的做法很合理，畢竟每個專案都有自己的技術選型、開發流程與限制。

然而，隨著使用 AI Agent 的時間越來越長，我們會逐漸發現，有些內容其實並不屬於任何一個特定專案。

例如，需求釐清的流程、Code Review 的方式、撰寫技術文件的規範，或者建立 Pull Request 前的檢查程序。

這些工作方式可能適用於大部分的專案。

### 跨專案資源管理的挑戰

假設我們同時維護五個 Repository，而每個 Repository 都有一份相同的 Skill。當我們發現這個 Skill 有改善空間時，就必須回到這五個地方進行更新。

如果某個地方忘了更新，不同專案的 Agent 就可能開始採用不同版本的工作流程。

原本是為了提高開發效率而建立的 Skills，最後反而成為另一項需要維護的資產。

而這還只是資源管理上的問題。

### 跨專案導航的挑戰

假設今天有一項需求，同時涉及前端、後端 API 與共用套件，但這三者分別位於不同的 Repository。

當我們從前端專案啟動 Agent，它所掌握的初始脈絡通常也會以前端專案為主。如果沒有額外提供其他專案的位置與相關資訊，它可能無法完整掌握整項需求的影響範圍。

這時我們面對的，已經不只是 Skills 的同步問題，而是 AI Agent 在 Multi-repo 環境中的工作能力。

## Home Repo Pattern 是什麼？

Matt Pocock 所提出的 Home Repo Pattern，概念其實非常簡單：

建立一個獨立的 Git Repository，集中管理跨專案共用的 Agent 資源，並將它作為啟動 AI Agent 的主要工作入口。

原本的各個 Repository 仍然維持獨立，不需要合併，也不需要改變既有的程式碼管理方式。

概念上可以長這樣：

```text
workspace/
├── home/
│   ├── AGENTS.md
│   ├── skills/
│   ├── docs/
│   └── tools/
│
├── frontend/
│   ├── AGENTS.md
│   └── src/
│
├── backend/
│   ├── AGENTS.md
│   └── src/
│
└── shared-library/
    ├── AGENTS.md
    └── src/
```

其中，Home Repo 的 `AGENTS.md` 除了描述共用的工作規範，也負責告訴 Agent 其他 Repository 的位置，以及它們各自的用途。

例如：

```markdown
# Other Repositories

## Frontend

- Purpose: Web application
- Path: ../frontend
- Remote: <frontend-git-url>

## Backend

- Purpose: Backend API
- Path: ../backend
- Remote: <backend-git-url>

## Shared Library

- Purpose: Shared utilities and contracts
- Path: ../shared-library
- Remote: <shared-library-git-url>

Before modifying a repository, read its AGENTS.md.
Clone the repository if needed and authorized.
```

✨ **接下來，我們不再總是從某個特定專案啟動 Agent，而是從 Home Repo 開始。**

當任務涉及前端時，Agent 可以前往前端專案取得相關資訊；當任務同時涉及後端與共用套件時，也可以依照指引尋找其他 Repository。

甚至不需要事先將所有 Repository Clone 下來，只要提供足夠的導航資訊，Agent 就可以在具備必要工具與權限的情況下，按需取得專案。

💡 **Home Repo 本身不負責取代這些 Repository，而是成為它們之間的共同工作入口。**

值得注意的是，`skills/` 在這裡只是概念性的目錄名稱。實際的 Skills 存放位置、指引文件載入方式，以及跨目錄存取權限，仍需依照所使用的 Agent 工具進行配置。

## 為什麼不直接使用全域設定？

看到這裡，可能會有人想到另一個問題。

既然這些 Skills 都是跨專案共用的，為什麼不直接放在使用者的全域設定目錄？

這同樣是一種合理的做法，而且對個人開發者來說，可能已經足以解決大部分的問題。

不過，當我們開始與其他人協作，兩者的差異就會逐漸顯現。

| 比較項目   | Repository-level | User-level | Home Repo          |
| ---------- | ---------------- | ---------- | ------------------ |
| 維護範圍   | 單一專案         | 個人環境   | 跨專案             |
| 版本管理   | 隨專案管理       | 需額外建立 | 透過 Git 管理      |
| 團隊共享   | 隨專案共享       | 需額外同步 | 可透過 Git 共享    |
| 跨專案導航 | 需額外配置       | 需額外配置 | 核心設計之一       |
| 適合的內容 | 專案特有規範     | 個人偏好   | 共用工作流程與知識 |

💡 **全域設定解決的是個人如何跨專案共用資源，而 Home Repo 則提供了一種將共用資源納入正式版本管理的方式。**

當一個 Skill 被修改時，我們可以透過 Git 查看修改了什麼、為什麼修改，以及這些變更是否經過其他團隊成員的檢視。

**當有新的成員加入團隊時，也可以透過取得 Home Repo，建立共同的 Agent 工作基礎，而不是從頭整理各種設定。**

當然，我們也可以透過 Dotfiles Repository、Skills Registry 或其他分發機制，達成類似的資源共享效果。

但 Home Repo 與這些做法之間，有一個值得注意的差異。

**它不只是資源的分發機制，同時也是 Agent 實際工作的入口。**

這讓共用資源與跨專案導航能夠存在於同一個工作環境中。

## 共用資源集中，專案脈絡仍然獨立

❗ **Home Repo 並不代表我們應該將所有的 `AGENTS.md`、Skills 與文件集中到同一個地方。**

相反地，如何區分共用資源與專案特有資源，才是導入這個 Pattern 時需要思考的事情。

適合放在 Home Repo 的內容，例如：

- 通用的需求分析與開發流程。
- Code Review 與測試策略。
- 跨專案共用的程式碼規範。
- 系統架構與專案之間的關聯。
- 共用工具與領域知識。

而適合繼續保留在各個 Repository 的內容，例如：

- 專案的建置與測試指令。
- 特定框架的開發慣例。
- 專案內部的架構限制。
- 特定模組的業務邏輯。
- 只適用於該專案的 Skills。

💡 **Home Repo 負責提供跨專案的工作脈絡，各個 Repository 則繼續負責描述自身的實作細節。**

這樣的設計也讓我們保留既有的 Git History、Release 流程、Issue Tracker 與存取權限。

如果團隊本來就採用 Monorepo，許多共用資源與跨模組 Context 的問題，可能已經有了相對自然的解法。

但並非每個組織都有條件採用 Monorepo。

歷史因素、不同團隊的維護責任、公開與私有程式碼的區隔，都可能讓 Multi-repo 成為更實際的選擇。

**Home Repo Pattern 的價值，在於不必先改變這些既有的架構，就能為 AI Agent 建立共同的工作環境。**

## 當 Home Repo 開始成長

當我們只需要管理少數幾個 Repository 時，直接在 `AGENTS.md` 中列出所有專案，其實就已經足夠。

但如果今天需要管理的是數十個，甚至數百個 Repository 呢？

如果將所有專案資訊、開發規範與知識都放進同一份 `AGENTS.md`，Home Repo 本身也可能成為另一個難以維護的地方。

除此之外，當這些內容在 Session 啟動時就被載入，也可能讓 Agent 接收到大量與當前任務無關的資訊。

💡 **這時就可以運用 Progressive Disclosure（漸進式揭露）的概念。**

例如，將不同領域的 Repository 資訊拆分成獨立文件：

```text
home/
├── AGENTS.md
├── repos/
│   ├── billing.md
│   ├── storefront.md
│   └── internal-tools.md
├── skills/
├── docs/
└── tools/
```

`AGENTS.md` 不再直接列出所有 Repository，而是提供領域層級的導航：

```markdown
# Repository Navigation

- Billing: See repos/billing.md
- Storefront: See repos/storefront.md
- Internal Tools: See repos/internal-tools.md
```

當 Agent 接到與帳務有關的需求時，再進一步閱讀 `billing.md`，取得相關 Repository 的位置與用途。

這個概念其實與 Agent Skills 的設計思維很相似：先提供足夠的資訊，讓 Agent 知道有哪些資源可以使用，再根據任務需要逐步取得更完整的脈絡。

**我們真正需要的，不是讓 Agent 一開始就知道所有事情，而是讓它知道需要資訊時，應該去哪裡找。**

從這個角度來看，Home Repo Pattern 也是一種 Context Engineering 的實踐。

透過有層次的資訊組織方式，我們不只能維護更多的知識，也能減少不必要的 Context 載入。

不過，這並不代表單一 Home Repo 應該無限制地成長。當組織規模大到需要服務大量團隊與 Repository 時，專門的 Skills Marketplace 或 Registry，可能會是更合適的管理方式。

## Home Repo 不只是 Skills 的家

我認為 Home Repo Pattern 最有意思的地方，其實並不只是解決 Skills 的同步問題。

Matt 在影片中也展示了如何將個人 Wiki、自訂工具，以及其他工作所需的資源整合進自己的工作環境。

💡 **這意味著 Home Repo 可以容納的不只是如何撰寫程式碼的指引，也可以包含 Agent 完成工作所需要的各種知識與能力。**

例如，我們可以讓 Home Repo 具備以下資訊：

- 不同系統之間的架構關係。
- 團隊共用的領域詞彙與知識。
- 與 Issue Tracker 或其他服務互動的工具。
- 從需求分析到功能交付的工作流程。
- 過去的技術決策與經驗。

### 使用案例

假設今天收到一項使用者回饋，需要調整某項系統功能。

Agent 可以從 Home Repo 開始，透過工具取得回饋內容，閱讀相關領域知識，定位可能受到影響的 Repository，再依照共用的工作流程進行分析。

進入各個 Repository 後，它仍然需要遵循各自的開發規範，並完成必要的測試與驗證。

在這個過程中，Skills 提供的是如何執行特定任務的能力，而 Home Repo 則提供了組織與運用這些能力的環境。

### 長期價值

兩者之間的關係，讓我想到先前在探討 Uber Agent Skills 時提到的一個觀點：

💡 **AI Agent 的長期價值，不只是完成當下的任務，而是讓我們在工作過程中累積的經驗，能夠被保存、重複運用，並持續改善。**

如果說 Skills 是將工作經驗轉化為可重複使用的能力，那麼 Home Repo 就是替這些能力提供一個可以持續維護與演進的場所。

## 我們需要現在就建立 Home Repo 嗎？

我認為不一定。

如果目前只有一個主要專案，或者共用的 Skills 數量不多，既有的 Repository-level 或 User-level 設定可能就已經足夠。

沒有必要為了採用一個 Pattern，而額外引入一個需要維護的 Repository。

但當我們開始遇到以下情況時，就值得考慮：

- 經常在多個 Repository 之間切換。
- 相同的 Skills 與指引出現在不同專案。
- 修改共用工作流程後，需要逐一同步。
- 經常處理橫跨多個 Repository 的需求。
- 希望團隊成員使用一致且可追蹤的 Agent 工作流程。
- 已經開始累積大量供 Agent 使用的知識與工具。

而且，建立 Home Repo 並不需要一開始就有完整的架構。

我們可以先從一份 `AGENTS.md`、幾個真正需要共用的 Skills，以及相關 Repository 的導航資訊開始。

接著，隨著實際工作需求，逐步加入文件、工具與其他資源。

Matt 也在原文中提供了一份 Setup Prompt，讓 Agent 協助盤點現有 Repository 與 Skills、辨識重複資源，並在取得使用者對遷移計畫的同意後，再進行調整。

⚠️ **不過，在導入之前，仍然需要確認 Agent 的 Sandbox、目錄存取權限，以及不同 Repository 之間的安全邊界。共用工作入口並不意味著 Agent 應該擁有所有專案與服務的存取權限。**

Home Repo 應該隨著需求成長，而不是先建立一套龐大的架構，再試圖尋找適合它的使用情境。

## 結語

Home Repo Pattern 並不是什麼複雜的新技術。

它沒有要求我們改變既有的 Git 架構，也不需要引入額外的框架。它只是重新思考了一件事情：當 AI Agent 的工作範圍逐漸超越單一專案時，我們應該如何組織它所需要的資源？

✨ **從降低 Skills 的同步成本，到建立跨 Repository 的工作能力，再到累積可持續演進的知識與工具，Home Repo 所帶來的價值，會隨著我們使用 AI Agent 的程度而逐漸浮現。**

過去，我們習慣為每個專案建立自己的開發環境。

而當 AI Agent 逐漸成為開發流程的一部分，我們或許也該開始思考，如何為它建立一個不受限於單一專案的工作環境。

畢竟，值得被持續維護的，不只是那些由 AI Agent 協助完成的程式碼，也包含我們在與 AI Agent 協作過程中，逐漸累積下來的工作方式。

而 Home Repo，就是替這些工作方式建立一個共同的家。

## 參考

💭 [Matt Pocock 在 X 上介紹 Home Repo，並提到課堂反應](https://x.com/mattpocockuk/status/2120260969750540327)

💭 [Matt Pocock 在 X 上分享 Home Repo 的使用經驗與影片](https://x.com/mattpocockuk/status/2120847219788308872)

💭 [The Home Repo Pattern](https://www.aihero.dev/the-home-repo-pattern)
