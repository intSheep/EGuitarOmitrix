import { attachLightDismiss } from '../frontend/platform/dialog-utils.ts';

// Standard-tuning C-major reference; not a prescribed lesson sequence.
export const POSITIONS = [
  [[3,5],[3,5],[2,4,5],[2,3,5],[2,3,5],[3,5]],
  [[5,7,8],[5,6,8],[4,5,7],[5,7],[5,7,8],[5,7,8]],
  [[7,8,10],[8,10],[7,9,10],[7,9,10],[7,8,10],[7,8,10]],
  [[10,12,13],[10,12,13],[9,10,12],[9,10,12],[10,12],[10,12,13]],
  [[12,13,15],[12,13,15],[12,14],[12,14,15],[12,14,15],[12,13,15]],
];
const tuning = [64,59,55,50,45,40];
const names = ['C','','D','','E','F','','G','','A','','B'];
const degrees = ['1','','2','','3','4','','5','','6','','7'];
const inlayFrets = new Set([3, 5, 7, 9, 12, 15]);
export function positionNotes(index) {
  return POSITIONS[index].flatMap((frets,s) => frets.map(fret => {
    const midi = tuning[s] + fret;
    const pitch = midi % 12;
    return { string:s+1, fret, midi, name:names[pitch], degree:degrees[pitch], root:pitch===0 };
  }));
}
let panel, selected = 0, noteNames = false, unsubscribePitch = null, activeOnClose = null, detachLightDismiss = null;
function applyLivePitchMatch(reading) {
  if (!panel) return;
  const targetMidi = reading?.midi ?? null;
  const targetPitch = targetMidi !== null ? ((targetMidi % 12) + 12) % 12 : null;
  panel.querySelectorAll('[data-fret-midi]').forEach(el => {
    const midi = Number(el.dataset.fretMidi);
    const pitch = Number(el.dataset.fretPitch);
    if (targetMidi !== null && midi === targetMidi) {
      el.dataset.liveMatch = 'exact';
    } else if (targetPitch !== null && pitch === targetPitch) {
      el.dataset.liveMatch = 'octave';
    } else {
      delete el.dataset.liveMatch;
    }
  });
}
export function closePositionReference() {
  activeOnClose = null;
  detachLightDismiss?.();
  detachLightDismiss = null;
  unsubscribePitch?.();
  unsubscribePitch = null;
  applyLivePitchMatch(null);
  if (panel?.open) panel.close();
  if (panel) {
    panel.classList.remove('in-practice');
    panel.removeAttribute('closedby');
    panel.removeAttribute('role');
    document.body.append(panel);
  }
}
/** @param {{host?: HTMLElement | null, onClose?: (() => void) | null, subscribePitchFrames?: ((cb: (frame: any) => void) => () => void) | null, playReferenceMidi?: ((midi: number) => void) | null}} [options] */
export function showPositionReference({ host = null, onClose = null, subscribePitchFrames = null, playReferenceMidi = null } = {}) {
  if (!panel) {
    panel = document.createElement('dialog');
    panel.id = 'position-dialog';
    panel.setAttribute('aria-labelledby','position-title');
    document.body.append(panel);
    panel.addEventListener('close', () => {
      detachLightDismiss?.();
      detachLightDismiss = null;
      unsubscribePitch?.();
      unsubscribePitch = null;
      applyLivePitchMatch(null);
      const cb = activeOnClose;
      activeOnClose = null;
      cb?.();
    });
  }
  activeOnClose = onClose;
  (host || document.body).append(panel);
  panel.classList.toggle('in-practice', !!host);
  detachLightDismiss?.();
  detachLightDismiss = null;
  if (host) {
    panel.removeAttribute('closedby');
    panel.setAttribute('role', 'region');
  } else {
    panel.removeAttribute('role');
    detachLightDismiss = attachLightDismiss(panel);
  }
  let lastReading = null;
  function render() {
    const notes = positionNotes(selected);
    const min = Math.min(...notes.map(n=>n.fret)), max = Math.max(...notes.map(n=>n.fret));
    const width = 680, count = max - min + 1, step = 520 / count;
    panel.innerHTML = `<header class="position-heading"><h2 id="position-title">C 调把位图</h2><button class="button secondary" data-close>关闭</button></header>
      <div class="position-choices" role="group" aria-label="选择把位">${POSITIONS.map((_,i)=>`<button class="button secondary" data-position="${i}" aria-pressed="${i===selected}">${i+1} 把位</button>`).join('')}</div>
      <div class="position-meta"><strong>第 ${selected+1} 把位 · ${min}–${max} 品</strong><button class="button secondary" data-label aria-pressed="${noteNames}">${noteNames?'显示唱名':'显示音名'}</button></div>
      <svg viewBox="0 0 ${width} 310" role="img" aria-labelledby="fretboard-title fretboard-desc"><title id="fretboard-title">C 调第 ${selected+1} 把位，${min} 到 ${max} 品</title><desc id="fretboard-desc">从上到下为第一到第六弦。${notes.map(n=>`${n.string}弦${n.fret}品${n.name}`).join('，')}。蓝色方块为主音 C。</desc>
      <defs>
        <linearGradient id="fb-board" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fffefb"/><stop offset="100%" stop-color="#f6f3eb"/></linearGradient>
        <linearGradient id="fb-fret" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#dce2ec"/><stop offset="50%" stop-color="#9aa6b8"/><stop offset="100%" stop-color="#cbd4e2"/></linearGradient>
        <radialGradient id="fb-pearl" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#ffffff"/><stop offset="100%" stop-color="#e3e8f6"/></radialGradient>
        <linearGradient id="fb-root" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#5370ff"/><stop offset="100%" stop-color="#3753e8"/></linearGradient>
        <linearGradient id="fb-note" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#293145"/><stop offset="100%" stop-color="#141926"/></linearGradient>
      </defs>
      <rect x="108" y="48" width="544" height="236" rx="16" fill="url(#fb-board)" stroke="#cfd7e6" stroke-width="2"/>
      <rect x="110" y="50" width="540" height="232" rx="14" fill="none" stroke="#ffffff" stroke-width="1.5" opacity="0.8"/>
      ${Array.from({length:count},(_,i)=>{const f=min+i,cx=120+(i+.5)*step,mark=inlayFrets.has(f);return `<g><rect x="${cx-26}" y="10" width="52" height="24" rx="8" fill="${mark?'#edf1ff':'#f4f6fb'}" stroke="${mark?'#c8d3ff':'#e4e8f2'}" stroke-width="1.2"/><text x="${cx}" y="27" text-anchor="middle" font-size="13" font-weight="800" fill="${mark?'#2e48d2':'#4e586c'}">${f} 品</text>${mark?(f===12?`<circle cx="${cx}" cy="126" r="8" fill="url(#fb-pearl)" stroke="#cfd7e8" stroke-width="1.4"/><circle cx="${cx}" cy="206" r="8" fill="url(#fb-pearl)" stroke="#cfd7e8" stroke-width="1.4"/>`:`<circle cx="${cx}" cy="166" r="9" fill="url(#fb-pearl)" stroke="#cfd7e8" stroke-width="1.4"/>`):''}</g>`;}).join('')}
      ${Array.from({length:count+1},(_,i)=>`<rect x="${120+i*step-(i===0?2.2:1.4)}" y="50" width="${i===0?4.4:2.8}" height="232" rx="1.4" fill="url(#fb-fret)"/>`).join('')}
      ${tuning.map((_,s)=>{const y=70+s*38;const strColor=s<2?'#94a3b8':s<4?'#64748b':'#475569';return `<g><rect x="18" y="${y-13}" width="72" height="26" rx="8" fill="#f6f8fd" stroke="#e3e8f4" stroke-width="1.2"/><text x="54" y="${y+5}" text-anchor="middle" font-size="13" font-weight="800" fill="#1e2433" class="string-label">${s+1} 弦</text><line x1="110" y1="${y+1}" x2="650" y2="${y+1}" stroke="#ffffff" stroke-width="${1.2+s*.36}" opacity="0.65"/><line x1="110" y1="${y}" x2="650" y2="${y}" stroke="${strColor}" stroke-width="${1.2+s*.38}"/></g>`;}).join('')}
      ${notes.map(n=>{const x=120+(n.fret-min+.5)*step,y=70+(n.string-1)*38;return `<g class="position-note" data-fret-midi="${n.midi}" data-fret-pitch="${n.midi%12}" role="button" tabindex="0" aria-label="${n.string}弦${n.fret}品 ${n.name}"><circle class="position-note-halo" cx="${x}" cy="${y}" r="22" fill="none" stroke="#3f5cf0" stroke-width="3"/><rect class="position-note-octave-halo" x="${x-22}" y="${y-22}" width="44" height="44" rx="14" fill="none" stroke="#93c5fd" stroke-width="2.5"/>${n.root?`<rect x="${x-16}" y="${y-12}" width="32" height="30" rx="10" fill="#1f35a6"/><rect x="${x-16}" y="${y-16}" width="32" height="30" rx="10" fill="url(#fb-root)" stroke="#ffffff" stroke-width="2"/>`:`<circle cx="${x}" cy="${y+2.5}" r="15" fill="#0c1220" opacity="0.55"/><circle cx="${x}" cy="${y}" r="15" fill="url(#fb-note)" stroke="#ffffff" stroke-width="2"/>`}<text x="${x}" y="${y+5}" fill="white" font-size="13.5" font-weight="800" text-anchor="middle">${noteNames?n.name:n.degree}</text></g>`}).join('')}</svg>
      <div class="position-legend"><span><i></i>主音 C · 1</span></div>`;
    panel.querySelector('[data-close]').onclick = () => {
      if (panel.open) panel.close();
      else {
        const cb = activeOnClose;
        activeOnClose = null;
        cb?.();
      }
    };
    panel.querySelector('[data-close]').hidden = false;
    panel.querySelectorAll('[data-position]').forEach(b=>b.onclick=()=>{selected=Number(b.dataset.position);render();panel.querySelector(`[data-position="${selected}"]`).focus()});
    panel.querySelector('[data-label]').onclick=()=>{noteNames=!noteNames;render();panel.querySelector('[data-label]').focus()};
    panel.querySelectorAll('[data-fret-midi]').forEach(el => {
      const strike = () => {
        playReferenceMidi?.(Number(el.dataset.fretMidi));
        el.dataset.struck = 'true';
        setTimeout(() => { if (el.isConnected) delete el.dataset.struck; }, 420);
      };
      el.onclick = strike;
      el.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); strike(); } };
    });
    applyLivePitchMatch(lastReading);
  }
  unsubscribePitch?.();
  unsubscribePitch = subscribePitchFrames ? subscribePitchFrames(frame => {
    lastReading = frame.reading;
    applyLivePitchMatch(lastReading);
  }) : null;
  render();
  if (!panel.open) { if (host) panel.show(); else panel.showModal(); }
}
