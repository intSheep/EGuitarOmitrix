import { checkUpdates, isAndroid } from "../platform/client";
import { EffortReview } from "./effort-review";
import { useEffect, useId, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import * as c from "../controllers/practice";
import { attachLightDismiss } from "../platform/dialog-utils";
import { usePractice, clock } from "./common";
import { Button } from "./ui/button";
import {
  KINDS,
  STAGES,
  shortTitle,
  relatedEntries,
  videoUrl,
  filterEntries,
} from "../domain/course";
import { optionalNumber } from "../domain/guidance";
import { OUTCOMES, activeLogs } from "../storage/practice-store";
import {
  reviewGroups,
  chartCoordinates,
  type ChartPoint,
} from "../domain/review-model";
import {
  watchSeconds,
  parseWatchTime,
  totalWatchSeconds,
} from "../domain/study";
import {
  message,
  type Outcome,
  type Entry,
  type PracticeLog,
} from "../domain/types";

export function Materials({ id }: { id: string }) {
  const s = usePractice(),
    e = c.lesson(id),
    a = c.assignment(id);
  const row = (item: Entry, label: string, from?: number) => (
    <a
      key={`${item.id}-${from}`}
      id={item.id === id && from === undefined ? "video-launch" : undefined}
      className="material-row"
      data-watch={item.id}
      href={videoUrl(s.course!, item, from)}
      target="_blank"
      rel="noreferrer"
      onClick={(ev) => {
        if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
        ev.preventDefault();
        void c.launchMaterial(item.id, from).catch((e) => c.notify(message(e)));
      }}
    >
      <span>
        <strong>{label}</strong>
        <small>
          P{String(item.page).padStart(3, "0")} · {shortTitle(item)}
          {from !== undefined ? ` · ${clock(from)}` : ""}
        </small>
      </span>
      <span className="material-arrow" aria-hidden="true">
        ↗
      </span>
    </a>
  );
  return (
    <section className="materials-body">
      <div className="material-list">
        {row(e, e.kind === "lesson" ? "老师讲解" : KINDS[e.kind])}
        {a?.evidence && row(e, "本课练习要求", a.evidence.from)}
        {relatedEntries(s.course!, e).map((x) => row(x, KINDS[x.kind]))}
      </div>
    </section>
  );
}
export function WatchPanel() {
  const s = usePractice(),
    d = s.watchDraft;
  return d ? <WatchConfirmation key={d.id + String(d.endedAt)} /> : null;
}
function WatchConfirmation() {
  const s = usePractice(),
    d = s.watchDraft!;
  const [value, setValue] = useState(clock(Math.min(86400, watchSeconds(d)))),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const save = async (seconds: number | null) => {
    if (busy) return;
    setBusy(true);
    try {
      await c.confirmViewing(seconds);
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <section className="study-panel" aria-label="看课计时">
      <div className="study-panel-head">
        <div>
          <h2>{d.endedAt === null ? "看课计时中" : "确认看课时长"}</h2>
          <p>{shortTitle(c.lesson(d.entryId))}</p>
        </div>
        <strong data-watch-clock>{clock(watchSeconds(d))}</strong>
      </div>
      {d.endedAt === null ? (
        <div className="study-actions">
          <Button
            data-action="watch-stop"
            onClick={() => c.run(() => c.endWatch())}
          >
            结束看课计时
          </Button>
        </div>
      ) : (
        <form
          id="watch-form"
          onSubmit={(e) => {
            e.preventDefault();
            try {
              void save(parseWatchTime(value));
            } catch (e) {
              setError(message(e));
            }
          }}
        >
          <label>
            实际看课时长（分:秒）
            <input
              name="watchDuration"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              pattern="[0-9]{1,4}:[0-5][0-9]"
              required
            />
          </label>
          <p className="study-error" role="alert">
            {error}
          </p>
          <div className="study-actions">
            <Button type="submit" variant="primary" disabled={busy}>
              保存看课时间
            </Button>
            <Button
              type="button"
              data-action="watch-discard"
              disabled={busy}
              onClick={() => void save(null)}
            >
              不计入
            </Button>
          </div>
        </form>
      )}
    </section>
  );
}
export function DialogHost() {
  const s = usePractice(),
    ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || !s.dialog) return;
    const previous = document.activeElement as HTMLElement | null;
    const kind = s.dialog.kind;
    const detach =
      kind === "menu" || kind === "materials" || kind === "manage"
        ? attachLightDismiss(dialog)
        : null;
    if (kind === "goals" || kind === "result") {
      dialog.setAttribute("closedby", "closerequest");
    }
    dialog.showModal();
    return () => {
      detach?.();
      dialog.removeAttribute("closedby");
      dialog.close();
      if (previous?.isConnected) previous.focus();
    };
  }, [s.dialog]);
  if (!s.dialog) return null;
  const d = s.dialog;
  const title =
    d.kind === "menu"
      ? "导航"
      : d.kind === "manage"
        ? "备份与管理"
        : d.kind === "goals"
          ? "我的练习目标"
          : d.kind === "result"
            ? "修改本次结果"
            : "课程资料";
  return (
    <dialog
      ref={ref}
      id="record-dialog"
      data-dialog-kind={d.kind}
      aria-labelledby="record-dialog-title"
      onCancel={() => c.setDialog(null)}
      onClose={() => {
        if (c.getSnapshot().dialog) c.setDialog(null);
      }}
    >
      <header className="dialog-header">
        <h2 id="record-dialog-title">{title}</h2>
        <button
          type="button"
          className="dialog-close-icon"
          data-action="close"
          aria-label="关闭"
          onClick={() => c.setDialog(null)}
        >
          <svg className="icon" aria-hidden="true">
            <use href="#i-close" />
          </svg>
        </button>
      </header>
      <div className="dialog-body">
        {d.kind === "menu" ? (
          <nav className="practice-menu" aria-label="练习菜单">
            <a href="#practice">
              <svg className="icon" aria-hidden="true">
                <use href="#i-strings" />
              </svg>
              <span>练习台</span>
            </a>
            <a href="#catalog">
              <svg className="icon" aria-hidden="true">
                <use href="#i-book" />
              </svg>
              <span>课程目录</span>
            </a>
            <a href="#history">
              <svg className="icon" aria-hidden="true">
                <use href="#i-clock" />
              </svg>
              <span>练习回顾</span>
            </a>
          </nav>
        ) : d.kind === "materials" ? (
          <Materials id={d.id} />
        ) : d.kind === "goals" ? (
          <GoalForm id={d.id} />
        ) : d.kind === "result" ? (
          <ResultForm record={d.record} />
        ) : (
          <Manage />
        )}
      </div>
    </dialog>
  );
}
function GoalForm({ id }: { id: string }) {
  const s = usePractice();
  const [expected] = useState(s.goals),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const g = expected.lessons[id];
  return (
    <form
      id="goal-form"
      onSubmit={async (e) => {
        e.preventDefault();
        if (busy) return;
        const f = new FormData(e.currentTarget);
        setBusy(true);
        try {
          await c.updateGoals(
            {
              weeklySessions: optionalNumber(f.get("weekly"), 1, 21),
              lessons: {
                ...expected.lessons,
                [id]: {
                  minutes: optionalNumber(f.get("minutes"), 1, 240),
                  bpm: optionalNumber(f.get("bpm"), 1, 400),
                },
              },
            },
            expected,
          );
        } catch (e) {
          setError(message(e));
        } finally {
          setBusy(false);
        }
      }}
    >
      <p className="dialog-lesson-pill">{shortTitle(c.lesson(id))}</p>
      <div className="dialog-field-grid">
        <label>
          <span>每次练习时长</span>
          <div className="input-with-unit">
            <input
              name="minutes"
              type="number"
              min="1"
              max="240"
              placeholder="留空不设"
              defaultValue={g?.minutes ?? ""}
            />
            <span className="input-unit" aria-hidden="true">
              分钟
            </span>
          </div>
        </label>
        <label>
          <span>每周总练习次数</span>
          <div className="input-with-unit">
            <input
              name="weekly"
              type="number"
              min="1"
              max="21"
              placeholder="留空不设"
              defaultValue={expected.weeklySessions ?? ""}
            />
            <span className="input-unit" aria-hidden="true">
              次/周
            </span>
          </div>
        </label>
        <label>
          <span>个人目标 BPM</span>
          <div className="input-with-unit">
            <input
              name="bpm"
              type="number"
              min="1"
              max="400"
              placeholder="留空不设"
              defaultValue={g?.bpm ?? ""}
            />
            <span className="input-unit" aria-hidden="true">
              BPM
            </span>
          </div>
        </label>
      </div>
      <p id="goal-error" role="alert">
        {error}
      </p>
      <div className="dialog-form-actions">
        <Button type="submit" variant="primary" className="wide" disabled={busy}>
          保存目标
        </Button>
      </div>
    </form>
  );
}
function ResultForm({ record }: { record: PracticeLog }) {
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  return (
    <form
      id="result-form"
      onSubmit={async (e) => {
        e.preventDefault();
        if (busy) return;
        const f = new FormData(e.currentTarget);
        setBusy(true);
        try {
          await c.updateLog(
            {
              ...record,
              bpm: optionalNumber(f.get("bpm"), 1, 400),
              bpmBasis: "self-reported-stable",
              outcome: (f.get("outcome") || null) as Outcome | null,
              updatedAt: new Date().toISOString(),
            },
            record.updatedAt,
          );
          c.setDialog(null);
        } catch (e) {
          setError(message(e));
        } finally {
          setBusy(false);
        }
      }}
    >
      <div className="dialog-field-grid">
        <label>
          <span>实际稳定 BPM · 选填</span>
          <div className="input-with-unit">
            <input
              name="bpm"
              type="number"
              min="1"
              max="400"
              placeholder="留空不记录"
              defaultValue={record.bpm ?? ""}
            />
            <span className="input-unit" aria-hidden="true">
              BPM
            </span>
          </div>
        </label>
        <label>
          <span>熟练程度</span>
          <select name="outcome" defaultValue={record.outcome ?? ""}>
            <option value="">未确认</option>
            {Object.entries(OUTCOMES).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p id="result-error" role="alert">
        {error}
      </p>
      <div className="dialog-form-actions">
        <Button type="submit" variant="primary" disabled={busy}>
          保存修改
        </Button>
        <Button
          type="button"
          className="finish-discard"
          data-action="delete-result"
          disabled={busy}
          onClick={async () => {
            if (busy) return;
            setBusy(true);
            try {
              await c.updateLog(
                {
                  ...record,
                  deletedAt: new Date().toISOString(),
                  updatedAt: new Date().toISOString(),
                },
                record.updatedAt,
              );
              c.setDialog(null);
              c.notify("已删除记录（可在备份与管理中恢复）");
            } catch (e) {
              setError(message(e));
            } finally {
              setBusy(false);
            }
          }}
        >
          删除记录
        </Button>
      </div>
    </form>
  );
}
function Manage() {
  const s = usePractice();
  const [pending, setPending] = useState<Awaited<
      ReturnType<typeof c.previewBackup>
    > | null>(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  return (
    <section className="manage-section">
      <div className="manage-backup-bar">
        <Button data-action="export" onClick={() => c.run(c.exportBackup)}>
          导出备份
        </Button>
        <label className="button secondary import-control">
          <span>导入备份</span>
          <input
            id="import"
            type="file"
            accept="application/json"
            onChange={async (e) => {
              setPending(null);
              setError("");
              const file = e.target.files?.[0];
              if (!file) return;
              try {
                setPending(await c.previewBackup(file));
              } catch (e) {
                setError(message(e));
              }
            }}
          />
        </label>
        {isAndroid() && (
          <Button
            data-action="client-update"
            onClick={() => {
              c.setDialog(null);
              c.run(() => checkUpdates());
            }}
          >
            检查更新
          </Button>
        )}
      </div>
      {error && (
        <p className="manage-error" role="alert">
          {error}
        </p>
      )}
      <div id="import-preview">
        {pending && (
          <>
            <p>
              新增 {pending.additions} 条，跳过 {pending.duplicates}{" "}
              条重复记录。
            </p>
            <Button
              variant="primary"
              data-action="import-confirm"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                try {
                  await c.restoreBackup(pending);
                } catch (e) {
                  setError(message(e));
                } finally {
                  setBusy(false);
                }
              }}
            >
              确认导入
            </Button>
          </>
        )}
      </div>
      <div className="manage-group">
        <h3>练习记录</h3>
        {s.logs.length ? (
          s.logs.map((l) => (
            <div
              key={l.id}
              className={`manage-row ${l.deletedAt ? "is-deleted" : ""}`}
            >
              <span className="manage-row-info">
                <strong>{shortTitle(c.lesson(l.entryId))}</strong>
                <small>
                  {new Date(l.practicedAt).toLocaleDateString("zh-CN")} ·{" "}
                  {clock(l.minutes * 60)}
                  {l.deletedAt ? " · 已删除" : ""}
                </small>
              </span>
              <Button
                className="compact"
                data-delete={l.id}
                onClick={() =>
                  c.run(() =>
                    c.updateLog(
                      {
                        ...l,
                        deletedAt: l.deletedAt
                          ? null
                          : new Date().toISOString(),
                        updatedAt: new Date().toISOString(),
                      },
                      l.updatedAt,
                    ),
                  )
                }
              >
                {l.deletedAt ? "恢复" : "删除"}
              </Button>
            </div>
          ))
        ) : (
          <p className="manage-empty">暂无练习记录</p>
        )}
      </div>
      {s.watches.length > 0 && (
        <div className="manage-group">
          <h3>看课记录</h3>
          {s.watches.map((r) => (
            <div
              className={`manage-row ${r.deletedAt ? "is-deleted" : ""}`}
              key={r.id}
            >
              <span className="manage-row-info">
                <strong>{shortTitle(c.lesson(r.entryId))}</strong>
                <small>
                  {new Date(r.startedAt).toLocaleDateString("zh-CN")} ·{" "}
                  {clock(r.seconds)}
                  {r.deletedAt ? " · 已删除" : ""}
                </small>
              </span>
              <Button
                className="compact"
                data-watch-delete={r.id}
                onClick={() => c.run(() => c.deleteWatch(r))}
              >
                {r.deletedAt ? "恢复" : "删除"}
              </Button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
export function Catalog() {
  const s = usePractice();
  useLocation();
  const params = c.route().params,
    q = params.get("q") || "",
    kind = params.get("kind") || "all",
    stage = params.get("stage") || "all",
    legacy = params.get("legacy") === "1";
  const link = (changes: Record<string, string>) => {
    const p = new URLSearchParams(params);
    for (const [k, v] of Object.entries(changes)) {
      if (v) p.set(k, v);
      else p.delete(k);
    }
    return "#catalog?" + p;
  };
  const matches = filterEntries(s.course!, {
    query: q,
    includeLegacy: legacy,
  }).filter(
    (e) =>
      kind === "all" ||
      (kind === "other"
        ? !["lesson", "backing", "demo", "followAlong"].includes(e.kind)
        : e.kind === kind),
  );
  const entries = matches.filter(
      (e) => stage === "all" || e.stage === Number(stage),
    ),
    stages = [{ id: 0, title: "课程导览" }, ...STAGES];
  const totalAvailable = s.course!.entries.filter(
    (e) => legacy || !e.legacy,
  ).length;
  const isFiltered = Boolean(q || kind !== "all" || stage !== "all");
  return (
    <>
      <div className="library-header">
        <h1>课程目录</h1>
        <div className="library-total">
          <span>
            {isFiltered
              ? `匹配 ${entries.length} / ${totalAvailable} 节`
              : `${totalAvailable} 节课程与资料`}
          </span>
          {isFiltered && (
            <a className="library-reset" href="#catalog">
              重置筛选
            </a>
          )}
        </div>
      </div>
      <div className="library-layout">
        <nav className="library-stages" aria-label="课程阶段">
          <a
            href={link({ stage: "" })}
            aria-current={stage === "all" ? "page" : undefined}
          >
            全部课程 <span>{matches.length}</span>
          </a>
          {stages.map((x) => (
            <a
              key={x.id}
              href={link({ stage: String(x.id) })}
              aria-current={stage === String(x.id) ? "page" : undefined}
            >
              {x.id ? `W${x.id} ` : ""}
              {x.title}
              <span>{matches.filter((e) => e.stage === x.id).length}</span>
            </a>
          ))}
        </nav>
        <section className="library-content">
          <form
            id="library-search"
            className="library-search"
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              location.hash = link({ q: String(f.get("q") || "").trim() });
            }}
          >
            <svg className="icon" aria-hidden="true">
              <use href="#i-search" />
            </svg>
            <input
              key={q}
              name="q"
              type="search"
              defaultValue={q}
              placeholder="搜索课程、练习或歌曲"
              aria-label="搜索课程"
            />
            {q && (
              <a
                className="library-search-clear"
                href={link({ q: "" })}
                aria-label="清空搜索"
              >
                ×
              </a>
            )}
            <Button className="compact">搜索</Button>
          </form>
          <div className="library-toolbar">
            <nav className="library-types">
              {[
                ["all", "全部"],
                ["lesson", "讲解"],
                ["backing", "伴奏"],
                ["demo", "示范"],
                ["followAlong", "跟练"],
                ["other", "其他"],
              ].map(([key, label]) => (
                <a
                  key={key}
                  href={link({ kind: key })}
                  aria-current={key === kind ? "page" : undefined}
                >
                  {label}
                </a>
              ))}
            </nav>
            <label className="library-legacy">
              <input
                id="library-legacy"
                type="checkbox"
                checked={legacy}
                onChange={(e) => {
                  location.hash = link({ legacy: e.target.checked ? "1" : "" });
                }}
              />
              包含旧版
            </label>
          </div>
          <div className="course-directory">
            {stages.map((x) => {
              const list = entries.filter((e) => e.stage === x.id);
              return list.length ? (
                <section key={x.id} className="library-group">
                  <header>
                    <h2>
                      {x.id ? `W${x.id} ` : ""}
                      {x.title}
                    </h2>
                    <span>{list.length} 节</span>
                  </header>
                  {list.map((e) => {
                    const content = (
                      <>
                        <span
                          className={`library-icon kind-${e.kind}`}
                          aria-hidden="true"
                        >
                          {KINDS[e.kind].slice(0, 1)}
                        </span>
                        <span className="library-row-text">
                          <strong>{shortTitle(e)}</strong>
                          <span className="library-meta">
                            P{String(e.page).padStart(3, "0")} · {KINDS[e.kind]}{" "}
                            · {clock(e.durationSeconds)}
                            {e.legacy ? " · 旧版" : ""}
                          </span>
                        </span>
                        <span className="library-row-action">
                          {e.kind === "lesson" ? "查看练习 →" : "查看资料 ↗"}
                        </span>
                      </>
                    );
                    return e.kind === "lesson" ? (
                      <a
                        className="directory-row directory-action"
                        key={e.id}
                        href={`#practice?stage=${e.stage}&lesson=${e.id}&view=lesson`}
                      >
                        {content}
                      </a>
                    ) : (
                      <button
                        type="button"
                        className="directory-row directory-action"
                        key={e.id}
                        data-material={e.id}
                        onClick={() =>
                          c.setDialog({ kind: "materials", id: e.id })
                        }
                      >
                        {content}
                      </button>
                    );
                  })}
                </section>
              ) : null;
            })}
            {!entries.length && (
              <div className="library-empty">
                <h2>没有找到匹配的课程</h2>
                <a className="button secondary" href="#catalog">
                  清除筛选
                </a>
              </div>
            )}
          </div>
        </section>
      </div>
    </>
  );
}
function Graph({
  points,
  tempo = false,
}: {
  points: ChartPoint[];
  tempo?: boolean;
}) {
  const gradId = useId().replace(/:/g, "");
  const [activeId, setActiveId] = useState<string | null>(null);
  if (!points.length)
    return (
      <p className="chart-empty">
        暂无{tempo ? "稳定 BPM 记录" : "练习记录"}
      </p>
    );
  const coords = chartCoordinates(points, { zero: !tempo });
  const vals = points.map((p) => p.value);
  const maxVal = Math.max(...vals);
  const minVal = tempo ? Math.min(...vals) : 0;
  const firstDate = new Date(points[0].at).toLocaleDateString("zh-CN");
  const lastDate = new Date(points.at(-1)!.at).toLocaleDateString("zh-CN");
  const singleDate = firstDate === lastDate;
  const fmt = (v: number) =>
    tempo ? `${v}` : maxVal < 60 ? clock(v) : `${Math.round(v / 60)}m`;
  const flatAxis = minVal === maxVal;
  const stepPairs = coords.flatMap((p, i) =>
    i ? [[p.x, coords[i - 1].y] as const, [p.x, p.y] as const] : [[p.x, p.y] as const],
  );
  const areaPath =
    !tempo && stepPairs.length > 0
      ? `M${stepPairs[0][0]},176 ${stepPairs.map(([x, y]) => `L${x},${y}`).join(" ")} L${stepPairs.at(-1)![0]},176 Z`
      : "";
  const activePoint = activeId
    ? coords.find((p) => p.id === activeId) ?? null
    : null;
  const tooltipWidth = 148;
  const tooltipX = activePoint
    ? Math.max(58, Math.min(604 - tooltipWidth, activePoint.x - tooltipWidth / 2))
    : 0;
  const tooltipY = activePoint
    ? activePoint.y > 76
      ? activePoint.y - 54
      : activePoint.y + 14
    : 0;
  return (
    <svg
      className={`review-chart ${tempo ? "tempo-chart" : "duration-chart"}`}
      viewBox="0 0 640 220"
      role="img"
      aria-label={
        tempo
          ? "逐次自评稳定 BPM，精确值见下方明细"
          : "累计练习时长，精确值见下方明细"
      }
      onMouseLeave={() => setActiveId(null)}
    >
      {!tempo && (
        <defs>
          <linearGradient id={`dur-area-${gradId}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3f5cf0" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#3f5cf0" stopOpacity="0.01" />
          </linearGradient>
        </defs>
      )}
      <path className="chart-grid" d="M56 34H604M56 105H604" />
      <path className="chart-axis" d="M56 34V176H604" />
      {flatAxis ? (
        <text
          x="48"
          y={coords[0].y + 4}
          textAnchor="end"
          className="chart-tick"
        >
          {fmt(maxVal)}
        </text>
      ) : (
        <>
          <text x="48" y="38" textAnchor="end" className="chart-tick">
            {fmt(maxVal)}
          </text>
          <text x="48" y="180" textAnchor="end" className="chart-tick">
            {fmt(minVal)}
          </text>
        </>
      )}
      {!tempo && areaPath && (
        <path
          className="chart-area"
          d={areaPath}
          fill={`url(#dur-area-${gradId})`}
        />
      )}
      {!tempo && (
        <polyline
          className="duration-path"
          points={stepPairs.map(([x, y]) => `${x},${y}`).join(" ")}
        />
      )}
      {activePoint && (
        <line
          className="chart-crosshair"
          x1={activePoint.x}
          y1="34"
          x2={activePoint.x}
          y2="176"
        />
      )}
      <text x="56" y="18" className="chart-unit">
        {tempo ? "BPM" : "累计时长"}
      </text>
      {coords.map((p) => {
        const isHovered = activeId === p.id;
        return (
          <g
            key={p.id}
            className={`chart-point-group ${isHovered ? "is-hovered" : ""}`}
            tabIndex={0}
            aria-label={`${new Date(p.at).toLocaleDateString("zh-CN")} ${tempo ? `${p.value} BPM` : clock(p.value)}`}
            onMouseEnter={() => setActiveId(p.id)}
            onFocus={() => setActiveId(p.id)}
            onBlur={() => setActiveId((prev) => (prev === p.id ? null : prev))}
          >
            <rect
              className="chart-hit-target"
              x={p.x - 14}
              y={p.y - 14}
              width="28"
              height="28"
              rx="14"
              fill="transparent"
            />
            <circle
              cx={p.x}
              cy={p.y}
              r={isHovered ? "6.5" : "5"}
              className="observation"
            >
              <title>
                {new Date(p.at).toLocaleString("zh-CN")} ·{" "}
                {tempo ? `${p.value} BPM` : clock(p.value)}
              </title>
            </circle>
            {coords.length <= 6 && !activePoint && (
              <text
                x={p.x}
                y={Math.max(30, p.y - 12)}
                textAnchor="middle"
                className="chart-point-label"
              >
                {tempo ? `${p.value}` : clock(p.value)}
              </text>
            )}
          </g>
        );
      })}
      {activePoint && (
        <g className="chart-tooltip" pointerEvents="none">
          <rect
            className="chart-tooltip-box"
            x={tooltipX}
            y={tooltipY}
            width={tooltipWidth}
            height="42"
            rx="10"
          />
          <text
            className="chart-tooltip-text"
            x={tooltipX + tooltipWidth / 2}
            y={tooltipY + 18}
            textAnchor="middle"
          >
            {tempo ? `${activePoint.value} BPM` : `累计 ${clock(activePoint.value)}`}
          </text>
          <text
            className="chart-tooltip-sub"
            x={tooltipX + tooltipWidth / 2}
            y={tooltipY + 33}
            textAnchor="middle"
          >
            {new Date(activePoint.at).toLocaleDateString("zh-CN")}
          </text>
        </g>
      )}
      {singleDate ? (
        <text x={coords[0].x} y="206" textAnchor="middle" className="chart-tick">
          {firstDate}
        </text>
      ) : (
        <>
          <text x="56" y="206" className="chart-tick">
            {firstDate}
          </text>
          <text x="604" y="206" textAnchor="end" className="chart-tick">
            {lastDate}
          </text>
        </>
      )}
    </svg>
  );
}
export function History() {
  const s = usePractice();
  useLocation();
  const completionRef = useRef<HTMLElement>(null);
  const params = c.route().params,
    groups = reviewGroups(s.logs, s.assignments!.items),
    id = params.get("lesson"),
    versions = groups.filter((g) => g.entryId === id),
    group =
      versions.find((g) => g.version === params.get("version")) ||
      (!params.has("version")
        ? versions.find((g) => g.current) || versions[0]
        : undefined),
    sessionId = params.get("session"),
    record = activeLogs(s.logs).find((l) => l.id === sessionId);
  useEffect(() => {
    if (sessionId && completionRef.current) {
      completionRef.current.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }
  }, [sessionId]);
  const link = (version: string, extra: Record<string, string> = {}) =>
    "#history?" + new URLSearchParams({ lesson: id!, version, ...extra });
  const filter = params.get("review") || "all";
  const visibleWatches = s.watches.filter(
    (r) => !r.deletedAt && (!id || r.entryId === id),
  );
  const dismissSessionHref = id
    ? link(group?.version || versions[0]?.version || "")
    : "#history";
  return (
    <>
      <div className="page-heading">
        <h1>练习回顾</h1>
        <Button
          data-action="manage"
          disabled={!s.ready}
          onClick={() => c.setDialog({ kind: "manage" })}
        >
          备份与管理
        </Button>
      </div>
      {record && (
        <section className="completion" ref={completionRef}>
          <div className="completion-top">
            <div>
              <h2>本次练习已记录</h2>
              <p className="completion-sub">
                {shortTitle(c.lesson(record.entryId))} ·{" "}
                {new Date(record.practicedAt).toLocaleString("zh-CN")}
              </p>
            </div>
            <a
              className="completion-dismiss"
              href={dismissSessionHref}
              aria-label="收起详情"
            >
              ×
            </a>
          </div>
          <div className="completion-chips">
            <span className="completion-chip is-primary">
              {clock(record.minutes * 60)}
            </span>
            <span className="completion-chip">
              {record.bpm === null ? "未确认 BPM" : `${record.bpm} BPM`}
            </span>
            <span className="completion-chip">
              {record.outcome ? OUTCOMES[record.outcome] : "未评价"}
            </span>
          </div>
          {record.note && <p className="completion-note">{record.note}</p>}
          {record.nextFocus && (
            <p className="completion-note">下次重点：{record.nextFocus}</p>
          )}
          {!!record.tempoUsage?.length && (
            <details className="completion-metro">
              <summary>节拍器使用记录</summary>
              <div className="completion-metro-list">
                {record.tempoUsage.map((x) => (
                  <span key={x.bpm}>
                    {x.bpm} BPM · {clock(x.seconds)}
                  </span>
                ))}
              </div>
            </details>
          )}
          <div className="completion-bar">
            <Button
              className="compact"
              data-edit-result={record.id}
              onClick={() => c.setDialog({ kind: "result", record })}
            >
              修改本次结果
            </Button>
          </div>
        </section>
      )}
      {id ? (
        group ? (
          <section className="lesson-review" data-review-lesson={id}>
            <div className="lesson-review-header">
              <div className="lesson-review-title">
                <a className="lesson-review-back" href="#history">
                  ← 全部课程
                </a>
                <h2>{shortTitle(c.lesson(id))}</h2>
              </div>
              <div className="lesson-review-controls">
                <label className="review-version-label">
                  <span>练习版本</span>
                  <select
                    id="review-version"
                    value={link(group.version)}
                    onChange={(e) => {
                      location.hash = e.target.value;
                    }}
                  >
                    {versions.map((v) => (
                      <option key={v.version} value={link(v.version)}>
                        {v.current ? "当前要求" : "历史要求"} · {v.version}
                      </option>
                    ))}
                  </select>
                </label>
                <a
                  className="button primary compact"
                  href={`#practice?lesson=${id}`}
                >
                  返回练习台
                </a>
              </div>
            </div>
            <div className="lesson-metrics">
              <article className="lesson-metric-card">
                <strong>{clock(group.seconds)}</strong>
                <span>累计时长 · {group.records.length} 次</span>
              </article>
              <article className="lesson-metric-card">
                <strong>
                  {group.latestTempo ? `${group.latestTempo.value}` : "—"}
                </strong>
                <span>最近稳定 BPM</span>
              </article>
              <article className="lesson-metric-card">
                <strong>
                  {group.latestOutcome
                    ? OUTCOMES[group.latestOutcome.value!]
                    : "未评价"}
                </strong>
                <span>最近熟练程度</span>
              </article>
            </div>
            <div className="lesson-charts">
              <section className="review-panel">
                <h3>累计练习时长</h3>
                <Graph points={group.duration} />
              </section>
              <section className="review-panel">
                <h3>自评稳定 BPM</h3>
                <Graph points={group.tempo} tempo />
              </section>
            </div>
            {group.outcomes.length > 0 && (
              <section className="proficiency-section">
                <h3>熟练程度变化</h3>
                <ol className="proficiency-timeline">
                  {[...group.outcomes].reverse().map((p) => (
                    <li key={p.id}>
                      <a href={link(group.version, { session: p.id })}>
                        <i
                          className={`proficiency-dot ${p.value === "mastered" ? "is-mastered" : ""}`}
                          aria-hidden="true"
                        />
                        <strong>{OUTCOMES[p.value!]}</strong>
                        <time>
                          {new Date(p.at).toLocaleDateString("zh-CN")}
                        </time>
                      </a>
                    </li>
                  ))}
                </ol>
              </section>
            )}
            <RecordTable
              group={group}
              page={Number(params.get("records")) || 1}
              link={link}
            />
          </section>
        ) : (
          <div className="review-empty-card">
            <p>这个版本还没有练习记录</p>
            <a className="button secondary" href="#history">
              返回全部课程
            </a>
          </div>
        )
      ) : (
        <>
          <EffortReview />
          <section className="lesson-review">
            <div className="lesson-review-bar">
              <h2>每课进展</h2>
              <nav className="review-filters">
                {[
                  ["all", "全部"],
                  ["continue", "继续练"],
                  ["mastered", "已掌握"],
                  ["unrated", "未评价"],
                ].map(([key, label]) => (
                  <a
                    key={key}
                    className="button secondary compact"
                    href={`#history?review=${key}`}
                    aria-current={filter === key ? "page" : undefined}
                  >
                    {label}
                  </a>
                ))}
              </nav>
            </div>
            <div className="lesson-progress-list">
              {groups
                .filter((g) => filter === "all" || g.status === filter)
                .map((g) => (
                  <article
                    className="lesson-progress-row"
                    data-review-group={g.key}
                    key={g.key}
                  >
                    <div className="lesson-progress-title">
                      <h3>{shortTitle(c.lesson(g.entryId))}</h3>
                      <div className="lesson-progress-tags">
                        {!g.current && (
                          <span className="progress-tag">
                            历史 · {g.version}
                          </span>
                        )}
                        <span
                          className={`progress-tag ${g.latestOutcome ? `is-${g.latestOutcome.value}` : ""}`}
                        >
                          {g.latestOutcome
                            ? OUTCOMES[g.latestOutcome.value!]
                            : "未评价"}
                        </span>
                      </div>
                    </div>
                    <strong className="lesson-progress-time">
                      {clock(g.seconds)} · {g.records.length} 次
                    </strong>
                    <span className="lesson-progress-bpm">
                      {g.latestTempo
                        ? `${g.latestTempo.value} BPM`
                        : "未确认 BPM"}
                    </span>
                    <a
                      className="button secondary compact"
                      href={`#history?lesson=${g.entryId}&version=${g.version}`}
                    >
                      查看变化
                    </a>
                  </article>
                ))}
            </div>
            {!groups.length && (
              <div className="review-empty-card">
                <p>还没有练习记录</p>
                <a className="button primary" href="#practice">
                  去练习台开始
                </a>
              </div>
            )}
          </section>
        </>
      )}
      {visibleWatches.length > 0 && (
        <section className="study-history review-panel">
          <div className="study-history-head">
            <h2>看课时间</h2>
            <span className="study-history-total">
              累计 {clock(totalWatchSeconds(s.watches, id || undefined))}
            </span>
          </div>
          {visibleWatches.map((r) => (
            <div className="session-row" key={r.id}>
              <span className="session-row-main">
                <strong>{shortTitle(c.lesson(r.entryId))}</strong>
                <small>{new Date(r.startedAt).toLocaleString("zh-CN")}</small>
              </span>
              <span className="session-row-stats">
                <strong>{clock(r.seconds)}</strong>
              </span>
            </div>
          ))}
        </section>
      )}
    </>
  );
}
function RecordTable({
  group,
  page,
  link,
}: {
  group: ReturnType<typeof reviewGroups>[number];
  page: number;
  link: (version: string, extra?: Record<string, string>) => string;
}) {
  const count = Math.ceil(group.records.length / 20),
    current = Math.max(1, Math.min(count, page)),
    rows = [...group.records].reverse().slice((current - 1) * 20, current * 20),
    cumulative = new Map(group.duration.map((p) => [p.id, p.value]));
  return (
    <section className="lesson-records review-panel">
      <h3>每次练习</h3>
      <div className="record-table-scroll">
        <table>
          <caption>练习明细 · {group.records.length} 次</caption>
          <thead>
            <tr>
              {["日期", "时长", "累计时长", "稳定 BPM", "熟练程度", "记录"].map(
                (x) => (
                  <th key={x} scope="col">
                    {x}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>{new Date(r.practicedAt).toLocaleString("zh-CN")}</td>
                <td>{clock(r.minutes * 60)}</td>
                <td>{clock(cumulative.get(r.id)!)}</td>
                <td>
                  {r.bpmBasis === "self-reported-stable" && r.bpm !== null
                    ? `${r.bpm} BPM`
                    : "—"}
                </td>
                <td>{r.outcome ? OUTCOMES[r.outcome] : "未评价"}</td>
                <td>
                  <a
                    className="table-action-link"
                    href={link(group.version, {
                      session: r.id,
                      records: String(current),
                    })}
                  >
                    查看
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {count > 1 && (
        <nav className="review-pagination">
          {current > 1 && (
            <a
              className="button secondary compact"
              href={link(group.version, { records: String(current - 1) })}
            >
              上一页
            </a>
          )}
          <span>
            {current} / {count}
          </span>
          {current < count && (
            <a
              className="button secondary compact"
              href={link(group.version, { records: String(current + 1) })}
            >
              下一页
            </a>
          )}
        </nav>
      )}
    </section>
  );
}
