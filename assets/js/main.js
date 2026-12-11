/* EV GREEN — interações e motion do site.
   GSAP 3.15 + ScrollTrigger + CustomEase hospedados em assets/js/vendor/; vídeo do hero controlado aqui, sem GSAP.
   Princípios (Emil Kowalski): ease-out forte nas entradas, nunca ease-in; interação de UI em 150–300ms;
   revelações maiores em ~0,8–1,1s; movimento ligado à rolagem só onde dá profundidade;
   nada bloqueia o clique; reduced motion = só fade, sem deslocamento, sem atraso. */
(function () {
  'use strict';

  var WHATSAPP = '5595991386959';
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  var hasGsap = !!(window.gsap && window.ScrollTrigger && window.CustomEase);
  var motionReady = false;
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  function canAnimate() { return motionReady && !reduceMotion.matches; }

  // iOS só aplica :active com algum listener de toque
  document.addEventListener('touchstart', function () {}, { passive: true });

  /* =========================================================
     HEADER: fundo ao rolar; some ao descer, volta ao subir
     ========================================================= */
  var header = $('[data-header]');
  var hero = $('[data-hero]');
  var floatCta = $('[data-float-cta]');
  var contact = $('#contato');
  var lastY = window.scrollY;
  var menuOpen = false;

  /* =========================================================
     HERO: vídeo de fundo em loop
     Toca sozinho ao abrir a página (sem ligação com a rolagem). Só é baixado depois do
     carregamento, e nunca com movimento reduzido ou economia de dados: nesses casos, ou se
     o navegador bloquear o autoplay, fica o pôster (1º quadro do vídeo, sem salto).
     Pausa quando a página cobre o hero e quando a aba fica oculta.
     ========================================================= */
  var heroVideo = $('[data-hero-video]');
  var heroCovered = false;
  var syncHeroVideo = function () {};
  if (heroVideo) {
    var saveData = !!(navigator.connection && navigator.connection.saveData);
    var videoReady = false, videoLoaded = false;
    heroVideo.muted = true; // exigido para autoplay (iOS inclusive)
    syncHeroVideo = function () {
      var want = videoReady && !reduceMotion.matches && !saveData && !heroCovered && !document.hidden;
      if (want) {
        if (!videoLoaded) {
          videoLoaded = true;
          var source = heroVideo.querySelector('source[data-src]');
          source.src = source.getAttribute('data-src');
          heroVideo.autoplay = true;
          heroVideo.load();
        }
        var p = heroVideo.play();
        if (p && p.catch) p.catch(function () {}); // autoplay bloqueado: o pôster continua
      } else if (!heroVideo.paused) {
        heroVideo.pause();
      }
    };
    var startHeroVideo = function () { videoReady = true; syncHeroVideo(); };
    // depois do load: não disputa banda com o pôster (LCP), fontes e scripts
    if (document.readyState === 'complete') startHeroVideo();
    else window.addEventListener('load', startHeroVideo, { once: true });
    document.addEventListener('visibilitychange', syncHeroVideo);
    if (reduceMotion.addEventListener) reduceMotion.addEventListener('change', syncHeroVideo);
  }

  function onScroll() {
    var y = window.scrollY;
    var heroH = hero ? hero.offsetHeight : 600;
    // a seção seguinte cobre o hero (sticky) por inteiro: pausa o vídeo
    var covered = y >= heroH - 1;
    if (covered !== heroCovered) { heroCovered = covered; syncHeroVideo(); }
    header.classList.toggle('is-scrolled', y > 40);
    var dy = y - lastY;
    if (Math.abs(dy) > 6) {
      // desce: esconde (depois do hero); sobe: mostra
      if (dy > 0 && y > heroH * 0.9 && !menuOpen) header.classList.add('is-hidden');
      else if (dy < 0) header.classList.remove('is-hidden');
      lastY = y;
    }
    if (y < heroH * 0.5) header.classList.remove('is-hidden');

    if (floatCta && contact) {
      var c = contact.getBoundingClientRect();
      var nearContact = c.top < window.innerHeight * 0.85 && c.bottom > 0;
      floatCta.classList.toggle('is-visible', y > heroH * 0.6 && !nearContact);
    }
  }
  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { onScroll(); updateActive(); ticking = false; });
  }, { passive: true });

  /* =========================================================
     MENU DE TELA CHEIA
     ========================================================= */
  var menu = $('[data-menu]');
  var toggle = $('[data-menu-toggle]');
  var toggleLabel = $('[data-menu-label]');
  var menuTl = null;

  function setMenu(open) {
    if (open === menuOpen || !menu) return;
    menuOpen = open;
    toggle.setAttribute('aria-expanded', String(open));
    toggleLabel.textContent = open ? 'Fechar menu' : 'Abrir menu';
    document.body.classList.toggle('menu-open', open);
    header.classList.remove('is-hidden');
    if (menuTl) menuTl.kill();

    if (open) {
      menu.hidden = false;
      if (canAnimate()) {
        menuTl = gsap.timeline()
          .fromTo(menu, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25, ease: 'out' })
          .fromTo($$('.menu__link', menu), { y: 36, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.6, ease: 'out', stagger: 0.04, clearProps: 'transform,opacity,visibility' }, 0.05)
          .fromTo($('.menu__foot', menu), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4, ease: 'out', clearProps: 'opacity,visibility' }, 0.3);
      }
      var first = $('.menu__link', menu);
      if (first) setTimeout(function () { first.focus({ preventScroll: true }); }, 60);
    } else {
      if (canAnimate()) {
        menuTl = gsap.to(menu, { autoAlpha: 0, duration: 0.2, ease: 'out', onComplete: function () { menu.hidden = true; gsap.set(menu, { clearProps: 'opacity,visibility' }); } });
      } else {
        menu.hidden = true;
      }
    }
  }
  if (menu && toggle) {
    toggle.addEventListener('click', function () { setMenu(!menuOpen); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menuOpen) { setMenu(false); toggle.focus(); }
    });
    window.matchMedia('(min-width: 1100px)').addEventListener('change', function (e) { if (e.matches) setMenu(false); });
  }

  /* =========================================================
     LINK ATIVO NO MENU (a seção que cruzou a marca por último)
     ========================================================= */
  var navLinks = $$('.nav__link');
  var navTargets = navLinks.map(function (a) { return document.querySelector(a.getAttribute('href')); });
  function updateActive() {
    var mark = window.innerHeight * 0.35;
    var current = -1, best = -Infinity;
    navTargets.forEach(function (s, i) {
      if (!s) return;
      // o hero é sticky (top sempre 0 na tela): usa a posição dele na página
      var top = (s === hero ? -window.scrollY : s.getBoundingClientRect().top) - mark;
      if (top <= 0 && top > best) { best = top; current = i; }
    });
    navLinks.forEach(function (a, i) {
      var on = i === current;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }
  onScroll();
  updateActive();

  // #inicio é o hero, que é sticky (está sempre "na tela"): a âncora nativa não rola. Volta ao topo pela página.
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href="#inicio"]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
    if (history.replaceState) history.replaceState(null, '', '#inicio');
  });

  /* =========================================================
     ESTAÇÕES: abas (teclado: setas, Home, End)
     ========================================================= */
  var tabs = $$('[data-station-tab]');
  var panels = $$('[data-station-panel]');
  var activeTab = 0;

  function showStation(i, focus) {
    if (i === activeTab || !panels[i]) return;
    var from = panels[activeTab], to = panels[i];
    // troca rápida: qualquer outra unidade sai na hora
    panels.forEach(function (p) {
      if (p === from || p === to) return;
      p.classList.remove('is-active');
      if (window.gsap) { gsap.killTweensOf(p); gsap.set(p, { clearProps: 'opacity,visibility' }); }
    });
    tabs.forEach(function (t, k) {
      t.setAttribute('aria-selected', String(k === i));
      t.tabIndex = k === i ? 0 : -1;
    });
    if (focus) tabs[i].focus();
    activeTab = i;
    to.classList.add('is-active');

    if (!canAnimate()) {
      from.classList.remove('is-active');
      if (motionReady) gsap.fromTo(to, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, ease: 'out', clearProps: 'opacity,visibility' });
      return;
    }
    gsap.killTweensOf([from, to, $('img', to), $$('.station__card > *', to)]);
    var tl = gsap.timeline({ defaults: { ease: 'out' } });
    tl.to(from, { autoAlpha: 0, duration: 0.2, onComplete: function () { from.classList.remove('is-active'); gsap.set(from, { clearProps: 'opacity,visibility' }); } }, 0)
      .fromTo(to, { autoAlpha: 1 }, { autoAlpha: 1, duration: 0.01 }, 0)
      .fromTo($('.station__photo', to), { clipPath: 'inset(0% 0% 0% 100% round 18px)' }, { clipPath: 'inset(0% 0% 0% 0% round 18px)', duration: 0.9, ease: 'inOut', clearProps: 'clipPath' }, 0.05)
      .fromTo($('img', to), { scale: 1.15 }, { scale: 1, duration: 1.1, clearProps: 'transform' }, 0.05)
      .fromTo($$('.station__name, .station__addr, .station__card .pill', to), { y: 16, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.6, stagger: 0.06, clearProps: 'transform,opacity,visibility' }, 0.25)
      .fromTo($('.station__pin', to), { scale: 0 }, { scale: 1, duration: 0.5, clearProps: 'transform' }, 0.35);
  }
  if (tabs.length && panels.length) {
    panels[0].classList.add('is-active');
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { showStation(i, false); });
      t.addEventListener('keydown', function (e) {
        var k = e.key, n = tabs.length, next = null;
        if (k === 'ArrowDown' || k === 'ArrowRight') next = (i + 1) % n;
        else if (k === 'ArrowUp' || k === 'ArrowLeft') next = (i - 1 + n) % n;
        else if (k === 'Home') next = 0;
        else if (k === 'End') next = n - 1;
        if (next !== null) { e.preventDefault(); showStation(next, true); }
      });
    });
  }

  /* =========================================================
     GALERIA: cards que expandem (desktop) + ampliação
     ========================================================= */
  var gallery = $('[data-gallery]');
  var shots = $$('.shot');
  function openShot(shot) {
    shots.forEach(function (s) { s.classList.toggle('is-open', s === shot); });
  }
  shots.forEach(function (shot) {
    shot.addEventListener('mouseenter', function () { if (finePointer.matches) openShot(shot); });
    shot.addEventListener('focusin', function () { openShot(shot); });
  });

  var dialog = $('[data-lightbox]');
  var dialogImg = $('[data-lightbox-img]');
  if (dialog && dialogImg && gallery && typeof dialog.showModal === 'function') {
    gallery.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-full]');
      if (!btn) return;
      var thumb = $('img', btn);
      dialogImg.src = btn.getAttribute('data-full');
      dialogImg.alt = thumb ? thumb.alt : '';
      dialog.classList.remove('is-closing');
      dialog.showModal();
      if (!canAnimate()) return;
      gsap.set(dialogImg, { autoAlpha: 0 });
      var grow = function () {
        // a foto cresce a partir do card clicado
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
          clipPath: 'inset(' + insetY + 'px ' + insetX + 'px round ' + (18 / s) + 'px)'
        }, {
          scale: 1, x: 0, y: 0, clipPath: 'inset(0px 0px round 16px)',
          duration: 0.5, ease: 'out', clearProps: 'transform,clipPath'
        });
      };
      if (dialogImg.decode) dialogImg.decode().then(grow, grow); else grow();
    });

    var closeLightbox = function () {
      if (!canAnimate()) { dialog.close(); return; }
      dialog.classList.add('is-closing');
      gsap.to(dialogImg, { autoAlpha: 0, duration: 0.18, ease: 'out', onComplete: function () { dialog.close(); } });
    };
    dialog.addEventListener('click', function (e) {
      if (e.target === dialog || e.target.closest('[data-lightbox-close]')) closeLightbox();
    });
    // Esc fecha na hora (nativo do <dialog>)
    dialog.addEventListener('close', function () {
      dialog.classList.remove('is-closing');
      if (window.gsap) gsap.killTweensOf(dialogImg);
      if (window.gsap) gsap.set(dialogImg, { clearProps: 'all' });
      dialogImg.removeAttribute('src');
    });
  }

  /* =========================================================
     FAQ: abre e fecha com altura animada (WAAPI)
     ========================================================= */
  $$('[data-faq] details').forEach(function (d) {
    var summary = $('summary', d);
    var body = $('.qa__answer', d);
    if (!summary || !body) return;
    var anim = null;
    summary.addEventListener('click', function (e) {
      if (reduceMotion.matches || !body.animate) return;
      e.preventDefault();
      if (anim) anim.cancel();
      var opening = !d.open;
      if (opening) d.open = true;
      var full = body.scrollHeight;
      anim = body.animate(
        [{ height: (opening ? 0 : full) + 'px', opacity: opening ? 0 : 1 }, { height: (opening ? full : 0) + 'px', opacity: opening ? 1 : 0 }],
        { duration: opening ? 280 : 200, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' }
      );
      anim.onfinish = function () { if (!opening) d.open = false; anim = null; };
    });
  });

  /* =========================================================
     FORMULÁRIO → WhatsApp
     ========================================================= */
  var form = $('[data-contact-form]');
  if (form) {
    var tel = $('#f-tel', form);
    var status = $('[data-form-status]', form);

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

    var setError = function (input, msg) {
      var field = input.closest('.field');
      var err = document.getElementById(input.getAttribute('aria-describedby'));
      field.classList.toggle('has-error', !!msg);
      input.setAttribute('aria-invalid', msg ? 'true' : 'false');
      if (err) err.textContent = msg || '';
    };

    var shakeInvalid = function () {
      if (!canAnimate()) return;
      $$('[aria-invalid="true"]', form).forEach(function (el) {
        gsap.to(el, { keyframes: { x: [0, -4, 4, -4, 4, -4, 0] }, duration: 0.3, ease: 'none', overwrite: true,
          onComplete: function () { gsap.set(el, { clearProps: 'transform' }); } });
      });
    };

    var validate = function () {
      var nome = form.nome, msg = form.mensagem, ok = true, first = null;
      if (nome.value.trim().length < 2) { setError(nome, 'Informe seu nome.'); ok = false; first = first || nome; }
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
    };

    var showStatus = function (text, ok) {
      status.classList.toggle('is-ok', ok);
      status.textContent = text;
      if (motionReady) gsap.fromTo(status, { opacity: 0 }, { opacity: 1, duration: 0.2, ease: 'out', clearProps: 'opacity' });
    };

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validate()) { showStatus('Confira os campos destacados.', false); return; }
      var lines = ['Olá, EV GREEN! Vim pelo site.', '', '*Nome:* ' + form.nome.value.trim(), '*Telefone:* ' + tel.value.trim()];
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
      if (tel.getAttribute('aria-invalid') === 'true' && tel.value.replace(/\D/g, '').length >= 10) setError(tel, '');
    });
  }

  var year = $('[data-year]');
  if (year) year.textContent = new Date().getFullYear();

  /* =========================================================
     MOTION
     ========================================================= */
  function initMotion() {
    gsap.registerPlugin(ScrollTrigger, CustomEase);
    CustomEase.create('out', '0.23, 1, 0.32, 1');      // entradas, saídas, toque
    CustomEase.create('inOut', '0.77, 0, 0.175, 1');   // movimento que atravessa a tela
    ScrollTrigger.config({ ignoreMobileResize: true });


    var mm = gsap.matchMedia();
    mm.add({ motion: '(prefers-reduced-motion: no-preference)', reduce: '(prefers-reduced-motion: reduce)' }, function (ctx) {
      var motion = ctx.conditions.motion;
      var D = function (s) { return motion ? s : 0.4; };          // reduce: fades curtos
      var Y = function (px) { return motion ? px : 0; };           // reduce: sem deslocamento
      var AT = function (t) { return motion ? t : 0; };            // reduce: sem atraso

      /* ---------- HERO: entrada ---------- */
      var letters = $$('[data-hero-word] > span');
      var sub = $$('.hero__sub .mask > span');
      var fades = $$('[data-hero-fade]');
      var intro = gsap.timeline({ defaults: { ease: 'out' } });
      if (motion) {
        intro.fromTo(letters, { y: 0, yPercent: 105 }, { y: 0, yPercent: 0, duration: 1.1, stagger: 0.05, clearProps: 'transform' }, 0.1)
             .fromTo(sub, { y: 0, yPercent: 105 }, { y: 0, yPercent: 0, duration: 0.9, clearProps: 'transform' }, 0.45);
      } else {
        intro.fromTo(letters.concat(sub), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4, clearProps: 'opacity,visibility' }, 0);
      }
      // o texto de apoio fica visível desde o 1º quadro (é o LCP no celular): só desliza
      if (motion) intro.fromTo('[data-hero-lead]', { y: 14 }, { y: 0, duration: 0.9, clearProps: 'transform' }, 0.55);
      intro.fromTo(fades, { autoAlpha: 0, y: Y(16) }, { autoAlpha: 1, y: 0, duration: D(0.8), stagger: AT(0.08), clearProps: 'transform,opacity,visibility' }, AT(0.6));

      /* ---------- textos: uma timeline por seção, na ordem do DOM ----------
         sobrinha → linhas do título (sobem de dentro da máscara) → texto → botões.
         Um gatilho por seção (e não por elemento) para não medir o layout dezenas de vezes. */
      $$('.stage > section').forEach(function (sec) {
        var items = $$('[data-lines], [data-reveal]', sec);
        if (!items.length) return;
        var tl = gsap.timeline({ defaults: { ease: 'out' }, scrollTrigger: { trigger: items[0], start: 'top 85%', once: true } });
        var t = 0;
        items.forEach(function (el) {
          if (el.hasAttribute('data-lines')) {
            // y: 0 explícito: o translateY(105%) do CSS inicial não pode virar um "y" extra
            tl.fromTo($$('.mask > span', el), motion ? { y: 0, yPercent: 105 } : { autoAlpha: 0 }, {
              y: 0, yPercent: 0, autoAlpha: 1, duration: D(1), stagger: AT(0.09), clearProps: 'transform,opacity,visibility'
            }, AT(t));
            t += 0.3;
          } else {
            tl.fromTo(el, { autoAlpha: 0, y: Y(24) }, { autoAlpha: 1, y: 0, duration: D(0.8), clearProps: 'transform,opacity,visibility' }, AT(t));
            t += 0.08;
          }
        });
      });

      /* ---------- profundidade: parallax nas fotos e palavras que deslizam ---------- */
      if (motion) {
        $$('[data-parallax]').forEach(function (box) {
          gsap.fromTo($('img', box), { yPercent: -7 }, {
            yPercent: 7, ease: 'none',
            scrollTrigger: { trigger: box, start: 'top bottom', end: 'bottom top', scrub: true }
          });
        });
        $$('[data-drift]').forEach(function (word) {
          gsap.fromTo(word, { xPercent: 4 }, {
            xPercent: -22, ease: 'none',
            scrollTrigger: { trigger: word.parentNode, start: 'top bottom', end: 'bottom top', scrub: true }
          });
        });
      }

      /* ---------- estações: a unidade ativa entra com a foto revelada ---------- */
      var stations = $('[data-stations]');
      if (stations) {
        var first = $('.station.is-active', stations) || $('.station', stations);
        var stl = gsap.timeline({ defaults: { ease: 'out' }, scrollTrigger: { trigger: $('.stations__panels', stations), start: 'top 80%', once: true } });
        if (motion) {
          stl.fromTo($('.station__photo', first), { clipPath: 'inset(100% 0% 0% 0% round 18px)' }, { clipPath: 'inset(0% 0% 0% 0% round 18px)', duration: 1.1, ease: 'inOut', clearProps: 'clipPath' }, 0)
             .fromTo($('.station__photo img', first), { scale: 1.2 }, { scale: 1, duration: 1.4, clearProps: 'transform' }, 0)
             .fromTo($('.station__card', first), { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.9, clearProps: 'transform,opacity,visibility' }, 0.25);
        } else {
          stl.fromTo([$('.station__photo', first), $('.station__card', first)], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4, clearProps: 'opacity,visibility' }, 0);
        }
      }

      /* ---------- como funciona: a energia percorre a trilha e acende cada passo ---------- */
      var stepsRoot = $('[data-steps]');
      if (stepsRoot) {
        var stepEls = $$('[data-step]', stepsRoot);
        var line = $('[data-steps-line]', stepsRoot);
        var body = $('.steps__body', stepsRoot);
        var vertical = function () { return window.innerWidth < 900; };
        gsap.fromTo(stepEls, { autoAlpha: 0, y: Y(30) }, {
          autoAlpha: 1, y: 0, duration: D(0.8), ease: 'out', stagger: AT(0.1), clearProps: 'transform,opacity,visibility',
          scrollTrigger: { trigger: body, start: 'top 85%', once: true }
        });
        var light = function (p) {
          stepEls.forEach(function (s, i) {
            var at = stepEls.length > 1 ? i / (stepEls.length - 1) : 0;
            s.classList.toggle('is-lit', p >= at * 0.96 + 0.02);
          });
        };
        if (motion) {
          gsap.fromTo(line, { '--p': 0 }, {
            '--p': 1, ease: 'none',
            scrollTrigger: {
              trigger: body, start: 'top 75%', end: function () { return vertical() ? 'bottom 60%' : 'bottom 55%'; }, scrub: 0.4,
              invalidateOnRefresh: true,
              onUpdate: function (self) { light(self.progress); }
            }
          });
        } else {
          ScrollTrigger.create({ trigger: body, start: 'top 80%', once: true, onEnter: function () { light(1); } });
        }
      }

      /* ---------- aplicativo: o aparelho flutua e os feixes se desenham ---------- */
      var app = $('[data-app]');
      if (app) {
        var device = $('[data-app-device]', app);
        var beams = $$('.app__beams span', app);
        if (motion) {
          gsap.fromTo(device, { y: 80, rotation: -3 }, {
            y: -40, rotation: 1.5, ease: 'none',
            scrollTrigger: { trigger: app, start: 'top bottom', end: 'bottom top', scrub: true }
          });
          gsap.fromTo(device, { clipPath: 'inset(12% 12% 12% 12% round 28px)', autoAlpha: 0 }, {
            clipPath: 'inset(0% 0% 0% 0% round 18px)', autoAlpha: 1, duration: 1.2, ease: 'out', clearProps: 'clipPath,opacity,visibility',
            scrollTrigger: { trigger: device, start: 'top 85%', once: true }
          });
          gsap.fromTo(beams, { scaleX: 0 }, {
            scaleX: 1, duration: 1.4, ease: 'inOut', stagger: 0.15,
            scrollTrigger: { trigger: app, start: 'top 70%', once: true }
          });
        } else {
          gsap.fromTo(device, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4, clearProps: 'opacity,visibility', scrollTrigger: { trigger: device, start: 'top 85%', once: true } });
        }
      }

      /* ---------- benefícios ---------- */
      var benefits = $('[data-benefits]');
      if (benefits) {
        var items = $$('.benefit', benefits);
        var btl = gsap.timeline({ defaults: { ease: 'out' }, scrollTrigger: { trigger: benefits, start: 'top 85%', once: true } });
        btl.fromTo(items, { autoAlpha: 0, y: Y(30) }, { autoAlpha: 1, y: 0, duration: D(0.8), stagger: AT(0.08), clearProps: 'transform,opacity,visibility' }, 0);
        if (motion) btl.fromTo($$('.benefit__icon', benefits), { scale: 0.6, rotation: -12 }, { scale: 1, rotation: 0, duration: 0.8, stagger: 0.08, clearProps: 'transform' }, 0.1);
      }

      /* ---------- galeria: cards revelados em onda ---------- */
      if (gallery) {
        var cards = $$('.shot__open', gallery);
        gsap.fromTo(cards, motion ? { clipPath: 'inset(100% 0% 0% 0% round 18px)' } : { autoAlpha: 0 }, {
          clipPath: 'inset(0% 0% 0% 0% round 18px)', autoAlpha: 1, duration: D(1.1), ease: motion ? 'inOut' : 'out', stagger: AT(0.1),
          clearProps: 'clipPath,opacity,visibility',
          scrollTrigger: { trigger: gallery, start: 'top 85%', once: true }
        });
      }

      /* ---------- FAQ ---------- */
      var faqItems = $$('[data-faq] .qa');
      if (faqItems.length) {
        gsap.fromTo(faqItems, { autoAlpha: 0, y: Y(18) }, {
          autoAlpha: 1, y: 0, duration: D(0.7), ease: 'out', stagger: AT(0.05), clearProps: 'transform,opacity,visibility',
          scrollTrigger: { trigger: $('[data-faq]'), start: 'top 88%', once: true }
        });
      }

      return function () {
      };
    });

    // tudo pronto: os estados iniciais agora vêm do GSAP; a classe tira os do CSS
    motionReady = true;
    document.documentElement.classList.add('motion-ready');
    clearTimeout(window.__motionFallback);
  }

  if (hasGsap) {
    try { initMotion(); }
    catch (err) {
      document.documentElement.classList.add('motion-fallback');
      clearTimeout(window.__motionFallback);
    }
  } else {
    document.documentElement.classList.add('motion-fallback');
    clearTimeout(window.__motionFallback);
  }
})();
