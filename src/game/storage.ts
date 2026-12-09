import {
  applyMove,
  equalMove,
  finishTurn,
  initialState,
  legalMoves,
  RULESET,
  type Move,
  type State,
} from "./engine";
export type Game = { states: State[]; moves: Move[] };
export const freshGame = (): Game => ({ states: [initialState()], moves: [] });
export const SAVE_KEY = "cotulenh.game.v1";
export function decodeGame(raw: string): Game {
  if (raw.length > 200000) throw Error("Save too large");
  const data: unknown = JSON.parse(raw);
  if (
    !data ||
    typeof data !== "object" ||
    !("ruleset" in data) ||
    data.ruleset !== RULESET ||
    !("moves" in data) ||
    !Array.isArray(data.moves) ||
    data.moves.length > 400
  )
    throw Error("Invalid save");
  const game = freshGame();
  for (const m of data.moves) {
    if (
      !m ||
      typeof m !== "object" ||
      !m.to ||
      typeof m.piece !== "string" ||
      !Number.isInteger(m.to.x) ||
      !Number.isInteger(m.to.y)
    )
      throw Error("Invalid move");
    const current = game.states.at(-1)!;
    const canonical = legalMoves(current, m.piece).find((move) =>
      equalMove(move, m),
    );
    if (!canonical) throw Error("Invalid move");
    game.states.push(finishTurn(applyMove(current, canonical)));
    game.moves.push(canonical);
  }
  return game;
}
export const encodeGame = (game: Game) =>
  JSON.stringify({ ruleset: RULESET, moves: game.moves });
export function loadGame(): { game: Game; error: boolean } {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    return { game: raw ? decodeGame(raw) : freshGame(), error: false };
  } catch {
    return { game: freshGame(), error: true };
  }
}
