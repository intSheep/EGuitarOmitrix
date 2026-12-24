import { useState } from "react";
import { usePractice, clock } from "./common";
import { activeLogs, OUTCOMES } from "../storage/practice-store";
import { dailySeconds, dayKey } from "../domain/session";
import { totalWatchSeconds } from "../domain/study";
import { lesson, route } from "../controllers/practice";
import { shortTitle } from "../domain/course";

function heatmapMonthLabels(dates: string[]) {
  const labels: string[] = [];
  let prevMonth = -1;
  for (let col = 0; col < 12; col++) {
    const first = dates[col * 7];
    const month = Number(first.slice(5, 7));
    if (col === 0 || month !== prevMonth) {
      labels.push(`${month}月`);
      prevMonth = month;
    } else {
      labels.push("");
    }
  }
  return labels;
}

export function EffortReview() {
  const s = usePractice(),
    logs = activeLogs(s.logs),
    days = dailySeconds(logs),
    seconds = logs.reduce((n, l) => n + l.minutes * 60, 0),
    watch = totalWatchSeconds(s.watches),
    filter = route().params.get("day");
  const [hoveredHeatDay, setHoveredHeatDay] = useState<string | null>(null);
  const [hoveredWeekDay, setHoveredWeekDay] = useState<string | null>(null);
  const dates = Array.from({ length: 84 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - 83 + i);
      return dayKey(date);
    }),
    monthLabels = heatmapMonthLabels(dates),
    week = dates.slice(-7),
    todayStr = dates[dates.length - 1],
    max = Math.max(60, ...week.map((d) => days[d] || 0)),
    filteredLogs = logs.filter((l) => !filter || dailySeconds([l])[filter]);
  return (
    <>
      <div className="study-totals" aria-label="学习时长">
        <span className="study-total-pill is-primary">
          学习合计 <strong>{clock(seconds + watch)}</strong>
        </span>
        <span className="study-total-pill">练习 {clock(seconds)}</span>
        <span className="study-total-pill">看课 {clock(watch)}</span>
      </div>
      <div className="stat-grid">
        <article>
          <strong>{clock(seconds)}</strong>
          <span>全部课程累计</span>
        </article>
        <article>
          <strong>{logs.length}</strong>
          <span>次练习</span>
        </article>
        <article>
          <strong>{Object.keys(days).length}</strong>
          <span>个练习日</span>
        </article>
      </div>
      <div className="review-grid">
        <section className="review-panel">
          <div className="review-panel-head">
            <h2>最近十二周</h2>
            {hoveredHeatDay ? (
              <span className="review-hover-pill">
                {hoveredHeatDay} · {clock(days[hoveredHeatDay] || 0)}
              </span>
            ) : (
              <div className="heat-legend" aria-hidden="true">
                <span>少</span>
                <i className="heat-swatch level-0" />
                <i className="heat-swatch level-1" />
                <i className="heat-swatch level-2" />
                <i className="heat-swatch level-3" />
                <span>多</span>
              </div>
            )}
          </div>
          <div className="heat-months" aria-hidden="true">
            {monthLabels.map((label, idx) => (
              <span key={idx}>{label}</span>
            ))}
          </div>
          <div
            className="heatmap"
            onMouseLeave={() => setHoveredHeatDay(null)}
          >
            {dates.map((d) => (
              <a
                key={d}
                className={`heat-cell level-${!days[d] ? 0 : days[d] < 300 ? 1 : days[d] < 900 ? 2 : 3} ${filter === d ? "is-active" : ""}`}
                data-day={d}
                href={`#history?day=${d}`}
                aria-label={`${d}，练习 ${clock(days[d] || 0)}`}
                title={`${d} · ${clock(days[d] || 0)}`}
                onMouseEnter={() => setHoveredHeatDay(d)}
                onFocus={() => setHoveredHeatDay(d)}
                onBlur={() =>
                  setHoveredHeatDay((prev) => (prev === d ? null : prev))
                }
              />
            ))}
          </div>
          <div className="heat-labels">
            <span>{dates[0]}</span>
            <span>今天</span>
          </div>
        </section>
        <section className="review-panel">
          <div className="review-panel-head">
            <h2>最近七天</h2>
            {hoveredWeekDay && (
              <span className="review-hover-pill">
                {hoveredWeekDay === todayStr ? "今天" : hoveredWeekDay} ·{" "}
                {clock(days[hoveredWeekDay] || 0)}
              </span>
            )}
          </div>
          <div
            className="week-bars"
            aria-label="最近七天练习时长"
            onMouseLeave={() => setHoveredWeekDay(null)}
          >
            {week.map((d) => {
              const isToday = d === todayStr;
              const isHovered = hoveredWeekDay === d;
              return (
                <div
                  className={`bar-column ${isToday ? "is-today" : ""} ${isHovered ? "is-hovered" : ""}`}
                  key={d}
                  onMouseEnter={() => setHoveredWeekDay(d)}
                >
                  <strong>{clock(days[d] || 0)}</strong>
                  <div className="bar-track">
                    <svg
                      className="bar-svg"
                      viewBox="0 0 32 100"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                    >
                      <rect
                        x="0"
                        y={100 - (100 * (days[d] || 0)) / max}
                        width="32"
                        height={(100 * (days[d] || 0)) / max}
                        rx="6"
                      />
                    </svg>
                  </div>
                  <span>{isToday ? "今天" : d.slice(5)}</span>
                </div>
              );
            })}
          </div>
        </section>
      </div>
      {logs.length > 0 && (
        <section className="review-panel">
          <div className="review-panel-head">
            <h2>{filter ? `${filter} 练习记录` : "最近练习"}</h2>
            {filter && (
              <a className="button secondary compact" href="#history">
                全部记录
              </a>
            )}
          </div>
          {filteredLogs.length ? (
            filteredLogs.map((l) => (
              <a
                className="session-row"
                key={l.id}
                href={`#history?session=${l.id}`}
              >
                <span className="session-row-main">
                  <strong>{shortTitle(lesson(l.entryId))}</strong>
                  <small>{new Date(l.practicedAt).toLocaleString("zh-CN")}</small>
                </span>
                <span className="session-row-stats">
                  <span className="session-stat-time">
                    {clock(l.minutes * 60)}
                  </span>
                  {l.bpm && (
                    <span className="session-stat-tag">{l.bpm} BPM</span>
                  )}
                  {l.outcome && (
                    <span className={`session-stat-tag is-${l.outcome}`}>
                      {OUTCOMES[l.outcome]}
                    </span>
                  )}
                </span>
              </a>
            ))
          ) : (
            <p className="manage-empty">这一天没有练习记录</p>
          )}
        </section>
      )}
    </>
  );
}
