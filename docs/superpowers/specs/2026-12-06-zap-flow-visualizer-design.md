# zap-flow-visualizer 設計ドキュメント

## 意図と背景

NIP-57 (Lightning Zaps) のプロトコルフローを、Nostr も Bitcoin/Lightning も知らない
Web エンジニアに向けて、1手順ずつ進む「動くシーケンス図」として解説する静的サイトを作る。
GitHub Pages で公開し、誰でもブラウザだけで見られるようにする。

ネタ元はユーザー作成の Gist (`zap.md`, NIP-57 完全フロー解説・実データ版) で、
実際に wss://yabu.me で観測された kind:9734 / kind:9735 の生イベントを使って
Step0〜Step10 の11段階に分解している。これを公式仕様 (NIP-57 本体の9ステップ) と
対応づけて正確性を担保する。

## ゴール

- Step0〜Step10 を1手順ずつ、送金者クライアント / ウォレットサービス(WoS) / Nostr
  リレー群 / Zap を表示するアプリの4レーンのシーケンス図として可視化する。
- 各ステップに「何が起きているか」の平易な一言解説を添える。専門用語
  (kind, lnurl, BOLT11, description_hash 等)は初出時に補足する。
- Step10 の検証失敗パターン、全体の暗号学的チェーン図もサイト内で見せる。

## 非ゴール・アンチゴール

- 実際に Zap を送受信する機能は作らない(可視化・教育用途のみ、秘密鍵は扱わない)。
- 任意の Nostr イベントを貼り付けて検証できる汎用デバッグツールにはしない。
  Gist の実データに基づく固定シナリオ1本で良い。
- Nostr/Lightning の知識を前提にした専門的な UI にしない(ターゲットは初学者)。

## Step対応表 (Gist Step ⇔ NIP-57公式ステップ)

Gist は実データを使って11段階 (Step0〜Step10) に分解しているが、これは NIP-57 本体
(Protocol flow, 9ステップ) の内容を独自の切り方で説明したものであり、対応は以下の通り。
実装者はこの対応表を一次情報として使い、Gist本文を読み直す必要はない。

| Gist Step | 概要 | NIP-57 本体ステップ |
|---|---|---|
| Step0 | 受取人の kind:0 (メタデータ/lud16) をリレーから取得 | 前提 (lud16解決の準備) |
| Step1 | LUD-16 の well-known エンドポイントへ問い合わせ (lnurl pay request) | 1 |
| Step2 | 送金者が kind:9734 (zap request) を構築・署名 (未publish) | 3 |
| Step3 | kind:9734 を JSON化・URLエンコードし、callback へ GET送信 | 4 |
| Step4 | ウォレットサービス(WoS)が kind:9734 を検証 (署名・kind・p/e/relaysタグ・amount整合・金額範囲) | 5 |
| Step5 | 検証通過後、WoS が description_hash 付き BOLT11 invoice を生成・返却 | 6 |
| Step6 | 送金者ウォレットが Lightning Network 上で invoice を決済 | 7 |
| Step7 | WoS が支払い完了を検知し、自身の鍵で kind:9735 (zap receipt) に署名 (description/bolt11タグ付き) | 8 |
| Step8 | kind:9735 を zap request の relays タグ先のリレー群へ publish | 8 |
| Step9 | 任意のNostrクライアントが kind:9735 を受信し検証 (署名・pubkey一致・description_hash一致・amount一致) | 9 |
| Step10 | 各検証が失敗した場合の意味 (署名無効/pubkey不一致/description_hash不一致/amount不一致 等) のまとめ | 9 (補足) |

## StepDefinition の型 (domain層の最低限の契約)

```ts
type Channel = 'nostr' | 'http' | 'lightning' | 'local'; // 矢印の色 = 通信の種類

interface Interaction {
  from: ActorId;           // 送り手。from === to は内部処理(self-message)
  to: ActorId;             // 受け手
  label: string;           // 矢印に添える短い文言
  channel: Channel;
}

interface StepDefinition {
  id: string;              // "step-0" 等。配列の位置 = 手順番号 (order フィールドは持たない)
  title: string;           // 例: "Zap の依頼書 (kind:9734) を作って署名"。"StepN" は UI が付ける
  interaction?: Interaction; // やり取りの無い手順 (Step10 のまとめ) では省略
  plainSummary: string;    // 初学者向けの平易な説明
  points?: string[];       // 検証項目などの箇条書き
  payload?: unknown;       // 実際のイベントJSON/リクエスト等
  termRefs?: TermId[];     // この Step で補足すべき用語辞書(terms.ts)のキー一覧
}
```

アクターは 送金者のアプリ / ウォレットサービス / Nostr リレー / Zap を表示するアプリ の4者。
Step9 の検証は送金者に限らず誰のアプリでも行うため、4者目を置いた。

用語注釈 (`terms.ts`) は `TermId` をキーとした辞書とし、`StepDefinition.termRefs` で
参照する(payloadのJSONキーとの自動紐付けは行わない。紐付けは `termRefs` を明示的に
列挙する形で十分、という方針)。

Step10 (検証失敗パターン) と全体の暗号学的チェーン図は、別タブ/別ページを作らず、
最後の Step10 に到達したときだけ、同じページ内で表示してスクロールで案内する
(「まとめ」セクションとして)。

## SequencePlayer の仕様

自動再生(タイマーでの自動進行)は持たない。ユーザーが「次へ」「前へ」ボタンを押して
1手順ずつ手動で進める。状態は `atStart` (index=0) / `inProgress` / `atEnd`
(index=最終) の3つで表現すれば足りる(「再生中/一時停止」の概念は不要)。
`goTo(index)` は 0..末尾の範囲外を渡されたら何もしない(例外を投げない)。

## デプロイ設定

- 公開URL: `https://hakkadaikon.github.io/zap-flow-visualizer/` (カスタムドメインなし)。
- Vite の `base` は `/zap-flow-visualizer/` に固定する。
- ビルド出力先はVite既定の `dist/`。
- GitHub Actions は `main` ブランチへの push をトリガーに `pnpm build` → Pages へデプロイ。

## 一次ソース

- プロトコル仕様: NIP-57 (`https://github.com/nostr-protocol/nips/blob/master/57.md`) のみ。
- 実データ・ステップ分解: ユーザー作成の Gist (zap.md)。
- 補足が必要な場合も NIP 本体 / BOLT 仕様 (`https://github.com/lightning/bolts`) /
  関連 BIP など公式ソースのみを参照する。ブログ等の二次情報源は使わない。

## 採用アプローチ

素の TypeScript + DOM (Vite テンプレート、フレームワークなし) を採用。
理由: 内容が「固定シナリオを順に見せる」だけなので状態管理の複雑度が低く、
素の TS でデザインパターンによる構成分離が十分可能。依存を絞ることで
pnpm のセキュリティ設定(audit, overrides)の効果も見えやすくなる。
比較した React + Vite 案は、アニメーションライブラリや状態管理の依存が増える分
pnpm のサプライチェーン管理の手間が増えるため不採用。

## 構成 (デザインパターンによる分離)

```
src/
  domain/
    actors.ts          # 4アクターとレーン順
    steps.ts           # Step0〜10 のデータ、まとめ(SUMMARY)、firstMentions
    terms.ts           # 専門用語の注釈辞書
  application/
    sequence-player.ts # 現在位置を持つ State machine (atStart / inProgress / atEnd, next/prev/goTo)
  ui/
    render/
      sequence-diagram.ts # ライフライン付きシーケンス図 (到達済みの手順を積み上げる)
      step-panel.ts       # 現在手順の説明・ポイント・用語・実データ
      progress-dots.ts    # 手順ドット (クリックで移動)
      summary-view.ts     # まとめ (署名とハッシュの鎖、検証失敗パターン)
    observer.ts        # SequencePlayer の変化を購読して render 関数群を呼ぶ
    controls.ts        # 前へ/次へボタンと ←/→ キー
    dom.ts             # 要素生成・必須要素取得の小さなヘルパー
  app.ts               # 組み立て (startApp)
  main.ts              # エントリポイント
```

- **テーブル駆動のデータ定義**: 各 Step は `StepDefinition` という共通の形のデータで、
  描画側は Step ごとの分岐を持たず同じ関数で処理する。振る舞いを差し替える Strategy
  ではなく、データで違いを表す。
- **State machine**: `SequencePlayer` が現在位置と状態を管理し、範囲外への移動は
  何もしない(クランプ)。
- **Observer**: `SequencePlayer` の状態変更を `ui/observer.ts` が購読し、DOM更新を
  一方向に保つ。UIコードからビジネスロジックを直接操作させない。

## 技術スタック

- Vite + TypeScript (素のDOM、フレームワークなし) + CSS
- パッケージマネージャ: pnpm
- テスト: Vitest (domain / application層をユニットテスト、ui層は最小限のDOM構造テスト)

## pnpm セキュリティ設定

- `pnpm-lock.yaml` をコミットし、CIで `--frozen-lockfile` を使う。
- `package.json` の `packageManager` で pnpm を integrity hash 付きで固定し、`engines` で Node/pnpm の下限を宣言。
- `pnpm-workspace.yaml` に集約: `engineStrict`, `autoInstallPeers: false`, `strictPeerDependencies`,
  `minimumReleaseAge` (3日), `trustPolicy: no-downgrade`, `strictDepBuilds` + 空の `onlyBuiltDependencies`。
  `overrides` は使う時点で同ファイルに追加する(書き方をコメントで残す)。
- CI と deploy の両方で `pnpm audit --audit-level=high` と `pnpm test` をゲートにする。
- GitHub Actions はすべてコミット SHA で固定し、npm の依存は正確な版に固定する。更新は Renovate (npm 3日 / Actions 7日の待機、CI 成功で自動マージ) で行う。
- workflow は既定 `contents: read`、`persist-credentials: false`。Pages/OIDC 権限は依存コードを
  実行しない deploy ジョブだけに付ける。
- GitHub Pages はレスポンスヘッダを付けられないため、CSP を build 時に meta タグで注入する。

## TDD方針

- `domain/steps.ts` のデータ整合性(Step数、アクター参照の妥当性等)をテストで保証。
- `application/sequence-player.ts` の状態遷移(境界値: 先頭/末尾での next/prev、範囲外の goTo、通知の有無)
  をテストファーストで実装。
- `ui/` 層は本物の index.html を jsdom に読み込んでテストし、HTML の id とコードのずれも検出する。行・分岐カバレッジ 100%。

## UI/UX 方針

sakurai-skill (桜井政博氏のゲーム制作原則の非公式まとめ) を雰囲気の参考にする。
特に重視する点: **手応え・導入のしやすさ**。

- 最初の数秒で「これは Lightning Zap の仕組みを順番に見せるサイトだ」と伝わる導入。
- 1ステップ進むごとに視覚的な「進んだ」フィードバック(矢印アニメーション + 進捗ドットの点灯)。
- ターゲットは Nostr/Bitcoin を知らない Web エンジニアなので、各ステップの説明は
  「〜という箱(イベント)を作って送った」のような平易な言い回しを先に出し、
  技術用語(kind:9734 等)はその後に補足として示す。

## 進行方法

1. `/loop` スキルで TDD サイクル(テスト作成→実装→検証→コミット)を機能単位
   (steps データ → sequence-player → UI各コンポーネント → 統合)ごとに自走させる。
2. ローカルで `pnpm build` / `pnpm test` が通ることを確認。
3. GitHub 上に public リポジトリ `zap-flow-visualizer` を新規作成し、push。
4. GitHub Actions で GitHub Pages へデプロイする workflow を追加し、公開を確認する。

## ビルダーへの裁量

- ステップデータの具体的な文言・用語注釈の粒度は実装者(coder)の裁量。
- アニメーションの具体的なイージング・配色は frontend-design の判断に委ねる
  (ダークモード対応は必須ではないが、やっても良い)。
- ファイル分割の細部(1ファイル1関数か等)は coder の裁量。
