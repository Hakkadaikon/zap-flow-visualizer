export type ActorId = 'sender' | 'wos' | 'relays' | 'viewer';

export interface Actor {
  id: ActorId;
  label: string;
  role: string;
}

export const ACTORS: Record<ActorId, Actor> = {
  sender: { id: 'sender', label: '送金者のアプリ', role: 'Zap を送る人の Nostr クライアント' },
  wos: { id: 'wos', label: 'ウォレットサービス', role: '受取人の Lightning ウォレット (Wallet of Satoshi)' },
  relays: { id: 'relays', label: 'Nostr リレー', role: 'イベントを保存・配信するサーバー群' },
  viewer: { id: 'viewer', label: 'Zap を表示するアプリ', role: 'タイムラインを見ている誰かのクライアント' },
};

// Left-to-right lane order of the sequence diagram.
export const LANE_ORDER: ActorId[] = ['sender', 'wos', 'relays', 'viewer'];
