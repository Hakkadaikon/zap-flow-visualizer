# zap-flow-visualizer

Nostr の Zap（NIP-57 Lightning Zaps）で何が起きているかを、動くシーケンス図で1手順ずつ見せる静的サイトです。Nostr も Bitcoin も知らない Web エンジニアを読み手に想定しています。

公開先: https://hakkadaikon.github.io/zap-flow-visualizer/

## 題材と根拠

題材は作者の [Gist](https://gist.github.com/Hakkadaikon/dbf2e2c380b2203d5d541f57df83f66e) です。wss://yabu.me で観測した実際の Zap（10 sat、Wallet of Satoshi 宛て）のイベントを、Step0〜Step10 に分けて解説しています。Step6 の Lightning での支払いは、BOLT の仕様をもとに Step6-1〜Step6-6 に分けています（どの経路を通ったかは記録に無いため、メッセージの形だけを示します）。

解説の根拠にしているのは、次の公式仕様だけです。

- [NIP-01](https://github.com/nostr-protocol/nips/blob/master/01.md)
- [NIP-57](https://github.com/nostr-protocol/nips/blob/master/57.md)
- LNURL の [LUD-06 / LUD-12 / LUD-16](https://github.com/lnurl/luds)
- [BOLT #0 / #2 / #4 / #7 / #11](https://github.com/lightning/bolts)

## 見られるもの

- 5者のレーン: 送金者のアプリ、中継ノード、ウォレットサービス、Nostr リレー、Zap を表示するアプリを左から並べています。
- 矢印の色: 通信の種類を色で分けています。種類は Nostr（リレーとの WebSocket）、HTTP（LNURL の API）、Lightning（支払い）、内部処理（通信なし）の4つです。
- 手順ごとの説明: 各手順で、平易な説明、要点、用語の解説、実際のイベントのデータを表示します。用語の解説は、その用語が最初に出た手順でだけ開いた状態にしています。
- まとめ: 最後の手順で、署名とハッシュで改ざんをどう検出するかと、検証に失敗したときに何が分かるか（検証失敗パターン）を表で示します。すべてのチェックを通っても Zap Receipt（kind:9735）は支払いの証明にならない点も扱っています（NIP-57 Appendix E）。

「次へ」「前へ」のボタンと ←/→ キーで1手順ずつ進め、進捗のドットで任意の手順へ移れます。

### 署名のしくみ（`signatures.html`）

上部のタブで、Bitcoin と Nostr が使う secp256k1 の ECDSA と Schnorr 署名を解説するページに移れます。読み手は中学2年生です。

- 1枚に1文（2行以内）と、動く図を表示します。操作は Zap のページと同じで、章の名前で章の最初へ移れます。
- 計算の例は、y² = x³ + 7 を 43 で割った余りで考えた小さな曲線（点は 30 個、G の周期は 31）を使います。図の数値は実装が計算し、テストで原稿の数値と照合しています。
- スライドの文は [docs/signatures/script.md](docs/signatures/script.md) から読み込みます。原稿には各スライドの図と出典（SEC 1 / SEC 2、BIP-340 / 341 / 66 / 146、NIP-01 / 57、FIPS 180-4）も書いています。

見た目は [unslop](https://github.com/heydamir/unslop)（Damir Sokolovsky, CC BY 4.0）の手順で整えています。アイコンは [Lucide](https://lucide.dev)、フォントは Noto Sans JP と JetBrains Mono です。

## 構成

```
src/
├── domain/        アクター・用語集・Step0〜10 のデータ（DOM に依存しない）
├── application/   sequence-player.ts（現在の手順を持つ状態機械）
├── ui/            observer.ts、controls.ts、render/（図・説明・ドット・まとめの描画）
├── app.ts         各層の組み立て
└── main.ts        起動
```

層ごとの役割と使っているパターンは次のとおりです。依存は ui → application → domain の一方向です。

- domain（テーブル駆動）: アクター、用語、手順を純粋なデータとして持ちます。手順を足したり直したりするときは、このデータを書き換えます。
- application（State machine）: `SequencePlayer` が現在の手順と状態（atStart / inProgress / atEnd）を持ちます。`next` / `prev` / `goTo` で移動し、範囲の外への移動は無視するので、端より先には進みません。手順が変わると購読者に通知します。
- ui（Observer）: `observer.ts` が Player の変化を購読し、各描画関数を呼びます。`controls.ts` はボタンとキー入力を Player の操作につなぎます。

テストは Vitest と jsdom で書いています。TDD で作成し、行と分岐のカバレッジは 100% です。

## 開発

Node 24 以上が必要です。pnpm は `package.json` の `packageManager` で 10.24.0 に固定しています。

```sh
pnpm install    # 依存のインストール
pnpm dev        # 開発サーバー
pnpm test       # テスト
pnpm coverage   # カバレッジつきのテスト
pnpm build      # 型チェックと本番ビルド（dist/）
```

## サプライチェーン対策

依存や CI を経由した攻撃を防ぐため、次の設定を入れています。

| 対策 | 設定場所 | 防ぐもの |
|---|---|---|
| pnpm のバージョンを integrity hash つきで固定 | `package.json` の `packageManager` | 改ざんされた pnpm 本体を使うこと |
| `engines` と `engineStrict` | `package.json`、`pnpm-workspace.yaml` | 想定外の Node や pnpm でのインストール |
| `minimumReleaseAge: 4320`（3日） | `pnpm-workspace.yaml` | 公開直後の乗っ取られたリリースを取り込むこと。公開から3日たっていない版は入れません |
| `trustPolicy: no-downgrade` | `pnpm-workspace.yaml` | 以前の版にあった provenance などの信頼の証拠を失った版を入れること |
| `strictDepBuilds` と空の `onlyBuiltDependencies` | `pnpm-workspace.yaml` | 依存の install スクリプトの実行。許可していないビルドスクリプトがあるとインストールが失敗します |
| `strictPeerDependencies` と `autoInstallPeers: false` | `pnpm-workspace.yaml` | peer 依存の不整合や、意図しない peer 依存の自動追加 |
| lockfile を `--frozen-lockfile` で使う | CI | lockfile と異なる版の解決 |
| `pnpm audit --audit-level=high` | CI | high 以上の既知の脆弱性を含んだままのビルドとデプロイ |
| GitHub Actions を commit SHA で固定 | ワークフロー、`renovate.json`（`helpers:pinGitHubActionDigests`） | タグの付け替えによるアクションのすり替え |
| npm の依存を正確な版に固定（`rangeStrategy: pin`） | `package.json`、`renovate.json` | 範囲指定による意図しない版の解決。中身の同一性は lockfile の integrity hash で担保します |
| Renovate で更新し、CI が通ったら自動マージ（major も含む）。公開から npm は3日、Actions は7日たった版だけを扱う | `renovate.json` | 更新の放置と、公開直後の乗っ取られたリリースの取り込み。マージは Renovate 自身が全チェックの成功を確かめてから行います（`platformAutomerge: false`） |
| ワークフローの最小権限と `persist-credentials: false` | ワークフロー | 権限やトークンの悪用。チェックアウト後に認証情報を残しません |
| build ジョブと deploy ジョブの分離 | `deploy.yml` | 依存のコードが Pages の書き込み権限や OIDC トークンに触れること。deploy ジョブはプロジェクトや依存のコードを実行しません |
| CSP を meta タグで配信 | `vite.config.ts` | 外部のスクリプトやスタイルの読み込み。GitHub Pages はレスポンスヘッダを付けられないため、ビルド時に meta タグとして埋め込みます |
