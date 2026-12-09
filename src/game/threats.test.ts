import { describe, it, expect } from "vitest";
import {
  makeState,
  legalMoves,
  type Kind,
  type Side,
  type Piece,
  type State,
} from "./engine";
import { analyzeRisk, hasRisk } from "./threats";
const p = (
  id: string,
  kind: Kind,
  side: Side,
  x: number,
  y: number,
): Piece => ({ id, kind, side, x, y });
const kings = [
  p("rk", "commander", "red", 10, 11),
  p("bk", "commander", "blue", 3, 0),
];
const position = (pieces: Piece[]) => makeState([...kings, ...pieces]);
const move = (s: State, id: string, x: number, y: number) =>
  legalMoves(s, id).find((m) => m.to.x === x && m.to.y === y)!;
describe("one-reply danger preview", () => {
  it('reports all attackers, not just the first',()=>{
    const s=position([p('r','tank','red',4,8),p('b','tank','blue',4,5),p('a','artillery','blue',6,5)]);
    expect(analyzeRisk(s,move(s,'r',4,7)).threats.map(t=>t.attacker.id).sort()).toEqual(['a','b']);
  });
  it('does not repeat existing unrelated threats to other allies',()=>{
    const s=position([p('r','tank','red',7,8),p('ally','infantry','red',4,7),p('b','tank','blue',4,5)]);
    expect(hasRisk(analyzeRisk(s,move(s,'r',7,7)))).toBe(false);
  });
  it("identifies attacker, target and all legal reply destinations without mutating state", () => {
    const s = position([
        p("r", "tank", "red", 4, 8),
        p("b", "tank", "blue", 4, 5),
      ]),
      before = JSON.stringify(s);
    const risk = analyzeRisk(s, move(s, "r", 4, 7));
    expect(risk.threats[0].attacker.id).toBe("b");
    expect(risk.threats[0].targets[0]).toMatchObject({ id: "r", x: 4, y: 7 });
    expect(risk.threats[0].moves.some((m) => m.capture === "r")).toBe(true);
    expect(JSON.stringify(s)).toBe(before);
  });
  it("does not warn for a blocked attacker", () => {
    const s = position([
      p("r", "tank", "red", 4, 8),
      p("b", "tank", "blue", 4, 5),
      p("block", "headquarters", "blue", 4, 6),
    ]);
    expect(hasRisk(analyzeRisk(s, move(s, "r", 4, 7)))).toBe(false);
  });
  it("does not warn for a pinned enemy that cannot legally capture", () => {
    const s = makeState([
      p("rk", "commander", "red", 4, 11),
      p("bk", "commander", "blue", 4, 0),
      p("b", "tank", "blue", 4, 2),
      p("r", "infantry", "red", 5, 3),
    ]);
    expect(hasRisk(analyzeRisk(s, move(s, "r", 5, 2)))).toBe(false);
  });
  it("detects an ally newly exposed by moving a blocker", () => {
    const s = position([
      p("r", "engineer", "red", 4, 6),
      p("ally", "infantry", "red", 4, 7),
      p("b", "tank", "blue", 4, 5),
    ]);
    const risk = analyzeRisk(s, move(s, "r", 5, 6));
    expect(risk.threats[0].targets.map((p) => p.id)).toContain("ally");
  });
  it("reports immediate aircraft sacrifice and its air-defence sources", () => {
    const s = position([
      p("r", "aircraft", "red", 6, 8),
      p("d", "antiair", "blue", 6, 5),
      p("t", "tank", "blue", 6, 6),
    ]);
    const risk = analyzeRisk(s, move(s, "r", 6, 6));
    expect(risk.sacrifice).toBe(true);
    expect(risk.defenders.map((p) => p.id)).toContain("d");
  });
  it("uses the origin of a stationary strike as the endangered position", () => {
    const s = position([
      p("r", "artillery", "red", 3, 8),
      p("n", "navy", "blue", 0, 8),
      p("b", "tank", "blue", 3, 6),
    ]);
    const risk = analyzeRisk(s, move(s, "r", 0, 8));
    expect(risk.move.mode).toBe("strike");
    expect(
      risk.threats.find((t) => t.attacker.id === "b")?.targets[0],
    ).toMatchObject({ id: "r", x: 3, y: 8 });
  });
});
