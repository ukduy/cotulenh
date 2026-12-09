import {
  advance,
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
    previous.filter((m) => m.capture).map((m) => `${m.piece}:${m.capture}`),
  );
  // Warn for the moving piece and newly exposed allies. Do not repeat unrelated existing threats.
  const captures = replies.filter(
    (m) =>
      m.capture &&
      (m.capture === move.piece || !oldThreats.has(`${m.piece}:${m.capture}`)),
  );
  for (const reply of captures) {
    const attacker = next.pieces.find((p) => p.id === reply.piece)!;
    const target = next.pieces.find((p) => p.id === reply.capture)!;
    let threat = report.threats.find((t) => t.attacker.id === attacker.id);
    if (!threat) {
      threat = {
        attacker,
        targets: [],
        moves: replies.filter((m) => m.piece === attacker.id),
      };
      report.threats.push(threat);
    }
    if (!threat.targets.some((p) => p.id === target.id))
      threat.targets.push(target);
  }
  return report;
}
