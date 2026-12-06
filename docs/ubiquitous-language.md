# ユビキタス言語（用語と訳語の対応表）

このサイトで使う用語と、その日本語の表記を1つに決めた表です。サイトの日本語はすべてこの表に合わせます。

- **用語**: サイトで使う表記です。
- **原語・出典**: 仕様での名前と、意味の根拠にした一次情報です。
- **使わない表記**: 同じものを指す別の言い方です。サイトの文言には出しません。`src/ubiquitous-language.test.ts` がこの列を読み、全手順を描画した画面に出てこないことを確かめます。

固有名詞（Nostr、Zap Request、BOLT11 など）と、仕様のフィールド名・メッセージ名（payment_hash、update_add_htlc など）は、訳さずに原語のまま書きます。実データ（「実際のデータを見る」で表示する JSON）は記録どおりに表示するので、この表の対象外です。

## 登場する人と役割

| 用語 | 原語・出典 | 意味 | 使わない表記 |
|---|---|---|---|
| 送金者 | sender / Zap sender（NIP-57） | Zap を送る人。支払う人でもある | `支払う側`, `送り主`, `送信者` |
| 受取人 | recipient（NIP-57） | Zap を受け取る Nostr のユーザー | `受け取り人`, `受信者`, `受取者` |
| 送金者のアプリ | Nostr client（NIP-01） | 送金者が使う Nostr クライアント。支払いは連携するウォレットが行うこともある | `送金者のクライアント` |
| ウォレットサービス | LNURL server / wallet（LUD-06, NIP-57） | 受取人の Lightning ウォレットを運営するサービス（この Zap では Wallet of Satoshi）。LNURL の問い合わせに答え、インボイスを発行し、Zap Receipt に署名する | `LNURL サーバー`, `支払い先のサーバー` |
| Zap を表示するアプリ | Nostr client（NIP-57 Appendix F） | Zap Receipt を受け取って検証し、表示する誰かのクライアント | `受け取ったアプリ`, `検証する側`, `表示する側` |
| Nostr クライアント | client（NIP-01） | Nostr のイベントを読み書きするアプリ。Nostr の説明の中では「クライアント」と略してよい | - |

## Nostr

| 用語 | 原語・出典 | 意味 | 使わない表記 |
|---|---|---|---|
| Nostr | Notes and Other Stuff Transmitted by Relays（nostr-protocol/nostr） | プロトコルの名前。カタカナにしない | `ノストル`, `ノスター` |
| Nostr イベント / イベント | event（NIP-01） | 署名付きの JSON 1件 | - |
| kind | kind（NIP-01） | イベントの種類を表す番号。`kind:9734` のように書く | `種別番号` |
| リレー / Nostr リレー | relay（NIP-01） | イベントを保存・配信する WebSocket サーバー | `中継サーバー` |
| 公開する | publish（NIP-01） | イベントをリレーに送って誰でも読めるようにすること | - |
| 署名 | signature, sig（NIP-01） | 秘密鍵で作る値 | `サイン` |
| 秘密鍵 / 公開鍵 | private key / public key, pubkey（NIP-01） | 署名を作る鍵と、確かめる鍵 | `プライベートキー`, `パブリックキー`, `私有鍵` |

## Zap（NIP-57）と LNURL

| 用語 | 原語・出典 | 意味 | 使わない表記 |
|---|---|---|---|
| Zap | zap（NIP-57） | Nostr の投稿や人に Lightning で少額を送る仕組み | `ザップ`, `投げ銭` |
| Zap Request | zap request, kind:9734（NIP-57） | 送金者が署名する依頼のイベント。原語のまま書く | `Zap リクエスト`, `ザップリクエスト`, `依頼書` |
| Zap Receipt | zap receipt, kind:9735（NIP-57） | ウォレットサービスが署名して公開するイベント。支払いの証明ではない | `Zap レシート`, `領収書`, `受領証` |
| Lightning Address | Lightning Address（LUD-16） | `name@domain` の形の支払い先 | `ライトニングアドレス` |
| LNURL | LNURL（LUD-06） | 支払い用のインボイスを発行してもらう問い合わせの仕様 | - |
| callback | callback（LUD-06） | インボイスの発行先の URL。原語のまま書く | `コールバック` |
| nostrPubkey | nostrPubkey（NIP-57） | ウォレットサービスが Zap Receipt の署名に使う公開鍵 | - |
| 支払い先 | payee（LUD-16, BOLT #11） | お金を受け取る相手を示す情報（Lightning Address、LNURL、ノード） | - |

## Bitcoin と Lightning

| 用語 | 原語・出典 | 意味 | 使わない表記 |
|---|---|---|---|
| Bitcoin | Bitcoin（Bitcoin Core） | ネットワークとプロトコルの名前 | - |
| ビットコイン | bitcoin（BIP） | お金としてのビットコイン | - |
| sat / ミリサトシ (msat) | satoshi / millisatoshi（BOLT #0） | 金額の単位。1 BTC = 1億 sat、1 sat = 1000 msat | `ミリサット` |
| ブロックチェーン | blockchain（Bitcoin Core） | ブロックの連なり | `ブロック・チェーン` |
| トランザクション | transaction（BIP, BOLT #0） | Bitcoin の送金の記録 | `取引` |
| Lightning Network / Lightning | Lightning Network（BOLT #0） | ブロックチェーンの外で送るためのプロトコル。略して Lightning | `ライトニング` |
| BOLT11 インボイス / インボイス | invoice（BOLT #11） | 支払いを求める文字列。初めて出すときは「BOLT11 インボイス」 | `請求書` |
| ノード | node（BOLT #0） | Lightning Network に参加するプログラム | - |
| 送金者のノード | origin node（BOLT #0） | 支払いを始めるノード。送金者のアプリか、連携するウォレットの中にある | `支払う側のノード` |
| 支払い先のノード | final node / payee node（BOLT #0, #11） | インボイスを発行し、最後に HTLC を受け取るノード（この Zap ではウォレットサービスのノード） | `受け取るノード`, `受取ノード`, `受信ノード` |
| 中継ノード | hop / intermediate node（BOLT #0, #4） | 経路の途中で支払いを次へ渡すノード | `ホップ`, `中継者` |
| チャネル | channel（BOLT #0, #2） | 2つのノードのあいだで支払いをくり返すための仕組み | `チャンネル` |
| コミットメントトランザクション | commitment transaction（BOLT #0, #2） | チャネルの残高の配分を表す、2者が署名したトランザクション | `コミットトランザクション` |
| 経路 | route（BOLT #0, #4） | 送金者のノードから支払い先のノードまでのチャネルの並び | `ルート` |
| 手数料 | fee（BOLT #7） | 中継ノードが受け取る金額 | - |
| 期限 | expiry, cltv_expiry（BOLT #2, #11） | インボイスや HTLC が有効なあいだ | `有効期限` |
| オニオン | onion_routing_packet（BOLT #4） | 経路上の各ノードへの指示を重ねて暗号化したデータ | `玉ねぎ`, `タマネギ` |
| HTLC | HTLC, Hashed Time Locked Contract（BOLT #0） | チャネルに追加する条件つきの支払い | - |
| payment_hash | payment_hash（BOLT #2, #11） | preimage の SHA256。原語のまま書く | `支払いハッシュ`, `ペイメントハッシュ` |
| preimage | payment_preimage（BOLT #0, #11） | SHA256 にかけると payment_hash になる値。原語のまま書く | `プリイメージ`, `原像` |
| description_hash | description_hash, h フィールド（BOLT #11） | インボイスに入れる、ある文字列の SHA256。原語のまま書く | - |

## 署名（署名のしくみのページ）

| 用語 | 原語・出典 | 意味 | 使わない表記 |
|---|---|---|---|
| secp256k1 | secp256k1（SEC 2） | Bitcoin と Nostr が使う楕円曲線 y² = x³ + 7 の名前。原語のまま書く | - |
| 楕円曲線 | elliptic curve（SEC 1） | y² = x³ + 7 のような式が成り立つ点の集まり | `楕円カーブ` |
| ECDSA | ECDSA（SEC 1 §4.1） | Taproot より前からある Bitcoin の署名の方式。原語のまま書く | - |
| Schnorr 署名 | Schnorr signature（BIP-340） | s = k + e × d で作る署名の方式。Schnorr は英語のまま書く | `シュノア署名`, `シュノール署名`, `シュノア` |
| 秘密の数 k | nonce, k（SEC 1, BIP-340） | 署名のたびに1回だけ使う、予想できない数 | `ナンス`, `ノンス` |
| ハッシュ | hash, SHA-256（FIPS 180-4） | どんな長さの文からも決まった大きさの数を作る計算と、その答え | `ハッシュ値関数` |
| Taproot | Taproot（BIP-341） | シュノア署名を使う送金の形式（SegWit version 1）。原語のまま書く | `タップルート` |
