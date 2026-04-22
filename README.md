# 日本語チャットエージェント

日本語学習をサポートするAIチャットエージェント。会話モードと学習モード（中文解説付き）を切り替えられます。音声入力・出力に対応し、DeepSeek LLMをバックエンドに使用します。

## 機能

| 機能 | 詳細 |
|------|------|
| 会話モード | 自然な日本語のみで会話 |
| 学習モード | 日本語返答 ＋ 中文解説 ＋ 语法笔记 ＋ 纠错 |
| 音声入力 | faster-whisper（ローカル処理、日本語対応）|
| 音声出力 | edge-tts（Microsoft Neural Voices）|
| LLMバックエンド | DeepSeek API（OpenAI互換）|

---

## セットアップ

### 前提条件

- Python 3.11+
- Node.js 20+
- **ffmpeg**（faster-whisperに必要）
  - Windows: `winget install ffmpeg` または [公式サイト](https://ffmpeg.org/download.html)
  - macOS: `brew install ffmpeg`
  - Ubuntu: `sudo apt install ffmpeg`

---

### バックエンド

```bash
cd backend

# 仮想環境を作成・有効化
python -m venv venv
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# 依存パッケージをインストール
pip install -r requirements.txt

# 環境変数を設定
cp .env.example .env
# .envファイルを開いてDEEPSEEK_API_KEYを設定

# 起動
uvicorn app.main:app --reload --port 8000
```

---

### フロントエンド

```bash
cd frontend

npm install

cp .env.example .env
# 必要に応じてBACKEND_URLを変更

npm run dev
```

ブラウザで [http://localhost:3000](http://localhost:3000) を開きます。

---

## Dockerで起動

```bash
# ルートディレクトリで
cp backend/.env.example backend/.env
# backend/.envにAPIキーを設定

docker compose up --build
```

---

## Git コラボレーション

### 初期設定（リポジトリオーナー）

```bash
# GitHubでリポジトリを作成後
git remote add origin https://github.com/<your-username>/japanese-chat-agent.git
git push -u origin main
```

### コラボレーターの参加

```bash
git clone https://github.com/<your-username>/japanese-chat-agent.git
cd japanese-chat-agent
```

### 開発フロー

```bash
# 機能ブランチを作成
git checkout -b feature/機能名

# 変更を加えてコミット
git add .
git commit -m "feat: 機能の説明"

# プッシュしてPull Requestを作成
git push origin feature/機能名
```

### コミットメッセージ規則

| プレフィックス | 用途 |
|---|---|
| `feat:` | 新機能 |
| `fix:` | バグ修正 |
| `docs:` | ドキュメント |
| `refactor:` | リファクタリング |
| `test:` | テスト |

---

## プロジェクト構造

```
japanese-chat-agent/
├── backend/
│   ├── app/
│   │   ├── main.py       # FastAPI エントリーポイント
│   │   ├── agent.py      # DeepSeek チャットエージェント
│   │   ├── voice.py      # STT (Whisper) + TTS (edge-tts)
│   │   └── config.py     # 設定管理
│   ├── requirements.txt
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── app/           # Next.js App Router
    │   ├── components/    # Reactコンポーネント
    │   ├── lib/           # APIクライアント
    │   └── types/         # TypeScript型定義
    └── package.json
```
