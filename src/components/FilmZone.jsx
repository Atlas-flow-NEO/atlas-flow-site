import { useEffect, useRef } from 'react';
import '../styles/film.css';

// Film « le noyau » en fond de toute la page d'accueil : une scène collée sous l'en-tête, derrière
// les sections, de la fin du héros jusqu'à l'appel à l'action. Le cube s'ouvre au fil du défilement,
// une seule fois du début à la fin. Les sections claires laissent voir le film, les sections bleu
// nuit le voilent. Sur ordinateur le cube se tient du côté opposé au texte (inversé en arabe).

const FRAME_COUNT = 361;                                        // la vidéo entière, 24 images/s
const FRAME_DIR = { d: '/media/core/d/', m: '/media/core/m/' }; // 1920 px (ordinateur) / 1280 px (téléphone)
const IMAGE_SCALE = 0.86;                                       // l'image remplit l'écran, avec un peu de marge
const OPEN_FROM = 130;                                          // le cube commence à s'ouvrir…
const OPEN_TO = 215;                                            // …et il est ouvert
const TINT = 'rgba(239,239,234,0.2)';                           // gris clair du site posé sur le studio : mêmes tons
const TEXT_COL = 720;                                           // colonne de texte des sections (film.css), en px

const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));
const smoothstep = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

export default function FilmZone({ id, children }) {
  const zoneRef = useRef(null);
  const stageRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const zone = zoneRef.current;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d', { alpha: false });
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const narrow = matchMedia('(max-width: 999px)'); // même seuil que film.css
    const conn = navigator.connection;
    const slow = conn && (conn.saveData || /(^|-)(2g|3g)$/.test(conn.effectiveType || ''));
    const set = matchMedia('(max-width: 760px)').matches || slow ? 'm' : 'd';
    const frames = new Array(FRAME_COUNT);
    let bg = 'rgb(232,233,227)';
    let p = calm ? 1 : 0; // progression lissée
    let sig = '';
    let layout = 0;
    let started = false;
    let disposed = false;
    let visible = false;
    let raf = 0;

    function sampleBackdrop(img) {
      try {
        const probe = document.createElement('canvas');
        probe.width = 64;
        probe.height = 36;
        const c = probe.getContext('2d', { willReadFrequently: true });
        c.drawImage(img, 0, 0, 64, 36);
        const { data } = c.getImageData(0, 0, 64, 36);
        let r = 0, g = 0, b = 0, n = 0;
        for (let y = 0; y < 36; y++) {
          for (let x = 0; x < 64; x++) {
            if (x > 1 && x < 62 && y > 1 && y < 34) continue; // bord de 2 px seulement
            const i = (y * 64 + x) * 4;
            r += data[i]; g += data[i + 1]; b += data[i + 2]; n++;
          }
        }
        bg = `rgb(${Math.round(r / n)},${Math.round(g / n)},${Math.round(b / n)})`;
        zone.style.setProperty('--film-bg', bg);
      } catch { /* image non lisible : on garde la couleur par défaut */ }
    }

    // Chargement du plus grossier au plus fin : tout le film est vite jouable, puis s'affine.
    // Téléphone ou connexion lente : images de 1280 px, une sur deux.
    function startLoading() {
      if (started) return;
      started = true;
      const stride = set === 'm' ? 2 : 1;
      const order = [];
      const seen = new Set();
      for (const pass of calm ? [24] : [24, 12, 6, 3, 1]) {
        const step = Math.max(pass, stride);
        for (let i = 0; i < FRAME_COUNT; i += step) {
          if (!seen.has(i)) { seen.add(i); order.push(i); }
        }
      }
      if (!seen.has(FRAME_COUNT - 1)) order.push(FRAME_COUNT - 1);
      let next = 0;
      const load = i => new Promise(resolve => {
        const img = new Image();
        img.decoding = 'async';
        img.onerror = resolve;
        img.src = `${FRAME_DIR[set]}frame_${String(i + 1).padStart(4, '0')}.webp`;
        // Décodée avant d'être utilisée : le dessin au défilement ne bloque plus la page.
        img.decode().then(() => {
          frames[i] = img;
          if (i === 0) sampleBackdrop(img);
          wake();
          resolve();
        }, resolve);
      });
      const worker = async () => { while (next < order.length && !disposed) await load(order[next++]); };
      for (let k = 0; k < 6; k++) worker();
    }

    function nearestLoaded(i) {
      for (let d = 0; d < FRAME_COUNT; d++) {
        if (frames[i - d]) return i - d;
        if (frames[i + d]) return i + d;
      }
      return -1;
    }

    // Les bords de l'image sont étirés jusqu'aux bords de la scène : pas de cadre visible.
    function extendEdges(img, dx, dy, dw, dh, cw, ch) {
      const iw = img.naturalWidth;
      const ih = img.naturalHeight;
      const e = 4;
      const right = dx + dw;
      const bottom = dy + dh;
      if (dx > 0) ctx.drawImage(img, 0, 0, e, ih, 0, dy, dx + 1, dh);
      if (right < cw) ctx.drawImage(img, iw - e, 0, e, ih, right - 1, dy, cw - right + 1, dh);
      if (dy > 0) ctx.drawImage(img, 0, 0, iw, e, dx, 0, dw, dy + 1);
      if (bottom < ch) ctx.drawImage(img, 0, ih - e, iw, e, dx, bottom - 1, dw, ch - bottom + 1);
      if (dx > 0 && dy > 0) ctx.drawImage(img, 0, 0, e, e, 0, 0, dx + 1, dy + 1);
      if (right < cw && dy > 0) ctx.drawImage(img, iw - e, 0, e, e, right - 1, 0, cw - right + 1, dy + 1);
      if (dx > 0 && bottom < ch) ctx.drawImage(img, 0, ih - e, e, e, 0, bottom - 1, dx + 1, ch - bottom + 1);
      if (right < cw && bottom < ch) ctx.drawImage(img, iw - e, ih - e, e, e, right - 1, bottom - 1, cw - right + 1, ch - bottom + 1);
    }

    // Fermé, le cube occupe ~35 % de la largeur de l'image ; ouvert, ~89 %.
    // Ordinateur : il tient dans la moitié opposée au texte. Tablette et téléphone : centré, plus discret.
    function draw(index) {
      const cw = canvas.width;
      const ch = canvas.height;
      if (!cw || !ch) return;
      const img = frames[index];
      const iw = img.naturalWidth;
      const ih = img.naturalHeight;
      const open = smoothstep(OPEN_FROM, OPEN_TO, index);
      const share = 0.35 + 0.54 * open;
      const base = Math.max(cw / iw, ch / ih) * IMAGE_SCALE;
      let zoom;
      let cx;
      if (narrow.matches) {
        zoom = clamp((cw * 0.9) / (share * iw * base), 0.4, 0.8);
        cx = cw / 2;
      } else {
        // Le cube se tient après la colonne de texte (TEXT_COL, de l'autre côté en arabe) sans la chevaucher,
        // quelle que soit la largeur de l'écran.
        const W = stage.clientWidth;
        const k = cw / W; // px du canvas par px CSS
        const rtl = document.documentElement.dir === 'rtl';
        const col = Math.min(TEXT_COL, W * 0.5);
        let from = rtl ? W * 0.02 : W * 0.48;
        let to = rtl ? W * 0.52 : W * 0.98;
        const box = zone.querySelector('.c-zone-content .container');
        if (box) {
          const r = box.getBoundingClientRect();
          const cs = getComputedStyle(box);
          const origin = stage.getBoundingClientRect().left;
          if (rtl) to = Math.min(r.right - origin - parseFloat(cs.paddingRight) - col - 48, W * 0.55);
          else from = Math.max(r.left - origin + parseFloat(cs.paddingLeft) + col + 48, W * 0.45);
          if (rtl) from = 24; else to = W - 24;
        }
        zoom = clamp(((to - from) * k) / (share * iw * base), 0.4, 0.95);
        cx = ((from + to) / 2) * k;
      }
      const scale = base * zoom;
      const dw = iw * scale;
      const dh = ih * scale;
      const dx = cx - dw / 2;
      const dy = (ch - dh) / 2;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'medium';
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, cw, ch);
      extendEdges(img, dx, dy, dw, dh, cw, ch);
      ctx.drawImage(img, dx, dy, dw, dh);
      ctx.fillStyle = TINT;
      ctx.fillRect(0, 0, cw, ch);
    }

    // Progression : 0 quand la scène se colle sous l'en-tête, 1 quand la zone se termine.
    function progress() {
      const rect = zone.getBoundingClientRect();
      const top = parseFloat(getComputedStyle(stage).top) || 0;
      const run = rect.height - stage.offsetHeight;
      return run > 0 ? clamp((top - rect.top) / run) : 1;
    }

    function update() {
      const target = calm ? 1 : progress();
      p += (target - p) * 0.16; // la molette avance par crans : on lisse
      if (Math.abs(target - p) < 0.0004) p = target;
      const index = nearestLoaded(Math.round(p * (FRAME_COUNT - 1)));
      if (index < 0) return;
      const next = `${index}|${canvas.width}x${canvas.height}|${layout}|${document.documentElement.dir}`;
      if (next !== sig) {
        sig = next;
        draw(index);
      }
    }

    function tick() {
      raf = visible && !disposed ? requestAnimationFrame(tick) : 0;
      update();
    }
    function wake() {
      if (!raf && visible && !disposed) raf = requestAnimationFrame(tick);
    }

    function size() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25); // les images font 1920 px : au-delà, du calcul pour rien
      canvas.width = Math.round(stage.clientWidth * dpr);
      canvas.height = Math.round(stage.clientHeight * dpr);
      layout++;
      wake();
    }

    // La boucle ne tourne que lorsque la zone est à l'écran.
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) { startLoading(); wake(); }
    }, { rootMargin: '25% 0px' });
    io.observe(zone);
    const ro = new ResizeObserver(size);
    ro.observe(stage);
    size();

    // Le film se charge une fois la page affichée (le héros et sa vidéo passent d'abord).
    if (document.readyState === 'complete') startLoading();
    else addEventListener('load', startLoading, { once: true });

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      removeEventListener('load', startLoading);
    };
  }, []);

  return (
    <div id={id} ref={zoneRef} className="c-zone">
      <div ref={stageRef} className="c-zone-stage" aria-hidden="true">
        <canvas ref={canvasRef} className="c-zone-canvas" />
        <div className="c-zone-veil" />
      </div>
      <div className="c-zone-content">{children}</div>
    </div>
  );
}
