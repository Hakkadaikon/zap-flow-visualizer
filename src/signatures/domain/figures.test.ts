import { describe, it, expect } from 'vitest';
import script from '../../../docs/signatures/script.md?raw';
import { FIGURES, HASHES, N_SECP256K1 } from './figures';
import { parseScript } from './script';
import { ZAP_REQUEST } from '../../domain/steps';

const slides = parseScript(script).flatMap((c) => c.slides);
const text = (id: string) => slides.find((s) => s.id === id)!.text;
const lines = (id: string) => {
  const figure = FIGURES[id];
  return 'lines' in figure ? figure.lines!.map((l) => l.text) : [];
};
const sha256 = async (s: string) =>
  [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))]
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');

describe('FIGURES', () => {
  it('only describes slides that exist in the script', () => {
    const ids = new Set(slides.map((s) => s.id));
    expect(Object.keys(FIGURES).filter((id) => !ids.has(id))).toEqual([]);
  });

  it('shows real SHA-256 values (FIPS 180-4)', async () => {
    for (const [message, hex] of Object.entries(HASHES)) expect(await sha256(message)).toBe(hex);
  });

  it('shows the n of secp256k1 from SEC 2, 78 digits long', () => {
    expect(BigInt(N_SECP256K1)).toBe(0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141n);
    expect(N_SECP256K1).toHaveLength(78);
    expect(lines('pub-9').slice(1).join('')).toBe(N_SECP256K1);
  });

  it('recomputes the id of the real Zap Request the way NIP-01 defines it', async () => {
    const { id, pubkey, created_at, kind, tags, content } = ZAP_REQUEST;
    expect(await sha256(JSON.stringify([0, pubkey, created_at, kind, tags, content]))).toBe(id);
    const figure = FIGURES['nostr-5'];
    expect(figure.kind === 'flow' && figure.rows[0][2].text).toBe(`${id.slice(0, 8)}…${id.slice(-8)}`);
  });
});

// The script's sentences quote numbers; these must be the ones the toy curve computes.
describe('numbers in the script match the computation', () => {
  it.each([
    ['pub-6', '(25, 18)'],
    ['ecdsa-1', '(35, 21)'],
    ['ecdsa-4', '(4, 23)'],
    ['ecdsa-v2', 'u₁ = 22、u₂ = 15'],
    ['ecdsa-v4', '(35, 21)'],
    ['schnorr-1', '(21, 18)'],
    ['schnorr-4', '(21, 12)'],
    ['reuse-2', '12 と 11'],
    ['reuse-3', 'd = 7'],
  ])('%s says %s', (id, quoted) => {
    expect(text(id)).toContain(quoted);
  });

  it.each([
    ['ecdsa-3', '147 mod 31 = 23'],
    ['ecdsa-v4', '35 mod 31 = 4 = r'],
    ['ecdsa-v5', '127 mod 31 = 3'],
    ['schnorr-3', '74 mod 31 = 12'],
    ['schnorr-7', '(37, 36)'],
    ['reuse-3', '= 7'],
    ['reuse-5', '→ 7'],
    ['reuse-5', '引くと 3 × k = 9'],
    ['reuse-known', '→ 7'],
    ['btc-4', '28G = (35, 22)'],
    ['curve-10', '= (35, 21)'],
    ['pub-3', '= (25, 18)'],
    ['pub-4', '31G = O'],
  ])('the %s figure shows %s', (id, shown) => {
    expect(lines(id).some((l) => l.includes(shown))).toBe(true);
  });
});
