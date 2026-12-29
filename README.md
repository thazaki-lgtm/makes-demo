# 営業部長AI デモ（メイクス様向け）

データはすべて架空のサンプルです。

## ファイル構成

| ファイル | 内容 |
|---|---|
| index.html | 提案用の表示ページ（MacBook風の枠に2つの画面を表示、デモの進め方つき） |
| user.html | 営業担当者画面（今日のアクション／相談／面談前の目的設定／振り返り・AI採点／自分の成長） |
| admin.html | 管理者画面（チームの状況／担当者別／知見の登録） |
| assets/ | 共通のデザイン・データ・処理、ロゴ |
| api/ai.js | AIの中継（Vercelのサーバーレス関数） |
| middleware.js | 開くときのパスワード（ベーシック認証） |

## Vercelへのデプロイ手順（GitHub経由）

1. GitHubで新しいリポジトリ（非公開）を作り、このフォルダの中身をすべてアップロードする
2. Vercelにログインし、「Add New → Project」から上のリポジトリを選ぶ
3. Framework Preset は「Other」のまま「Deploy」を押す
4. 発行されたURLを開くと、index.html（MacBook表示）が表示される

## 開くときのパスワードを設定する（推奨）

1. Vercelのプロジェクト →「Settings → Environment Variables」で次を追加する
   - `BASIC_AUTH_PASSWORD`：開くときのパスワード（半角英数字を推奨）
   - `BASIC_AUTH_USER`（任意）：ユーザー名。未設定なら `makes`
2. 「Deployments」から再デプロイする
3. URLを開くと、ユーザー名とパスワードの入力画面が出る

パスワードを設定すると、画面とAIの中継の両方が守られるため、DEMO_KEYは不要になります。

## 実際にAIを動かす場合（任意）

設定しない場合も、画面はサンプル回答で最後まで動きます。

1. Vercelのプロジェクト →「Settings → Environment Variables」で次を追加する
   - `ANTHROPIC_API_KEY`：会社で発行したClaude APIのキー
   - `DEMO_KEY`（任意）：パスワードを設定しない場合の代わり。URLの末尾に `?key=合言葉` を付けて開いた人だけがAIを使える
   - `ANTHROPIC_MODEL`（任意）：使うモデル名。未設定なら claude-sonnet-5-5
2. 「Deployments」から再デプロイする
3. 右上の表示が「AI接続中」になれば成功

注意：パスワードを設定しないと、URLを知っている人は誰でも開けます。APIキーの利用料金が発生するため、パスワードの設定をおすすめします。

## デモの前に

- 入力したデータはブラウザに保存され、営業担当者画面と管理者画面で共有されます
- デモの前に、index.html の「デモデータを初期化」を押してください
