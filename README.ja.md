# Blueline · ブルーライン

[简体中文](README.md) · [English](README.en.md) · [リリースをダウンロード](https://github.com/miffyblueboo/Blueline/releases/tag/v1.0.0-beta.1)

![Paper テーマの実画面から切り出したモデルデッキとコンパニオン](docs/media/blueline-cover.jpg)

Blueline は Hermes Desktop を漫画の原稿用紙のような画面に変えます。明るい **Paper** は細かな方眼とコバルトブルー、暗い画面には **Ink** が使えます。入力欄の横でモデルを選び、返答とともに変わるコンパニオンの表情を楽しめます。

## Paper での会話

![カメラ散歩の構図を相談する実際の会話と右側のコンパニオン](docs/media/paper-chat.jpg)

撮影のコツを尋ねた実際の会話です。質問は縁取りのある吹き出しに、返答は方眼の上に表示されます。本文の表示幅、コンパニオンの位置、動きの強さは設定で変えられます。

| モデルと推論のデッキ | 会話のコンパニオン |
| --- | --- |
| ![入力欄からモデルデッキを開閉する操作](docs/media/model-deck.gif) | ![返答中にまばたきし、表情が変わるコンパニオン](docs/media/companion.gif) |
| ＋の横にあるボタンでモデルと推論の強度を選びます。よく使う組み合わせはカートリッジに保存し、次回はワンクリックで呼び出せます。 | アバターを開くと現在の状態を確認できます。Hermes が情報を提供する会話では、ファイルの変更、コンテキストの使用量、実行中のタスクも表示します。 |

### コンテキストの内訳を見る

<img src="docs/media/context.png" width="304" alt="ツール定義、システムプロンプト、サブエージェント、メッセージ、メモリの使用量を示すカード">

カードを開くと各項目の使用量と空き容量が分かります。必要に応じて `/compact` で会話を圧縮できます。波形は入力や返信に連動し、接続先から利用枠や残高、リセット時刻が取得できればサイドバーに表示します。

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
