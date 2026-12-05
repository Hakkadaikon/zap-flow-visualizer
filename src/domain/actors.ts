export type ActorId = 'sender' | 'wos' | 'relays';

export interface Actor {
  id: ActorId;
  label: string;
}

export const ACTORS: Record<ActorId, Actor> = {
  sender: { id: 'sender', label: '送金者クライアント' },
  wos: { id: 'wos', label: 'ウォレットサービス (WoS)' },
  relays: { id: 'relays', label: 'Nostr リレー群' },
};
