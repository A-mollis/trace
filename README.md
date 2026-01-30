# TRACE PWA

感情のトラッキングとリアルタイム分析ダッシュボードを備えたミニマリストなプログレッシブウェブアプリ

## 📋 プロジェクト概要

TRACEは、ユーザーがボタンをタップして感情状態を記録できるモバイルファーストのPWAです。すべてのインタラクションはSupabaseに保存され、管理者ダッシュボードで日次レポート、ユニークユーザー数、時間帯別ヒートマップなどの分析を表示できます。

## 🛠️ 技術スタック

- **フロントエンドフレームワーク**: React 18 + TypeScript
- **ビルドツール**: Vite
- **スタイリング**: Tailwind CSS + shadcn/ui
- **データベース**: Supabase (PostgreSQL)
- **PWA**: Vite PWA Plugin
- **ルーティング**: React Router DOM

## ✨ 機能

### ユーザーインターフェース (`/`)
- 日本語の5つの感情状態ボタン
- 自動同期機能付きオフラインファースト設計
- UUID ベースの匿名ユーザートラッキング
- タップのデバウンス処理（300ms）で誤ダブルタップを防止
- モバイル最適化UI

### 管理ダッシュボード (`/admin`)
- パスワード保護されたアクセス
- リアルタイム分析:
  - 総タップ数
  - ユニークユーザー数
  - ボタン別の日次レポート
  - アクティビティパターンを示す24時間ヒートマップ
- モバイル・デスクトップ対応のレスポンシブデザイン

## 🚀 セットアップ手順

### 前提条件

- Node.js 18+ および npm
- Supabaseアカウント（[無料登録](https://supabase.com)）

### 1. リポジトリのクローン

```bash
git clone <YOUR_GIT_URL>
cd PWA-MVP-main
```

### 2. 依存関係のインストール

```bash
npm install
```

### 3. Supabaseのセットアップ

#### 3.1 新しいSupabaseプロジェクトの作成

1. [supabase.com/dashboard](https://supabase.com/dashboard) にアクセス
2. 「New Project」をクリック
3. プロジェクト詳細を入力して作成

#### 3.2 データベーススキーマの実行

1. Supabaseダッシュボードで **SQL Editor** に移動
2. このリポジトリの `supabase/scheme.db` ファイルを開く
3. SQLスクリプト全体をコピー
4. SQL Editorに貼り付けて「Run」をクリック

これにより以下が作成されます:
- `taps` テーブル（ユーザーインタラクションを保存）
- `admin_settings` テーブル（管理者パスワードを保存）
- date/hourフィールドを自動計算するトリガー
- 行レベルセキュリティ（RLS）ポリシー

**デフォルト管理者パスワード**: `trace2024admin`

#### 3.3 Supabase認証情報の取得

1. Supabaseダッシュボードで **Settings > API** に移動
2. 以下の値をコピー:
   - **Project URL**（例: `https://xxxxx.supabase.co`）
   - **anon/public key**（`eyJ...` で始まる）

### 4. 環境変数の設定

```bash
# サンプルファイルをコピー
cp .env.example .env
```

`.env` を編集して、プレースホルダーを実際のSupabase認証情報に置き換えます:

```bash
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your_anon_key_here
```

### 5. 開発サーバーの起動

```bash
npm run dev
```

アプリは `http://localhost:8080` で利用可能になります

### 6. アプリケーションのテスト

1. **ユーザーインターフェースのテスト**: 
   - `http://localhost:8080/` を開く
   - 任意のボタンをクリック
   - Supabaseで確認: **Table Editor > taps**（新しい行が表示されるはずです）

2. **管理ダッシュボードのテスト**:
   - `http://localhost:8080/admin` を開く
   - パスワードでログイン: `trace2024admin`
   - 先ほど作成したタップが表示されることを確認

## 📦 本番環境用ビルド

```bash
npm run build
```

本番環境対応のファイルは `dist/` フォルダに生成されます。

## 🌐 デプロイ

### Netlifyへのデプロイ

1. コードをGitHubにプッシュ
2. [Netlify](https://netlify.com) にアクセスして「New site from Git」をクリック
3. リポジトリを選択
4. ビルド設定を行う:
   - **Build command**: `npm run build`
   - **Publish directory**: `dist`
5. Netlifyで環境変数を追加:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`
6. デプロイ！

### Vercelへのデプロイ

```bash
npm install -g vercel
vercel
```

プロンプトが表示されたら環境変数を追加します。

## 🔐 管理者パスワードの変更

### 方法1: Supabaseダッシュボード
1. **Table Editor > admin_settings** に移動
2. `key` = `admin_password` の行を見つける
3. `value` フィールドをクリックして編集
4. 新しいパスワードを入力
5. 保存

### 方法2: SQL Editor
```sql
UPDATE public.admin_settings 
SET value = 'your_new_password' 
WHERE key = 'admin_password';
```

## 📊 データベーススキーマ

### テーブル

#### `taps`
| カラム | 型 | 説明 |
|--------|------|-------------|
| `id` | uuid | 主キー |
| `user_id` | text | 匿名ユーザーUUID |
| `button_id` | text | ボタン識別子 |
| `tapped_at` | timestamptz | タップのタイムスタンプ（UTC） |
| `date` | text | 自動生成（YYYY-MM-DD） |
| `hour` | int | 自動生成（0-23） |

#### `admin_settings`
| カラム | 型 | 説明 |
|--------|------|-------------|
| `id` | uuid | 主キー |
| `created_at` | timestamptz | 作成タイムスタンプ |
| `key` | text | 設定キー（一意） |
| `value` | text | 設定値 |

## 🔧 トラブルシューティング

### 問題: コンソールに "Unauthorized" エラーが表示される
- **解決策**: `.env` ファイルに正しいSupabase認証情報があることを確認
- `.env` を変更後は開発サーバーを再起動

### 問題: 管理者ログインが失敗する
- **解決策**: Supabaseの `admin_settings` テーブルのパスワードが入力内容と一致するか確認

### 問題: ボタンがタップを記録しない
- **解決策**: 
  1. ブラウザコンソールでエラーを確認
  2. RLSポリシーが有効になっているか確認（`supabase/scheme.db` を参照）
  3. Supabaseに `taps` テーブルが存在するか確認

## 📱 PWA機能

- **オフラインサポート**: アプリはオフラインで動作し、タップはキューに保存されてオンライン時に同期されます
- **インストール可能**: ネイティブアプリのようにモバイルデバイスにインストール可能
- **アプリマニフェスト**: カスタムアプリ名、アイコン、テーマカラー

## 🤝 貢献

これは移行完了版のMVPです。変更を加える場合:
1. リポジトリをフォーク
2. 変更を加える
3. 徹底的にテスト
4. プルリクエストを送信

## 📄 ライセンス

このプロジェクトはTRACE PWA MVPの一部です。

## 📞 サポート

セットアップに関する問題や質問については、以下をご確認ください:
- [Supabase ドキュメント](https://supabase.com/docs)
- [Vite ドキュメント](https://vitejs.dev)
- [React ドキュメント](https://react.dev)

---

**管理者パスワード**: `trace2024admin`（本番環境では必ず変更してください！）
