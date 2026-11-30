# Blueline · ブルーライン

[简体中文](README.md) · [English](README.en.md)

Blueline は Hermes Desktop に漫画原稿用紙風のテーマと、会話に反応するコンパニオンを追加します。明るい画面では青い方眼の Paper、暗い画面では Ink を使えます。

![Blueline のキャラクター](src/assets/hero/hero.webp)

## 会話中にできること

- 入力欄の＋の横にあるボタンからモデルと推論の強度を変更できます。よく使う組み合わせをカートリッジに保存したり、会話のコンテキストを圧縮したりできます。
- コンパニオンを開くと、Hermes が提供するファイルの変更、コンテキストの内訳、実行中のタスクを確認できます。思考中、出力中、入力待ちで表情が変わります。
- 波形で入力や応答の動きを確認できます。ステータスバーとサイドパネルには、取得できた利用枠、残高、リセット時刻を表示します。
- 設定で表示幅、コンパニオンの位置、起動時の演出、動きの強さを調整できます。システムの視差効果を減らす設定と、日本語・中国語・英語に対応しています。

## インストール

Hermes Agent **v0.23.5 以上**が必要です。開発時の基準は v0.23.5 です。デスクトップ用ファイルはビルド済みです。

```sh
hermes plugins install miffyblueboo/Blueline --no-enable
```

Hermes Desktop の **Capabilities → Plugins** で再スキャンし、Blueline のデスクトップコンポーネントを有効にして、外観設定で Blueline を選びます。利用枠のバックエンドを使う場合は `hermes plugins enable blueline` を実行し、対象の Hermes バックエンドを再起動してください。

Python バックエンドは Hermes からアカウントの利用状況を取得します。Magpie がある場合はローカルキャッシュとループバックサービスも参照します。DeepSeek、Moonshot、SiliconFlow の残高を照会するときは、Hermes に設定済みの各 API キーを該当する事業者の公式 HTTPS エンドポイントに送信します。表示設定は Hermes のプラグインストレージに保存します。

### オプションの CLI スキン

展開したリリースまたはソースのディレクトリで実行します。

```sh
skin_dir="${HERMES_HOME:-$HOME/.hermes}/skins"
mkdir -p "$skin_dir"
cp -n skins/blueline-paper.yaml skins/blueline-ink.yaml "$skin_dir/"
```

CLI で `/skin blueline-paper` または `/skin blueline-ink` を選びます。削除するには他のデスクトップテーマと `/skin default` に切り替え、`hermes plugins remove blueline` を実行し、手動でコピーしたスキンを削除します。

## 開発

`npm ci`、`npm run build`、`npm test` の順に実行します。`npm run gate` では Git のステージ内容とビルド成果物の一致を確認し、ローカルの Hermes バリデーターも実行します。

Blueline は独立したコミュニティプロジェクトです。キャラクターは AI で生成しました。フォントの Instrument Serif は SIL Open Font License に基づいて配布されています。[素材について](src/assets/ASSETS.md) · [フォントのライセンス](src/assets/fonts/OFL.txt)
