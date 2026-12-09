export const RULESET = "training-1" as const;
export const TYPES = [
  "commander",
  "headquarters",
  "infantry",
  "militia",
  "engineer",
  "tank",
  "artillery",
  "antiair",
  "missile",
  "aircraft",
  "navy",
] as const;
export type Kind = (typeof TYPES)[number];
export type Side = "red" | "blue";
export type Point = { x: number; y: number };
export type Piece = Point & { id: string; kind: Kind; side: Side };
export type Move = {
  piece: string;
  from: Point;
  to: Point;
  capture?: string;
  mode: "move" | "strike" | "sacrifice";
};
export type State = {
  ruleset: typeof RULESET;
  pieces: Piece[];
  turn: Side;
  ply: number;
  quiet: number;
  keys: string[];
  winner?: Side | "draw";
  reason?: "commander" | "trapped" | "repetition" | "quiet" | "limit";
};
export const other = (side: Side): Side => (side === "red" ? "blue" : "red");
export const at = (s: State, p: Point) =>
  s.pieces.find((q) => q.x === p.x && q.y === p.y);
export const same = (a: Point, b: Point) => a.x === b.x && a.y === b.y;
export const coord = (p: Point) => `${"abcdefghijk"[p.x]}${12 - p.y}`;
export const VALUES: Record<Kind, number> = {
  commander: 100000,
  headquarters: 25,
  infantry: 100,
  militia: 120,
  engineer: 110,
  tank: 240,
  artillery: 350,
  antiair: 160,
  missile: 260,
  aircraft: 450,
  navy: 650,
};
export function key(s: State) {
  return (
    s.turn +
    ":" +
    s.pieces
      .map((p) => `${p.side}/${p.kind}/${p.x}/${p.y}`)
      .sort()
      .join("|")
  );
}
export function makeState(pieces: Piece[], turn: Side = "red"): State {
  const s: State = {
    ruleset: RULESET,
    pieces,
    turn,
    ply: 0,
    quiet: 0,
    keys: [],
  };
  s.keys = [key(s)];
  return s;
}
export function initialState(): State {
  // Symmetric teaching formation; see RULES.md. Red is at the bottom.
  const formation: [Kind, number, number][] = [
    ["navy", 0, 9],
    ["navy", 1, 11],
    ["headquarters", 5, 11],
    ["commander", 6, 11],
    ["headquarters", 7, 11],
    ["aircraft", 3, 10],
    ["aircraft", 9, 10],
    ["antiair", 4, 10],
    ["antiair", 8, 10],
    ["missile", 6, 10],
    ["artillery", 3, 9],
    ["artillery", 9, 9],
    ["tank", 4, 8],
    ["tank", 8, 8],
    ["engineer", 5, 9],
    ["engineer", 7, 9],
    ["infantry", 5, 7],
    ["infantry", 7, 7],
    ["militia", 6, 8],
  ];
  return makeState(
    (["red", "blue"] as Side[]).flatMap((side) =>
      formation.map(([kind, x, y], i) => ({
        id: `${side}-${i}`,
        kind,
        side,
        x,
        y: side === "red" ? y : 11 - y,
      })),
    ),
  );
}
function line(a: Point, b: Point): Point[] {
  const dx = b.x - a.x,
    dy = b.y - a.y,
    n = Math.max(Math.abs(dx), Math.abs(dy));
  if (!n || (dx && dy && Math.abs(dx) !== Math.abs(dy))) return [];
  return Array.from({ length: n }, (_, i) => ({
    x: a.x + Math.sign(dx) * (i + 1),
    y: a.y + Math.sign(dy) * (i + 1),
  }));
}
export function defended(s: State, square: Point, by: Side): boolean {
  return s.pieces.some((p) => {
    if (p.side !== by) return false;
    const dx = Math.abs(p.x - square.x),
      dy = Math.abs(p.y - square.y);
    if (p.kind === "antiair" || p.kind === "navy") return Math.max(dx, dy) <= 1;
    return (
      p.kind === "missile" &&
      ((dx === 0 && dy <= 2) || (dy === 0 && dx <= 2) || (dx <= 1 && dy <= 1))
    );
  });
}
export function pseudoMoves(s: State, p: Piece, only?: Point): Move[] {
  if (p.kind === "headquarters") return [];
  const moves: Move[] = [];
  for (let y = only?.y ?? 0; y < (only ? only.y + 1 : 12); y++)
    for (let x = only?.x ?? 0; x < (only ? only.x + 1 : 11); x++) {
      const to = { x, y },
        target = at(s, to),
        path = line(p, to);
      if (!path.length || target?.side === p.side) continue;
      const dx = Math.abs(x - p.x),
        dy = Math.abs(y - p.y),
        n = Math.max(dx, dy),
        diagonal = dx > 0 && dy > 0;
      let allowed = false;
      switch (p.kind) {
        case "commander":
          allowed = !diagonal && (!target || n === 1);
          break;
        case "infantry":
        case "engineer":
        case "antiair":
          allowed = !diagonal && n === 1;
          break;
        case "militia":
          allowed = n === 1;
          break;
        case "tank":
          allowed = !diagonal && n <= 2;
          break;
        case "artillery":
          allowed = n <= 3;
          break;
        case "missile":
          allowed = diagonal ? n === 1 : n <= 2;
          break;
        case "aircraft":
          allowed = n <= 4;
          break;
        case "navy":
          allowed = target && target.kind !== "navy" ? n <= 3 : n <= 4;
          break;
      }
      if (!allowed) continue;
      const indirect =
        !!target && (p.kind === "artillery" || p.kind === "navy");
      if (
        p.kind !== "aircraft" &&
        !indirect &&
        path.slice(0, -1).some((q) => !!at(s, q))
      )
        continue;
      if (p.kind === "navy" && !target && x > 2) continue;
      if (p.kind !== "navy" && x < 2 && !target) continue;
      const crosses = p.y <= 5 !== y <= 5;
      const heavy = ["artillery", "antiair", "missile"].includes(p.kind);
      if (heavy && crosses && !target) {
        const ford = x === p.x && (x === 5 || x === 7);
        const bridge = s.pieces.some(
          (q) =>
            q.side === p.side &&
            q.kind === "engineer" &&
            Math.max(Math.abs(q.x - p.x), Math.abs(q.y - p.y)) === 1,
        );
        if (!ford && !bridge) continue;
      }
      let mode: Move["mode"] = "move";
      if (
        target &&
        ((p.kind === "navy" && target.kind !== "navy") ||
          (p.kind !== "navy" && x < 2))
      )
        mode = "strike";
      if (p.kind === "aircraft") {
        // Cannot pass through enemy air defence; may trade with a target at its edge.
        if (path.slice(0, -1).some((q) => defended(s, q, other(p.side))))
          continue;
        if (defended(s, to, other(p.side))) {
          if (!target) continue;
          mode = "sacrifice";
        }
      }
      moves.push({
        piece: p.id,
        from: { x: p.x, y: p.y },
        to,
        capture: target?.id,
        mode,
      });
    }
  return moves;
}
function raw(s: State, m: Move): State {
  const pieces = s.pieces
    .filter(
      (p) =>
        p.id !== m.capture && !(m.mode === "sacrifice" && p.id === m.piece),
    )
    .map((p) =>
      p.id === m.piece && m.mode === "move" ? { ...p, ...m.to } : p,
    );
  return {
    ...s,
    pieces,
    turn: other(s.turn),
    ply: s.ply + 1,
    quiet: m.capture ? 0 : s.quiet + 1,
  };
}
export function threatened(s: State, side: Side): boolean {
  const c = s.pieces.find((p) => p.side === side && p.kind === "commander");
  if (!c) return true;
  const enemy = s.pieces.find((p) => p.side !== side && p.kind === "commander");
  if (
    enemy &&
    (enemy.x === c.x || enemy.y === c.y) &&
    line(c, enemy)
      .slice(0, -1)
      .every((q) => !at(s, q))
  )
    return true;
  return s.pieces.some(
    (p) =>
      p.side !== side && pseudoMoves(s, p, c).some((m) => m.capture === c.id),
  );
}
export function legalMoves(s: State, pieceId?: string): Move[] {
  if (s.winner) return [];
  return s.pieces
    .filter((p) => p.side === s.turn && (!pieceId || p.id === pieceId))
    .flatMap((p) => pseudoMoves(s, p))
    .filter((m) => !threatened(raw(s, m), s.turn));
}
export const equalMove = (a: Move, b: Move) =>
  a.piece === b.piece && same(a.to, b.to) && a.mode === b.mode;
export function applyMove(s: State, m: Move): State {
  const legal = legalMoves(s, m.piece).find((a) => equalMove(a, m));
  if (!legal) throw new Error("Illegal move");
  return advance(s, legal);
}
// Search uses already validated moves; public callers should use applyMove.
export function advance(s: State, m: Move): State {
  const next = raw(s, m),
    k = key(next);
  next.keys = [...s.keys, k];
  if (
    !next.pieces.some((p) => p.kind === "commander" && p.side === next.turn)
  ) {
    next.winner = s.turn;
    next.reason = "commander";
  } else if (next.keys.filter((v) => v === k).length >= 3) {
    next.winner = "draw";
    next.reason = "repetition";
  } else if (next.quiet >= 120) {
    next.winner = "draw";
    next.reason = "quiet";
  } else if (next.ply >= 400) {
    next.winner = "draw";
    next.reason = "limit";
  }
  return next;
}
export function finishTurn(s: State): State {
  if (!s.winner && !legalMoves(s).length)
    return { ...s, winner: other(s.turn), reason: "trapped" };
  return s;
}
export function explainInvalid(
  s: State,
  p: Piece,
  to: Point,
): "friendly" | "headquarters" | "safety" | "movement" {
  if (at(s, to)?.side === p.side) return "friendly";
  if (p.kind === "headquarters") return "headquarters";
  if (pseudoMoves(s, p).some((m) => same(m.to, to))) return "safety";
  return "movement";
}
