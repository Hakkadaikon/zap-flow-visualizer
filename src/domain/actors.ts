export type ActorId = 'sender' | 'hops' | 'wos' | 'relays' | 'viewer';

export interface Actor {
  id: ActorId;
  label: string;
  role: string;
  icon: string;
}

export const ACTORS: Record<ActorId, Actor> = {
  sender: { id: 'sender', label: '送金者のアプリ', role: 'Zap を送る人の Nostr クライアント', icon: '📱' },
  hops: { id: 'hops', label: '中継ノード', role: '経路の途中にある Lightning ノード (0台以上)', icon: '🔀' },
  wos: { id: 'wos', label: 'ウォレットサービス', role: '受取人の Lightning ウォレット (Wallet of Satoshi)', icon: '🏦' },
  relays: { id: 'relays', label: 'Nostr リレー', role: 'イベントを保存・配信するサーバー群', icon: '📡' },
  viewer: { id: 'viewer', label: 'Zap を表示するアプリ', role: 'タイムラインを見ている誰かのクライアント', icon: '👀' },
};

// Left-to-right lane order of the sequence diagram.
export const LANE_ORDER: ActorId[] = ['sender', 'hops', 'wos', 'relays', 'viewer'];
