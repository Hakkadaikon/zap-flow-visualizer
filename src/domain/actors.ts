export type ActorId = 'sender' | 'hops' | 'wos' | 'relays' | 'viewer';

export interface Actor {
  id: ActorId;
  label: string;
  role: string;
}

export const ACTORS: Record<ActorId, Actor> = {
  sender: { id: 'sender', label: '送金者のアプリ', role: 'Zap を送る人の Nostr クライアント' },
  hops: { id: 'hops', label: '中継ノード', role: '経路の途中にある Lightning ノード (0台以上)' },
  wos: { id: 'wos', label: 'ウォレットサービス', role: '受取人の Lightning ウォレット (Wallet of Satoshi)' },
  relays: { id: 'relays', label: 'Nostr リレー', role: 'イベントを保存・配信するサーバー群' },
  viewer: { id: 'viewer', label: 'Zap を表示するアプリ', role: 'タイムラインを見ている誰かのクライアント' },
};

// Left-to-right lane order of the sequence diagram.
export const LANE_ORDER: ActorId[] = ['sender', 'hops', 'wos', 'relays', 'viewer'];
