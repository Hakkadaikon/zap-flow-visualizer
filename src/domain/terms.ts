export type TermId =
  | 'kind'
  | 'nostr-event'
  | 'lud16'
  | 'lnurl-pay'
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

export const TERMS: Record<TermId, Term> = {
  'nostr-event': {
    label: 'Nostr イベント',
    explanation:
      'Nostr というSNSプロトコル上でやり取りされる、1件の署名付きJSONデータ。投稿もいいねもZapも、すべて「イベント」という共通の形で表される。',
  },
  kind: {
    label: 'kind',
    explanation:
      'Nostrイベントの「種類番号」。例えば kind:1 は普通の投稿、kind:9734 はZapの依頼書、kind:9735 はZapの受領書を表す。HTTPのステータスコードのようなもの。',
  },
  lud16: {
    label: 'Lightning Address (LUD-16)',
    explanation:
      '"name@domain.com" のようなメール風の見た目で、BitcoinのLightning Networkでの支払い先を表す規格。メールアドレスと同様にdomain側の `.well-known` URLへ変換して支払い情報を取得する。',
  },
  'lnurl-pay': {
    label: 'LNURL-pay',
    explanation:
      '「このURLに問い合わせれば支払い用のインボイス(請求書)を発行してもらえる」という仕組みの規格。QRコードでよく使われるLNURLの支払い版。',
  },
  bolt11: {
    label: 'BOLT11 インボイス',
    explanation:
      'Lightning Networkでの支払いを行うための「請求書」データ。金額・宛先・支払い期限などが1つの文字列にエンコードされている。',
  },
  'description-hash': {
    label: 'description_hash',
    explanation:
      'インボイスに埋め込まれた、ある文章(ここではZap依頼イベント)のハッシュ値。後からその文章が改ざんされていないかを確認するための指紋のようなもの。',
  },
  'zap-request': {
    label: 'Zap Request (kind:9734)',
    explanation:
      '送金者が「誰に・いくら・何に対してZapを送りたいか」を書いて自分の秘密鍵で署名した依頼書。リレーには公開せず、ウォレットサービスにだけ送る。',
  },
  'zap-receipt': {
    label: 'Zap Receipt (kind:9735)',
    explanation:
      'ウォレットサービスが「支払いが完了した」ことを証明するために発行する受領書。ウォレットサービス自身の鍵で署名され、Nostrリレーに公開される。',
  },
  relay: {
    label: 'リレー',
    explanation:
      'Nostrイベントを保存・配信するサーバー。中央集権的な単一サーバーではなく、クライアントは複数のリレーに同じイベントを送って冗長化する。',
  },
  signature: {
    label: '署名 (sig)',
    explanation:
      '秘密鍵を使って「このデータは本当にこの人が作った」と証明する値。公開鍵があれば誰でも検証できるが、偽造はできない。',
  },
};
