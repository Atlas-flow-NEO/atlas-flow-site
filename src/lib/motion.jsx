import { useEffect, useLayoutEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import '../styles/motion.css';

// Animations du site, sans toucher aux pages : défilement doux (Lenis), barre de progression,
// et une chorégraphie GSAP appliquée aux briques communes (titres de section, cartes, bandes photo,
// chiffres clés, en-têtes de page, appel à l'action, pied de page). Tout est désactivé si le
// visiteur a demandé moins d'animations.

gsap.registerPlugin(ScrollTrigger);

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const isRtl = () => document.documentElement.dir === 'rtl';

// Une révélation par élément, jouée une fois quand il arrive à l'écran.
const once = (trigger, start = 'top 86%') => ({ trigger, start, once: true });

// Titre qui sort d'un cache (de bas en haut) en remontant.
function maskIn(tl, el, at, duration = 1) {
  if (!el) return;
  tl.fromTo(el,
    { clipPath: 'inset(0% 0% 100% 0%)', y: 40 },
    { clipPath: 'inset(0% 0% 0% 0%)', y: 0, duration, ease: 'power3.out', clearProps: 'clipPath,transform' },
    at);
}

// ---------------------------------------------------------------------------
// Une fois pour tout le site : défilement doux, barre de progression, en-tête
// ---------------------------------------------------------------------------
function useSmoothScroll() {
  useEffect(() => {
    if (calm()) return undefined;
    const root = document.documentElement;
    root.classList.add('motion-on');

    const lenis = new Lenis({
      duration: 1.15,
      easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      allowNestedScroll: true,     // menu, assistant : défilement natif à l'intérieur
      stopInertiaOnNavigate: true, // lien interne cliqué : on arrête l'élan
    });
    lenis.on('scroll', ScrollTrigger.update);
    const raf = time => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    // Menu ouvert (body.no-scroll) : la page ne doit pas glisser derrière.
    const menu = new MutationObserver(() => {
      if (document.body.classList.contains('no-scroll')) lenis.stop();
      else lenis.start();
    });
    menu.observe(document.body, { attributes: true, attributeFilter: ['class'] });

    // Ancres de la même page : glissement doux (le lien d'évitement garde son saut + focus natif).
    const onClick = e => {
      const a = e.target.closest?.('a[href^="#"]');
      if (!a || a.classList.contains('skip') || e.defaultPrevented) return;
      const target = document.getElementById(decodeURIComponent(a.getAttribute('href').slice(1)));
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target, { offset: -64, duration: 1.4 });
    };
    document.addEventListener('click', onClick);

    // Barre de progression lime en haut de l'écran.
    const bar = document.createElement('div');
    bar.className = 'mo-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);
    const progress = gsap.fromTo(bar, { scaleX: 0 }, {
      scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: true },
    });

    // En-tête : descend à l'arrivée sur le site.
    const header = gsap.from('.hdr2', { yPercent: -100, duration: .9, ease: 'power3.out', delay: .1, clearProps: 'transform' });

    // Photos chargées en différé, textes qui changent de langue : on recalcule les déclencheurs.
    let timer;
    const resize = new ResizeObserver(() => {
      clearTimeout(timer);
      timer = setTimeout(() => ScrollTrigger.refresh(), 200);
    });
    resize.observe(document.body);

    return () => {
      clearTimeout(timer);
      resize.disconnect();
      menu.disconnect();
      document.removeEventListener('click', onClick);
      progress.scrollTrigger?.kill();
      progress.kill();
      header.kill();
      bar.remove();
      gsap.ticker.remove(raf);
      lenis.destroy();
      root.classList.remove('motion-on');
    };
  }, []);
}

// ---------------------------------------------------------------------------
// À chaque page : la chorégraphie, posée sur les classes des briques communes
// ---------------------------------------------------------------------------
function usePageMotion(path) {
  useLayoutEffect(() => {
    if (calm()) return undefined;
    const main = document.getElementById('main');
    if (!main) return undefined;
    const footer = document.querySelector('.ftr3');
    const dir = isRtl() ? -1 : 1;
    const pick = (sel, scope = main) => gsap.utils.toArray(scope.querySelectorAll(sel));

    const ctx = gsap.context(() => {
      // Arrivée sur la page (opacité seule : le focus reste possible pour les lecteurs d'écran)
      gsap.fromTo(main, { opacity: 0 }, { opacity: 1, duration: .5, ease: 'power1.out', clearProps: 'opacity' });

      // Héros de l'accueil : vidéo qui se pose, titre qui sort du cache, actualité qui glisse
      pick('.c-hero').forEach(hero => {
        const media = hero.querySelectorAll('.c-cover');
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
        if (media.length) tl.fromTo(media, { scale: 1.14 }, { scale: 1, duration: 2.6, ease: 'power2.out' }, 0);
        maskIn(tl, hero.querySelector('.c-hero-title'), .2, 1.15);
        const sub = hero.querySelector('.c-hero-sub');
        if (sub) tl.from(sub, { opacity: 0, y: 18, duration: .8, clearProps: 'transform' }, .55);
        const news = hero.querySelector('.c-news');
        if (news) tl.from(news, { opacity: 0, x: 80 * dir, duration: 1, clearProps: 'transform' }, .7);
        const down = hero.querySelector('.c-down');
        if (down) tl.from(down, { opacity: 0, duration: .6 }, 1.1);

        // En quittant le héros : le texte remonte et s'efface, la vidéo descend plus lentement.
        const leave = { trigger: hero, start: 'top top', end: 'bottom top', scrub: true };
        const content = hero.querySelector('.c-hero-in');
        if (content) gsap.to(content, { yPercent: -30, opacity: .15, ease: 'none', scrollTrigger: leave });
        if (media.length) gsap.to(media, { yPercent: 12, ease: 'none', scrollTrigger: leave });
      });

      // En-têtes des pages intérieures (fond bleu nuit à points)
      pick('.ih').forEach(ih => {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
        const back = ih.querySelector('.ih-back');
        if (back) tl.from(back, { opacity: 0, x: -24 * dir, duration: .7, clearProps: 'transform' }, 0);
        maskIn(tl, ih.querySelector('.ih-title'), .1, 1.1);
        const lead = ih.querySelector('.ih-lead');
        if (lead) tl.from(lead, { opacity: 0, y: 22, duration: .8, clearProps: 'transform' }, .4);
        const more = ih.querySelectorAll('.ih-text > :not(.ih-title):not(.ih-lead)');
        if (more.length) tl.from(more, { opacity: 0, y: 16, duration: .7, stagger: .08, clearProps: 'transform' }, .55);
        const wave = ih.querySelector('.ih-wave');
        if (wave) {
          tl.fromTo(wave, { opacity: 0, scale: 1.1 }, { opacity: .55, scale: 1, duration: 2.2, ease: 'power2.out' }, 0);
          gsap.to(wave, { yPercent: 16, ease: 'none', scrollTrigger: { trigger: ih, start: 'top top', end: 'bottom top', scrub: true } });
        }
      });

      // Ancien en-tête de page (photo + fil d'Ariane), s'il est utilisé
      pick('.phead').forEach(ph => {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
        maskIn(tl, ph.querySelector('.phead-title'), .1, 1.1);
        const lead = ph.querySelector('.phead-lead');
        if (lead) tl.from(lead, { opacity: 0, y: 20, duration: .8, clearProps: 'transform' }, .4);
      });

      // Titres de section : surtitre, titre qui sort du cache, petit trait qui se dessine
      pick('.c-head, .shead').forEach(head => {
        const tl = gsap.timeline({ scrollTrigger: once(head) });
        const eyebrow = head.querySelector('.c-eyebrow, .label');
        if (eyebrow) tl.from(eyebrow, { opacity: 0, y: 14, duration: .6, ease: 'power2.out', clearProps: 'transform' }, 0);
        maskIn(tl, head.querySelector('.c-title, .shead-title'), .08);
        const bar = head.querySelector('.c-bar');
        if (bar) {
          tl.fromTo(bar, { scaleX: 0 }, {
            scaleX: 1, duration: .8, ease: 'power3.inOut', transformOrigin: isRtl() ? '100% 50%' : '0% 50%', clearProps: 'transform',
          }, .35);
        }
        const side = head.querySelector('.shead-side');
        if (side) tl.from(side, { opacity: 0, y: 20, duration: .8, clearProps: 'transform' }, .3);
      });

      // Paragraphes et boutons isolés : montée douce
      pick('.c-intro, .c-prose > *, .c-quote, .c-center, .c-arrows, .btn-block, .c-next, .c-cases-all, .c-svc-all').forEach(el => {
        gsap.from(el, { opacity: 0, y: 26, duration: .9, ease: 'power3.out', clearProps: 'transform', scrollTrigger: once(el, 'top 90%') });
      });

      // Groupes de cartes : arrivée en cascade
      const groups = [
        ['.c-track', ':scope > *', { y: 60, scale: .97 }],   // carrousels (pôles, bureaux)
        ['.c-figures', '.c-figure', { y: 40, scale: .94 }],
        ['.c-steps', '.c-step', { y: 50 }],
        ['.c-cards', '.c-card', { y: 50 }],
        ['.c-tiles', ':scope > li', { y: 24 }],
        ['.c-timeline', '.c-tl-step', { y: 40 }],
        ['.c-meta', ':scope > *', { y: 20 }],
        ['.c-stack', ':scope > *', { y: 30 }],
        ['.quotes', '.quote', { y: 30 }],
        ['.svc-grid, .svc-list', '.svc', { y: 50 }],
      ];
      for (const [box, item, from] of groups) {
        pick(box).forEach(container => {
          const items = container.querySelectorAll(item);
          if (!items.length) return;
          gsap.from(items, {
            ...from, opacity: 0, duration: .9, ease: 'power3.out', stagger: .09,
            clearProps: 'transform,opacity', scrollTrigger: once(container, 'top 88%'),
          });
        });
      }

      // Pôles en grille : chaque pôle monte, son icône s'allume comme un module du cube
      pick('.c-svc-grid').forEach(grid => {
        const items = grid.querySelectorAll(':scope > li');
        const icons = grid.querySelectorAll('.c-svc-ico');
        const tl = gsap.timeline({ scrollTrigger: once(grid, 'top 85%') });
        tl.from(items, { opacity: 0, y: 30, duration: .8, ease: 'power3.out', stagger: .08, clearProps: 'transform,opacity' }, 0);
        tl.from(icons, { scale: .5, opacity: 0, duration: .7, ease: 'back.out(2)', stagger: .08, clearProps: 'transform,opacity' }, .15);
      });

      // Réalisations en liste : chaque ligne monte, sa vignette se dévoile en balayage
      pick('.c-case-list').forEach(list => {
        const rows = list.querySelectorAll(':scope > li');
        const imgs = list.querySelectorAll('.c-case-img');
        const tl = gsap.timeline({ scrollTrigger: once(list, 'top 85%') });
        tl.from(rows, { opacity: 0, y: 40, duration: .9, ease: 'power3.out', stagger: .12, clearProps: 'transform,opacity' }, 0);
        tl.fromTo(imgs, { clipPath: isRtl() ? 'inset(0% 0% 0% 100%)' : 'inset(0% 100% 0% 0%)' }, {
          clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'power4.inOut', stagger: .12, clearProps: 'clipPath',
        }, .15);
      });

      // Étapes sur un fil : le fil se remplit au défilement, chaque numéro s'allume en passant
      pick('.c-flow').forEach(flow => {
        gsap.fromTo(flow, { '--flow': 0 }, {
          '--flow': 1, ease: 'none', scrollTrigger: { trigger: flow, start: 'top 65%', end: 'bottom 65%', scrub: true },
        });
        const steps = flow.querySelectorAll('.c-flow-step');
        steps.forEach(step => {
          ScrollTrigger.create({ trigger: step, start: 'top 65%', end: 'max', toggleClass: 'is-on' });
        });
        gsap.from(steps, {
          opacity: 0, x: -30 * dir, duration: .8, ease: 'power3.out', stagger: .1,
          clearProps: 'transform,opacity', scrollTrigger: once(flow, 'top 85%'),
        });
      });
      pick('.c-flow-more').forEach(el => {
        gsap.from(el, { opacity: 0, y: 20, duration: .8, ease: 'power3.out', clearProps: 'transform', scrollTrigger: once(el, 'top 95%') });
      });

      // Chiffres clés : le nombre compte depuis zéro (« 5 bureaux », « 24/7 »…).
      // On change la valeur du nœud texte, sans le remplacer : React peut toujours le mettre à jour.
      pick('.c-figure dt').forEach(dt => {
        const node = [...dt.childNodes].find(n => n.nodeType === Node.TEXT_NODE);
        const m = node && node.nodeValue.match(/^(\d+)([\s\S]*)$/);
        if (!m) return;
        const original = node.nodeValue;
        const rest = m[2];
        const count = { v: 0 };
        node.nodeValue = '0' + rest;
        gsap.to(count, {
          v: Number(m[1]), duration: 1.6, ease: 'power2.out', scrollTrigger: once(dt, 'top bottom'),
          onUpdate: () => { if (node.nodeValue.endsWith(rest)) node.nodeValue = Math.round(count.v) + rest; },
          onComplete: () => { if (node.nodeValue.endsWith(rest)) node.nodeValue = original; },
        });
      });

      // Bandes photo : la photo s'élargit en entrant, glisse en parallaxe, l'encadré arrive de côté
      pick('.c-band').forEach(band => {
        gsap.fromTo(band, { clipPath: 'inset(6% 5% 6% 5%)' }, {
          clipPath: 'inset(0% 0% 0% 0%)', ease: 'none',
          scrollTrigger: { trigger: band, start: 'top bottom', end: 'top 40%', scrub: true },
        });
        gsap.fromTo(band, { '--py': '-7%' }, {
          '--py': '7%', ease: 'none', scrollTrigger: { trigger: band, start: 'top bottom', end: 'bottom top', scrub: true },
        });
        const box = band.querySelector('.c-band-box');
        if (box) {
          gsap.from(box, { opacity: 0, x: -60 * dir, duration: 1, ease: 'power3.out', clearProps: 'transform,opacity', scrollTrigger: once(band, 'top 72%') });
        }
      });

      // Grandes photos : parallaxe
      pick('.c-wide img').forEach(img => {
        gsap.fromTo(img, { yPercent: -6, scale: 1.12 }, {
          yPercent: 6, scale: 1.12, ease: 'none',
          scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
        });
      });

      // Appel à l'action
      pick('.cta').forEach(cta => {
        const tl = gsap.timeline({ scrollTrigger: once(cta, 'top 85%') });
        maskIn(tl, cta.querySelector('.cta-title'), 0);
        const side = cta.querySelector('.cta-side');
        if (side) tl.from(side.children, { opacity: 0, y: 20, duration: .8, stagger: .1, ease: 'power3.out', clearProps: 'transform' }, .3);
      });

      // Pied de page
      if (footer) {
        const stay = footer.querySelector('.ftr3-stay');
        if (stay) {
          const tl = gsap.timeline({ scrollTrigger: once(stay, 'top 88%') });
          maskIn(tl, stay.querySelector('.ftr3-stay-title'), 0);
          const rest = stay.querySelectorAll('.ftr3-stay p, .ftr3-actions');
          if (rest.length) tl.from(rest, { opacity: 0, y: 18, duration: .8, stagger: .1, ease: 'power3.out', clearProps: 'transform' }, .25);
        }
        const cols = footer.querySelector('.ftr3-cols');
        if (cols) {
          gsap.from(cols.children, { opacity: 0, y: 30, duration: .8, stagger: .08, ease: 'power3.out', clearProps: 'transform,opacity', scrollTrigger: once(cols, 'top 92%') });
        }
      }
    });

    return () => ctx.revert();
  }, [path]);
}

export default function Motion({ path, lang }) {
  useSmoothScroll();
  usePageMotion(path);
  // Changement de langue : les textes changent de taille, on recalcule les positions.
  useEffect(() => { if (!calm()) ScrollTrigger.refresh(); }, [lang]);
  return null;
}
