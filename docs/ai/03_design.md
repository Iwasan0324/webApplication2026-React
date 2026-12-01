# AI質問機能 設計書 (`03_design.md`)

## 1. システム概要・アーキテクチャ設計

### 1.1. レイヤー構成
既存の `src/apps/todo/` と同様の責務分離パターンを採用し、AI質問機能に関するコードを `src/apps/ai/` に集約する。

```text
[Browser (views/ai/index.ejs + public/ai/ai.js)]
       │
       │  GET /ai              : 画面HTML取得
       │  POST /ai/ask         : 質問送信 (JSON) / 回答取得 (JSON)
       ▼
[index.ts] (app.use('/ai', aiRouter))
       │
       ▼
[src/apps/ai/aiRouter.ts]      : ルーティング定義
       │
       ▼
[src/apps/ai/aiController.ts]  : 入力検証・HTTPステータス制御・エラー委譲
       │
       ▼
[src/apps/ai/aiService.ts]     : 環境変数読み込み・タイムアウト制御・Gemini SDK呼び出し
       │
       ▼
[Google Gemini API (@google/genai)]