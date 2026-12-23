import { usePractice, clock } from "./common";
import { activeLogs, OUTCOMES } from "../storage/practice-store";
import { dailySeconds, dayKey } from "../domain/session";
import { totalWatchSeconds } from "../domain/study";
import { lesson, route } from "../controllers/practice";
import { shortTitle } from "../domain/course";
export function EffortReview() {
  const s = usePractice(),
    logs = activeLogs(s.logs),
    days = dailySeconds(logs),
    seconds = logs.reduce((n, l) => n + l.minutes * 60, 0),
    watch = totalWatchSeconds(s.watches),
    filter = route().params.get("day");
  const dates = Array.from({ length: 84 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - 83 + i);
      return dayKey(date);
    }),
    week = dates.slice(-7),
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
            <div className="heat-legend" aria-hidden="true">
              <span>少</span>
              <i className="heat-swatch level-0" />
              <i className="heat-swatch level-1" />
              <i className="heat-swatch level-2" />
              <i className="heat-swatch level-3" />
              <span>多</span>
            </div>
          </div>
          <div className="heatmap">
            {dates.map((d) => (
              <a
                key={d}
                className={`heat-cell level-${!days[d] ? 0 : days[d] < 300 ? 1 : days[d] < 900 ? 2 : 3} ${filter === d ? "is-active" : ""}`}
                data-day={d}
                href={`#history?day=${d}`}
                aria-label={`${d}，练习 ${clock(days[d] || 0)}`}
                title={`${d} · ${clock(days[d] || 0)}`}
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
          </div>
          <div className="week-bars" aria-label="最近七天练习时长">
            {week.map((d) => (
              <div className="bar-column" key={d}>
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
                      rx="5"
                    />
                  </svg>
                </div>
                <span>{d.slice(5)}</span>
              </div>
            ))}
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
