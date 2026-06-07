# Clipart Publisher Pro

Etsyの商品情報を親データとして入力し、Adobe Stock、Creative Market、Pinterest向けのタイトル・説明文・キーワードをローカルで生成する React + Vite + TypeScript アプリです。

## 重要な仕様

- 認証機能なし
- 外部API連携なし
- 指定された認証・クラウドDB系サービスなし
- 保存は `localStorage` のみ
- ファイル実体は保存せず、選択したファイル名とプレビューURLのみ保持

## 画面

- Dashboard: localStorageに保存した商品カード一覧
- Etsy: 商品情報、SEO、納品ファイル、商品画像、商品詳細、下書きプレビュー
- Adobe Stock: Adobe Title / Adobe Keywords / Contributorリンク
- Creative Market: Etsy情報から生成した商品ページ文
- Pinterest: Pinterest向けタイトル、説明文、ピン案、ハッシュタグ
- Settings: 将来のEtsy API連携プレースホルダー

## ローカル確認

```bash
npm install
npm run dev
```

表示されたURLをブラウザで開いてください。

## GitHubを使ってネット上で確認する手順

1. GitHubで新しいリポジトリを作成
2. このフォルダの中身をすべてアップロード
3. Vercel / Netlify / GitHub Pages などで、そのGitHubリポジトリを指定して公開
4. Build Command は `npm run build`
5. Output Directory は `dist`

Vite設定はGitHubのリポジトリ名を自動でbase pathに反映するようにしてあります。

## 主なファイル

```txt
index.html
package.json
vite.config.ts
tsconfig.json
src/
  main.tsx
  App.tsx
  index.css
```
