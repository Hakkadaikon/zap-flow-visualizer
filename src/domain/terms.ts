export type TermId =
  | 'zap'
  | 'kind'
  | 'nostr-event'
  | 'lud16'
  | 'lnurl-pay'
  | 'msat'
  | 'lightning'
  | 'bolt11'
  | 'channel'
  | 'onion'
  | 'htlc'
  | 'preimage'
  | 'description-hash'
  | 'zap-request'
  | 'zap-receipt'
  | 'relay'
  | 'signature';

export interface Term {
  label: string;
  explanation: string;
}

// Sources: NIP-01 / NIP-57 (nostr-protocol/nips), LUD-06 / LUD-16 (lnurl/luds), BOLT #0 / #2 / #4 / #7 / #11 (lightning/bolts).
export const TERMS: Record<TermId, Term> = {
  zap: {
    label: 'Zap',
    explanation:
      'Nostr 上の投稿や人に、ビットコインの Lightning Network で少額を送る仕組み。送った記録は Nostr に残る。それをタイムラインに表示するかどうかは、各 Nostr クライアント次第。',
  },
  'nostr-event': {
    label: 'Nostr イベント',
    explanation:
      'Nostr (Notes and Other Stuff Transmitted by Relays) は、クライアントとリレーのあいだで送るメッセージを決めたプロトコル。そこでやり取りされる、署名付きの JSON 1件をイベントと呼ぶ。投稿もプロフィールも Zap の記録も、すべて「イベント」という共通の形で表される。',
  },
  kind: {
    label: 'kind',
    explanation:
      'イベントの種類を表す番号で、中身が何かを示す。kind:0 はプロフィール、kind:9734 は Zap Request、kind:9735 は Zap Receipt。',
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
      '"name@domain" という形の支払い先。見た目はメールアドレスに似ているが仕組みは別物で、https://domain/.well-known/lnurlp/name という URL に変換して問い合わせる。プロフィールには、LNURL 文字列をそのまま書く lud06 もある。',
  },
  'lnurl-pay': {
    label: 'LNURL-pay (LUD-06)',
    explanation:
      '「この URL に問い合わせると、支払い用のインボイスを発行してもらえる」という仕様。最初の問い合わせで、インボイスの発行先 (callback) や送れる金額の範囲が返ってくる。',
  },
  msat: {
    label: 'ミリサトシ (msat)',
    explanation:
      'sat (satoshi) の 1/1000。sat はビットコインの金額の最小単位 (1 BTC = 1億 sat) で、Lightning ではさらに細かい msat を使う。NIP-57 や LNURL の金額は msat で書く。10000 msat = 10 sat。',
  },
  lightning: {
    label: 'Lightning Network',
    explanation:
      'ビットコインの支払いを、1回ごとにブロックチェーンへ記録せずに素早く行うための仕組み。仕様は BOLT (Basis of Lightning Technology) で決められている。',
  },
  channel: {
    label: 'チャネル',
    explanation:
      '2つの Lightning ノードのあいだで、支払いをくり返すための仕組み。2者で管理するビットコインをブロックチェーンに1回記録しておき、その後は、配分を変えた新しいコミットメントトランザクション (commitment transaction) に2者で署名し、古いコミットメントトランザクションを無効にして支払う。更新のたびにはブロックチェーンへ記録しない (BOLT #0, #2)。',
  },
  onion: {
    label: 'オニオン (onion_routing_packet)',
    explanation:
      '経路上の各ノードへの指示 (次に使うチャネル、渡す金額、期限) を、ノードごとの鍵で重ねて暗号化した 1366 バイトのデータ。各ノードは自分宛ての部分だけを復号できる。中継ノードに分かるのは前後のノードだけで、経路のほかのノードや、経路の長さ、自分が何番目かは分からない (BOLT #4)。',
  },
  htlc: {
    label: 'HTLC',
    explanation:
      'Hashed Time Locked Contract。チャネルでつながった2者のあいだの条件つきの支払い。受け取る側は、自分の署名と、payment_hash の元になった preimage を示せば受け取れる。期限 (cltv_expiry) を過ぎると、送った側が取り戻せる (BOLT #0, #2)。',
  },
  preimage: {
    label: 'preimage (payment_preimage)',
    explanation:
      'SHA256 にかけると payment_hash になる 32 バイトの値。最初は、インボイスを発行した Lightning ノード (この Zap ではウォレットサービス) だけが知っている。支払いが済むと支払った側に届き、署名つきのインボイスと組にして、支払いが済んだ証拠になる (BOLT #0, #11)。',
  },
  bolt11: {
    label: 'BOLT11 インボイス',
    explanation:
      'Lightning Network で支払いを求めるための文字列。金額・支払い先・期限などを1つの文字列にまとめてある。"lnbc100n..." の 100n は 100 ナノ BTC = 10 sat を表す。',
  },
  'description-hash': {
    label: 'description_hash',
    explanation:
      'BOLT11 インボイスに埋め込む、ある文字列の SHA256 ハッシュ。Zap では Zap Request (kind:9734) の JSON 文字列そのもののハッシュになる。1文字でも違えば値が変わるので、後から Zap Request が差し替えられたことを検出できる。',
  },
  'zap-request': {
    label: 'Zap Request (kind:9734)',
    explanation:
      '送金者が「誰に・いくら・どの投稿に」を書いて自分の秘密鍵で署名した Nostr イベント。イベントとしてはリレーに公開せず、受取人のウォレットサービスにだけ送る。ただし中身は、Zap Receipt の description タグに入って公開される。',
  },
  'zap-receipt': {
    label: 'Zap Receipt (kind:9735)',
    explanation:
      '受取人のウォレットサービスが「支払われた」と記録して自分の秘密鍵で署名し、リレーに公開するイベント。支払いの証明ではない。分かるのは、そのサービスが支払われたと主張していることだけで、信じるかどうかはサービスへの信頼次第 (NIP-57 Appendix E)。',
  },
};
