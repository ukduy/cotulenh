import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  CircleHelp,
  Expand,
  Flag,
  Lightbulb,
  Moon,
  Plus,
  RotateCcw,
  Shield,
  Sun,
  X,
} from "lucide-react";
import { Board, Glyph, type DragPreview } from "./components/Board";
import { RiskDetails } from "./components/RiskDetails";
import { analyzeRisk, hasRisk, type RiskReport } from "./game/threats";
import {
  applyMove,
  at,
  coord,
  explainInvalid,
  finishTurn,
  legalMoves,
  same,
  threatened,
  TYPES,
  type Kind,
  type Move,
  type Point,
} from "./game/engine";
import {
  encodeGame,
  freshGame,
  loadGame,
  SAVE_KEY,
  type Game,
} from "./game/storage";
import {
  descriptions,
  lessons,
  names,
  tr,
  ui,
  type Lang,
  type TextKey,
} from "./content";
function readSetting(key: string, fallback: string) {
  try {
    return localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
}
function Dialog({
  children,
  onClose,
  label,
}: {
  children: ReactNode;
  onClose: () => void;
  label: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
    return () => ref.current?.close();
  }, []);
  return (
    <dialog ref={ref} onCancel={onClose} aria-label={label}>
      <div className="dialog-body">{children}</div>
    </dialog>
  );
}
export default function App() {
  const [loaded] = useState(loadGame);
  const [game, setGame] = useState<Game>(loaded.game);
  const [lang, setLang] = useState<Lang>(() =>
    readSetting("cotulenh.lang", "vi") === "en" ? "en" : "vi",
  );
  const [dark, setDark] = useState(
    () => readSetting("cotulenh.theme", "light") === "dark",
  );
  const [difficulty, setDifficulty] = useState<"easy" | "medium">(() =>
    readSetting("cotulenh.level", "easy") === "medium" ? "medium" : "easy",
  );
  const [guided, setGuided] = useState(
    () => readSetting("cotulenh.guided", "true") !== "false",
  );
  const [page, setPage] = useState<"play" | "learn" | "rules">("play");
  const [selected, setSelected] = useState<string>();
  const [handbook, setHandbook] = useState<Kind>("infantry");
  const [notice, setNotice] = useState<TextKey | "">(
    loaded.error ? "storageBad" : "",
  );
  const [saved, setSaved] = useState(true);
  const [hint, setHint] = useState<Move>();
  const [hinting, setHinting] = useState(false);
  const [workerError, setWorkerError] = useState(false);
  const [retry, setRetry] = useState(0);
  const [review, setReview] = useState<number | null>(null);
  const [newDialog, setNewDialog] = useState(false);
  const [warning, setWarning] = useState<RiskReport>();
  const [dragPreview, setDragPreview] = useState<DragPreview>();
  const [large, setLarge] = useState(false);
  const [lessonIndex, setLessonIndex] = useState(0);
  const [exercise, setExercise] = useState(lessons[0].state);
  const [lessonDone, setLessonDone] = useState(false);
  const [completed, setCompleted] = useState<number[]>(() => {
    try {
      const a = JSON.parse(readSetting("cotulenh.lessons", "[]"));
      return Array.isArray(a)
        ? a.filter(
            (v: unknown) =>
              typeof v === "number" &&
              Number.isInteger(v) &&
              v >= 0 &&
              v < lessons.length,
          )
        : [];
    } catch {
      return [];
    }
  });
  const t = (key: TextKey) => tr(ui[key], lang);
  const current = game.states.at(-1)!;
  const state =
    page === "learn" ? exercise : game.states[review ?? game.states.length - 1];
  const selectedPiece = state.pieces.find((p) => p.id === selected);
  const moves = useMemo(
    () => (selected ? legalMoves(state, selected) : []),
    [state, selected],
  );
  const riskCache = useMemo(() => new Map<string, RiskReport>(), [state]);
  function riskFor(move: Move) {
    const key = `${move.piece}:${move.to.x},${move.to.y}`;
    let risk = riskCache.get(key);
    if (!risk) {
      risk = analyzeRisk(state, move);
      riskCache.set(key, risk);
    }
    return risk;
  }
  function previewDrag(id: string, to?: Point) {
    if (!to) {
      setDragPreview({});
      return;
    }
    const piece = state.pieces.find((p) => p.id === id);
    if (!piece) return;
    const move = legalMoves(state, id).find((m) => same(m.to, to));
    setDragPreview(
      move
        ? { to, report: riskFor(move) }
        : { to, error: explainInvalid(state, piece, to) },
    );
  }
  const playing = page === "play" && review === null;
  const aiBusy =
    playing && current.turn === "blue" && !current.winner && !workerError;
  const enabled =
    (page === "learn" && !lessonDone) ||
    (playing && current.turn === "red" && !current.winner && !hinting);
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    document.documentElement.lang = lang;
    document.title =
      lang === "vi"
        ? "Cờ tư lệnh · Học qua từng nước đi"
        : "Commander chess · Learn with every move";
    try {
      localStorage.setItem("cotulenh.lang", lang);
      localStorage.setItem("cotulenh.theme", dark ? "dark" : "light");
      localStorage.setItem("cotulenh.level", difficulty);
      localStorage.setItem("cotulenh.guided", String(guided));
      localStorage.setItem("cotulenh.lessons", JSON.stringify(completed));
    } catch {
      /* settings can remain in memory */
    }
  }, [dark, lang, difficulty, guided, completed]);
  useEffect(() => {
    try {
      localStorage.setItem(SAVE_KEY, encodeGame(game));
      setSaved(true);
    } catch {
      setSaved(false);
    }
  }, [game]);
  function commit(move: Move) {
    setGame((g) => ({
      moves: [...g.moves, move],
      states: [...g.states, finishTurn(applyMove(g.states.at(-1)!, move))],
    }));
    setSelected(undefined);
    setHint(undefined);
    setNotice("");
    setWarning(undefined);
  }
  useEffect(() => {
    if (
      !playing ||
      current.winner ||
      workerError ||
      !(current.turn === "blue" || hinting)
    )
      return;
    let stopped = false;
    let worker: Worker;
    const fail = () => {
      if (!stopped) {
        setWorkerError(true);
        setHinting(false);
      }
    };
    try {
      worker = new Worker(new URL("./game/ai.worker.ts", import.meta.url), {
        type: "module",
      });
    } catch {
      fail();
      return;
    }
    const timer = window.setTimeout(fail, 15000);
    worker.onerror = fail;
    worker.onmessage = (e) => {
      if (stopped) return;
      clearTimeout(timer);
      if (!e.data.ok) {
        fail();
        return;
      }
      const move = e.data.move as Move | null;
      if (current.turn === "blue") {
        if (move) commit(move);
        else
          setGame((g) => ({
            ...g,
            states: [...g.states.slice(0, -1), finishTurn(current)],
          }));
      } else {
        setHint(move ?? undefined);
        setSelected(move?.piece);
        setHinting(false);
      }
    };
    worker.postMessage({
      state: current,
      difficulty: hinting ? "medium" : difficulty,
    });
    return () => {
      stopped = true;
      clearTimeout(timer);
      worker.terminate();
    };
  }, [current, playing, hinting, difficulty, retry, workerError]);
  function navigate(next: typeof page) {
    setPage(next);
    setSelected(undefined);
    setHint(undefined);
    setHinting(false);
    setNotice("");
    setWarning(undefined);
    setReview(null);
    setWorkerError(false);
  }
  function choose(p: Point, sourceId?: string) {
    const piece = at(state, p);
    if (
      !sourceId &&
      piece?.side === state.turn &&
      !moves.some((m) => same(m.to, p))
    ) {
      setSelected(piece.id === selected ? undefined : piece.id);
      setHandbook(piece.kind);
      setNotice(piece.kind === "headquarters" ? "headquarters" : "");
      setHint(undefined);
      return;
    }
    const source = sourceId
      ? state.pieces.find((p) => p.id === sourceId)
      : selectedPiece;
    if (!source) {
      setNotice("select");
      return;
    }
    const move = legalMoves(state, source.id).find((m) => same(m.to, p));
    if (!move) {
      setNotice(explainInvalid(state, source, p));
      return;
    }
    if (page === "learn") {
      const lesson = lessons[lessonIndex];
      if (move.piece !== lesson.piece || !same(move.to, lesson.target)) {
        setNotice("lessonTry");
        return;
      }
    }
    {
      const risk = riskFor(move);
      if (hasRisk(risk)) {
        setWarning(risk);
        return;
      }
    }
    finishUserMove(move);
  }
  function finishUserMove(move: Move) {
    setWarning(undefined);
    setDragPreview(undefined);
    if (page === "learn") {
      setExercise(applyMove(state, move));
      setLessonDone(true);
      setCompleted((v) => (v.includes(lessonIndex) ? v : [...v, lessonIndex]));
      setNotice("lessonCorrect");
      setSelected(undefined);
    } else commit(move);
  }
  function undo() {
    setGame((g) => {
      const n = g.states.at(-1)!.turn === "blue" ? 1 : 2;
      return {
        states: g.states.slice(0, Math.max(1, g.states.length - n)),
        moves: g.moves.slice(0, Math.max(0, g.moves.length - n)),
      };
    });
    setSelected(undefined);
    setHint(undefined);
    setHinting(false);
    setWorkerError(false);
    setReview(null);
    setNotice("");
  }
  function reset() {
    setGame(freshGame());
    setNewDialog(false);
    setReview(null);
    setSelected(undefined);
    setHint(undefined);
    setWorkerError(false);
    setHinting(false);
    setNotice("");
  }
  function openLesson(i: number) {
    setLessonIndex(i);
    setExercise(lessons[i].state);
    setLessonDone(false);
    setSelected(undefined);
    setNotice("");
  }
  const activeKind = selectedPiece?.kind ?? handbook;
  const last =
    page === "play" ? game.moves[(review ?? game.moves.length) - 1] : undefined;
  const danger =
    playing &&
    !current.winner &&
    current.turn === "red" &&
    threatened(current, "red");
  const resultText =
    current.winner === "red"
      ? "won"
      : current.winner === "blue"
        ? "lost"
        : "draw";
  const resultReason = current.reason
    ? {
        commander: ["Tư lệnh đã bị bắt.", "The commander was captured."],
        trapped: ["Không còn nước đi hợp lệ.", "No legal moves remain."],
        repetition: ["Thế cờ lặp lại ba lần.", "Threefold repetition."],
        quiet: [
          "120 lượt liên tiếp không bắt quân.",
          "120 plies without a capture.",
        ],
        limit: [
          "Đã đạt giới hạn 400 lượt luyện tập.",
          "The 400-ply training limit was reached.",
        ],
      }[current.reason][lang === "vi" ? 0 : 1]
    : "";
  return (
    <>
      <header className="topbar">
        <a
          className="brand"
          href="#"
          onClick={(e) => {
            e.preventDefault();
            navigate("play");
          }}
        >
          <span className="brand-mark">
            <Flag size={23} />
          </span>
          <span>
            {t("title")}
            <small>{t("tagline")}</small>
          </span>
        </a>
        <nav
          aria-label={lang === "vi" ? "Điều hướng chính" : "Main navigation"}
        >
          {(["play", "learn", "rules"] as const).map((p) => (
            <button
              key={p}
              className={page === p ? "nav-active" : ""}
              onClick={() => navigate(p)}
              aria-current={page === p ? "page" : undefined}
            >
              {t(p)}
            </button>
          ))}
        </nav>
        <div className="preferences">
          <button
            className="icon-button language"
            onClick={() => setLang(lang === "vi" ? "en" : "vi")}
            aria-label={
              lang === "vi" ? "Switch to English" : "Chuyển sang tiếng Việt"
            }
          >
            {lang === "vi" ? "EN" : "VI"}
          </button>
          <button
            className="icon-button"
            onClick={() => setDark(!dark)}
            aria-label={t(dark ? "light" : "dark")}
          >
            {dark ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>
      </header>
      <main>
        <div className="page-heading">
          <div>
            <h1>{t(page)}</h1>
            <p>
              {page === "learn"
                ? t("lessonsIntro")
                : page === "rules"
                  ? t("rulesIntro")
                  : lang === "vi"
                    ? "Chậm một chút. Hiểu thêm một nước."
                    : "Take your time. Discover your next move."}
            </p>
          </div>
          {page === "play" ? (
            <button
              className="primary"
              onClick={() => (game.moves.length ? setNewDialog(true) : reset())}
            >
              <Plus size={18} />
              {t("newGame")}
            </button>
          ) : (
            <button className="secondary" onClick={() => navigate("play")}>
              <ArrowLeft size={17} />
              {t("back")}
            </button>
          )}
        </div>
        {page === "rules" ? (
          <article className="rules-page">
            <div className="rules-intro">
              <Shield size={32} />
              <div>
                <h2>{t("training")}</h2>
                <p>{t("rulesIntro")}</p>
              </div>
            </div>
            <h2>
              {lang === "vi" ? "Bàn cờ và địa hình" : "Board and terrain"}
            </h2>
            <p>{t("rulesTerrain")}</p>
            <h2>
              {lang === "vi" ? "Lượt đi và kết quả" : "Turns and outcomes"}
            </h2>
            <p>{t("rulesEnd")}</p>
            <h2>
              {lang === "vi" ? "Phạm vi phiên bản" : "Variant boundaries"}
            </h2>
            <p>{t("rulesLimits")}</p>
            <h2>{t("pieces")}</h2>
            <div className="rules-pieces">
              {TYPES.map((kind) => (
                <section key={kind}>
                  <Glyph kind={kind} />
                  <div>
                    <h3>{tr(names[kind], lang)}</h3>
                    <p>{tr(descriptions[kind], lang)}</p>
                  </div>
                </section>
              ))}
            </div>
            <h2>{t("sources")}</h2>
            <p>
              <a
                href="https://zigavn.com/co-tu-lenh"
                target="_blank"
                rel="noreferrer"
              >
                Ziga —{" "}
                {lang === "vi"
                  ? "Hướng dẫn cờ tư lệnh"
                  : "Commander chess guide"}
              </a>{" "}
              ·{" "}
              <a
                href="https://thaytung.com.vn/THAYTUNG/COTULENH/"
                target="_blank"
                rel="noreferrer"
              >
                Thầy Tùng —{" "}
                {lang === "vi"
                  ? "Bản luật gọn tham khảo"
                  : "Simplified variant reference"}
              </a>
            </p>
            <p>
              {lang === "vi"
                ? "Ứng dụng tự xây dựng, không sao chép mã nguồn hay hình ảnh của các trang tham khảo. Quy tắc áp dụng được mô tả ngay tại đây."
                : "Independently implemented. No source code or artwork from the reference sites is used. Applied rules are documented here."}
            </p>
          </article>
        ) : (
          <div className="workspace">
            <section className="play-column" aria-label={t("play")}>
              {page === "learn" && (
                <div className="lesson-banner">
                  <span className="lesson-number">
                    {lessonIndex + 1}/{lessons.length}
                  </span>
                  <div>
                    <h2>{tr(lessons[lessonIndex].title, lang)}</h2>
                    <p>{tr(lessons[lessonIndex].body, lang)}</p>
                  </div>
                </div>
              )}
              <div className="opponent-strip">
                <div className="avatar blue-avatar">
                  <Shield size={22} />
                </div>
                <div>
                  <strong>
                    {page === "learn" ? t("lessonLabel") : t("computer")}
                  </strong>
                  <span>
                    {page === "learn" ? t("training") : t(difficulty)}
                  </span>
                </div>
                {page === "play" && (
                  <label className="level-select">
                    <span className="sr-only">{t("difficulty")}</span>
                    <select
                      value={difficulty}
                      onChange={(e) => {
                        setDifficulty(e.target.value as "easy" | "medium");
                        setWorkerError(false);
                      }}
                    >
                      <option value="easy">{t("easy")}</option>
                      <option value="medium">{t("medium")}</option>
                    </select>
                  </label>
                )}
              </div>
              <div className={`board-scroll ${large ? "large" : ""}`}>
                <Board
                  state={state}
                  selected={selected}
                  moves={moves}
                  last={last}
                  hint={hint}
                  lang={lang}
                  enabled={enabled}
                  showHelp={guided || page === "learn"}
                  onSquare={choose}
                  onClear={() => setSelected(undefined)}
                  preview={dragPreview}
                  onDragStart={(id) => {
                    setSelected(id);
                    setHint(undefined);
                    setNotice("");
                  }}
                  onDragPreview={previewDrag}
                  onDrop={(id, to) => choose(to, id)}
                  onDragEnd={() => setDragPreview(undefined)}
                />
              </div>
              {selectedPiece &&
                state.pieces.filter((p) => same(p, selectedPiece)).length >
                  1 && (
                  <section
                    className="stack-selector"
                    aria-label={
                      lang === "vi"
                        ? "Chọn quân trong tổ hợp"
                        : "Choose a unit in the group"
                    }
                  >
                    <strong>
                      {lang === "vi"
                        ? "Chọn quân để đi"
                        : "Choose a unit to move"}{" "}
                      · {coord(selectedPiece)}
                    </strong>
                    <div>
                      {state.pieces
                        .filter((p) => same(p, selectedPiece))
                        .map((p) => (
                          <button
                            key={p.id}
                            className="secondary"
                            disabled={!enabled}
                            aria-pressed={selected === p.id}
                            onClick={() => {
                              setSelected(p.id);
                              setHandbook(p.kind);
                              setNotice("");
                            }}
                          >
                            <Glyph kind={p.kind} size={18} />
                            {tr(names[p.kind], lang)}
                            <small>
                              {p.aboard
                                ? lang === "vi"
                                  ? "Rời tổ hợp"
                                  : "Leave group"
                                : lang === "vi"
                                  ? "Cả tổ hợp"
                                  : "Whole group"}
                            </small>
                          </button>
                        ))}
                    </div>
                    <p>
                      {lang === "vi"
                        ? "Chọn phương tiện để chở cả nhóm; chọn quân bên trong để đi riêng. Mỗi thao tác dùng một lượt. Phương tiện bị bắt sẽ mất cả quân đang chở."
                        : "Select the carrier to move the group, or a passenger to leave. Each action takes one turn. Capturing the carrier removes its passengers too."}
                    </p>
                  </section>
                )}
              <div className="player-strip">
                <div className="avatar red-avatar">
                  <Flag size={22} />
                </div>
                <div>
                  <strong>{t("you")}</strong>
                  <span className={aiBusy ? "thinking" : ""} role="status">
                    {review !== null
                      ? `${t("review")} · ${review}`
                      : page === "learn"
                        ? t(lessonDone ? "completed" : "yourTurn")
                        : current.winner
                          ? t(resultText)
                          : aiBusy
                            ? t("aiTurn")
                            : workerError
                              ? t("workerError")
                              : t("yourTurn")}
                  </span>
                </div>
                <button
                  className="secondary expand-button"
                  onClick={() => setLarge(!large)}
                  aria-label={t(large ? "compact" : "expand")}
                  title={t(large ? "compact" : "expand")}
                >
                  <Expand size={17} />
                  <span>{t(large ? "compact" : "expand")}</span>
                </button>
              </div>
              <div className="board-actions">
                {page === "play" ? (
                  <>
                    <button
                      className="secondary"
                      disabled={
                        !playing ||
                        current.turn !== "red" ||
                        !!current.winner ||
                        hinting
                      }
                      onClick={() => {
                        setWorkerError(false);
                        setHinting(true);
                        setHint(undefined);
                      }}
                    >
                      <Lightbulb size={18} />
                      {t(hinting ? "thinkingHint" : "hint")}
                    </button>
                    <button
                      className="secondary"
                      disabled={!game.moves.length}
                      onClick={undo}
                    >
                      <RotateCcw size={17} />
                      {t("undo")}
                    </button>
                    <label className="switch">
                      <input
                        type="checkbox"
                        checked={guided}
                        onChange={(e) => setGuided(e.target.checked)}
                      />
                      <span className="switch-track" />
                      {t("guide")}
                    </label>
                  </>
                ) : (
                  <>
                    <button
                      className="secondary"
                      onClick={() => openLesson(lessonIndex)}
                    >
                      <RotateCcw size={17} />
                      {t("restartLesson")}
                    </button>
                    {lessonDone && (
                      <button
                        className="primary"
                        onClick={() =>
                          lessonIndex + 1 < lessons.length
                            ? openLesson(lessonIndex + 1)
                            : navigate("play")
                        }
                      >
                        {t(
                          lessonIndex + 1 < lessons.length
                            ? "nextLesson"
                            : "play",
                        )}
                        <ArrowRight size={17} />
                      </button>
                    )}
                  </>
                )}
              </div>
              <div className="feedback" aria-live="polite">
                {notice && (
                  <p
                    className={
                      notice === "lessonCorrect" ? "success" : "message"
                    }
                  >
                    {t(notice)}
                  </p>
                )}
                {danger && (
                  <p className="warning">
                    <Shield size={18} />
                    {t("danger")}
                  </p>
                )}
                {hint && (
                  <p className="hint-message">
                    <Lightbulb size={18} />
                    <span>
                      <strong>
                        {coord(hint.from)} → {coord(hint.to)} · {t(hint.mode)}
                      </strong>
                      <br />
                      {t("hintExplain")}
                    </span>
                  </p>
                )}
                {workerError && playing && (
                  <p className="warning">
                    {t("workerError")}{" "}
                    <button
                      onClick={() => {
                        setWorkerError(false);
                        setRetry((v) => v + 1);
                      }}
                    >
                      {t("retry")}
                    </button>
                  </p>
                )}
                {review !== null && (
                  <button
                    className="primary"
                    onClick={() => {
                      setReview(null);
                      setSelected(undefined);
                    }}
                  >
                    {t("live")}
                  </button>
                )}
              </div>
              {current.winner && playing && (
                <section className="result" role="status">
                  <Flag size={28} />
                  <h2>{t(resultText)}</h2>
                  <p>{resultReason}</p>
                  <p>{t("summary")}</p>
                  <button
                    className="primary"
                    onClick={() => setNewDialog(true)}
                  >
                    {t("again")}
                  </button>
                </section>
              )}
              <p className="keyboard-help">{t("keyboard")}</p>
            </section>
            <aside className="learning-panel">
              {page === "learn" ? (
                <section className="lesson-list">
                  <h2>
                    {lang === "vi" ? "Lộ trình làm quen" : "Your learning path"}
                  </h2>
                  <p>{t("lessonHelp")}</p>
                  {lessons.map((lesson, i) => (
                    <button
                      key={i}
                      className={lessonIndex === i ? "lesson-active" : ""}
                      onClick={() => openLesson(i)}
                    >
                      <span className="step-index">
                        {completed.includes(i) ? <Check size={16} /> : i + 1}
                      </span>
                      <span>{tr(lesson.title, lang)}</span>
                      <ChevronRight size={15} />
                    </button>
                  ))}
                  <small>{t("notSavedLesson")}</small>
                </section>
              ) : (
                <section className="coach-intro">
                  <div className="section-title">
                    <BookOpen size={20} />
                    <h2>{t("guideTitle")}</h2>
                  </div>
                  <p>{t("guideBody")}</p>
                  <button
                    className="text-link"
                    onClick={() => navigate("learn")}
                  >
                    {lang === "vi"
                      ? "Bắt đầu với 6 bài học"
                      : "Start with 6 lessons"}
                    <ArrowRight size={16} />
                  </button>
                </section>
              )}
              <section className="piece-guide">
                <div className="specimen">
                  <Glyph kind={activeKind} size={36} />
                </div>
                <div>
                  <h2>{tr(names[activeKind], lang)}</h2>
                </div>
                <p>{tr(descriptions[activeKind], lang)}</p>
                {selectedPiece && (
                  <span className="guide-meta">
                    {coord(selectedPiece)} · {moves.length}{" "}
                    {lang === "vi" ? "nước hợp lệ" : "legal moves"}
                  </span>
                )}
              </section>
              <div className="piece-index" aria-label={t("pieces")}>
                {TYPES.map((kind) => (
                  <button
                    key={kind}
                    aria-label={tr(names[kind], lang)}
                    title={tr(names[kind], lang)}
                    aria-pressed={activeKind === kind}
                    onClick={() => {
                      setHandbook(kind);
                      setSelected(undefined);
                    }}
                  >
                    <Glyph kind={kind} size={20} />
                  </button>
                ))}
              </div>
              <div className="legend">
                <span>
                  <i className="legend-dot" />
                  {t("legal")}
                </span>
                <span>
                  <i className="legend-ring" />
                  {t("capture")}
                </span>
                {selectedPiece?.kind === "aircraft" && (
                  <span>
                    <i className="legend-zone" />
                    {t("airZone")}
                  </span>
                )}
              </div>
              {page === "play" && (
                <section className="history">
                  <div className="section-title">
                    <h2>{t("history")}</h2>
                    <span>{game.moves.length}</span>
                  </div>
                  {!game.moves.length ? (
                    <div className="empty-history">
                      <span>—</span>
                      <p>{t("emptyHistory")}</p>
                    </div>
                  ) : (
                    <ol>
                      {game.moves.map((move, i) => {
                        const piece = game.states[i].pieces.find(
                          (p) => p.id === move.piece,
                        )!;
                        return (
                          <li key={i}>
                            <button
                              className={
                                review === i + 1 ? "history-active" : ""
                              }
                              onClick={() => {
                                setReview(i + 1);
                                setSelected(undefined);
                                setHinting(false);
                                setHint(undefined);
                              }}
                            >
                              <span className={`move-side ${piece.side}`}>
                                {i + 1}
                              </span>
                              <span>
                                {tr(names[piece.kind], lang)}
                                <small>
                                  {move.board
                                    ? lang === "vi"
                                      ? "Vào tổ hợp"
                                      : "Board"
                                    : move.pickup
                                      ? lang === "vi"
                                        ? "Đón quân"
                                        : "Pick up"
                                      : t(move.mode)}
                                </small>
                              </span>
                              <strong>
                                {coord(move.from)} {move.capture ? "×" : "→"}{" "}
                                {coord(move.to)}
                              </strong>
                            </button>
                          </li>
                        );
                      })}
                    </ol>
                  )}
                </section>
              )}
              <button className="rules-note" onClick={() => navigate("rules")}>
                <CircleHelp size={19} />
                <span>
                  <strong>{t("training")}</strong>
                  <small>{t("trainingNote")}</small>
                </span>
                <ChevronRight size={16} />
              </button>
            </aside>
          </div>
        )}
        <footer>
          <span>
            {t("title")} · {t("training")}
          </span>
          <span>{t(saved ? "saved" : "saveError")}</span>
        </footer>
      </main>
      {newDialog && (
        <Dialog label={t("resetTitle")} onClose={() => setNewDialog(false)}>
          <button
            className="dialog-close icon-button"
            aria-label={t("close")}
            onClick={() => setNewDialog(false)}
          >
            <X size={20} />
          </button>
          <h2>{t("resetTitle")}</h2>
          <p>{t("resetBody")}</p>
          <div className="dialog-actions">
            <button className="secondary" onClick={() => setNewDialog(false)}>
              {t("cancel")}
            </button>
            <button className="primary" onClick={reset}>
              {t("resetConfirm")}
            </button>
          </div>
        </Dialog>
      )}
      {warning && (
        <Dialog
          label={t("confirmWarning")}
          onClose={() => setWarning(undefined)}
        >
          <Shield size={30} />
          <h2>
            {lang === "vi" ? "Một nước cần cân nhắc" : "A move to consider"}
          </h2>
          <p>
            {coord(warning.move.from)} → {coord(warning.move.to)}
          </p>
          <RiskDetails report={warning} lang={lang} />
          <div className="dialog-actions">
            <button className="secondary" onClick={() => setWarning(undefined)}>
              {t("reconsider")}
            </button>
            <button
              className="primary"
              onClick={() => finishUserMove(warning.move)}
            >
              {t("continueMove")}
            </button>
          </div>
        </Dialog>
      )}
    </>
  );
}
