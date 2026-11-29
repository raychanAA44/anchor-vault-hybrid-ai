/**
 * Force-directed layout physics (pure, unit-tested):
 * Coulomb-style pairwise repulsion, Hooke springs on links, weak centre
 * gravity and velocity damping. Node mass is supplied by the caller
 * (type weight + 0.35 per connection, per the SSOT).
 */
export interface PhysNode { x: number; y: number; vx: number; vy: number; m: number }
export interface PhysLink { a: PhysNode; b: PhysNode }

export const PHYS = { rest: 135, repulsion: 5200, spring: 0.018, damping: 0.86, centre: 0.0045 };

export function stepPhysics(nodes: PhysNode[], links: PhysLink[], w: number, h: number, pinned?: PhysNode | null): void {
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const a = nodes[i], b = nodes[j];
      let dx = a.x - b.x, dy = a.y - b.y;
      let d2 = dx * dx + dy * dy;
      if (d2 < 60) { dx += (i - j) * 0.7 + 0.4; dy += 0.6; d2 = dx * dx + dy * dy + 40; }
      const d = Math.sqrt(d2);
      const f = Math.min(PHYS.repulsion / d2, 2.2) / d;
      a.vx += (dx * f) / a.m; a.vy += (dy * f) / a.m;
      b.vx -= (dx * f) / b.m; b.vy -= (dy * f) / b.m;
    }
  }
  for (const l of links) {
    const dx = l.b.x - l.a.x, dy = l.b.y - l.a.y;
    const d = Math.max(24, Math.hypot(dx, dy));
    const f = (PHYS.spring * (d - PHYS.rest)) / d;
    l.a.vx += (dx * f * 8) / l.a.m; l.a.vy += (dy * f * 8) / l.a.m;
    l.b.vx -= (dx * f * 8) / l.b.m; l.b.vy -= (dy * f * 8) / l.b.m;
  }
  for (const n of nodes) {
    if (n === pinned) continue;
    n.vx += ((w / 2 - n.x) * PHYS.centre) / n.m;
    n.vy += ((h / 2 - n.y) * PHYS.centre) / n.m;
    n.vx *= PHYS.damping; n.vy *= PHYS.damping;
    n.x += n.vx; n.y += n.vy;
  }
}
