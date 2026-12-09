import {
  advance,
  group,
  victims,
  defended,
  legalMoves,
  other,
  type Move,
  type Piece,
  type State,
} from "./engine";
export type Threat = { attacker: Piece; targets: Piece[]; moves: Move[] };
export type RiskReport = {
  move: Move;
  threats: Threat[];
  sacrifice: boolean;
  defenders: Piece[];
  losses: Piece[];
};
export const hasRisk = (r: RiskReport) => r.sacrifice || r.threats.length > 0;
/** Read-only one-reply analysis, not a claim about forced loss or deeper tactics. */
export function analyzeRisk(state: State, move: Move): RiskReport {
  const next = advance(state, move);
  const report: RiskReport = {
    move,
    threats: [],
    sacrifice: move.mode === "sacrifice",
    defenders: [],
    losses: move.mode === "sacrifice" ? group(state, move.piece) : [],
  };
  if (report.sacrifice) {
    report.defenders = state.pieces.filter(
      (p) =>
        p.side !== state.turn &&
        defended({ ...state, pieces: [p] }, move.to, p.side),
    );
  }
  if (next.winner) return report;
  const replies = legalMoves(next);
  const previous = legalMoves({ ...state, turn: other(state.turn) });
  const oldThreats = new Set(
    previous.flatMap((m) => victims(state, m).map((p) => `${m.piece}:${p.id}`)),
  );
  // Warn for the moving piece and newly exposed allies. Do not repeat unrelated existing threats.
  const moving = new Set(group(state, move.piece).map((p) => p.id));
  if (move.pickup) for (const p of group(state, move.pickup)) moving.add(p.id);
  for (const reply of replies) {
    const targets = victims(next, reply);
    if (
      !targets.some(
        (p) => moving.has(p.id) || !oldThreats.has(reply.piece + ":" + p.id),
      )
    )
      continue;
    const attacker = next.pieces.find((p) => p.id === reply.piece)!;
    let threat = report.threats.find((t) => t.attacker.id === attacker.id);
    if (!threat) {
      threat = {
        attacker,
        targets: [],
        moves: replies.filter((m) => m.piece === attacker.id),
      };
      report.threats.push(threat);
    }
    for (const target of targets)
      if (!threat.targets.some((p) => p.id === target.id))
        threat.targets.push(target);
  }
  return report;
}
