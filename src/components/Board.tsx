import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { createPortal } from "react-dom";
import {
  at,
  coord,
  defended,
  other,
  same,
  type State,
  type Move,
  type Point,
  type Piece,
} from "../game/engine";
import { names, tr, ui, type Lang } from "../content";
import { PieceToken } from "./PieceArt";
import { RiskDetails } from "./RiskDetails";
import { hasRisk, type RiskReport } from "../game/threats";
export { Glyph } from "./PieceArt";
export type DragPreview = {
  to?: Point;
  report?: RiskReport;
  error?: "friendly" | "headquarters" | "safety" | "movement";
};
const px = (x: number) => 40 + x * 48;
const py = (y: number) => 38 + y * 48 + (y >= 6 ? 28 : 0);
type Props = {
  state: State;
  selected?: string;
  moves: Move[];
  last?: Move;
  hint?: Move;
  lang: Lang;
  enabled: boolean;
  showHelp: boolean;
  onSquare: (p: Point) => void;
  onClear: () => void;
  preview?: DragPreview;
  onDragStart: (id: string) => void;
  onDragPreview: (id: string, to?: Point) => void;
  onDrop: (id: string, to: Point) => void;
  onDragEnd: () => void;
};
export function Board({
  state,
  selected,
  moves,
  last,
  hint,
  lang,
  enabled,
  showHelp,
  onSquare,
  onClear,
  preview,
  onDragStart,
  onDragPreview,
  onDrop,
  onDragEnd,
}: Props) {
  const [focus, setFocus] = useState<Point>({ x: 6, y: 11 });
  const root = useRef<SVGSVGElement>(null);
  const selectedPiece = state.pieces.find((p) => p.id === selected);
  const gesture = useRef<
    | {
        id: number;
        piece: Piece;
        x: number;
        y: number;
        active: boolean;
        cell: string;
        capture: SVGGElement;
      }
    | undefined
  >(undefined);
  const pan = useRef<
    | {
        id: number;
        x: number;
        y: number;
        startX: number;
        startY: number;
        active: boolean;
      }
    | undefined
  >(undefined);
  const suppressClick = useRef(false);
  const [dragging, setDragging] = useState<{
    piece: Piece;
    point: Point;
    clientX: number;
    clientY: number;
  }>();
  function cancelDrag() {
    const p = pan.current;
    pan.current = undefined;
    if (p?.active) suppressClick.current = true;
    if (p && root.current?.hasPointerCapture(p.id))
      root.current.releasePointerCapture(p.id);
    const old = gesture.current;
    gesture.current = undefined;
    if (old?.active) suppressClick.current = true;
    if (old?.capture.hasPointerCapture(old.id))
      old.capture.releasePointerCapture(old.id);
    setDragging(undefined);
    onDragEnd();
  }
  useEffect(() => {
    if (gesture.current) cancelDrag();
  }, [state, enabled]);
  useEffect(() => {
    const cancel = () => cancelDrag();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape" && (gesture.current || pan.current)) {
        e.preventDefault();
        cancelDrag();
      }
    };
    window.addEventListener("blur", cancel);
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("blur", cancel);
      window.removeEventListener("keydown", key);
    };
  }, []);
  function position(e: ReactPointerEvent) {
    const matrix = root.current?.getScreenCTM();
    if (!matrix) return null;
    const point = new DOMPoint(e.clientX, e.clientY).matrixTransform(
      matrix.inverse(),
    );
    const x = Math.round((point.x - 40) / 48);
    let y = 0;
    for (let i = 1; i < 12; i++)
      if (Math.abs(point.y - py(i)) < Math.abs(point.y - py(y))) y = i;
    const to =
      x >= 0 &&
      x < 11 &&
      Math.abs(point.x - px(x)) <= 24 &&
      Math.abs(point.y - py(y)) <= 24
        ? { x, y }
        : undefined;
    return { point: { x: point.x, y: point.y }, to };
  }
  function pointerMove(e: ReactPointerEvent) {
    const panning = pan.current;
    if (panning && panning.id === e.pointerId) {
      if (
        !panning.active &&
        Math.hypot(e.clientX - panning.startX, e.clientY - panning.startY) < 5
      )
        return;
      panning.active = true;
      e.preventDefault();
      if (root.current?.parentElement)
        root.current.parentElement.scrollLeft += panning.x - e.clientX;
      window.scrollBy(0, panning.y - e.clientY);
      panning.x = e.clientX;
      panning.y = e.clientY;
      return;
    }
    const g = gesture.current;
    if (!g || g.id !== e.pointerId || !enabled) return;
    if (!g.active && Math.hypot(e.clientX - g.x, e.clientY - g.y) < 5) return;
    e.preventDefault();
    if (!g.active) {
      g.active = true;
      onDragStart(g.piece.id);
    }
    const p = position(e);
    if (!p) return;
    setDragging({
      piece: g.piece,
      point: p.point,
      clientX: e.clientX,
      clientY: e.clientY,
    });
    const cell = p.to ? `${p.to.x},${p.to.y}` : "outside";
    if (cell !== g.cell) {
      g.cell = cell;
      onDragPreview(g.piece.id, p.to);
    }
  }
  function pointerUp(e: ReactPointerEvent) {
    if (pan.current?.id === e.pointerId) {
      const tapped = !pan.current.active;
      const p = position(e);
      cancelDrag();
      if (tapped && enabled && p?.to) {
        suppressClick.current = true;
        onSquare(p.to);
      }
      return;
    }
    const g = gesture.current;
    if (!g || g.id !== e.pointerId) return;
    const p = position(e);
    const active = g.active;
    cancelDrag();
    if (active && enabled && p?.to && !same(g.piece, p.to))
      onDrop(g.piece.id, p.to);
  }
  const risky = !!preview?.report && hasRisk(preview.report);
  return (
    <>
      <svg
        ref={root}
        className="board"
        viewBox="0 0 560 630"
        role="group"
        aria-label={lang === "vi" ? "Bàn cờ tư lệnh" : "Commander chess board"}
        onPointerMove={pointerMove}
        onPointerUp={pointerUp}
        onPointerDown={(e) => {
          if (
            e.pointerType !== "touch" ||
            !e.isPrimary ||
            gesture.current ||
            pan.current
          )
            return;
          suppressClick.current = false;
          pan.current = {
            id: e.pointerId,
            x: e.clientX,
            y: e.clientY,
            startX: e.clientX,
            startY: e.clientY,
            active: false,
          };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerCancel={cancelDrag}
        onLostPointerCapture={() => {
          if (gesture.current || pan.current) cancelDrag();
        }}
        onClickCapture={(e) => {
          if (suppressClick.current) {
            suppressClick.current = false;
            e.preventDefault();
            e.stopPropagation();
          }
        }}
      >
        <defs>
          <marker
            id="hint-arrow"
            markerWidth="7"
            markerHeight="7"
            refX="5"
            refY="3.5"
            orient="auto"
          >
            <path d="M0 0L7 3.5L0 7Z" fill="var(--accent)" />
          </marker>
        </defs>
        <rect x="15" y="14" width="530" height="586" rx="6" className="land" />
        <path d="M15 14H136V600H15Z" className="water" />
        <rect x="136" y="286" width="409" height="28" className="water" />
        {[5, 7].map((x) => (
          <rect
            key={x}
            x={px(x) - 12}
            y="284"
            width="24"
            height="32"
            className="ford"
          />
        ))}
        <g className="grid-lines">
          {Array.from({ length: 12 }, (_, y) => (
            <line key={`r${y}`} x1="40" y1={py(y)} x2="520" y2={py(y)} />
          ))}
          {Array.from({ length: 11 }, (_, x) => (
            <path key={`c${x}`} d={`M${px(x)} 38V278M${px(x)} 326V594`} />
          ))}
        </g>
        <g className="coordinates">
          {Array.from({ length: 11 }, (_, x) => (
            <text key={x} x={px(x)} y="620">
              {"abcdefghijk"[x]}
            </text>
          ))}
          {Array.from({ length: 12 }, (_, y) => (
            <text key={y} x="550" y={py(y) + 4}>
              {12 - y}
            </text>
          ))}
        </g>
        <text className="terrain-label" x="78" y="302">
          {lang === "vi" ? "BIỂN" : "SEA"}
        </text>
        <text className="terrain-label" x="210" y="304">
          {lang === "vi" ? "SÔNG" : "RIVER"}
        </text>
        {last &&
          [last.from, last.to].map((p, i) => (
            <rect
              key={i}
              x={px(p.x) - 22}
              y={py(p.y) - 22}
              width="44"
              height="44"
              rx="5"
              className="last-square"
            />
          ))}
        {selectedPiece?.kind === "aircraft" &&
          showHelp &&
          Array.from({ length: 132 }, (_, i) => ({
            x: i % 11,
            y: Math.floor(i / 11),
          }))
            .filter((p) => defended(state, p, other(selectedPiece.side)))
            .map((p) => (
              <rect
                key={`zone${p.x}-${p.y}`}
                x={px(p.x) - 22}
                y={py(p.y) - 22}
                width="44"
                height="44"
                className="air-zone"
              />
            ))}
        {hint && (
          <path
            d={`M${px(hint.from.x)} ${py(hint.from.y)}L${px(hint.to.x)} ${py(hint.to.y)}`}
            className="hint-path"
            markerEnd="url(#hint-arrow)"
          />
        )}
        {Array.from({ length: 132 }, (_, i) => {
          const p = { x: i % 11, y: Math.floor(i / 11) },
            piece =
              selectedPiece && same(selectedPiece, p)
                ? selectedPiece
                : at(state, p),
            move = moves.find((m) => same(m.to, p));
          const chosen = !!piece && piece.id === selected;
          const occupants = state.pieces.filter((q) => same(q, p));
          const label = `${occupants.length > 1 ? occupants.map((q) => tr(names[q.kind], lang)).join(" + ") + ", " : ""}${coord(p)}${piece ? `, ${tr(names[piece.kind], lang)}, ${piece.side === "red" ? (lang === "vi" ? "đỏ" : "red") : lang === "vi" ? "xanh" : "blue"}` : ""}${move && showHelp ? (lang === "vi" ? ", hợp lệ" : ", legal") : ""}`;
          return (
            <g
              key={i}
              role="button"
              aria-label={label}
              aria-disabled={!enabled}
              aria-pressed={chosen}
              tabIndex={same(p, focus) ? 0 : -1}
              data-testid={`square-${coord(p)}`}
              transform={`translate(${px(p.x)} ${py(p.y)})`}
              className={`square ${piece?.side ?? ""} ${chosen ? "selected" : ""} ${enabled && piece?.side === state.turn ? "draggable-piece" : ""}`}
              onPointerDown={(e) => {
                suppressClick.current = false;
                if (
                  !enabled ||
                  !piece ||
                  piece.side !== state.turn ||
                  e.button !== 0 ||
                  !e.isPrimary ||
                  gesture.current
                )
                  return;
                gesture.current = {
                  id: e.pointerId,
                  piece,
                  x: e.clientX,
                  y: e.clientY,
                  active: false,
                  cell: "",
                  capture: e.currentTarget,
                };
                e.currentTarget.setPointerCapture(e.pointerId);
              }}
              onFocus={() => setFocus(p)}
              onClick={() => enabled && onSquare(p)}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  onClear();
                  return;
                }
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  if (enabled) onSquare(p);
                  return;
                }
                const delta: Record<string, [number, number]> = {
                  ArrowUp: [0, -1],
                  ArrowDown: [0, 1],
                  ArrowLeft: [-1, 0],
                  ArrowRight: [1, 0],
                };
                if (delta[e.key]) {
                  e.preventDefault();
                  const [dx, dy] = delta[e.key];
                  const next = {
                    x: Math.max(0, Math.min(10, p.x + dx)),
                    y: Math.max(0, Math.min(11, p.y + dy)),
                  };
                  setFocus(next);
                  root.current
                    ?.querySelector<SVGGElement>(
                      `[data-testid="square-${coord(next)}"]`,
                    )
                    ?.focus();
                }
              }}
            >
              <rect
                className="hit"
                x="-23"
                y="-23"
                width="46"
                height="46"
                rx="5"
              />
              {piece && (
                <g opacity={dragging?.piece.id === piece.id ? 0.3 : 1}>
                  <title>{tr(names[piece.kind], lang)}</title>
                  <PieceToken kind={piece.kind} side={piece.side} />
                </g>
              )}
              {occupants.length > 1 && (
                <g className="stack-badge" pointerEvents="none">
                  <circle cx="16" cy="-16" r="9" />
                  <text x="16" y="-12">
                    {occupants.length}
                  </text>
                </g>
              )}
              {chosen && <circle className="selection-ring" r="23" />}
              {move &&
                showHelp &&
                (piece ? (
                  <circle
                    r="23"
                    className={`capture-ring ${move.mode === "sacrifice" ? "trade" : ""}`}
                  />
                ) : (
                  <circle r="6" className="move-dot" />
                ))}
            </g>
          );
        })}
        {dragging && preview?.to && (
          <rect
            x={px(preview.to.x) - 23}
            y={py(preview.to.y) - 23}
            width="46"
            height="46"
            rx="5"
            className={`drop-target ${preview.error || risky ? "drop-danger" : "drop-safe"}`}
            pointerEvents="none"
          />
        )}
        {dragging &&
          preview?.report?.threats.flatMap((t) =>
            t.targets.map((target) => (
              <path
                key={`${t.attacker.id}-${target.id}`}
                d={`M${px(t.attacker.x)} ${py(t.attacker.y)}L${px(target.x)} ${py(target.y)}`}
                className="threat-line"
                pointerEvents="none"
              />
            )),
          )}
        {dragging && (
          <g
            className="drag-ghost"
            transform={`translate(${dragging.point.x} ${dragging.point.y})`}
            pointerEvents="none"
          >
            <PieceToken kind={dragging.piece.kind} side={dragging.piece.side} />
          </g>
        )}
      </svg>
      {dragging &&
        createPortal(
          <div
            className={`drag-warning ${preview?.error || risky ? "danger" : "safe"}`}
            role="status"
            data-testid="drag-preview"
            style={{
              left: Math.max(
                8,
                Math.min(dragging.clientX + 22, window.innerWidth - 332),
              ),
              top: Math.max(
                8,
                Math.min(dragging.clientY + 26, window.innerHeight - 288),
              ),
            }}
          >
            <strong>
              {preview?.to ? `${coord(preview.to)} · ` : ""}
              {preview?.error
                ? lang === "vi"
                  ? "Không thể thả tại đây"
                  : "Cannot drop here"
                : risky
                  ? lang === "vi"
                    ? "Cảnh báo trước khi thả"
                    : "Warning before you drop"
                  : preview?.report
                    ? lang === "vi"
                      ? "Chưa thấy nguy cơ bị bắt ngay"
                      : "No immediate capture found"
                    : lang === "vi"
                      ? "Thả ngoài bàn để hủy"
                      : "Drop outside the board to cancel"}
            </strong>
            {preview?.error && <p>{tr(ui[preview.error], lang)}</p>}
            {preview?.report && risky && (
              <RiskDetails report={preview.report} lang={lang} compact />
            )}
            {risky && (
              <small>
                {lang === "vi"
                  ? "Bạn có thể kéo sang ô khác. Thả để xem chi tiết trước khi xác nhận."
                  : "Move to another square, or release to review before confirming."}
              </small>
            )}
          </div>,
          document.body,
        )}
    </>
  );
}
