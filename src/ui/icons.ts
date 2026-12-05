import { ArrowLeft, ArrowRight, CircleX, Info, ListChecks, Monitor, Server, Smartphone, Wallet, Waypoints, createElement, type IconNode } from 'lucide';
import type { ActorId } from '../domain/actors';

export { ArrowLeft, ArrowRight, CircleX, Info, ListChecks };

export const ACTOR_ICONS: Record<ActorId, IconNode> = {
  sender: Smartphone,
  hops: Waypoints,
  wos: Wallet,
  relays: Server,
  viewer: Monitor,
};

// Line icons are decoration only; the text next to them carries the meaning.
export function icon(node: IconNode, className = 'icon'): SVGElement {
  return createElement(node, { class: className, width: 16, height: 16, 'stroke-width': 1.5, 'aria-hidden': 'true', focusable: 'false' });
}
