/* EV GREEN — interações do site (motion com GSAP hospedado em assets/js/vendor/) */
(function () {
  'use strict';

  var WHATSAPP = '5595991386959';
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- motion (GSAP + diretrizes de Emil Kowalski) ----------
     Regras: só transform/opacity/clip-path; ease-out forte nas entradas;
     uma timeline por seção, disparada uma vez; stagger com intervalos
     decrescentes; nada bloqueia o clique; reduced motion = só fade. */
  var motionReady = false;
  var GAPS = [0, 0.07, 0.12, 0.15, 0.17]; // intervalos 70/50/30/20ms; do 5º em diante juntos

  function heroIntro(motion, y, at) {
    gsap.timeline({ defaults: { ease: 'out', duration: motion ? 0.55 : 0.3 } })
      .fromTo('.hero__line', { autoAlpha: 0, y: y(24) },
              { autoAlpha: 1, y: 0, duration: motion ? 0.6 : 0.3,
                stagger: function (i) { return at([0, 0.12, 0.2][i]); } }, 0)
      .fromTo('.hero__lead', { autoAlpha: 0, y: y(8) }, { autoAlpha: 1, y: 0 }, at(0.3))
      .fromTo('.hero__actions > *', { autoAlpha: 0, y: y(6) },
              { autoAlpha: 1, y: 0, stagger: at(0.04), clearProps: 'transform' }, at(0.38))
      .fromTo('.charge-bar span', { scaleX: motion ? 0 : 1 },
              { scaleX: 1, ease: 'inOut', duration: motion ? 0.7 : 0.01 }, at(0.35));
  }

  // tempo (0..1) em que a curva atinge o valor f: inverso da ease por bisseção
  function easeInverse(ease, f) {
    var lo = 0, hi = 1;
    for (var i = 0; i < 24; i++) { var mid = (lo + hi) / 2; if (ease(mid) < f) lo = mid; else hi = mid; }
    return (lo + hi) / 2;
  }
  // momento (s) em que a trilha de "Como funciona" chega ao centro do ícone de cada passo
  function trailArrivals(list, steps, duration) {
    var cs = getComputedStyle(list, '::after');
    var r = list.getBoundingClientRect();
    var horizontal = parseFloat(cs.height) <= 2;
    var start = horizontal ? r.left + parseFloat(cs.left) : r.top + parseFloat(cs.top);
    var end = horizontal ? r.right - parseFloat(cs.right) : r.bottom - parseFloat(cs.bottom);
    var ease = gsap.parseEase('inOut');
    return steps.map(function (step) {
      var ic = (step.querySelector('.step__icon') || step).getBoundingClientRect();
      var c = horizontal ? ic.left + ic.width / 2 : ic.top + ic.height / 2;
      var f = end > start ? Math.min(1, Math.max(0, (c - start) / (end - start))) : 0;
      return duration * easeInverse(ease, f);
    });
  }

  /* Seções: cada uma registra uma timeline montada só quando a seção entra na tela
     (assim as medidas usam o layout real) e tocada uma vez. */
  function createSections(M) {
    var roots = [];
    var q = function (root, sel) { return root ? root.querySelector(sel) : null; };
    var qa = function (root, sel) { return root ? Array.prototype.slice.call(root.querySelectorAll(sel)) : []; };
    var wave = function (i) { return M.at(GAPS[Math.min(i, GAPS.length - 1)]); };

    function fadeUp(tl, el, pos) {
      if (!el) return;
      tl.fromTo(el, { autoAlpha: 0, y: M.y(20) }, { autoAlpha: 1, y: 0, clearProps: 'transform' }, pos);
    }
    // foto revelada de cima para baixo (clip-path); a caixa só faz fade
    function photoReveal(tl, box, img, pos) {
      if (!box) return;
      tl.fromTo(box, { autoAlpha: 0 }, { autoAlpha: 1, duration: M.motion ? 0.45 : 0.3 }, pos);
      if (img && M.motion) {
        tl.fromTo(img, { clipPath: 'inset(0% 0% 100% 0%)' },
                  { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.7, clearProps: 'clipPath' }, pos);
      }
    }
    // cabo da logo: a linha cresce (--draw) e o plugue chega junto com a ponta
    function drawCable(tl, cable, pos) {
      var plug = q(cable, '.cable__plug');
      if (!cable || !plug || !M.motion) return;
      // getBoundingClientRect: o plugue é um <svg>, que não tem offsetWidth
      var dist = cable.getBoundingClientRect().width - plug.getBoundingClientRect().width;
      tl.fromTo(cable, { '--draw': 0 }, { '--draw': 1, duration: 0.6, ease: 'inOut' }, pos);
      // o CSS espelha o plugue (scaleX(-1)); rotation/scaleY explícitos evitam que o GSAP leia isso como 180°
      tl.fromTo(plug, { x: -dist, scaleX: -1, scaleY: 1, rotation: 0 },
                { x: 0, scaleX: -1, scaleY: 1, rotation: 0, duration: 0.6, ease: 'inOut', clearProps: 'transform' }, pos);
    }
    function section(root, trigger, start, build) {
      if (!root || !trigger) return;
      roots.push(root);
      ScrollTrigger.create({
        trigger: trigger, start: start, once: true,
        onEnter: function () {
          M.ctx.add(function () {
            build(gsap.timeline({ defaults: { ease: 'out', duration: M.motion ? 0.6 : 0.3 } }));
          });
        }
      });
    }

    // Sobre
    var about = document.getElementById('sobre');
    section(about, about, 'top 75%', function (tl) {
      photoReveal(tl, q(about, '.about__media'), q(about, '.about__media img'), 0);
      fadeUp(tl, q(about, '.section-title'), M.at(0.1));
      fadeUp(tl, q(about, '.about__body > p:not(.about__sub)'), M.at(0.17));
      var cable = q(about, '.cable');
      fadeUp(tl, cable, M.at(0.22));
      drawCable(tl, cable, M.at(0.22));
      fadeUp(tl, q(about, '.about__sub'), M.at(0.4));
    });

    // Estações
    var stations = document.getElementById('estacoes');
    section(stations, stations, 'top 75%', function (tl) {
      fadeUp(tl, q(stations, '.stations__intro'), 0);
      qa(stations, '.station').forEach(function (card, i) {
        photoReveal(tl, card, q(card, '.station__photo img'), M.at(0.1 + i * 0.08));
      });
    });

    // Como funciona: dispara pela lista (o título fica logo acima dela)
    var steps = document.getElementById('como-funciona');
    var list = q(steps, '[data-steps]');
    section(steps, list, 'top 85%', function (tl) {
      fadeUp(tl, q(steps, '.section-title'), 0);
      var T0 = M.at(0.1);
      if (M.motion) {
        tl.fromTo(list, { '--charge': 0 }, { '--charge': 1, duration: 0.9, ease: 'inOut' }, T0);
        tl.call(function () { list.classList.add('is-charged'); }, null, T0 + 0.9);
      } else {
        gsap.set(list, { '--charge': 1 });
      }
      // cada passo aparece quando a corrente chega ao ícone dele: a posição vem do layout
      // real (trilha horizontal no desktop, vertical até 720px) e o tempo, da curva inOut
      var stepEls = qa(list, '.step');
      var arrive = M.motion ? trailArrivals(list, stepEls, 0.9) : [];
      stepEls.forEach(function (step, i) {
        var t = M.motion ? T0 + arrive[i] : 0;
        tl.fromTo(step, { autoAlpha: 0, y: M.y(12) },
                  { autoAlpha: 1, y: 0, duration: M.motion ? 0.5 : 0.3, clearProps: 'transform' }, t);
        // o SVG dentro do círculo (o círculo tem transição de hover em transform)
        var icon = q(step, '.step__icon .icon');
        if (icon && M.motion) tl.fromTo(icon, { scale: 0.9, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.35, clearProps: 'transform' }, t + 0.04);
      });
    });

    // Aplicativo
    var app = document.getElementById('aplicativo');
    section(app, app, 'top 75%', function (tl) {
      // a ilustração só faz fade junto do título; os botões das lojas (a ação) entram por último
      tl.fromTo(q(app, '.app__device'), { autoAlpha: 0 }, { autoAlpha: 1, duration: M.motion ? 0.45 : 0.3 }, 0);
      qa(app, '.app__body .reveal').forEach(function (el, i) { fadeUp(tl, el, wave(i)); });
    });

    // Benefícios
    var benefits = document.querySelector('.benefits');
    section(benefits, benefits, 'top 75%', function (tl) {
      fadeUp(tl, q(benefits, '.benefits__intro'), 0);
      drawCable(tl, q(benefits, '.cable'), M.at(0.1));
      qa(benefits, '.benefit').forEach(function (el, i) { fadeUp(tl, el, M.at(0.15) + wave(i)); });
    });

    // Galeria
    var gal = document.getElementById('galeria');
    section(gal, gal, 'top 75%', function (tl) {
      fadeUp(tl, q(gal, '.section-title'), 0);
      // mesma linguagem das fotos do site: fade da caixa + foto revelada de cima para baixo
      qa(gal, '.gallery__item').forEach(function (el, i) { photoReveal(tl, el, q(el, 'img'), M.at(0.1) + wave(i)); });
    });

    // FAQ: só o título entra; os itens são conteúdo de consulta e ficam parados
    var faq = document.getElementById('faq');
    section(faq, faq, 'top 85%', function (tl) { fadeUp(tl, q(faq, '.section-title'), 0); });

    // Contato
    var contact = document.getElementById('contato');
    section(contact, contact, 'top 85%', function (tl) {
      fadeUp(tl, q(contact, '.contact__info'), 0);
      fadeUp(tl, q(contact, '.form'), wave(1));
    });

    // rede de segurança: qualquer .reveal fora das seções registradas entra sozinho
    gsap.utils.toArray('.reveal').forEach(function (el) {
      for (var i = 0; i < roots.length; i++) if (roots[i].contains(el)) return;
      section(el, el, 'top 90%', function (tl) { fadeUp(tl, el, 0); });
    });
  }

  function initMotion() {
    if (!window.gsap || !window.ScrollTrigger || !window.CustomEase) {
      document.documentElement.classList.add('motion-fallback');
      return;
    }
    clearTimeout(window.__motionFallback);
    gsap.registerPlugin(ScrollTrigger, CustomEase);
    CustomEase.create('out', '0.23, 1, 0.32, 1');     // entradas e saídas
    CustomEase.create('inOut', '0.77, 0, 0.175, 1');  // movimento na tela

    gsap.matchMedia().add({
      motion: '(prefers-reduced-motion: no-preference)',
      reduce: '(prefers-reduced-motion: reduce)'
    }, function (ctx) {
      var motion = ctx.conditions.motion;
      var M = {
        ctx: ctx,
        motion: motion,
        y: function (px) { return motion ? px : 0; },  // reduce: só fade
        at: function (t) { return motion ? t : 0; }    // reduce: sem atrasos
      };
      heroIntro(motion, M.y, M.at);
      createSections(M);
    });
    // fontes mudam a altura do texto: recalcula os pontos de disparo
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
    motionReady = true;
  }
  initMotion();

  function canAnimate() { return motionReady && !reduceMotion.matches; }

  // iOS Safari só aplica :active no toque se houver um listener de touchstart (retorno de toque no CSS)
  document.addEventListener('touchstart', function () {}, { passive: true });

  /* ---------- header: estado ao rolar ---------- */
  var header = document.querySelector('[data-header]');
  function onScrollHeader() {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 24);
  }

  /* header muda ao rolar (sem parallax: mais leve) */
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { onScrollHeader(); ticking = false; });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScrollHeader();

  /* ---------- menu mobile ---------- */
  var toggle = document.querySelector('[data-menu-toggle]');
  var nav = document.querySelector('[data-nav]');
  var label = document.querySelector('[data-menu-label]');
  var mqMobile = window.matchMedia('(max-width: 1080px)');

  function setMenu(open) {
    if (!toggle || !nav) return;
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
    if (label) label.textContent = open ? 'Fechar menu' : 'Abrir menu';
    if (open) {
      var first = nav.querySelector('a');
      if (first) setTimeout(function () { first.focus(); }, 50);
    }
  }
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      setMenu(toggle.getAttribute('aria-expanded') !== 'true');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        setMenu(false);
        toggle.focus();
      }
    });
    var onMq = function () { if (!mqMobile.matches) setMenu(false); };
    if (mqMobile.addEventListener) mqMobile.addEventListener('change', onMq);
  }

  /* ---------- menu: seção ativa ---------- */
  var links = Array.prototype.slice.call(document.querySelectorAll('.nav__link'));
  var sections = links
    .map(function (a) { return document.querySelector(a.getAttribute('href')); })
    .filter(Boolean);

  function setActive(id) {
    links.forEach(function (a) {
      var on = a.getAttribute('href') === '#' + id;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
    });
  }
  function updateActive() {
    var mark = window.innerHeight * 0.35;
    // a seção que cruzou a marca por último (maior top <= 0), independente da ordem do menu
    var current = sections[0], best = -Infinity;
    sections.forEach(function (s) {
      var top = s.getBoundingClientRect().top - mark;
      if (top <= 0 && top > best) { best = top; current = s; }
    });
    // fim da página: último item
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
      current = sections[sections.length - 1];
    }
    if (current) setActive(current.id);
  }
  var activeTick = false;
  window.addEventListener('scroll', function () {
    if (activeTick) return;
    activeTick = true;
    requestAnimationFrame(function () { updateActive(); activeTick = false; });
  }, { passive: true });
  updateActive();

  /* ---------- FAQ: abrir/fechar com transição ---------- */
  document.querySelectorAll('[data-faq] details').forEach(function (d) {
    var summary = d.querySelector('summary');
    var body = d.querySelector('.faq__answer');
    if (!summary || !body) return;
    var anim = null;

    summary.addEventListener('click', function (e) {
      if (reduceMotion.matches || !body.animate) return; // comportamento nativo
      e.preventDefault();
      if (anim) anim.cancel();
      var opening = !d.open;
      if (opening) d.open = true;
      var full = body.scrollHeight;
      var from = opening ? 0 : full;
      var to = opening ? full : 0;
      anim = body.animate(
        [{ height: from + 'px', opacity: opening ? 0 : 1 }, { height: to + 'px', opacity: opening ? 1 : 0 }],
        // abre um pouco mais devagar do que fecha
        { duration: opening ? 250 : 200, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' }
      );
      anim.onfinish = function () {
        if (!opening) d.open = false;
        anim = null;
      };
    });
  });

  /* ---------- galeria: ampliação ---------- */
  var dialog = document.querySelector('[data-lightbox]');
  var dialogImg = document.querySelector('[data-lightbox-img]');
  var gallery = document.querySelector('[data-gallery]');
  if (dialog && dialogImg && gallery && typeof dialog.showModal === 'function') {
    gallery.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-full]');
      if (!btn) return;
      var thumb = btn.querySelector('img');
      dialogImg.src = btn.getAttribute('data-full');
      dialogImg.alt = thumb ? thumb.alt : '';
      dialog.classList.remove('is-closing');
      dialog.showModal();
      if (!canAnimate()) return;
      gsap.set(dialogImg, { autoAlpha: 0 });
      var grow = function () {
        // parte do retângulo visível da miniatura: mesma largura, recortada na proporção dela
        var from = btn.getBoundingClientRect();
        var to = dialogImg.getBoundingClientRect();
        if (!to.width) { gsap.set(dialogImg, { autoAlpha: 1 }); return; }
        var s = from.width / to.width;
        var insetY = Math.max(0, (to.height - from.height / s) / 2);
        var insetX = Math.max(0, (to.width - from.width / s) / 2);
        gsap.fromTo(dialogImg, {
          autoAlpha: 1, scale: s, transformOrigin: '50% 50%',
          x: (from.left + from.width / 2) - (to.left + to.width / 2),
          y: (from.top + from.height / 2) - (to.top + to.height / 2),
          clipPath: 'inset(' + insetY + 'px ' + insetX + 'px round ' + (16 / s) + 'px)'
        }, {
          scale: 1, x: 0, y: 0, clipPath: 'inset(0px 0px round 16px)',
          duration: 0.4, ease: 'out', clearProps: 'transform,clipPath'
        });
      };
      if (dialogImg.decode) dialogImg.decode().then(grow, grow); else grow();
    });

    function closeLightbox() {
      if (!canAnimate()) { dialog.close(); return; }
      dialog.classList.add('is-closing');
      gsap.to(dialogImg, { autoAlpha: 0, duration: 0.18, ease: 'out',
        onComplete: function () { dialog.close(); } });
    }
    dialog.addEventListener('click', function (e) {
      if (e.target === dialog || e.target.closest('[data-lightbox-close]')) closeLightbox();
    });
    // Esc fecha na hora (nativo do <dialog>): ação de teclado não ganha animação
    dialog.addEventListener('close', function () {
      dialog.classList.remove('is-closing');
      if (window.gsap) gsap.set(dialogImg, { clearProps: 'all' });
      dialogImg.removeAttribute('src');
    });
  }

  /* ---------- formulário → WhatsApp ---------- */
  var form = document.querySelector('[data-contact-form]');
  if (form) {
    var tel = form.querySelector('#f-tel');
    var status = form.querySelector('[data-form-status]');

    // máscara leve: (95) 99138-6959
    tel.addEventListener('input', function () {
      var d = tel.value.replace(/\D/g, '').slice(0, 11);
      var out = d;
      if (d.length > 2) out = '(' + d.slice(0, 2) + ') ' + d.slice(2);
      if (d.length > 6) {
        var split = d.length === 11 ? 7 : 6;
        out = '(' + d.slice(0, 2) + ') ' + d.slice(2, split) + '-' + d.slice(split);
      }
      tel.value = out;
    });

    function setError(input, msg) {
      var field = input.closest('.field');
      var err = document.getElementById(input.getAttribute('aria-describedby'));
      field.classList.toggle('has-error', !!msg);
      input.setAttribute('aria-invalid', msg ? 'true' : 'false');
      if (err) err.textContent = msg || '';
    }

    function validate() {
      var nome = form.nome, msg = form.mensagem;
      var ok = true;
      var first = null;

      var n = nome.value.trim();
      if (n.length < 2) { setError(nome, 'Informe seu nome.'); ok = false; first = first || nome; }
      else setError(nome, '');

      var digits = tel.value.replace(/\D/g, '');
      if (digits.length < 10 || digits.length > 11) {
        setError(tel, 'Informe um telefone com DDD, por exemplo (95) 99138-6959.');
        ok = false; first = first || tel;
      } else setError(tel, '');

      if (msg.value.trim().length < 3) { setError(msg, 'Escreva sua mensagem.'); ok = false; first = first || msg; }
      else setError(msg, '');

      if (first) first.focus();
      if (!ok) shakeInvalid();
      return ok;
    }

    // campo inválido: tremor curto de 4px (3 ciclos, 300ms); com reduced motion fica só a cor
    function shakeInvalid() {
      if (!canAnimate()) return;
      form.querySelectorAll('[aria-invalid="true"]').forEach(function (el) {
        gsap.to(el, { keyframes: { x: [0, -4, 4, -4, 4, -4, 0] }, duration: 0.3, ease: 'none', overwrite: true,
          onComplete: function () { gsap.set(el, { clearProps: 'transform' }); } });
      });
    }
    // mensagem de status aparece com fade de 200ms (só opacidade: vale também com reduced motion)
    function showStatus(text, ok) {
      status.classList.toggle('is-ok', ok);
      status.textContent = text;
      if (motionReady) gsap.fromTo(status, { opacity: 0 }, { opacity: 1, duration: 0.2, ease: 'out', clearProps: 'opacity' });
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validate()) {
        showStatus('Confira os campos destacados.', false);
        return;
      }
      var lines = [
        'Olá, EV GREEN! Vim pelo site.',
        '',
        '*Nome:* ' + form.nome.value.trim(),
        '*Telefone:* ' + tel.value.trim()
      ];
      if (form.veiculo.value) lines.push('*Veículo:* ' + form.veiculo.value);
      lines.push('', '*Mensagem:*', form.mensagem.value.trim());

      var url = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(lines.join('\n'));
      // sem 'noopener' na feature string: com ele, window.open retorna null sempre
      var win = window.open(url, '_blank');
      if (win) win.opener = null;
      else window.location.href = url; // pop-up bloqueado
      showStatus('Abrimos o WhatsApp com sua mensagem. Confira e toque em enviar por lá.', true);
    });

    ['nome', 'mensagem'].forEach(function (name) {
      form[name].addEventListener('input', function () {
        if (form[name].getAttribute('aria-invalid') === 'true' && form[name].value.trim().length >= 2) setError(form[name], '');
      });
    });
    tel.addEventListener('blur', function () {
      var dl = tel.value.replace(/\D/g, '').length;
      if (tel.getAttribute('aria-invalid') === 'true' && dl >= 10) setError(tel, '');
    });
  }

  /* ---------- ano no rodapé ---------- */
  var year = document.querySelector('[data-year]');
  if (year) year.textContent = new Date().getFullYear();
})();
