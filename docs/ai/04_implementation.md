# AI質問機能 実装手順書 (`04_implementation.md`)

## 1. 事前準備

### 1.1. パッケージインストール
Express / TypeScript プロジェクトのルートディレクトリで `@google/genai` をインストールします（`dotenv` が未導入の場合は併せてインストールします）。

```bash
npm install @google/genai
# dotenv が未導入の場合:
# npm install dotenv