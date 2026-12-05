export type TermId =
  | 'zap'
  | 'kind'
  | 'nostr-event'
  | 'lud16'
  | 'lnurl-pay'
  | 'msat'
  | 'bolt11'
  | 'description-hash'
  | 'zap-request'
  | 'zap-receipt'
  | 'relay'
  | 'signature';

export interface Term {
  label: string;
  explanation: string;
}

// Sources: NIP-01 / NIP-57 (nostr-protocol/nips), LUD-06 / LUD-16 (lnurl/luds), BOLT11 (lightning/bolts).
export const TERMS: Record<TermId, Term> = {
  zap: {
    label: 'Zap',
    explanation:
      'Nostr 上の投稿や人に、ビットコインの Lightning Network で少額を送る「投げ銭」。送った記録が Nostr に残り、みんなのタイムラインに表示される。',
  },
  'nostr-event': {
    label: 'Nostr イベント',
    explanation:
      'Nostr というSNSプロトコルでやり取りされる、署名付きの JSON 1件。投稿もプロフィールも Zap の記録も、すべて「イベント」という共通の形で表される。',
  },
  kind: {
    label: 'kind',
    explanation:
      'イベントの種類を表す番号。HTTP の Content-Type のように、中身が何かを示す。kind:0 はプロフィール、kind:9734 は Zap の依頼書、kind:9735 は Zap の受領書。',
  },
  relay: {
    label: 'リレー',
    explanation:
      'Nostr イベントを保存・配信する WebSocket サーバー。単一の中央サーバーはなく、アプリは複数のリレーに同じイベントを送ったり、そこから読んだりする。',
  },
  signature: {
    label: '署名 (sig)',
    explanation:
      '秘密鍵で作る値で、「このデータはこの公開鍵の持ち主が作り、その後書き換えられていない」ことを誰でも確かめられる。秘密鍵がないと作れない。',
  },
  lud16: {
    label: 'Lightning Address (LUD-16)',
    explanation:
      '"name@domain" という形の支払い先。見た目はメールアドレスに似ているが仕組みは別物で、https://domain/.well-known/lnurlp/name という URL に変換して問い合わせる。古い形式として LNURL 文字列そのものを書く lud06 もある。',
  },
  'lnurl-pay': {
    label: 'LNURL-pay (LUD-06)',
    explanation:
      '「この URL に問い合わせると、支払い用の請求書を発行してもらえる」という取り決め。最初の問い合わせで、請求書の発行先 (callback) や送れる金額の範囲が返ってくる。',
  },
  msat: {
    label: 'ミリサトシ (msat)',
    explanation:
      'sat (satoshi、ビットコインの最小単位。1 BTC = 1億 sat) の 1/1000。NIP-57 や LNURL の金額はこの単位で書く。10000 msat = 10 sat。',
  },
  bolt11: {
    label: 'BOLT11 インボイス',
    explanation:
      'Lightning Network の「請求書」。金額・支払い先・期限などを1つの文字列に詰めたもの。"lnbc100n..." の 100n は 100 ナノ BTC = 10 sat を表す。',
  },
  'description-hash': {
    label: 'description_hash',
    explanation:
      '請求書に埋め込む、ある文字列の SHA256 ハッシュ。Zap では依頼書 (kind:9734) の JSON 文字列そのもののハッシュになる。1文字でも違えば値が変わるので、後から依頼書の差し替えを見抜ける。',
  },
  'zap-request': {
    label: '依頼書 = Zap Request (kind:9734)',
    explanation:
      '送金者が「誰に・いくら・どの投稿に」を書いて自分の秘密鍵で署名した依頼書。リレーには公開せず、受取人のウォレットサービスにだけ送る。',
  },
  'zap-receipt': {
    label: '受領書 = Zap Receipt (kind:9735)',
    explanation:
      '受取人のウォレットサービスが「支払われた」と記録して自分の鍵で署名し、リレーに公開するイベント。支払いの証明ではない。分かるのは、そのサービスが支払われたと主張していることだけで、信じるかどうかはサービスへの信頼次第 (NIP-57 Appendix E)。',
  },
};
