import type { ActorId } from './actors';
import type { TermId } from './terms';

export interface StepDefinition {
  id: string;
  order: number;
  title: string;
  actorFrom: ActorId | 'system';
  actorTo: ActorId | 'system';
  plainSummary: string;
  payload?: unknown;
  termRefs?: TermId[];
}

export interface VerificationFailureRow {
  check: string;
  meaning: string;
}

export interface SummaryData {
  verificationFailures: VerificationFailureRow[];
  chainDiagramSteps: string[];
}

const SAMPLE_ZAP_REQUEST = {
  id: '9b7d15a8021876beb3a3882faf940b8425ea6bae2d88ca966a86cd6e6704fe3c',
  pubkey: 'f11e91c5bf486fbcb930d82811d026b113a5cfb77bc8ab91439a7b8759a0b04a',
  created_at: 1777436708,
  kind: 9734,
  tags: [
    ['p', '101b30ee88c27a13de68bf7c8c06368ea3e3e837641595c18675677d18a46a45'],
    ['amount', '10000'],
    ['e', 'ba071c6f0167580f62aef79d7cdb626f696fc910d81bcc4c3d961911c279c0a4'],
    [
      'relays',
      'wss://nostrja-kari.heguro.com',
      'wss://nrelay-jp.c-stellar.net',
      'wss://relay.snort.social',
      'wss://nos.lol',
      'wss://relay.damus.io',
    ],
  ],
  content: 'Great post 👍',
  sig: 'a81fcb6688fa32d69aa0d74303e0c105a01e0865d4fff1746aa5e44d3a7fe52824ec697f7757c5db7394e510c4dcf8aafff5a77...',
};

const SAMPLE_CALLBACK_REQUEST = {
  method: 'GET',
  url: 'https://livingroomofsatoshi.com/api/v1/lnurl/payreq/353f578e-8a2a-4fd5-a097-c67946c1ab90',
  query: {
    amount: '10000',
    nostr: '(URLエンコードされた kind:9734 のJSON文字列)',
    comment: 'Great post 👍',
  },
};

const SAMPLE_INVOICE_RESPONSE = {
  pr: 'lnbc100n1p5lrzp9pp5r95takpy0z38g78h9vcekf7ahzj9aada6rkjh4afakmcxngs7hfqhp5k5cltmcjthe6jp5ngx6x9cngg7446atcxzg0gd6v7p27symdlfrqcqzzsxqyz5vqsp5lzfe8rcst33d4eg6upa2prpuedtnrpheevmx3zvppjzhcx8fadus9qxpqysgq0yu9wvqfkqwpmzxtg08v2jjl0nlc0mn80nnf5thmu8673pglfsnqprwg9zngd8r9mdmak79ruqk22aj7n3cskduyredqczm6k6tfj8cqkg9r5r',
  routes: [],
};

const SAMPLE_ZAP_RECEIPT = {
  id: '0aa1eb3f7c71ba95fb05992156ae5ad9c439581ee929d33fad0c33e615bed03c',
  pubkey: 'be1d89794bf92de5dd64c1e60f6a2c70c140abac9932418fee30c5c637fe9479',
  created_at: 1777436713,
  kind: 9735,
  content: '',
  tags: [
    ['p', '101b30ee88c27a13de68bf7c8c06368ea3e3e837641595c18675677d18a46a45'],
    ['e', 'ba071c6f0167580f62aef79d7cdb626f696fc910d81bcc4c3d961911c279c0a4'],
    ['bolt11', SAMPLE_INVOICE_RESPONSE.pr],
    ['description', '(kind:9734 のJSON文字列そのまま)'],
  ],
};

export const STEPS: StepDefinition[] = [
  {
    id: 'step-0',
    order: 0,
    title: 'Step0: 受取人プロフィールの取得',
    actorFrom: 'relays',
    actorTo: 'sender',
    plainSummary:
      'まず送金者のクライアントが、Zapを送りたい相手のプロフィール情報をNostrのリレーから取ってくる。ここに「どこに支払えばいいか」を示すLightning Addressが書かれている。',
    termRefs: ['nostr-event', 'kind', 'relay', 'lud16'],
  },
  {
    id: 'step-1',
    order: 1,
    title: 'Step1: LUD-16 エンドポイントへの問い合わせ',
    actorFrom: 'sender',
    actorTo: 'wos',
    plainSummary:
      'Lightning Address (例: user@wallet.example) を、決まった形式のURLに変換して問い合わせる。相手がNostrのZapに対応しているか、送れる金額の上限・下限はいくつかを教えてもらう。',
    payload: {
      from: 'hakkadaikon@walletofsatoshi.com',
      to: 'https://walletofsatoshi.com/.well-known/lnurlp/hakkadaikon',
    },
    termRefs: ['lud16', 'lnurl-pay'],
  },
  {
    id: 'step-2',
    order: 2,
    title: 'Step2: Zap Request (kind:9734) の作成',
    actorFrom: 'sender',
    actorTo: 'sender',
    plainSummary:
      '送金者のクライアントが「誰に・いくら・どの投稿に対してZapしたいか」を書いた依頼書を作り、自分の秘密鍵で署名する。この時点ではまだどこにも送っていない。',
    payload: SAMPLE_ZAP_REQUEST,
    termRefs: ['zap-request', 'kind', 'signature'],
  },
  {
    id: 'step-3',
    order: 3,
    title: 'Step3: callback への kind:9734 送信',
    actorFrom: 'sender',
    actorTo: 'wos',
    plainSummary:
      '作った依頼書をJSON文字列にしてURLに埋め込み、Step1で教えてもらった問い合わせ先(callback URL)にGETリクエストとして送る。',
    payload: SAMPLE_CALLBACK_REQUEST,
    termRefs: ['zap-request', 'lnurl-pay'],
  },
  {
    id: 'step-4',
    order: 4,
    title: 'Step4: ウォレットサービスによる kind:9734 の検証',
    actorFrom: 'wos',
    actorTo: 'wos',
    plainSummary:
      'ウォレットサービスのサーバーが、届いた依頼書を厳しくチェックする。署名は本物か、金額は妥当か、宛先は自分のユーザーか、といった項目をひとつずつ確認する。どれか1つでも失敗すれば、そこで処理は止まる。',
    payload: {
      checks: [
        '署名が送金者のpubkeyに対して有効か',
        'kindが9734であるか',
        'pタグが自サービスのユーザーを指しているか',
        'eタグが0個または1個であるか',
        'relaysタグに1つ以上のURLがあるか',
        'amountタグとクエリパラメータのamountが一致するか',
        '金額がminSendable〜maxSendableの範囲内か',
      ],
    },
    termRefs: ['zap-request', 'signature', 'kind'],
  },
  {
    id: 'step-5',
    order: 5,
    title: 'Step5: BOLT11 インボイスの生成・返却',
    actorFrom: 'wos',
    actorTo: 'sender',
    plainSummary:
      '検証に通ったら、ウォレットサービスが支払い用の「請求書」を発行して送金者に返す。この請求書には、Step2の依頼書の内容から作ったハッシュ値(指紋)が埋め込まれていて、後から改ざんを検出できるようになっている。',
    payload: SAMPLE_INVOICE_RESPONSE,
    termRefs: ['bolt11', 'description-hash'],
  },
  {
    id: 'step-6',
    order: 6,
    title: 'Step6: Lightning Network 経由の支払い実行',
    actorFrom: 'sender',
    actorTo: 'wos',
    plainSummary:
      '送金者が自分のウォレットを使って、受け取った請求書(BOLT11インボイス)をLightning Network上で実際に支払う。これはBitcoinのLightning Networkの決済処理そのもので、Nostrとは別の仕組み。',
    termRefs: ['bolt11'],
  },
  {
    id: 'step-7',
    order: 7,
    title: 'Step7: Zap Receipt (kind:9735) の作成',
    actorFrom: 'wos',
    actorTo: 'wos',
    plainSummary:
      'ウォレットサービスが支払いの完了を検知し、「確かに支払われました」という受領書を作る。この受領書には請求書の文字列と、元の依頼書の中身がそのままコピーされ、ウォレットサービス自身の鍵で署名される。',
    payload: SAMPLE_ZAP_RECEIPT,
    termRefs: ['zap-receipt', 'kind', 'signature'],
  },
  {
    id: 'step-8',
    order: 8,
    title: 'Step8: Zap Receipt のリレーへの公開',
    actorFrom: 'wos',
    actorTo: 'relays',
    plainSummary:
      '出来上がった受領書を、Step2の依頼書に書かれていたリレーの一覧に向けて公開する。これで誰でも「このZapは実行された」と確認できるようになる。',
    termRefs: ['zap-receipt', 'relay'],
  },
  {
    id: 'step-9',
    order: 9,
    title: 'Step9: クライアントによる Zap Receipt の検証',
    actorFrom: 'relays',
    actorTo: 'sender',
    plainSummary:
      '他のNostrクライアントがリレーから受領書を受け取ったとき、それが本物かどうかを検証する。署名、発行者、ハッシュ値、金額がすべて一致していれば、画面に「Zapされました」と安心して表示できる。',
    termRefs: ['zap-receipt', 'description-hash', 'signature'],
  },
  {
    id: 'step-10',
    order: 10,
    title: 'Step10: 検証失敗パターンのまとめ',
    actorFrom: 'system',
    actorTo: 'system',
    plainSummary:
      'もし検証のどこかが失敗したら、それぞれ何を意味するのかを整理する。これを知っておくと、Zapが偽物かどうかをどう見分ければいいかが分かる。',
    termRefs: ['signature', 'description-hash'],
  },
];

export const SUMMARY: SummaryData = {
  verificationFailures: [
    {
      check: 'kind:9735 署名無効',
      meaning: 'イベント自体の改竄。リレーまたは中間者による攻撃の可能性がある。',
    },
    {
      check: 'pubkey ≠ nostrPubkey',
      meaning: '正規でないサービスが発行した偽のZap Receipt。',
    },
    {
      check: 'kind:9734 署名無効',
      meaning: '送金者の偽装、またはdescriptionタグの書き換え。',
    },
    {
      check: 'description_hash 不一致',
      meaning: 'kind:9734 の内容改竄。金額・受取人・コメントが書き換えられている。',
    },
    {
      check: 'amount 不一致',
      meaning: 'インボイス金額とZap Requestの金額の不整合。部分的な改竄の可能性がある。',
    },
  ],
  chainDiagramSteps: [
    'kind:9734 (Zap Request) を送金者の秘密鍵で署名',
    'kind:9734 全体のSHA256ハッシュを BOLT11 の description_hash に埋め込む',
    'kind:9734 の内容をそのまま kind:9735 の description タグにコピー',
    'kind:9735 (Zap Receipt) をウォレットサービスの秘密鍵で署名',
    '検証時に description タグのSHA256と description_hash を照合し、改竄がないことを確認',
  ],
};
