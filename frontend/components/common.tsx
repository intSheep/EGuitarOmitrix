import { useSyncExternalStore } from "react";
import { getSnapshot, subscribe, assignment } from "../controllers/practice";
import { teacherPrescription, todayPractice } from "../domain/prescription";
export const usePractice = () =>
  useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
export const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)
    .toString()
    .padStart(2, "0")}:${Math.floor(seconds % 60)
    .toString()
    .padStart(2, "0")}`;
export function DailyProgress({
  id,
  compact = false,
}: {
  id: string;
  compact?: boolean;
}) {
  const s = usePractice(),
    a = assignment(id),
    p = teacherPrescription(a),
    v = todayPractice(s.logs, s.draft, a);
  return (
    <section
      className={`daily-progress ${compact ? "is-compact" : ""}`}
      aria-label="本课今日进度"
    >
      <div className="daily-heading">
        <h3>今日进度</h3>
        <div className="daily-values">
          <span>
            已练 <strong>{clock(v.seconds)}</strong>
          </span>
          {v.remainingSeconds !== null && (
            <span className={v.completed ? "daily-done-pill" : undefined}>
              {v.completed ? (
                "今日达标 ✓"
              ) : (
                <>
                  还差 <strong>{clock(v.remainingSeconds)}</strong>
                </>
              )}
            </span>
          )}
        </div>
      </div>
      {v.targetSeconds !== null && (
        <progress
          className={v.completed ? "is-complete" : undefined}
          aria-label="本课今天已练时长"
          max={v.targetSeconds}
          value={Math.min(v.seconds, v.targetSeconds)}
        />
      )}
      <div className="prescription-specs">
        <div className="spec-card">
          <span className="spec-label">老师每日要求</span>
          <p className="teacher-dose">
            {p.dailyMinutes === null
              ? "每日时长未明确"
              : `每天 ${p.dailyMinutes} 分钟`}
          </p>
        </div>
        <div className="spec-card">
          <span className="spec-label">速度与节拍</span>
          <p className="teacher-tempo">{p.tempo}</p>
        </div>
      </div>
    </section>
  );
}
export function Requirements({
  id,
  compact = false,
}: {
  id: string;
  compact?: boolean;
}) {
  const a = assignment(id);
  return a ? (
    <section className={`requirements ${compact ? "is-compact" : ""}`}>
      <h3>练习要求</h3>
      <ul>
        {a.summary
          .split(/[；。]/)
          .filter(Boolean)
          .map((line, i) => (
            <li key={i}>{line}</li>
          ))}
      </ul>
      <DailyProgress id={id} compact={compact} />
    </section>
  ) : null;
}
