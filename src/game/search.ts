import {
  advance,
  legalMoves,
  other,
  VALUES,
  type State,
  type Move,
  type Side,
} from "./engine";
function evaluate(s: State, side: Side): number {
  if (s.winner) return s.winner === "draw" ? 0 : s.winner === side ? 1e7 : -1e7;
  return s.pieces.reduce(
    (score, p) =>
      score +
      (p.side === side ? 1 : -1) *
        (VALUES[p.kind] +
          (p.kind === "commander" || p.kind === "headquarters"
            ? 0
            : (p.side === "red" ? 11 - p.y : p.y) * 2)),
    0,
  );
}
export function chooseMove(
  s: State,
  difficulty: "easy" | "medium",
  budget = difficulty === "easy" ? 450 : 1400,
): { move: Move | null; nodes: number; depth: number } {
  const start = performance.now(),
    side = s.turn;
  let nodes = 0;
  const order = (state: State, moves: Move[]) =>
    moves.sort(
      (a, b) =>
        VALUES[
          state.pieces.find((p) => p.id === b.capture)?.kind ?? "headquarters"
        ] *
          (b.capture ? 1 : 0) -
        VALUES[
          state.pieces.find((p) => p.id === a.capture)?.kind ?? "headquarters"
        ] *
          (a.capture ? 1 : 0),
    );
  const root = order(s, legalMoves(s));
  if (!root.length) return { move: null, nodes, depth: 0 };
  let best = root[0],
    completed = 0;
  const timeout = Symbol();
  function search(
    state: State,
    depth: number,
    alpha: number,
    beta: number,
  ): number {
    nodes++;
    if (performance.now() - start > budget) throw timeout;
    if (state.winner) return evaluate(state, side);
    if (depth === 0) return evaluate(state, side);
    const moves = order(state, legalMoves(state));
    if (!moves.length) return state.turn === side ? -1e7 : 1e7;
    let value = state.turn === side ? -Infinity : Infinity;
    for (const m of moves) {
      const score = search(advance(state, m), depth - 1, alpha, beta);
      if (state.turn === side) {
        value = Math.max(value, score);
        alpha = Math.max(alpha, value);
      } else {
        value = Math.min(value, score);
        beta = Math.min(beta, value);
      }
      if (beta <= alpha) break;
    }
    return value;
  }
  for (let depth = 1; depth <= (difficulty === "easy" ? 1 : 3); depth++) {
    const scored: { move: Move; score: number }[] = [];
    try {
      for (const move of root)
        scored.push({
          move,
          score: search(advance(s, move), depth - 1, -Infinity, Infinity),
        });
    } catch (e) {
      if (e !== timeout) throw e;
      break;
    }
    scored.sort((a, b) => b.score - a.score);
    // Easy varies only among close legal candidates, never invents an illegal action.
    const pool = scored
      .filter((q) => q.score >= scored[0].score - 60)
      .slice(0, 3);
    best =
      difficulty === "easy"
        ? pool[Math.floor(Math.random() * pool.length)].move
        : scored[0].move;
    completed = depth;
    root.sort((a, b) => (a === best ? -1 : b === best ? 1 : 0));
  }
  return { move: best, nodes, depth: completed };
}
