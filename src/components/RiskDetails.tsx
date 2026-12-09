import { coord } from "../game/engine";
import type { RiskReport } from "../game/threats";
import { descriptions, names, tr, type Lang } from "../content";
import { Glyph } from "./PieceArt";
export function RiskDetails({
  report,
  lang,
  compact = false,
}: {
  report: RiskReport;
  lang: Lang;
  compact?: boolean;
}) {
  const vi = lang === "vi";
  return (
    <div className={compact ? "risk-details compact" : "risk-details"}>
      {report.sacrifice && (
        <div className="sacrifice-note">
          <strong>
            {vi
              ? "Máy bay sẽ bị mất ngay khi tấn công."
              : "The aircraft will be lost immediately on attack."}
          </strong>
          <p>
            {vi ? "Quân sẽ mất: " : "Units lost: "}
            {report.losses.map((p) => tr(names[p.kind], lang)).join(", ")}
          </p>
          <p>
            {vi ? "Vùng phòng không của: " : "Air defence from: "}
            {report.defenders
              .map((p) => `${tr(names[p.kind], lang)} ${coord(p)}`)
              .join(", ")}
            .
          </p>
          {!compact &&
            report.defenders.map((p) => (
              <p key={p.id}>
                <strong>
                  {tr(names[p.kind], lang)} {coord(p)}:{" "}
                </strong>
                {tr(descriptions[p.kind], lang)}
              </p>
            ))}
        </div>
      )}
      {(compact ? report.threats.slice(0, 2) : report.threats).map((threat) => (
        <section className="threat-detail" key={threat.attacker.id}>
          <h3>
            <Glyph kind={threat.attacker.kind} size={22} />
            {tr(names[threat.attacker.kind], lang)}{" "}
            <span>{coord(threat.attacker)}</span>
          </h3>
          <p>
            {vi ? "Có thể bắt " : "Can capture "}
            {threat.targets
              .map((p) => `${tr(names[p.kind], lang)} ${coord(p)}`)
              .join(", ")}
            {vi ? " ở lượt kế tiếp." : " on the next turn."}
          </p>
          {!compact && (
            <>
              <p className="threat-rule">
                {tr(descriptions[threat.attacker.kind], lang)}
              </p>
              <details open>
                <summary>
                  {vi
                    ? "Các đích hợp lệ sau nước này"
                    : "Legal destinations after this move"}{" "}
                  ({threat.moves.length})
                </summary>
                <ul className="threat-destinations">
                  {threat.moves.map((m) => (
                    <li key={`${m.to.x}-${m.to.y}-${m.mode}`}>
                      <strong>{coord(m.to)}</strong>
                      {m.capture ? " ×" : ""}
                      {m.mode === "strike"
                        ? vi
                          ? " · bắn tại chỗ"
                          : " · stationary strike"
                        : m.mode === "sacrifice"
                          ? vi
                            ? " · đổi quân"
                            : " · sacrifice"
                          : ""}
                    </li>
                  ))}
                </ul>
                <small>
                  {vi
                    ? "×: mục tiêu có thể bắt. Danh sách đã xét vật cản, địa hình và an toàn Tư lệnh."
                    : "×: capturable target. Blockers, terrain and commander safety are taken into account."}
                </small>
              </details>
            </>
          )}
        </section>
      ))}
      {compact && report.threats.length > 2 && (
        <small>
          +{report.threats.length - 2}{" "}
          {vi
            ? "quân đe dọa khác; thả để xem đầy đủ."
            : "other attackers; release for full details."}
        </small>
      )}
      {!compact && (
        <p className="risk-scope">
          {vi
            ? "Đây là khả năng bị bắt trong một lượt, không có nghĩa máy chắc chắn sẽ chọn nước đó."
            : "These are possible captures in one reply, not a prediction of the computer’s choice."}
        </p>
      )}
    </div>
  );
}
