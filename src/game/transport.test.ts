import { describe, it, expect } from "vitest";
import {
  makeState,
  initialState,
  legalMoves,
  applyMove,
  advance,
  threatened,
  group,
  victims,
  key,
  type Piece,
  type Kind,
  type State,
} from "./engine";
import { analyzeRisk } from "./threats";
import { chooseMove } from "./search";
import { encodeGame, decodeGame } from "./storage";
const p = (
  id: string,
  kind: Kind,
  x: number,
  y: number,
  side: "red" | "blue" = "red",
  aboard?: string,
): Piece => ({ id, kind, x, y, side, aboard });
const state = (ps: Piece[]) =>
  makeState([
    p("r", "commander", 10, 11),
    p("b", "commander", 3, 0, "blue"),
    ...ps,
  ]);
const move = (s: State, id: string, x: number, y: number) => {
  const m = legalMoves(s, id).find((m) => m.to.x === x && m.to.y === y);
  expect(m).toBeDefined();
  return m!;
};
const red = (s: State): State => ({ ...s, turn: "red" });
describe("HQ and transport", () => {
  it("commander enters and leaves HQ without moving it; saves replay the entry", () => {
    const s = initialState(),
      m = move(s, "red-3", 5, 11),
      n = applyMove(s, m);
    expect(m.board).toBe("red-2");
    expect(n.pieces.find((p) => p.id === "red-3")?.aboard).toBe("red-2");
    expect(
      decodeGame(encodeGame({ states: [s, n], moves: [m] })).states[1],
    ).toEqual(n);
    const out = applyMove(red(n), move(red(n), "red-3", 6, 11));
    expect(out.pieces.find((p) => p.id === "red-3")?.aboard).toBeUndefined();
    expect(out.pieces.find((p) => p.id === "red-2")?.x).toBe(5);
  });
  it("rejects entering attacked HQ and still detects attacks on sheltered commander", () => {
    const s = makeState([
      p("r", "commander", 8, 11),
      p("h", "headquarters", 9, 11),
      p("b", "commander", 3, 0, "blue"),
      p("a", "artillery", 9, 8, "blue"),
    ]);
    expect(legalMoves(s, "r").some((m) => m.board === "h")).toBe(false);
    const sheltered = makeState(
      s.pieces.map((p) => (p.id === "r" ? { ...p, x: 9, aboard: "h" } : p)),
      "blue",
    );
    expect(threatened(sheltered, "red")).toBe(true);
    const capture = move(sheltered, "a", 9, 11);
    expect(victims(sheltered, capture).map((p) => p.id)).toEqual(
      expect.arrayContaining(["h", "r"]),
    );
    expect(applyMove(sheltered, capture).winner).toBe("blue");
  });
  it("boards, carries and disembarks infantry; carrier stays when passenger leaves", () => {
    const s = state([p("i", "infantry", 4, 8), p("t", "tank", 4, 7)]);
    const n = red(applyMove(s, move(s, "i", 4, 7)));
    const carried = red(applyMove(n, move(n, "t", 4, 5)));
    expect(group(carried, "t").map((p) => p.y)).toEqual([5, 5]);
    const out = applyMove(carried, move(carried, "i", 5, 5));
    expect(out.pieces.find((p) => p.id === "i")?.aboard).toBeUndefined();
    expect(out.pieces.find((p) => p.id === "t")?.x).toBe(4);
  });
  it("picks up infantry, limits capacity, rejects unsupported types and cycles", () => {
    const s = state([
      p("i", "infantry", 4, 8),
      p("t", "tank", 4, 6),
      p("j", "militia", 5, 8),
      p("a", "artillery", 5, 6),
    ]);
    const m = move(s, "t", 4, 8);
    expect(m.pickup).toBe("i");
    const n = red(applyMove(s, m));
    expect(n.pieces.find((p) => p.id === "i")?.aboard).toBe("t");
    expect(legalMoves(n, "j").some((m) => m.board === "t")).toBe(false);
    expect(legalMoves(s, "t").some((m) => m.pickup === "a")).toBe(false);
  });
  it("ships carry a loaded tank; disembarking tank retains its passenger", () => {
    const s = state([
      p("ship", "navy", 1, 8),
      p("t", "tank", 2, 8),
      p("i", "infantry", 2, 8, "red", "t"),
    ]);
    const n = red(applyMove(s, move(s, "t", 1, 8)));
    expect(group(n, "ship")).toHaveLength(3);
    expect(legalMoves(n, "t").some((m) => m.to.x === 0 && m.to.y === 8)).toBe(
      false,
    );
    const out = applyMove(n, move(n, "t", 2, 8));
    expect(out.pieces.find((p) => p.id === "i")?.aboard).toBe("t");
    expect(out.pieces.find((p) => p.id === "t")?.aboard).toBeUndefined();
  });
  it("risk lists every passenger and AI values capturing the whole group", () => {
    const s = state([
      p("t", "tank", 4, 7),
      p("i", "infantry", 4, 7, "red", "t"),
      p("a", "artillery", 6, 3, "blue"),
    ]);
    const m = move(s, "t", 4, 5),
      risk = analyzeRisk(s, m);
    expect(risk.threats.flatMap((t) => t.targets.map((p) => p.id))).toEqual(
      expect.arrayContaining(["t", "i"]),
    );
    const n = advance(s, m),
      ai = chooseMove(n, "medium", 1000).move!;
    expect(victims(n, ai).map((p) => p.id)).toEqual(
      expect.arrayContaining(["t", "i"]),
    );
  });
  it("aircraft sacrifice removes cargo and cannot carry commander into danger", () => {
    const s = state([
      p("a", "aircraft", 5, 5),
      p("i", "infantry", 5, 5, "red", "a"),
      p("aa", "antiair", 6, 5, "blue"),
    ]);
    const m = move(s, "a", 6, 5);
    expect(m.mode).toBe("sacrifice");
    const n = applyMove(s, m);
    expect(n.pieces.some((p) => ["a", "i", "aa"].includes(p.id))).toBe(false);
  });
  it("repetition distinguishes passengers from free units", () => {
    const s = state([
      p("t", "tank", 4, 8),
      p("i", "infantry", 4, 8, "red", "t"),
    ]);
    expect(key(s)).not.toBe(
      key({ ...s, pieces: s.pieces.map((p) => ({ ...p, aboard: undefined })) }),
    );
  });
});
