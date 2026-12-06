import { G, N, P_MOD, add, inverse, multiply, type Point } from './toy-curve';
import { ecdsaSign, ecdsaVerify, schnorrSign, schnorrVerify, recoverSecret } from './toy-signatures';

export type Tone = 'ok' | 'ng' | 'em' | 'muted';
export type Line = { text: string; mark?: Tone };
export type CurveStage = 'shape' | 'symmetric' | 'chord' | 'sum' | 'tangent' | 'vertical';

export type Figure = { note?: string } & (
  | { kind: 'flow'; rows: Line[][] }
  | { kind: 'math'; lines: Line[] }
  | { kind: 'curve'; stage: CurveStage }
  | { kind: 'grid'; path?: number; marks?: { k: number; label?: string }[]; lines?: Line[] }
  | { kind: 'strip' }
  | { kind: 'event' }
  | { kind: 'list'; items: string[] }
);

// The worked example: secret key d = 7, message value e = 10 (both chosen for the slides).
const d = 7;
const e = 10;
const P = multiply(d, G)!;
const pt = (p: Point | null) => (p ? `(${p.x}, ${p.y})` : 'O');
const kG = (k: number) => pt(multiply(k, G));
const t = (text: string, mark?: Tone): Line => (mark ? { text, mark } : { text });

const ecdsa = ecdsaSign({ e, d, k: 3 });
const ecdsaCheck = ecdsaVerify({ e, P, r: ecdsa.r, s: ecdsa.s });
const lowS = ecdsaVerify({ e, P, r: ecdsa.r, s: N - ecdsa.s });
const schnorr = schnorrSign({ e, d, k: 4 });
const schnorrCheck = schnorrVerify({ e, P, R: schnorr.R, s: schnorr.s });
const reused = schnorrSign({ e: 1, d, k: 4 });
const ecdsaReused = ecdsaSign({ e: 1, d, k: 3 });

/** SHA-256 of the UTF-8 text; checked against node:crypto in the tests. */
export const HASHES = {
  こんにちは: '125aeadf27b0459b8760c13a3d80912dfa8a81a68261906f60d87f4a0268646c',
  こんにちわ: 'f2d8a962c68276c632af108003686993eee754d70b0d310743822f93544c8e61',
};
const short = (hex: string) => `${hex.slice(0, 8)}…${hex.slice(-8)}`;

export const N_SECP256K1 = '115792089237316195423570985008687907852837564279074904382605163141518161494337';

export const FIGURES: Record<string, Figure> = {
  'intro-1': {
    kind: 'flow',
    rows: [
      [t('文'), t('署名'), t('確かめる'), t('✓', 'ok')],
      [t('1文字変えた文'), t('署名'), t('確かめる'), t('✕', 'ng')],
    ],
  },
  'intro-2': { kind: 'flow', rows: [[t('Bitcoin'), t('ECDSA と Schnorr 署名', 'em')], [t('Nostr'), t('Schnorr 署名', 'em')]] },
  'intro-3': {
    kind: 'list',
    items: ['秘密鍵と公開鍵', '割った余り', '楕円曲線', '公開鍵', 'ハッシュ', 'ECDSA', 'Schnorr 署名', 'Bitcoin', 'Nostr'],
  },
  'keys-1': { kind: 'flow', rows: [[t('秘密鍵 d：自分だけが知っている', 'em')], [t('公開鍵 P：だれでも見られる')]] },
  'keys-2': { kind: 'flow', rows: [[t('d'), t('すぐ計算できる', 'ok'), t('P')], [t('P'), t('回数が多すぎて終わらない', 'ng'), t('d')]] },
  'keys-3': { kind: 'curve', stage: 'shape' },

  'mod-1': { kind: 'strip' },
  'mod-2': { kind: 'math', lines: [t('20 + 15 = 35'), t('35 = 31 × 1 + 4'), t('答え 4', 'em')] },
  'mod-3': { kind: 'math', lines: [t('7 × 9 = 63'), t('63 = 31 × 2 + 1'), t('答え 1', 'em')] },
  'mod-4': { kind: 'math', lines: [t('a × 7 × 9 = a × 63'), t('63 を 31 で割った余りは 1'), t('→ a にもどる', 'em')] },
  'mod-5': { kind: 'math', lines: [t(`÷ 7 = × ${inverse(7, N)}`, 'em')] },
  'mod-6': {
    kind: 'math',
    lines: [3, 4, 7, 8, 9, 10, 23].map((k) => t(`÷ ${k} = × ${inverse(k, N)}　（${k} × ${inverse(k, N)} = ${k * inverse(k, N)} → 1）`)),
    note: '31 は素数なので、0 以外のどの数にも見つかる',
  },
  'mod-7': { kind: 'math', lines: [t('35 mod 31 = 4'), t('144 mod 43 = 15'), t('147 → 23（147 mod 31 = 23）')] },

  'curve-1': { kind: 'curve', stage: 'shape' },
  'curve-2': { kind: 'curve', stage: 'symmetric' },
  'curve-3': { kind: 'curve', stage: 'chord' },
  'curve-4': { kind: 'curve', stage: 'sum' },
  'curve-5': { kind: 'curve', stage: 'tangent' },
  'curve-6': { kind: 'curve', stage: 'vertical' },
  'curve-7': { kind: 'math', lines: [t('A + (A の上下を反対にした点) = O'), t('B + O = B', 'em')] },
  'curve-8': { kind: 'grid' },
  'curve-9': {
    kind: 'grid',
    marks: [{ k: 1, label: '(2, 12)' }],
    lines: [t(`12² = 144、144 mod ${P_MOD} = ${144 % P_MOD}`), t(`2³ + 7 = ${2 ** 3 + 7}`, 'ok')],
  },
  'curve-10': {
    kind: 'grid',
    marks: [{ k: 1 }, { k: 2 }, { k: 3 }],
    lines: [t(`G + 2G = ${kG(1)} + ${kG(2)} = ${pt(add(G, multiply(2, G)))}`)],
    note: '傾き = (y₂ − y₁) ÷ (x₂ − x₁)、x₃ = 傾き² − x₁ − x₂、y₃ = 傾き × (x₁ − x₃) − y₁',
  },

  'pub-1': { kind: 'grid', marks: [{ k: 1 }], note: '本物の G の x 座標: 79BE667E…16F81798（SEC 2）' },
  'pub-2': { kind: 'grid', path: 4, marks: [{ k: 1 }, { k: 2 }, { k: 3 }, { k: 4 }] },
  'pub-notation': { kind: 'math', lines: [t('7G = G + G + G + G + G + G + G', 'em')] },
  'pub-3': { kind: 'math', lines: [t('3G + 4G = 7G'), t(`${kG(3)} + ${kG(4)} = ${pt(add(multiply(3, G), multiply(4, G)))}`, 'ok')] },
  'pub-4': { kind: 'grid', path: 30, lines: [t(`31G = ${kG(31)}`), t(`32G = G = ${kG(32)}`)] },
  'pub-5': { kind: 'math', lines: [t(`座標: mod ${P_MOD}`), t(`G の個数: mod ${N}`), t('38G = 7G（38 mod 31 = 7）', 'em')] },
  'pub-6': { kind: 'grid', path: 7, marks: [{ k: 7, label: 'P' }] },
  'pub-7': {
    kind: 'math',
    lines: [t('2G = G + G'), t('4G = 2G + 2G'), t('7G = 4G + 2G + G', 'em')],
    note: '78 けたの d でも、2倍とたし算は合わせて 510 回以内',
  },
  'pub-8': {
    kind: 'math',
    lines: Array.from({ length: 7 }, (_, i) => t(`${i + 1}G = ${kG(i + 1)}`, i === 6 ? 'ok' : undefined)),
  },
  'pub-9': { kind: 'math', lines: [t('n =', 'muted'), t(N_SECP256K1.slice(0, 39)), t(N_SECP256K1.slice(39))], note: '78 けた（SEC 2）' },
  'pub-10': { kind: 'math', lines: [t('約 2¹²⁸ 回（39 けた）', 'em')], note: 'BIP-340: 128 ビットの安全性を目標にしている' },

  'hash-1': { kind: 'flow', rows: [[t('こんにちは'), t('SHA-256'), t(short(HASHES['こんにちは']), 'em')]], note: '答えは 16 進数で 64 けた' },
  'hash-2': {
    kind: 'flow',
    rows: [
      [t('こんにちは'), t(short(HASHES['こんにちは']))],
      [t('こんにちわ'), t(short(HASHES['こんにちわ']), 'em')],
    ],
  },
  'hash-3': { kind: 'flow', rows: [[t('文'), t('SHA-256'), t('e', 'em')]] },
  'hash-4': { kind: 'math', lines: [t(`e = ${e}`, 'em')], note: '本物は 78 けたほどの数' },

  'ecdsa-1': { kind: 'grid', path: 3, marks: [{ k: 3, label: 'R' }] },
  'ecdsa-2': { kind: 'math', lines: [t(`${ecdsa.R.x} mod ${N} = ${ecdsa.r}`), t(`r = ${ecdsa.r}`, 'em')] },
  'ecdsa-3': {
    kind: 'math',
    lines: [
      t(`(${e} + ${ecdsa.r} × ${d}) ÷ 3`),
      t(`= ${e + ecdsa.r * d} ÷ 3`),
      t(`${e + ecdsa.r * d} mod 31 = ${(e + ecdsa.r * d) % N} → ${(e + ecdsa.r * d) % N} ÷ 3`),
      t(`= ${(e + ecdsa.r * d) % N} × ${inverse(3, N)} = ${((e + ecdsa.r * d) % N) * inverse(3, N)}`),
      t(`${((e + ecdsa.r * d) % N) * inverse(3, N)} mod 31 = ${ecdsa.s}`, 'em'),
    ],
  },
  'ecdsa-4': { kind: 'math', lines: [t(`署名 (${ecdsa.r}, ${ecdsa.s})`, 'em')] },
  'ecdsa-5': { kind: 'math', lines: [t(`${ecdsa.s} = (${e} + ${ecdsa.r} × d) ÷ k`), t('d も k もわからない', 'muted')] },

  'ecdsa-v1': {
    kind: 'flow',
    rows: [[t(`e = ${e}`), t(`(r, s) = (${ecdsa.r}, ${ecdsa.s})`), t(`P = ${pt(P)}`)], [t('d', 'muted'), t('k', 'muted'), t('使わない', 'muted')]],
  },
  'ecdsa-v2': {
    kind: 'math',
    lines: [
      t(`÷ ${ecdsa.s} = × ${inverse(ecdsa.s, N)}`),
      t(`u₁ = ${e} × ${inverse(ecdsa.s, N)} = ${e * inverse(ecdsa.s, N)} → ${ecdsaCheck.u1}`),
      t(`u₂ = ${ecdsa.r} × ${inverse(ecdsa.s, N)} = ${ecdsa.r * inverse(ecdsa.s, N)} → ${ecdsaCheck.u2}`),
    ],
  },
  'ecdsa-v3': { kind: 'math', lines: [t(`${ecdsaCheck.u1}G + ${ecdsaCheck.u2}P`, 'em'), t(`${ecdsaCheck.u1}G = ${kG(ecdsaCheck.u1!)}`), t(`${ecdsaCheck.u2}P = ${pt(multiply(ecdsaCheck.u2!, P))}`)] },
  'ecdsa-v4': {
    kind: 'grid',
    marks: [{ k: 3, label: `${ecdsaCheck.u1}G + ${ecdsaCheck.u2}P` }],
    lines: [t(`答え ${pt(ecdsaCheck.X!)}`), t(`${ecdsaCheck.X!.x} mod 31 = ${ecdsa.r} = r`, 'ok')],
  },
  'ecdsa-v5': {
    kind: 'math',
    lines: [
      t(`P = ${d}G`),
      t(`${ecdsaCheck.u1} + ${ecdsaCheck.u2} × ${d} = ${ecdsaCheck.u1! + ecdsaCheck.u2! * d}`),
      t(`${ecdsaCheck.u1! + ecdsaCheck.u2! * d} mod 31 = ${(ecdsaCheck.u1! + ecdsaCheck.u2! * d) % N}`),
      t('3G = R', 'ok'),
    ],
  },
  'ecdsa-v6': { kind: 'math', lines: [t('s = (e + r × d) ÷ k'), t('→ (e + r × d) ÷ s = k', 'em')] },
  'ecdsa-v7': {
    kind: 'flow',
    rows: [
      [t('d を知っている'), t('s をすぐ作れる', 'ok')],
      [t('d を知らない'), t('回数が多すぎて終わらない', 'ng')],
    ],
  },

  'schnorr-1': { kind: 'grid', path: 4, marks: [{ k: 4, label: 'R' }] },
  'schnorr-2': {
    kind: 'flow',
    rows: [[t(`SHA-256（${schnorr.R.x} ‖ ${P.x} ‖ 文）`), t('e', 'em')]],
    note: '本物は「BIP0340/challenge」というタグをつけた SHA-256。ECDSA の e とは作り方がちがうが、例では同じ 10 を使う',
  },
  'schnorr-3': { kind: 'math', lines: [t(`4 + ${e} × ${d} = ${4 + e * d}`), t(`${4 + e * d} mod 31 = ${schnorr.s}`, 'em')] },
  'schnorr-4': { kind: 'math', lines: [t(`署名 (${schnorr.R.x}, ${schnorr.s})`, 'em')] },
  'schnorr-5': {
    kind: 'math',
    lines: [t(`(${schnorr.R.x}, ${schnorr.R.y})　y は偶数`, 'ok'), t(`(${schnorr.R.x}, ${P_MOD - schnorr.R.y})　y は奇数`, 'muted')],
    note: 'P も y 座標が偶数の点にそろえる。R の y が奇数なら k を 31 − k にかえる',
  },
  'schnorr-6': { kind: 'math', lines: [t(`${schnorr.R.x} → R = ${pt(schnorr.R)}`), t(`SHA-256（${schnorr.R.x} ‖ ${P.x} ‖ 文）→ e = ${e}`)] },
  'schnorr-7': {
    kind: 'math',
    lines: [t(`${schnorr.s}G = ${pt(schnorrCheck.sG)}`), t(`R + ${e}P = 4G + ${e * d}G = ${4 + e * d}G = ${schnorr.s}G`), t(`${pt(schnorrCheck.rhs)}`, 'ok')],
  },
  'schnorr-8': { kind: 'math', lines: [t('sG = (k + ed)G'), t('= kG + e(dG)'), t('= R + eP', 'ok')] },
  'schnorr-9': { kind: 'flow', rows: [[t('公開鍵: P の x 座標'), t('32 バイト')], [t('署名: R の x 座標と s'), t('64 バイト')]], note: 'ECDSA の署名は DER 形式で最大 72 バイト' },

  'reuse-1': { kind: 'math', lines: [t(`${schnorr.s} = k + ${e} × d`), t('知らない数: k と d', 'em')] },
  'reuse-2': { kind: 'math', lines: [t(`${schnorr.s} = k + ${e} × d`), t(`${reused.s} = k + 1 × d`)], note: 'どちらも mod 31' },
  'reuse-3': {
    kind: 'math',
    lines: [
      t(`${schnorr.s} − ${reused.s} = (${e} − 1) × d`),
      t(`${schnorr.s - reused.s} = ${e - 1} × d`),
      t(`d = 1 ÷ 9 = 1 × ${inverse(9, N)} = ${recoverSecret({ e, s: schnorr.s }, { e: 1, s: reused.s })}`, 'em'),
    ],
  },
  'reuse-5': {
    kind: 'math',
    lines: [
      t(`${ecdsa.s} × k = ${e} + ${ecdsa.r} × d`),
      t(`${ecdsaReused.s} × k = 1 + ${ecdsa.r} × d`),
      t(`引くと ${ecdsa.s - ecdsaReused.s} × k = ${e - 1}`),
      t(`k = 9 ÷ 3 = 9 × ${inverse(3, N)} → ${(9 * inverse(3, N)) % N}`),
      t(`d = (${ecdsa.s} × 3 − ${e}) ÷ ${ecdsa.r} = 59 ÷ 4 → 28 × ${inverse(4, N)} → ${(28 * inverse(4, N)) % N}`, 'em'),
    ],
    note: '同じ k なら r も同じになる',
  },
  'reuse-known': {
    kind: 'math',
    lines: [t(`${schnorr.s} = 4 + ${e} × d`), t(`d = (${schnorr.s} − 4) ÷ ${e} = 8 × ${inverse(e, N)} → ${(8 * inverse(e, N)) % N}`, 'em')],
  },
  'reuse-7': { kind: 'flow', rows: [[t('秘密鍵 d、公開鍵 P、文、乱数'), t('ハッシュ'), t('k', 'em')]] },

  'btc-1': {
    kind: 'flow',
    rows: [[t('トランザクション'), t('ハッシュ'), t('署名', 'em')]],
    note: 'ECDSA では SHA-256 を2回、Taproot では TapSighash というタグをつけたハッシュ',
  },
  'btc-3': { kind: 'flow', rows: [[t('(r, s)'), t('DER 形式（BIP-66）', 'em')]], note: 'DER のあとに 1 バイトの sighash がつく' },
  'btc-4': { kind: 'math', lines: [t(`s = ${ecdsa.s} → 3G = ${pt(ecdsaCheck.X!)}`), t(`s = ${N - ecdsa.s} → 28G = ${pt(lowS.X!)}`, 'em')] },
  'btc-5': {
    kind: 'math',
    lines: [t(`(${ecdsa.r}, ${ecdsa.s})`, 'ok'), t(`(${ecdsa.r}, ${N - ecdsa.s})`, 'ok'), t(`${N - ecdsa.s} の方を使う`, 'em')],
    note: '本物では s と n − s。ブロックのルールではなく、Bitcoin Core が中継するときのルール（BIP-146）',
  },
  'btc-2': {
    kind: 'flow',
    rows: [[t('ECDSA'), t('Taproot より前からある形式')], [t('Schnorr 署名', 'em'), t('Taproot（SegWit version 1）')]],
    note: '高さ: 最初のブロックを 0 として数えた番号',
  },

  'nostr-1': { kind: 'event' },
  'nostr-2': { kind: 'flow', rows: [[t('[0, pubkey, created_at, kind, tags, content]'), t('SHA-256'), t('id', 'em')]] },
  'nostr-3': { kind: 'flow', rows: [[t('pubkey'), t('64 文字（32 バイト）')], [t('sig'), t('128 文字（64 バイト）')]] },
  'nostr-4': { kind: 'flow', rows: [[t('Zap Request'), t('送金者が署名')], [t('Zap Receipt'), t('ウォレットサービスが署名')]] },
  'nostr-5': { kind: 'flow', rows: [[t('中身'), t('SHA-256'), t('9b7d15a8…6704fe3c'), t('id と一致', 'ok')], [t('pubkey と sig で確かめる'), t('✓', 'ok')]] },

  'sum-5': {
    kind: 'list',
    items: [
      'P = dG から d を求める計算が終わらないのはなぜか。',
      'ECDSA の s はどう計算し、どう確かめるか。',
      'Schnorr 署名の s はどう計算し、どう確かめるか。',
      'k を2回使うと、なぜ秘密鍵がわかるのか。',
      'Bitcoin と Nostr は、どちらの署名を何に使っているか。',
    ],
  },
};
