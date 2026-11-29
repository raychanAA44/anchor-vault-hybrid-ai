/**
 * Force-directed layout physics (pure, unit-tested):
 * Coulomb-style pairwise repulsion, Hooke springs on links, weak centre
 * gravity and velocity damping. Node mass is supplied by the caller
 * (type weight + 0.35 per connection, per the SSOT).
 */
export interface PhysNode { x: number; y: number; vx: number; vy: number; m: number }
export interface PhysLink { a: PhysNode; b: PhysNode }

export const PHYS = { rest: 135, repulsion: 5200, spring: 0.028, damping: 0.86, centre: 0.0045 };

export function stepPhysics(nodes: PhysNode[], links: PhysLink[], w: number, h: number, pinned?: PhysNode | null): void {
  // Scale the layout to the canvas: rest length grows with viewport width
  // (clamped), and repulsion scales with its square, so the settled graph
  // fills a wide canvas instead of huddling in a fixed-size ball.
  const rest = Math.max(120, Math.min(280, w * 0.16));
  const repulsion = PHYS.repulsion * (rest / PHYS.rest) ** 2;
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const a = nodes[i], b = nodes[j];
      let dx = a.x - b.x, dy = a.y - b.y;
      let d2 = dx * dx + dy * dy;
      if (d2 < 60) { dx += (i - j) * 0.7 + 0.4; dy += 0.6; d2 = dx * dx + dy * dy + 40; }
      const d = Math.sqrt(d2);
      const f = Math.min(repulsion / d2, 2.2) / d;
      a.vx += (dx * f) / a.m; a.vy += (dy * f) / a.m;
      b.vx -= (dx * f) / b.m; b.vy -= (dy * f) / b.m;
    }
  }
  for (const l of links) {
    const dx = l.b.x - l.a.x, dy = l.b.y - l.a.y;
    const d = Math.max(24, Math.hypot(dx, dy));
    const f = (PHYS.spring * (d - rest)) / d;
    l.a.vx += (dx * f * 8) / l.a.m; l.a.vy += (dy * f * 8) / l.a.m;
    l.b.vx -= (dx * f * 8) / l.b.m; l.b.vy -= (dy * f * 8) / l.b.m;
  }
  for (const n of nodes) {
    if (n === pinned) continue;
    n.vx += ((w / 2 - n.x) * PHYS.centre) / n.m;
    n.vy += ((h / 2 - n.y) * PHYS.centre) / n.m;
    // Soft bounds: keep nodes (and their labels) inside the canvas.
    const M = 34;
    if (n.x < M) n.vx += (M - n.x) * 0.02;
    if (n.x > w - M) n.vx -= (n.x - (w - M)) * 0.02;
    if (n.y < M) n.vy += (M - n.y) * 0.02;
    if (n.y > h - M) n.vy -= (n.y - (h - M)) * 0.02;
    n.vx *= PHYS.damping; n.vy *= PHYS.damping;
    // Velocity clamp: prevents the explosive swing seen when a node that
    // was pinned (dragged) is released into a stretched spring network.
    const sp = Math.hypot(n.vx, n.vy);
    if (sp > 13) { n.vx = (n.vx / sp) * 13; n.vy = (n.vy / sp) * 13; }
    n.x += n.vx; n.y += n.vy;
  }
}
