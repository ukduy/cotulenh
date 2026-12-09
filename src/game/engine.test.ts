import { describe, it, expect } from "vitest";
import {
  advance,
  applyMove,
  at,
  coord,
  defended,
  finishTurn,
  initialState,
  key,
  legalMoves,
  makeState,
  pseudoMoves,
  threatened,
  type Piece,
  type Kind,
  type Side,
} from "./engine";
import { chooseMove } from "./search";
import { decodeGame, encodeGame, freshGame } from "./storage";
import { lessons } from "../content";
const p = (
  id: string,
  kind: Kind,
  side: Side,
  x: number,
  y: number,
): Piece => ({ id, kind, side, x, y });
const kings = [
  p("redK", "commander", "red", 10, 11),
  p("blueK", "commander", "blue", 3, 0),
];
const position = (pieces: Piece[]) => makeState([...kings, ...pieces]);
describe("training rules", () => {
  it("starts with 19 pieces per side, 11 types and safe commanders", () => {
    const s = initialState();
    expect(s.pieces.filter((p) => p.side === "red")).toHaveLength(19);
    expect(new Set(s.pieces.map((p) => p.kind)).size).toBe(11);
    expect(new Set(s.pieces.map(coord)).size).toBe(38);
    expect(threatened(s, "red")).toBe(false);
    expect(threatened(s, "blue")).toBe(false);
    expect(legalMoves(s).length).toBeGreaterThan(0);
  });
  it("infantry cannot move diagonally and tanks cannot jump", () => {
    const s = position([
      p("tank", "tank", "red", 4, 8),
      p("block", "infantry", "red", 4, 7),
    ]);
    expect(
      legalMoves(s, "tank").some((m) => m.to.x === 4 && m.to.y === 6),
    ).toBe(false);
    expect(
      legalMoves(s, "block").some((m) => m.to.x === 5 && m.to.y === 6),
    ).toBe(false);
  });
  it("artillery captures over blockers but cannot move over them", () => {
    const s = position([
      p("a", "artillery", "red", 5, 8),
      p("b", "infantry", "red", 5, 7),
      p("t", "tank", "blue", 5, 5),
    ]);
    const ms = legalMoves(s, "a");
    expect(ms.some((m) => m.capture === "t")).toBe(true);
    expect(ms.some((m) => m.to.x === 5 && m.to.y === 6)).toBe(false);
  });
  it("heavy units need a ford or adjacent engineer for quiet river crossings", () => {
    let s = position([p("a", "antiair", "red", 4, 6)]);
    expect(legalMoves(s, "a").some((m) => m.to.y === 5)).toBe(false);
    s = position([p("a", "antiair", "red", 5, 6)]);
    expect(legalMoves(s, "a").some((m) => m.to.y === 5)).toBe(true);
    s = position([
      p("a", "antiair", "red", 4, 6),
      p("e", "engineer", "red", 3, 6),
    ]);
    expect(legalMoves(s, "a").some((m) => m.to.y === 5)).toBe(true);
  });
  it("heavy capture may cross river without ford", () => {
    const s = position([
      p("a", "antiair", "red", 4, 6),
      p("b", "tank", "blue", 4, 5),
    ]);
    expect(legalMoves(s, "a").some((m) => m.capture === "b")).toBe(true);
  });
  it("naval strike stays at origin; land fire does not enter sea", () => {
    let s = position([
      p("n", "navy", "red", 1, 8),
      p("t", "tank", "blue", 4, 8),
    ]);
    const m = legalMoves(s, "n").find((m) => m.capture === "t")!;
    expect(m.mode).toBe("strike");
    expect(at(applyMove(s, m), { x: 1, y: 8 })?.id).toBe("n");
    s = position([
      p("a", "artillery", "red", 3, 8),
      p("n", "navy", "blue", 0, 8),
    ]);
    const shot = legalMoves(s, "a").find((m) => m.capture === "n")!;
    expect(shot.mode).toBe("strike");
    expect(applyMove(s, shot).pieces.some((p) => p.id === "n")).toBe(false);
  });
  it("aircraft cannot fly through air defence and sacrifices at a defended target", () => {
    const s = position([
      p("a", "aircraft", "red", 6, 8),
      p("d", "antiair", "blue", 6, 5),
      p("t", "tank", "blue", 6, 6),
    ]);
    expect(defended(s, { x: 6, y: 6 }, "blue")).toBe(true);
    expect(legalMoves(s, "a").some((m) => m.to.y === 4 && m.to.x === 6)).toBe(
      false,
    );
    const shot = legalMoves(s, "a").find((m) => m.capture === "t")!;
    expect(shot.mode).toBe("sacrifice");
    const next = applyMove(s, shot);
    expect(next.pieces.some((p) => p.id === "a" || p.id === "t")).toBe(false);
  });
  it("rejects leaving commander exposed and direct commander line of sight", () => {
    const s = makeState([
      p("r", "commander", "red", 5, 11),
      p("b", "commander", "blue", 5, 0),
      p("block", "tank", "red", 5, 8),
    ]);
    expect(legalMoves(s, "block").some((m) => m.to.x !== 5)).toBe(false);
  });
  it("headquarters is stationary and invalid public moves are rejected", () => {
    const s = initialState();
    expect(legalMoves(s, "red-2")).toEqual([]);
    expect(() =>
      applyMove(s, {
        piece: "red-2",
        from: { x: 5, y: 11 },
        to: { x: 4, y: 11 },
        mode: "move",
      }),
    ).toThrow();
  });
  it("declares commander capture and no-legal-move losses", () => {
    const s = position([p("t", "tank", "red", 3, 2)]);
    const m = legalMoves(s, "t").find((m) => m.capture === "blueK")!;
    expect(applyMove(s, m).winner).toBe("red");
    const trapped = makeState([
      p("r", "commander", "red", 10, 11),
      p("b", "commander", "blue", 3, 0),
      p("x", "headquarters", "blue", 9, 11),
      p("y", "headquarters", "blue", 10, 10),
      p("z", "artillery", "blue", 9, 10),
    ]);
    expect(finishTurn(trapped).winner).toBe("blue");
  });
  it("draw rules use side-to-move in repetition and track quiet count", () => {
    const s = initialState(),
      m = legalMoves(s)[0],
      next = advance(s, m);
    expect(key({ ...next, turn: "red" })).not.toBe(key(next));
    expect(advance({ ...s, keys: [key(next), key(next)] }, m).reason).toBe(
      "repetition",
    );
    expect(advance({ ...s, quiet: 119 }, m).reason).toBe("quiet");
  });
  it("every exercise target is legal and satisfies its lesson", () => {
    for (const l of lessons) {
      const m = legalMoves(l.state, l.piece).find(
        (m) => m.to.x === l.target.x && m.to.y === l.target.y,
      );
      expect(m, l.title[0]).toBeDefined();
      expect(() => applyMove(l.state, m!)).not.toThrow();
    }
  });
  it("AI returns a legal move within a bounded search", () => {
    const s = initialState();
    const r = chooseMove(s, "medium", 150);
    expect(r.move).not.toBeNull();
    expect(() => applyMove(s, r.move!)).not.toThrow();
  });
  it("save roundtrip replays validated moves; rejects wrong rules and forged data", () => {
    const g = freshGame(),
      m = legalMoves(g.states[0])[0];
    g.moves.push(m);
    g.states.push(finishTurn(applyMove(g.states[0], m)));
    expect(decodeGame(encodeGame(g)).states).toEqual(g.states);
    expect(() => decodeGame('{"ruleset":"old","moves":[]}')).toThrow();
    expect(() =>
      decodeGame(
        JSON.stringify({
          ruleset: "training-1",
          moves: [{ piece: "fake", to: { x: 0, y: 0 } }],
        }),
      ),
    ).toThrow();
  });
  it("short self-play preserves unique squares, IDs and safe moving commanders", () => {
    let s = initialState();
    for (let i = 0; i < 24 && !s.winner; i++) {
      const ms = legalMoves(s);
      if (!ms.length) {
        s = finishTurn(s);
        break;
      }
      const move = ms[(i * 7) % ms.length];
      const side = s.turn;
      s = finishTurn(applyMove(s, move));
      expect(new Set(s.pieces.filter((p) => !p.aboard).map(coord)).size).toBe(
        s.pieces.filter((p) => !p.aboard).length,
      );
      for (const p of s.pieces.filter((p) => p.aboard))
        expect(coord(p)).toBe(coord(s.pieces.find((q) => q.id === p.aboard)!));
      expect(new Set(s.pieces.map((p) => p.id)).size).toBe(s.pieces.length);
      expect(threatened(s, side)).toBe(false);
    }
  });
});
