import type { ActorId } from './actors';
import type { TermId } from './terms';

// nostr: relay WebSocket / http: LNURL HTTP API / lightning: Lightning Network payment / local: no network.
export type Channel = 'nostr' | 'http' | 'lightning' | 'local';

export interface Interaction {
  from: ActorId;
  to: ActorId;
  label: string;
  channel: Channel;
}

export interface StepDefinition {
  id: string;
  title: string;
  // Absent for a step with no message exchange; from === to means internal processing.
  interaction?: Interaction;
  plainSummary: string;
  points?: string[];
  payload?: unknown;
  termRefs?: TermId[];
}

export interface VerificationFailureRow {
  check: string;
  basis: string;
  meaning: string;
}

export interface SummaryData {
  chainDiagramSteps: string[];
  verificationFailures: VerificationFailureRow[];
  caveat: string;
}

// Real events observed on wss://yabu.me (from the source Gist). Long hex values are kept as-is.
const RECIPIENT_PUBKEY = '101b30ee88c27a13de68bf7c8c06368ea3e3e837641595c18675677d18a46a45';
const TARGET_EVENT_ID = 'ba071c6f0167580f62aef79d7cdb626f696fc910d81bcc4c3d961911c279c0a4';
const WOS_NOSTR_PUBKEY = 'be1d89794bf92de5dd64c1e60f6a2c70c140abac9932418fee30c5c637fe9479';
const CALLBACK = 'https://livingroomofsatoshi.com/api/v1/lnurl/payreq/353f578e-8a2a-4fd5-a097-c67946c1ab90';
// payment_hash (p) decoded from BOLT11 below; it is the same on every HTLC of the payment.
const PAYMENT_HASH = '1968bed82478a27478f72b319b27ddb8a45ef5bdd0ed2bd7a9edb7834d10f5d2';
const BOLT11 =
  'lnbc100n1p5lrzp9pp5r95takpy0z38g78h9vcekf7ahzj9aada6rkjh4afakmcxngs7hfqhp5k5cltmcjthe6jp5ngx6x9cngg7446atcxzg0gd6v7p27symdlfrqcqzzsxqyz5vqsp5lzfe8rcst33d4eg6upa2prpuedtnrpheevmx3zvppjzhcx8fadus9qxpqysgq0yu9wvqfkqwpmzxtg08v2jjl0nlc0mn80nnf5thmu8673pglfsnqprwg9zngd8r9mdmak79ruqk22aj7n3cskduyredqczm6k6tfj8cqkg9r5r';

const ZAP_REQUEST = {
  id: '9b7d15a8021876beb3a3882faf940b8425ea6bae2d88ca966a86cd6e6704fe3c',
  pubkey: 'f11e91c5bf486fbcb930d82811d026b113a5cfb77bc8ab91439a7b8759a0b04a',
  created_at: 1777436708,
  kind: 9734,
  tags: [
    ['p', RECIPIENT_PUBKEY],
    ['amount', '10000'],
    ['e', TARGET_EVENT_ID],
    [
      'relays',
      'wss://nostrja-kari.heguro.com',
      'wss://nrelay-jp.c-stellar.net',
      'wss://relay.snort.social',
      'wss://nos.lol',
      'wss://r.bitcoinhold.net',
      'wss://relay.damus.io',
      'wss://relay-jp.nostr.wirednet.jp',
      'wss://relay.nostr.band',
      'wss://r.kojira.io',
    ],
  ],
  content: 'Great post 👍',
  sig: 'a81fcb6688fa32d69aa0d74303e0c105a01e0865d4fff1746aa5e44d3a7fe52824ec697f7757c5db7394e510c4dcf8aafff5a77…(省略)',
};

export const STEPS: StepDefinition[] = [
  {
    id: 'step-0',
    title: '受取人のプロフィールを取得',
    interaction: { from: 'relays', to: 'sender', label: 'プロフィール (kind:0) を受け取る', channel: 'nostr' },
    plainSummary:
      'Zap を送りたい相手のプロフィールを、送金者のアプリがリレーから読み込む。プロフィールには支払い先 (lud16 の Lightning Address か、lud06 の LNURL) が書いてある。アプリは、lud16 (か lud06) があるときに Zap ボタンを出せる。',
    points: ['kind:0 の content (JSON 文字列) をパースする', 'lud16 か lud06 を取り出す。どちらも無ければ、プロフィール経由では Zap できない'],
    payload: { kind: 0, pubkey: RECIPIENT_PUBKEY, content: { lud16: 'hakkadaikon@walletofsatoshi.com', '…': '(名前などは省略)' } },
    termRefs: ['zap', 'relay', 'lud16'],
  },
  {
    id: 'step-1',
    title: '支払い先のサーバーに問い合わせ',
    interaction: { from: 'sender', to: 'wos', label: 'GET /.well-known/lnurlp/…', channel: 'http' },
    plainSummary:
      'Lightning Address を決まった形の URL に変換して、受取人のウォレットサービスに問い合わせる。返事で、Zap (Nostr 連携) に対応しているか、インボイスの発行先 (callback)、送れる金額の範囲が分かる。返ってきた nostrPubkey は、あとで Zap Receipt が本物か確かめるために保存しておく。',
    points: [
      'allowsNostr: true → Zap に対応している',
      'nostrPubkey → Zap Receipt (kind:9735) に署名するはずの公開鍵。Step9 で照合する',
      'minSendable 1000 msat (= 1 sat) 〜 maxSendable 100000000000 msat (= 1億 sat = 1 BTC)',
      'callback → 次に Zap Request を送る URL',
    ],
    payload: {
      request: 'GET https://walletofsatoshi.com/.well-known/lnurlp/hakkadaikon',
      response: {
        callback: CALLBACK,
        maxSendable: 100000000000,
        minSendable: 1000,
        metadata:
          '[["text/plain","Pay to Wallet of Satoshi user: hakkadaikon"],["text/identifier","hakkadaikon@walletofsatoshi.com"]]',
        commentAllowed: 255,
        tag: 'payRequest',
        allowsNostr: true,
        nostrPubkey: WOS_NOSTR_PUBKEY,
      },
    },
    termRefs: ['lud16', 'lnurl-pay', 'msat'],
  },
  {
    id: 'step-2',
    title: 'Zap Request (kind:9734) を作って署名',
    interaction: { from: 'sender', to: 'sender', label: 'Zap Request を作り、秘密鍵で署名', channel: 'local' },
    plainSummary:
      '送金者のアプリが「誰に (p)・いくら (amount)・どの投稿に (e)・Zap Receipt をどのリレーに出してほしいか (relays)」を書いた Zap Request を作り、送金者の秘密鍵で署名する。amount の "10000" はミリサトシなので 10 sat。コメントは content に入る。Zap Request はイベントとしてはリレーに公開しない。ただし中身は、あとで Zap Receipt の description タグに入って公開される。',
    payload: ZAP_REQUEST,
    termRefs: ['zap-request', 'nostr-event', 'kind', 'msat', 'signature'],
  },
  {
    id: 'step-3',
    title: 'Zap Request を callback に送る',
    interaction: { from: 'sender', to: 'wos', label: 'GET callback?amount=…&nostr=…', channel: 'http' },
    plainSummary:
      'Zap Request を JSON 文字列にして URL エンコードし、Step1 で受け取った callback に GET で送る。ただの Web API 呼び出しで、Nostr のリレーは通らない。',
    points: [
      'amount: Zap Request の amount タグと同じ値 (msat)',
      'nostr: Zap Request の JSON 文字列を URL エンコードしたもの',
      'lnurl: 受取人の LNURL を入れるクエリパラメータ (NIP-57 Appendix B)。今回記録されたリクエストには無い',
      'comment: LNURL 側のコメント欄 (LUD-12)。NIP-57 のコメントは Zap Request の content にある',
    ],
    payload: {
      method: 'GET',
      url: CALLBACK,
      query: { amount: '10000', nostr: '%7B%22id%22%3A%229b7d15a8…(Zap Request の JSON を URL エンコード)', comment: 'Great post 👍' },
    },
    termRefs: ['zap-request'],
  },
  {
    id: 'step-4',
    title: 'ウォレットサービスが Zap Request を検証',
    interaction: { from: 'wos', to: 'wos', label: 'Zap Request をチェック', channel: 'local' },
    plainSummary:
      'ウォレットサービスのサーバーが、届いた Zap Request を項目ごとに確かめる。MUST の項目がひとつでも通らなければ、インボイスは発行しない。そのときはエラーを返すのが自然な実装。',
    points: [
      '署名が正しい (MUST)',
      'タグがある (MUST)',
      'p タグ (受取人) がちょうど 1 個 (MUST)',
      'e タグ (対象の投稿) が 0 個か 1 個 (MUST)',
      'relays タグがある (SHOULD)',
      'amount タグがあれば、クエリの amount と同じ (MUST)',
      'a タグ (書き換えできる種類のイベントを指す参照) があれば、その書式が正しい (MUST)',
      'P タグ (送金者) は 0 個か 1 個 (MUST)',
      '金額が minSendable 〜 maxSendable の範囲内 (LNURL 側のルール、LUD-06)',
    ],
    termRefs: ['signature'],
  },
  {
    id: 'step-5',
    title: 'BOLT11 インボイスを発行して返す',
    interaction: { from: 'wos', to: 'sender', label: '{ pr: "lnbc100n…" }', channel: 'http' },
    plainSummary:
      '検証を通ったので、ウォレットサービスが Lightning の BOLT11 インボイスを発行して返す。インボイスの description_hash には、受け取った Zap Request の JSON 文字列そのものの SHA256 が入る。改行や順番を整え直すとハッシュが変わってしまうので、文字列のまま扱うのがポイント。',
    payload: { pr: BOLT11, routes: [] },
    termRefs: ['bolt11', 'description-hash'],
  },
  {
    id: 'step-6-1',
    title: 'インボイスの中身を読み取る',
    interaction: { from: 'sender', to: 'sender', label: 'BOLT11 インボイスを読み取る', channel: 'local' },
    plainSummary:
      'ここから Step6-6 までが、Lightning Network での支払い。支払いは送金者のアプリか、アプリと連携するウォレットが行う。まず Step5 で受け取ったインボイスを読み取る。インボイスには金額、payment_hash、期限などが入っている。このインボイスには受け取るノードの公開鍵 (n フィールド) が書かれていないので、インボイスの署名から公開鍵を計算して求める。',
    points: [
      '金額: lnbc100n の 100n は 100 × 0.000000001 BTC = 10 sat',
      'p (payment_hash): この値の元になった preimage を手に入れることが、支払いが済んだ証拠になる',
      'h (description_hash): Zap Request の JSON 文字列の SHA256 (Step5)',
      's (payment_secret): 中継ノードが受取人を探る行為 (probing) を防ぐための値',
      'x (期限): 86400 秒 = 24 時間。期限を過ぎたら支払いを試みない (SHOULD NOT)',
      'c (min_final_cltv_expiry_delta): 80。最後の HTLC の期限を、少なくとも何ブロック先にするか',
    ],
    payload: {
      amount: '100n (10 sat)',
      timestamp: 1777436709,
      p: PAYMENT_HASH,
      h: 'b531f5ef125df3a9069341b462e26847ab5d75783090f4374cf055e8136dfa46',
      s: 'f893938f105c62dae51ae07aa08c3ccb573186f9cb366889810c857c18e9eb79',
      x: 86400,
      c: 80,
    },
    termRefs: ['lightning', 'bolt11', 'preimage'],
  },
  {
    id: 'step-6-2',
    title: '経路を選び、オニオンを作る',
    interaction: { from: 'sender', to: 'sender', label: '経路を選び、オニオンを作る', channel: 'local' },
    plainSummary:
      'Lightning のノードは、ほかのノードが公開するチャネルの情報 (channel_announcement と channel_update) を受け取り、どのノードとどのノードのあいだにチャネルがあるかを記録している。支払う側はこの記録をもとに、受け取るノードまでチャネルを順に経由する経路を選ぶ。次に、経路上の各ノードへの指示 (次に使うチャネル、金額、期限) を暗号化して、1つのオニオンにまとめる。',
    points: [
      '中継ノードが受け取りを期待する手数料の最低額は、そのノードが channel_update で公開した fee_base_msat と fee_proportional_millionths で決まる',
      '最初に送る金額は、受取人に届ける 10 sat に経路上の手数料を足した額になる',
      'この Zap が実際にどの経路を通ったかは、記録されたデータには含まれていない',
    ],
    termRefs: ['channel', 'onion'],
  },
  {
    id: 'step-6-3',
    title: 'チャネルの相手のノードに HTLC を送る',
    interaction: { from: 'sender', to: 'hops', label: 'update_add_htlc (10 sat + 手数料)', channel: 'lightning' },
    plainSummary:
      '支払う側のノードは、チャネルを持っている相手のノードに update_add_htlc を送る。このメッセージは、「payment_hash の元になった preimage を期限までに示せば、この金額を受け取れる」という条件つきの支払い (HTLC) をチャネルに追加する。続けて2者が commitment_signed で HTLC を含む新しいコミットメントトランザクションに署名し、revoke_and_ack で古いコミットメントトランザクションを取り消す。HTLC は残高とは別の出力としてコミットメントトランザクションに入る。',
    points: [
      'amount_msat: 受取人に届ける 10000 msat に、経路上の手数料を足した値',
      'payment_hash: インボイスの p と同じ値。経路上のどのチャネルでも同じ値を使う',
      'cltv_expiry: この HTLC の期限 (ブロックの高さ)',
      'onion_routing_packet: Step6-2 で作った 1366 バイトのオニオン',
    ],
    payload: {
      type: 'update_add_htlc',
      channel_id: '…',
      id: '…',
      amount_msat: '10000 + 経路上の手数料',
      payment_hash: PAYMENT_HASH,
      cltv_expiry: '…',
      onion_routing_packet: '(1366 バイト)',
    },
    termRefs: ['htlc'],
  },
  {
    id: 'step-6-4',
    title: '中継ノードが HTLC を次へ渡す',
    interaction: { from: 'hops', to: 'wos', label: 'update_add_htlc (10 sat)', channel: 'lightning' },
    plainSummary:
      '中継ノードは、オニオンの自分宛ての部分を復号して、次に渡す相手と金額を知る。受け取った HTLC が取り消せない状態 (2者がこの HTLC を含むコミットメントトランザクションに署名し、古いものを取り消し済み) になってから、次のノードに新しい HTLC を送る。送る金額は受け取った金額より少なく、その差が中継ノードの手数料になる。中継ノードに分かるのは前後のノードだけで、経路のほかのノードや経路の長さは分からない。',
    points: [
      '受け取った HTLC が取り消せない状態 (irrevocably committed) になるまで、次の HTLC を送ってはいけない (MUST NOT)',
      '中継ノードは 0 台のこともあれば、何台も続くこともある。図ではまとめて1つのレーンにしている',
      '次に送る HTLC の期限 (cltv_expiry) は、受け取った HTLC の期限より早くする',
      '図は 1 本の HTLC でちょうど 10 sat を届ける場合の例。このインボイスは basic_mpp に対応しているので、複数の HTLC に分けて払うこともできる',
    ],
    payload: {
      type: 'update_add_htlc',
      channel_id: '…',
      id: '…',
      amount_msat: 10000,
      payment_hash: PAYMENT_HASH,
      cltv_expiry: '…',
      onion_routing_packet: '(1366 バイト)',
    },
  },
  {
    id: 'step-6-5',
    title: 'ウォレットサービスが preimage を返す',
    interaction: { from: 'wos', to: 'hops', label: 'update_fulfill_htlc (preimage)', channel: 'lightning' },
    plainSummary:
      'HTLC を受け取ったウォレットサービスは、自分が発行したインボイスへの支払いかを確かめる (下はおもな確認項目)。そうだと確かめられ、HTLC が両側のコミットメントトランザクションで取り消せない状態になったら、インボイスを作ったときから自分だけが知っている preimage を update_fulfill_htlc で返し、HTLC の金額を受け取る。',
    points: [
      'payment_hash が、自分の発行したインボイスの p と一致する',
      'payment_secret が、インボイスの s と一致する',
      '受け取った金額が、インボイスの金額 (10 sat) 以上。2 倍を超えていたら断る (SHOULD)',
      'HTLC の期限が近すぎない',
      'インボイスの期限 (timestamp + x) を過ぎた支払いは受けない (SHOULD NOT)',
    ],
    payload: {
      type: 'update_fulfill_htlc',
      channel_id: '…',
      id: '…',
      payment_preimage: '(32 バイト。この Zap の記録には含まれていない)',
    },
  },
  {
    id: 'step-6-6',
    title: 'preimage が支払う側まで戻る',
    interaction: { from: 'hops', to: 'sender', label: 'update_fulfill_htlc (preimage)', channel: 'lightning' },
    plainSummary:
      '中継ノードは、受け取った preimage を SHA256 にかけて payment_hash と一致することを確かめ、同じ preimage を前のノードに返す。preimage が渡ったチャネルから順に、HTLC の金額が受け取る側のものとして確定する。preimage が支払う側まで戻ると、支払いが終わる。支払う側が受け取った preimage が、支払いが済んだ証拠になる。',
    points: [
      'SHA256(preimage) が payment_hash と一致しなければ、受け取ったノードは warning を送って接続を切るか、error を送ってチャネルを閉じる (MUST)',
      '中継ノードは、同じ preimage を示して、前のノードから受け取った HTLC の金額 (次に払った金額 + 手数料) を受け取る',
      'preimage は支払う側が保持する。この先の Nostr の手順では使わない',
    ],
  },
  {
    id: 'step-7',
    title: 'Zap Receipt (kind:9735) を作って署名',
    interaction: { from: 'wos', to: 'wos', label: 'Zap Receipt を作り、自分の鍵で署名', channel: 'local' },
    plainSummary:
      '入金を確認したウォレットサービスが Zap Receipt を作る。インボイス (bolt11) と、Zap Request の JSON 文字列 (description) をそのまま入れ、ウォレットサービス自身の鍵で署名する。署名した公開鍵は Step1 の nostrPubkey と同じ be1d8979…。',
    payload: {
      id: '0aa1eb3f7c71ba95fb05992156ae5ad9c439581ee929d33fad0c33e615bed03c',
      pubkey: WOS_NOSTR_PUBKEY,
      created_at: 1777436713,
      kind: 9735,
      content: '',
      tags: [
        ['p', RECIPIENT_PUBKEY],
        ['e', TARGET_EVENT_ID],
        ['bolt11', BOLT11],
        ['description', '{"id":"9b7d15a8…","kind":9734,…(Step2 の Zap Request の JSON 文字列そのまま)}'],
      ],
    },
    termRefs: ['zap-receipt', 'signature'],
  },
  {
    id: 'step-8',
    title: 'Zap Receipt をリレーに公開',
    interaction: { from: 'wos', to: 'relays', label: 'Zap Receipt (kind:9735) を公開', channel: 'nostr' },
    plainSummary:
      'Zap Receipt を、Zap Request の relays タグに書かれていたリレーに公開する。これで誰でもこの Zap の記録を見られる。ただし Zap Receipt は「支払われた」というウォレットサービスの主張であって、支払いの証明そのものではない。',
    termRefs: ['zap-receipt', 'relay'],
  },
  {
    id: 'step-9',
    title: '受け取ったアプリが Zap Receipt を検証',
    interaction: { from: 'relays', to: 'viewer', label: 'Zap Receipt を受け取って検証', channel: 'nostr' },
    plainSummary:
      'タイムラインを見ている誰かのアプリ (送金者・受取人・第三者のだれでもよい) が Zap Receipt を受け取り、表示する前に確かめる。比べる相手の nostrPubkey は、Step1 と同じように受取人のプロフィールの lud16 (か lud06) から LNURL のエンドポイントに問い合わせて手に入れる。署名した鍵がその nostrPubkey と一致し、Zap Request に amount タグがあるならインボイスの金額もそれと一致したとき、「10 sat の Zap」のように表示する。分かるのは「正しいサービスが出した、改ざんされていない Zap Receipt」であることまでで、本当に支払われたかはサービスを信じるしかない。',
    points: [
      'Zap Receipt の pubkey = 受取人の LNURL サーバーの nostrPubkey (MUST)',
      'amount タグがあれば、インボイス (bolt11) の金額と一致するか (MUST)',
      'Zap Request の lnurl タグがあれば、受取人の LNURL と同じ (SHOULD)',
      'SHA256(description) = bolt11 の description_hash (実装上の追加チェック。NIP-57 Appendix E では Zap Receipt 側が満たすべき SHOULD)',
    ],
    termRefs: ['zap-receipt', 'description-hash', 'signature'],
  },
  {
    id: 'step-10',
    title: 'まとめ: 検証に失敗したら何が分かるか',
    plainSummary:
      'ここまでの流れで、BOLT11 インボイスは Zap Request のハッシュを含み、Zap Receipt は Zap Request とインボイスをそのまま含む。どれも署名されている。下のまとめで、この関係と、検証が失敗したときに何が起きているかを確認しよう。',
    termRefs: ['description-hash', 'zap-receipt'],
  },
];

export const SUMMARY: SummaryData = {
  chainDiagramSteps: [
    '送金者が Zap Request (kind:9734) に自分の秘密鍵で署名する',
    'ウォレットサービスが、Zap Request の JSON 文字列の SHA256 を BOLT11 インボイスの description_hash に入れる',
    '同じ JSON 文字列を、Zap Receipt (kind:9735) の description タグにそのまま入れる',
    'ウォレットサービスが Zap Receipt に自分の鍵 (nostrPubkey) で署名する',
    '検証する側は、実装上の追加チェックとして SHA256(description) と description_hash を照らし合わせ、Zap Request が差し替えられていないことを確かめる',
  ],
  verificationFailures: [
    {
      check: 'Zap Receipt (kind:9735) の署名が無効',
      basis: 'Nostr の基本ルール (NIP-01)',
      meaning: 'Zap Receipt が途中で書き換えられたか、別の鍵で作られた偽物。どのイベントにも求められるチェック。',
    },
    {
      check: 'Zap Receipt の pubkey ≠ 受取人の nostrPubkey',
      basis: 'NIP-57 必須 (MUST)',
      meaning: '受取人のウォレットサービスではない誰かが作った、偽の Zap Receipt。',
    },
    {
      check: 'amount タグがあれば: インボイス (bolt11) の金額 ≠ Zap Request の amount タグ',
      basis: 'NIP-57 必須 (MUST)',
      meaning: 'ウォレットサービスが、Zap Request と違う金額のインボイスを出している (不具合か不正)。',
    },
    {
      check: 'SHA256(description) ≠ bolt11 の description_hash',
      basis: 'NIP-57 Appendix E (Zap Receipt 側の SHOULD)',
      meaning:
        '中の Zap Request (宛先・金額・コメント) が、インボイスを発行したときのものと違う。表示する側がこれを確かめるのは、実装上の追加チェック。',
    },
    {
      check: 'Zap Request の lnurl タグ ≠ 受取人の LNURL',
      basis: 'NIP-57 推奨 (SHOULD)',
      meaning: '別の受取人あての Zap Request が使い回されている。lnurl タグは任意なので、無ければ確かめられない。',
    },
    {
      check: 'description 内の Zap Request (kind:9734) の署名が無効',
      basis: '実装上の追加チェック',
      meaning: '送金者がなりすまされている。NIP-57 の必須項目ではないが、「誰からの Zap か」を表示するなら確かめたい。',
    },
  ],
  caveat:
    'すべてのチェックを通っても、Zap Receipt は支払いの証明ではない。「受取人のウォレットサービスが、支払われたと言っている」ことが確かめられるだけで、そのサービスを信頼する前提で成り立っている (NIP-57 Appendix E)。',
};

export function firstMentions(steps: StepDefinition[]): Map<TermId, number> {
  const map = new Map<TermId, number>();
  steps.forEach((step, index) => {
    for (const term of step.termRefs ?? []) {
      if (!map.has(term)) map.set(term, index);
    }
  });
  return map;
}
