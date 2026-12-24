import { saveFile } from "../frontend/platform/file-export.ts";
import { COUNT_IN_KEY, ScoreCountIn, countInTiming } from "../frontend/audio/score-count-in.ts";
let sdk,
  api,
  generation = 0,
  urls = [];
let dialog;
let resizeCleanup = () => {};
let cancelPreparation = () => {};
let countInEnabled = false;
try { countInEnabled = localStorage.getItem(COUNT_IN_KEY) === "true"; } catch {}
const esc = (v) =>
  String(v ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const localPath = (p) => {
  if (
    typeof p !== "string" ||
    !/^p\d{3}(?:-ex\d+)?\/(?:score\.(?:musicxml|gp)|(?:page-\d+|source(?:-\d+)?)\.(?:png|jpg))$/.test(p)
  )
    throw Error("乐谱路径无效");
  return "./local-scores/" + p;
};
function dispose() {
  resizeCleanup();
  resizeCleanup = () => {};
  cancelPreparation();
  cancelPreparation = () => {};
  generation++;
  api?.destroy();
  api = null;
  urls.forEach(URL.revokeObjectURL);
  urls = [];
}
export function pauseScore() {
  cancelPreparation();
  api?.pause();
}
export function closeScore() {
  if (dialog?.open) dialog.close();
  if (dialog) {
    dialog.classList.remove("in-practice");
    document.body.append(dialog);
  }
  dispose();
}
function download(bytes, name, type) {
  return saveFile(new Blob([bytes], { type }), name);
}
/**
 * @param {string} entryId
 * @param {string} title
 * @param {{host?: HTMLElement | null, onClose?: (() => void) | null, onPlayStart?: (() => void) | null}} [options]
 */
export async function showScore(entryId, title, { host = null, onClose = null, onPlayStart = null } = {}) {
  if (!dialog) {
    dialog = document.createElement("dialog");
    dialog.id = "score-dialog";
    dialog.setAttribute("aria-labelledby", "score-title");
    document.body.append(dialog);
    dialog.addEventListener("close", () => { if (!dialog.open) dispose(); });
  }
  (host || document.body).append(dialog);
  dialog.classList.toggle('in-practice', !!host);
  dialog.setAttribute('role', host ? 'region' : 'dialog');
  dispose();
  const token = generation;
  dialog.innerHTML = `<header class="score-heading"><h2 id="score-title">${esc(title)}</h2><button class="button secondary" id="score-close">关闭乐谱</button></header><div class="score-controls"><label id="score-choice-label" hidden>本课乐谱 <select id="score-choice" aria-label="本课乐谱"></select></label><button class="button primary" id="score-play" disabled>播放乐谱</button><button class="button secondary" id="score-gp" disabled>下载 GP 文件</button><label class="score-bpm-field">BPM <input id="score-bpm" type="number" min="20" max="300" disabled></label><label class="score-loop-field"><input id="score-loop" type="checkbox" disabled>循环</label><details class="score-options"><summary>更多</summary><div class="score-options-menu"><button id="score-stop" disabled>回到开头</button><label title="按当前速度和拍号预备后播放"><input id="score-count-in" type="checkbox" disabled>一小节预备拍</label><label class="score-file">载入本地谱<input id="score-file" type="file" disabled accept=".gp,.gp3,.gp4,.gp5,.gpx,.musicxml,.xml,.mxl"></label><button id="score-xml" hidden>下载 MusicXML</button><button id="score-source" hidden>原谱画面</button></div></details></div><p id="score-count-in-status" role="status" hidden></p><p id="score-status" role="status">正在加载乐谱…</p><div id="score-empty" class="score-empty-dropzone" hidden><div class="score-empty-icon" aria-hidden="true"><svg viewBox="0 0 48 48" fill="none"><rect x="8" y="6" width="32" height="36" rx="6" stroke="currentColor" stroke-width="2.5"/><path d="M16 18h16M16 25h16M16 32h10" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/><circle cx="32" cy="31" r="3" fill="currentColor"/></svg></div><h3>载入本地乐谱</h3><div class="score-format-pills"><span>GP</span><span>GPX</span><span>MusicXML</span></div><label class="button primary score-empty-cta" for="score-file">选择乐谱文件</label></div><div id="score-render"></div><div id="score-images" hidden></div>`;
  dialog.dataset.scoreState = "loading";
  dialog.querySelector("#score-count-in").checked = countInEnabled;
  dialog.querySelector('.score-heading').hidden = !!host;
  dialog.querySelector("#score-close").onclick = onClose || (() => dialog.close());
  if (!dialog.open) { if (host) dialog.show(); else dialog.showModal(); }
  const status = dialog.querySelector("#score-status");
  const emptyCard = dialog.querySelector("#score-empty");
  const setEmptyState = (isEmpty) => {
    dialog.dataset.scoreState = isEmpty ? "empty" : "loaded";
    emptyCard.hidden = !isEmpty;
    dialog.querySelector("#score-render").hidden = isEmpty;
  };
  try {
    sdk ??= await import(/* @vite-ignore */ new URL("./vendor/alphatab/alphaTab.min.mjs", document.baseURI).href);
    if (token !== generation) return;
    api = new sdk.AlphaTabApi(dialog.querySelector("#score-render"), {
      core: { fontDirectory: "./vendor/alphatab/font/", useWorkers: false },
      display: { scale: 1, layoutMode: "page" },
      notation: { elements: { scoreTitle: false } },
      player: {
        enablePlayer: true,
        // alphaTab 1.8.4's asynchronous worklet startup can race native background/close.
        outputMode: sdk.PlayerOutputMode.WebAudioScriptProcessor,
        soundFont: "./vendor/alphatab/soundfont/sonivox.sf2",
        scrollElement: dialog,
      },
    });
    const player = api;
    const countIn = new ScoreCountIn();
    const playButton = dialog.querySelector("#score-play");
    const preparationStatus = dialog.querySelector("#score-count-in-status");
    let playRequest = 0, position = null;
    cancelPreparation = () => {
      playRequest++;
      playButton.textContent = player.playerState === 1 ? "暂停播放" : "播放乐谱";
      countIn.stop();
      preparationStatus.hidden = true;
    };
    let xmlBytes = null,
      gpBytes = null,
      loaded = false,
      ready = false,
      defaultBpm = null,
      selection = 0,
      manualSelected = false;
    const renderHost = dialog.querySelector("#score-render");
    let lastRenderWidth = renderHost.clientWidth || 0;
    let resizeTimer = null;
    if (typeof ResizeObserver !== "undefined") {
      const ro = new ResizeObserver(() => {
        if (token !== generation || !loaded || renderHost.hidden) return;
        const w = renderHost.clientWidth;
        if (!w || Math.abs(w - lastRenderWidth) < 24) return;
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
          if (token !== generation || !loaded || renderHost.hidden) return;
          lastRenderWidth = renderHost.clientWidth;
          try { player.render(); } catch {}
        }, 140);
      });
      ro.observe(renderHost);
      resizeCleanup = () => {
        clearTimeout(resizeTimer);
        ro.disconnect();
      };
    }
    const update = () => {
      dialog.querySelector("#score-play").disabled = !(loaded && ready);
      dialog.querySelector("#score-stop").disabled = !loaded;
      dialog.querySelector("#score-count-in").disabled = !(loaded && ready);
      dialog.querySelector("#score-gp").disabled = !loaded || player.score?.masterBars.some((b,i) => i > 0 && b.isAnacrusis);
    };
    player.error.on((e) => {
      if (token === generation) {
        cancelPreparation();
        loaded = false;
        update();
        status.textContent = "乐谱加载失败：" + e.message;
      }
    });
    player.playerReady.on(() => {
      if (token !== generation) return;
      ready = true;
      update();
    });
    player.scoreLoaded.on((score) => {
      if (token !== generation) return;
      loaded = true;
      position = null;
      setEmptyState(false);
      lastRenderWidth = renderHost.clientWidth || lastRenderWidth;
      dialog.querySelector("#score-loop").disabled = false;
      const tempo = score.tempo;
      const bpm = dialog.querySelector("#score-bpm");
      const tempos = new Set(
        score.masterBars.flatMap((b) =>
          (b.tempoAutomations || []).map((a) => a.value),
        ),
      );
      const variable = tempos.size > 1;
      const embedded = !!score.backingTrack?.rawAudioFile;
      bpm.dataset.mode = embedded ? "rate" : "bpm";
      bpm.parentElement.firstChild.textContent = embedded ? "速度 % " : "BPM ";
      bpm.min = embedded ? "25" : "20";
      bpm.max = embedded ? "200" : "300";
      bpm.disabled = variable && !embedded;
      bpm.value = embedded ? 100 : defaultBpm || tempo;
      player.playbackSpeed = embedded || variable ? 1 : (defaultBpm || tempo) / tempo;
      status.textContent = variable && !embedded
        ? "这份谱包含变速，按原谱速度播放。"
        : `${score.masterBars.length} 小节 · 谱面 ${tempo} BPM${score.backingTrack?.rawAudioFile ? " · 内嵌音频" : ""}`;
      update();
    });
    player.playerStateChanged.on((e) => {
      if (token === generation)
        dialog.querySelector("#score-play").textContent =
          e.state === 1 ? "暂停播放" : "播放乐谱";
    });
    player.playerPositionChanged.on((e) => {
      if (token !== generation) return;
      if (countIn.active && e.isSeek) cancelPreparation();
      position = { currentTick: e.currentTick, modifiedTempo: e.modifiedTempo, speed: player.playbackSpeed };
    });
    playButton.onclick = async () => {
      if (countIn.active || player.playerState === 1) {
        cancelPreparation();
        player.pause();
        return;
      }
      onPlayStart?.();
      if (!countInEnabled) { player.play(); return; }
      const request = ++playRequest;
      try {
        const timing = countInTiming(player, position);
        playButton.textContent = "取消预备";
        preparationStatus.hidden = false;
        preparationStatus.textContent = "准备…";
        const completed = await countIn.start(timing, (beat, total) => {
          preparationStatus.textContent = `预备拍 ${beat} / ${total}`;
        });
        if (token !== generation || request !== playRequest) return;
        preparationStatus.hidden = true;
        playButton.textContent = "播放乐谱";
        if (completed && dialog.open && !document.hidden) player.play();
        else status.textContent = "预备已中断，请重新播放。";
      } catch (e) {
        if (token !== generation || request !== playRequest) return;
        cancelPreparation();
        status.textContent = "无法开始预备拍：" + e.message;
      }
    };
    dialog.querySelector("#score-stop").onclick = () => {
      cancelPreparation();
      player.stop();
    };
    dialog.querySelector("#score-count-in").onchange = (e) => {
      cancelPreparation();
      countInEnabled = e.target.checked;
      try { localStorage.setItem(COUNT_IN_KEY, String(countInEnabled)); }
      catch { status.textContent = "预备拍设置本次有效，浏览器未能保存。"; }
    };
    dialog.querySelector("#score-loop").onchange = (e) =>
      (player.isLooping = e.target.checked);
    dialog.querySelector("#score-bpm").onchange = (e) => {
      cancelPreparation();
      const bpm = Number(e.target.value);
      const rate = e.target.dataset.mode === "rate";
      if (!Number.isFinite(bpm) || bpm < Number(e.target.min) || bpm > Number(e.target.max)) {
        status.textContent = rate ? "速度范围为 25%–200%" : "BPM 范围为 20–300";
        return;
      }
      player.playbackSpeed = rate ? bpm / 100 : bpm / player.score.tempo;
    };
    if (window.eguitarDesktop?.openGuitarPro) dialog.querySelector("#score-gp").textContent = "用 Guitar Pro 打开";
    dialog.querySelector("#score-gp").onclick = async () => {
      try {
        const bytes = gpBytes || new sdk.exporter.Gp7Exporter().export(player.score);
        if (window.eguitarDesktop?.openGuitarPro) {
          await window.eguitarDesktop.openGuitarPro(new Uint8Array(bytes));
          status.textContent = "已交给 Guitar Pro 打开";
          return;
        }
        await download(
          bytes,
          "practice.gp",
          "application/octet-stream",
        );
      } catch (e) {
        status.textContent = "导出失败：" + e.message;
      }
    };
    dialog.querySelector("#score-xml").onclick = async () => {
      try { await download(
        xmlBytes,
        "practice.musicxml",
        "application/vnd.recordare.musicxml+xml",
      ); } catch(e) { status.textContent = '导出失败：' + e.message; }
    };
    dialog.querySelector("#score-source").onclick = () => {
      const images = dialog.querySelector("#score-images");
      images.hidden = !images.hidden;
      dialog.querySelector("#score-render").hidden = !images.hidden;
      dialog.querySelector("#score-source").textContent = images.hidden
        ? "原谱画面"
        : "返回乐谱";
    };
    const load = async (bytes, isXml, originalGp = false) => {
      cancelPreparation();
      player.stop();
      loaded = false;
      update();
      xmlBytes = isXml ? bytes : null;
      gpBytes = originalGp ? bytes : null;
      dialog.querySelector("#score-xml").hidden = !xmlBytes;
      status.textContent = "正在排版…";
      try {
        if (!(await player.load(bytes))) throw Error("不支持的乐谱文件");
      } catch (e) {
        status.textContent = "无法读取乐谱：" + e.message;
      }
    };
    const openLocalFile = async (file) => {
      if (!file) return;
      if (file.size > 20 * 1024 * 1024) {
        status.textContent = "请选择小于 20 MB 的乐谱";
        return;
      }
      const current = ++selection;
      manualSelected = true;
      cancelPreparation();
      player.stop();
      loaded = false;
      setEmptyState(false);
      update();
      defaultBpm = null;
      dialog.querySelector("#score-source").hidden = true;
      dialog.querySelector("#score-images").hidden = true;
      dialog.querySelector("#score-render").hidden = false;
      const bytes = new Uint8Array(await file.arrayBuffer());
      if (token !== generation || current !== selection) return;
      await load(bytes, /\.(musicxml|xml)$/i.test(file.name), /\.gp$/i.test(file.name));
    };
    dialog.querySelector("#score-file").onchange = async (e) => {
      await openLocalFile(e.target.files[0]);
    };
    emptyCard.addEventListener("dragover", (e) => {
      e.preventDefault();
      emptyCard.dataset.dragging = "true";
    });
    emptyCard.addEventListener("dragleave", () => {
      delete emptyCard.dataset.dragging;
    });
    emptyCard.addEventListener("drop", (e) => {
      e.preventDefault();
      delete emptyCard.dataset.dragging;
      const file = e.dataTransfer?.files?.[0];
      if (file) void openLocalFile(file);
    });
    dialog.querySelector('.score-options-menu').addEventListener('click', e => {
      if (e.target.closest('button')) dialog.querySelector('.score-options').open = false;
    });
    dialog.querySelector("#score-file").disabled = false;
    const response = await fetch("./local-scores/index.json");
    if (token !== generation || manualSelected) return;
    if (!response.ok) {
      setEmptyState(true);
      status.textContent = "暂无内置谱 · 可载入本地谱";
      return;
    }
    const index = await response.json();
    if (token !== generation || manualSelected) return;
    const items = index.items.filter((i) => i.entryId === entryId || i.entryIds?.includes(entryId));
    if (!items.length) {
      setEmptyState(true);
      status.textContent = "暂无内置谱 · 可载入本地谱";
      return;
    }
    const choice = dialog.querySelector("#score-choice");
    choice.innerHTML = items.map((item,i) => `<option value="${i}">${esc(item.title)}</option>`).join("");
    dialog.querySelector("#score-choice-label").hidden = items.length < 2;
    async function selectItem(item) {
      const current = ++selection;
      cancelPreparation();
      player.stop();
      loaded = false;
      xmlBytes = null;
      gpBytes = null;
      dialog.querySelector("#score-xml").hidden = true;
      dialog.querySelector("#score-bpm").disabled = true;
      dialog.querySelector("#score-loop").disabled = true;
      update();
      defaultBpm = item.practiceBpm;
      const images = item.images || [];
      dialog.querySelector("#score-images").innerHTML = images.map((p,i) =>
        `<figure><img src="${localPath(p)}" alt="原谱画面 ${i+1}"></figure>`).join("");
      dialog.querySelector("#score-source").hidden = !images.length;
      dialog.querySelector("#score-images").hidden = true;
      dialog.querySelector("#score-render").hidden = true;
      dialog.querySelector("#score-source").textContent = "原谱画面";
      const path = item.acceptedAudioGp || item.gp || item.xml;
      if (!path) {
        setEmptyState(false);
        dialog.querySelector("#score-images").hidden = false;
        dialog.querySelector("#score-render").hidden = true;
        dialog.querySelector("#score-source").hidden = true;
        status.textContent = item.referenceOnly ? "课程图示" : "原谱图示";
        return;
      }
      status.textContent = "正在加载乐谱…";
      try {
      const result = await fetch(localPath(path));
      if (!result.ok) throw Error("本地谱文件不存在");
      const bytes = new Uint8Array(await result.arrayBuffer());
      if (token !== generation || current !== selection) return;
      await load(bytes, /\.musicxml$/.test(path), /\.gp$/.test(path));
      } catch (e) {
        if (token === generation && current === selection) status.textContent = "暂时无法打开乐谱：" + e.message;
      }
    }
    choice.onchange = () => selectItem(items[Number(choice.value)]).catch(e => {
      if (token === generation) status.textContent = "暂时无法打开乐谱：" + e.message;
    });
    await selectItem(items[0]);
  } catch (e) {
    if (token === generation)
      status.textContent = "暂时无法打开乐谱：" + e.message;
  }
}
