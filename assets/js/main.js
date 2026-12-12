/* EV GREEN — interações e motion do site.
   GSAP 3.15 + ScrollTrigger + CustomEase hospedados em assets/js/vendor/. A tela de carregamento (preloader) é um
   script próprio dentro do index.html; a hero é uma composição de imagens em camadas, posicionada por um script no index.html.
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

  /* A composição da hero (camadas posicionadas a partir do título) roda num script dentro do index.html,
     logo depois da hero: antes da primeira pintura, para não haver deslocamento de layout (CLS). */
  var floatCta = $('[data-float-cta]');
  var contact = $('#contato');
  var lastY = window.scrollY;
  var menuOpen = false;

  /* posições da página guardadas: o handler de rolagem só lê scrollY (não força layout).
     Medidas de novo quando o tamanho da página muda (ResizeObserver), no load e nos refresh do ScrollTrigger. */
  var heroHc = hero ? hero.offsetHeight : 600, contactTop = Infinity, contactBottom = -Infinity, navTops = [];
  var vhC = window.innerHeight, scrollYC = window.scrollY;
  function measurePage() {
    var sy = window.scrollY;
    vhC = window.innerHeight; scrollYC = sy;
    heroHc = hero ? hero.offsetHeight : 600;
    if (contact) { var c = contact.getBoundingClientRect(); contactTop = c.top + sy; contactBottom = c.bottom + sy; }
    navTops = (typeof navTargets !== 'undefined' ? navTargets : []).map(function (s) {
      return !s ? null : s === hero ? 0 : s.getBoundingClientRect().top + sy;
    });
  }
  // scrollY e innerHeight forçam layout se lidos depois que alguma animação escreveu estilo no mesmo
  // quadro: a posição vem do evento de rolagem (lida antes das escritas) e a altura da janela fica guardada
  function onScroll() {
    var y = scrollYC;
    var heroH = heroHc;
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
      var nearContact = contactTop - y < vhC * 0.85 && contactBottom - y > 0;
      floatCta.classList.toggle('is-visible', y > heroH * 0.6 && !nearContact);
    }
  }
  var ticking = false;
  window.addEventListener('scroll', function () {
    scrollYC = window.scrollY;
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

  // painel flutuante: a página por trás fica travada (overflow no html + inert) e nada no menu arrasta,
  // só a lista rola por dentro quando não cabe (celular deitado)
  var menuParts = menu ? {
    scrim: $('.menu__scrim', menu), bar: $('.menu__bar', menu), panel: $('.menu__panel', menu),
    rows: $$('.menu__list > li, .menu__foot', menu)
  } : null;
  var inertEls = [];
  function setInert(on) {
    if (on) {
      inertEls = Array.prototype.filter.call(document.body.children, function (el) {
        return el !== menu && !el.inert && !/^(SCRIPT|STYLE|TEMPLATE)$/.test(el.tagName);
      });
      inertEls.forEach(function (el) { el.inert = true; });
    } else {
      inertEls.forEach(function (el) { el.inert = false; });
      inertEls = [];
    }
  }
  function menuClosed() {
    menu.hidden = true;
    if (window.gsap) gsap.set([menu, menuParts.scrim, menuParts.bar, menuParts.panel].concat(menuParts.rows), { clearProps: 'transform,opacity' });
  }

  function setMenu(open, returnFocus) {
    if (open === menuOpen || !menu) return;
    menuOpen = open;
    toggle.setAttribute('aria-expanded', String(open));
    toggleLabel.textContent = open ? 'Fechar menu' : 'Abrir menu';
    document.documentElement.classList.toggle('menu-open', open);
    header.classList.remove('is-hidden');
    if (menuTl) menuTl.kill();
    var p = menuParts;

    if (open) {
      if (window.gsap) gsap.set([menu, p.scrim, p.bar, p.panel].concat(p.rows), { clearProps: 'transform,opacity' });
      menu.hidden = false;
      p.panel.scrollTop = 0;
      setInert(true);
      if (canAnimate()) {
        menuTl = gsap.timeline()
          .fromTo(p.scrim, { opacity: 0 }, { opacity: 1, duration: 0.25, ease: 'out' }, 0)
          .fromTo(p.bar, { y: -14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.42, ease: 'out' }, 0)
          .fromTo(p.panel, { y: -10, scale: 0.96, opacity: 0, transformOrigin: '50% 0%' }, { y: 0, scale: 1, opacity: 1, duration: 0.46, ease: 'out' }, 0.05)
          .fromTo(p.rows, { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.34, ease: 'out', stagger: 0.03 }, 0.12)
          .set([p.scrim, p.bar, p.panel].concat(p.rows), { clearProps: 'transform,opacity' });
      } else if (motionReady) {
        menuTl = gsap.fromTo(menu, { opacity: 0 }, { opacity: 1, duration: 0.2, ease: 'out', clearProps: 'opacity' });
      }
      var first = $('.menu__link', menu);
      if (first) setTimeout(function () { if (menuOpen) first.focus({ preventScroll: true }); }, 60);
    } else {
      setInert(false);
      if (canAnimate()) {
        menuTl = gsap.timeline({ onComplete: menuClosed })
          .to(p.scrim, { opacity: 0, duration: 0.22, ease: 'out' }, 0)
          .to([p.bar, p.panel], { y: -8, scale: 0.98, opacity: 0, duration: 0.18, ease: 'out', transformOrigin: '50% 0%' }, 0);
      } else if (motionReady) {
        menuTl = gsap.to(menu, { opacity: 0, duration: 0.15, ease: 'out', onComplete: menuClosed });
      } else {
        menuClosed();
      }
      if (returnFocus) toggle.focus({ preventScroll: true });
    }
  }
  if (menu && toggle) {
    toggle.addEventListener('click', function () { setMenu(!menuOpen); });
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
      else if (e.target.closest('[data-menu-close]')) setMenu(false, true);
    });
    // nenhum arraste move a tela: só a lista rola, e só quando ela é maior que o painel
    menu.addEventListener('touchmove', function (e) {
      var panel = e.target.closest('.menu__panel');
      if (!panel || panel.scrollHeight <= panel.clientHeight + 1) e.preventDefault();
    }, { passive: false });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menuOpen) setMenu(false, true);
    });
    window.matchMedia('(min-width: 1100px)').addEventListener('change', function (e) { if (e.matches) setMenu(false); });
  }

  /* =========================================================
     LINK ATIVO NO MENU (a seção que cruzou a marca por último)
     ========================================================= */
  var navLinks = $$('.nav__link');
  var menuLinks = $$('.menu__link');
  var navTargets = navLinks.map(function (a) { return document.querySelector(a.getAttribute('href')); });
  function updateActive() {
    var mark = vhC * 0.35;
    var current = -1, best = -Infinity;
    navTargets.forEach(function (s, i) {
      if (!s) return;
      // o hero é sticky (top sempre 0 na tela): usa a posição dele na página
      var top = (navTops[i] == null ? Infinity : navTops[i] - scrollYC) - mark;
      if (top <= 0 && top > best) { best = top; current = i; }
    });
    navLinks.forEach(function (a, i) {
      var on = i === current;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
    // a mesma seção fica destacada no menu do celular
    var activeHref = current >= 0 ? navLinks[current].getAttribute('href') : null;
    menuLinks.forEach(function (a) {
      var on = a.getAttribute('href') === activeHref;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }
  measurePage();
  onScroll();
  updateActive();
  (function () {
    var pend = 0;
    var remeasure = function () { cancelAnimationFrame(pend); pend = requestAnimationFrame(function () { measurePage(); onScroll(); updateActive(); }); };
    if (window.ResizeObserver) new ResizeObserver(remeasure).observe(document.body);
    window.addEventListener('resize', remeasure);
    window.addEventListener('load', remeasure);
    if (window.ScrollTrigger) ScrollTrigger.addEventListener('refresh', remeasure);
  })();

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
    var anim = null, closing = false;
    summary.addEventListener('click', function (e) {
      if (reduceMotion.matches || !body.animate) return;
      e.preventDefault();
      // interrompível: parte da altura e da opacidade atuais, não do zero
      var fromH = anim ? body.getBoundingClientRect().height : null;
      var fromO = anim ? parseFloat(getComputedStyle(body).opacity) : null;
      if (anim) { anim.onfinish = null; anim.cancel(); anim = null; }
      var opening = closing || !d.open;
      closing = !opening;
      if (opening) d.open = true;
      var full = body.scrollHeight;
      if (fromH === null) { fromH = opening ? 0 : full; fromO = opening ? 0 : 1; }
      var a = body.animate(
        [{ height: fromH + 'px', opacity: fromO }, { height: (opening ? full : 0) + 'px', opacity: opening ? 1 : 0 }],
        // fill: segura o último quadro até o <details> fechar (sem isso a resposta voltava à altura
        // cheia por um quadro antes de sumir: o "piscar")
        { duration: opening ? 280 : 200, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'forwards' }
      );
      anim = a;
      a.onfinish = function () {
        if (!opening) d.open = false;
        closing = false;
        a.cancel(); // libera a altura (volta a ser automática)
        if (anim === a) anim = null;
      };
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

    /* Corrida com a rede de segurança: se o script do <head> já pôs motion-fallback (rede lenta),
       o conteúdo já está na tela. Nada que o visitante já viu pode sumir e reaparecer animado:
       só anima o que ainda está abaixo da tela (o visitante nunca o viu). */
    var lateStart = document.documentElement.classList.contains('motion-fallback');
    var unseen = function (el) { return !lateStart || el.getBoundingClientRect().top > window.innerHeight; };

    /* Transições CSS em transform/opacity atrasam cada quadro do tween (o elemento "anda aos
       saltos"). Durante a entrada, desliga a transição do elemento; o clearProps devolve a do CSS. */
    var calm = function (els) {
      (Array.isArray(els) ? els : [els]).forEach(function (el) {
        if (el && /(^|,\s*)(all|transform|opacity)\b/.test(getComputedStyle(el).transitionProperty)) el.style.transition = 'none';
      });
      return els;
    };
    var CLEAR = 'transform,opacity,visibility,transition';

    // distâncias menores no celular (o mesmo gesto, proporcional à tela); decidido uma vez,
    // para não refazer as entradas já vistas quando o celular gira
    var small = window.matchMedia('(max-width: 599px)').matches;

    // a entrada do hero só começa com as três camadas decodificadas (cada uma tem 1680×944): senão a
    // decodificação cai no meio dos primeiros quadros da animação e ela engasga
    var whenHeroReady = function (cb) {
      var done = false, fire = function () { if (!done) { done = true; cb(); } };
      var waits = [];
      if (document.fonts && document.fonts.load) waits.push(document.fonts.load('900 expanded 100px "Archivo Display"'));
      $$('.hero__layer').forEach(function (img) { if (img.decode) waits.push(img.decode().catch(function () {})); });
      var pre = document.getElementById('preloader') && !window.__preloaderDone;
      if (pre) waits.push(new Promise(function (r) { window.addEventListener('ev:preloader-done', r, { once: true }); }));
      if (window.Promise && waits.length) Promise.all(waits).then(function () { requestAnimationFrame(fire); }, fire);
      else fire();
      // garantia: conta a partir da saída da tela de carregamento, quando houver
      if (pre) window.addEventListener('ev:preloader-done', function () { setTimeout(fire, 1800); }, { once: true });
      else setTimeout(fire, 1800);
    };
    // o mouse só começa a mover as camadas quando as letras já entraram (não soma trabalho na entrada)
    var heroIntroDone = function () {
      if (!hero || hero.__introDone) return;
      hero.__introDone = true;
      hero.dispatchEvent(new CustomEvent('hero:intro'));
    };

    var mm = gsap.matchMedia();
    mm.add({ motion: '(prefers-reduced-motion: no-preference)', reduce: '(prefers-reduced-motion: reduce)' }, function (ctx) {
      var motion = ctx.conditions.motion;
      var D = function (s) { return motion ? s : 0.4; };                              // reduce: fades curtos
      var Y = function (px) { return motion ? Math.round(px * (small ? 0.7 : 1)) : 0; }; // reduce: sem deslocamento
      var AT = function (t) { return motion ? t : 0; };                               // reduce: sem atraso

      /* ---------- HERO: entrada ---------- */
      var letters = $$('[data-hero-word] > span');
      var sub = $$('.hero__sub .mask > span');
      var fades = $$('[data-hero-fade]');
      if (!lateStart) {
        var intro = gsap.timeline({ defaults: { ease: 'out' }, paused: true });
        if (motion) {
          intro.fromTo(letters, { y: 0, yPercent: 105 }, { y: 0, yPercent: 0, duration: 1.1, stagger: 0.05, clearProps: 'transform' }, 0.1)
               .fromTo(sub, { y: 0, yPercent: 105 }, { y: 0, yPercent: 0, duration: 0.9, clearProps: 'transform' }, 0.45);
        } else {
          intro.fromTo(letters.concat(sub), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4, clearProps: 'opacity,visibility' }, 0);
        }
        // o texto de apoio fica visível desde o 1º quadro (é o LCP no celular): só desliza
        if (motion) intro.fromTo('[data-hero-lead]', { y: 14 }, { y: 0, duration: 0.9, clearProps: 'transform' }, 0.55);
        intro.fromTo(calm(fades), { autoAlpha: 0, y: Y(16) }, { autoAlpha: 1, y: 0, duration: D(0.8), stagger: AT(0.08), clearProps: CLEAR }, AT(0.6));
        if (motion) {
          // os dois planos da cena com a mesma escala e a mesma origem: a bomba nunca sai do lugar
          intro.fromTo('.hero__scene', { scale: 1.06 }, { scale: 1, duration: 2.2, ease: 'out' }, 0)
               .fromTo('[data-hero-car]', { xPercent: 1.6 }, { xPercent: 0, duration: 1.8, ease: 'out' }, 0.1);
        }
        intro.call(heroIntroDone, null, motion ? 1.25 : 0.4);
        whenHeroReady(function () { intro.play(); });
      } else heroIntroDone();

      /* Entradas das seções: só opacidade (nunca autoAlpha/visibility). Conteúdo ainda não revelado continua
         acessível: recebe foco pelo teclado (o navegador rola até ele e a entrada dispara) e é lido por leitores de tela. */
      /* ---------- textos: uma timeline por seção, na ordem do DOM ----------
         sobrinha → linhas do título (sobem de dentro da máscara) → texto → botões.
         Um gatilho por seção (e não por elemento) para não medir o layout dezenas de vezes. */
      $$('.stage > section').forEach(function (sec) {
        var items = $$('[data-lines], [data-reveal]', sec).filter(unseen);
        if (!items.length) return;
        var tl = gsap.timeline({ defaults: { ease: 'out' }, scrollTrigger: { trigger: items[0], start: 'top 85%', once: true } });
        var t = 0;
        items.forEach(function (el) {
          if (el.hasAttribute('data-lines')) {
            // y: 0 explícito: o translateY(105%) do CSS inicial não pode virar um "y" extra
            tl.fromTo($$('.mask > span', el), motion ? { y: 0, yPercent: 105 } : { opacity: 0 }, {
              y: 0, yPercent: 0, opacity: 1, duration: D(1), stagger: AT(0.09), clearProps: 'transform,opacity,visibility'
            }, AT(t));
            t += 0.3;
          } else {
            tl.fromTo(calm(el), { opacity: 0, y: Y(24) }, { opacity: 1, y: 0, duration: D(0.8), clearProps: CLEAR }, AT(t));
            t += 0.08;
          }
        });
      });

      /* ---------- estações: a unidade ativa entra com a foto revelada ---------- */
      var stations = $('[data-stations]');
      if (stations && unseen($('.stations__panels', stations))) {
        var first = $('.station.is-active', stations) || $('.station', stations);
        var stl = gsap.timeline({ defaults: { ease: 'out' }, scrollTrigger: { trigger: $('.stations__panels', stations), start: 'top 80%', once: true } });
        if (motion) {
          stl.fromTo($('.station__photo', first), { clipPath: 'inset(100% 0% 0% 0% round 18px)' }, { clipPath: 'inset(0% 0% 0% 0% round 18px)', duration: 1.1, ease: 'inOut', clearProps: 'clipPath' }, 0)
             .fromTo($('.station__photo img', first), { scale: 1.2 }, { scale: 1, duration: 1.4, clearProps: 'transform' }, 0)
             .fromTo($('.station__card', first), { opacity: 0, y: Y(30) }, { opacity: 1, y: 0, duration: 0.9, clearProps: 'transform,opacity,visibility' }, 0.25);
        } else {
          stl.fromTo([$('.station__photo', first), $('.station__card', first)], { opacity: 0 }, { opacity: 1, duration: 0.4, clearProps: 'opacity,visibility' }, 0);
        }
      }

      /* ---------- como funciona: a energia percorre a trilha e acende cada passo ---------- */
      var stepsRoot = $('[data-steps]');
      if (stepsRoot) {
        var stepEls = $$('[data-step]', stepsRoot);
        var line = $('[data-steps-line]', stepsRoot);
        var body = $('.steps__body', stepsRoot);
        var vertical = function () { return window.innerWidth < 900; };
        if (unseen(body)) gsap.fromTo(stepEls, { opacity: 0, y: Y(30) }, {
          opacity: 1, y: 0, duration: D(0.8), ease: 'out', stagger: AT(0.1), clearProps: 'transform,opacity,visibility',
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
        if (!unseen(device)) {
          // já na tela (rede lenta): fica como está
        } else if (motion) {
          gsap.fromTo(device, { clipPath: 'inset(12% 12% 12% 12% round 28px)', opacity: 0 }, {
            clipPath: 'inset(0% 0% 0% 0% round 18px)', opacity: 1, duration: 1.2, ease: 'out', clearProps: 'clipPath,opacity,visibility',
            scrollTrigger: { trigger: device, start: 'top 85%', once: true }
          });
          gsap.fromTo(beams, { scaleX: 0 }, {
            scaleX: 1, duration: 1.4, ease: 'inOut', stagger: 0.15,
            scrollTrigger: { trigger: app, start: 'top 70%', once: true }
          });
        } else {
          gsap.fromTo(device, { opacity: 0 }, { opacity: 1, duration: 0.4, clearProps: 'opacity,visibility', scrollTrigger: { trigger: device, start: 'top 85%', once: true } });
        }
      }

      /* ---------- benefícios ---------- */
      var benefits = $('[data-benefits]');
      if (benefits && unseen(benefits)) {
        var items = $$('.benefit', benefits);
        var btl = gsap.timeline({ defaults: { ease: 'out' }, scrollTrigger: { trigger: benefits, start: 'top 85%', once: true } });
        btl.fromTo(items, { opacity: 0, y: Y(30) }, { opacity: 1, y: 0, duration: D(0.8), stagger: AT(0.08), clearProps: 'transform,opacity,visibility' }, 0);
        if (motion) btl.fromTo($$('.benefit__icon', benefits), { scale: 0.6, rotation: -12 }, { scale: 1, rotation: 0, duration: 0.8, stagger: 0.08, clearProps: 'transform' }, 0.1);
      }

      /* ---------- galeria: cards revelados em onda ---------- */
      if (gallery && unseen(gallery)) {
        var cards = $$('.shot__open', gallery);
        gsap.fromTo(cards, motion ? { clipPath: 'inset(100% 0% 0% 0% round 18px)' } : { opacity: 0 }, {
          clipPath: 'inset(0% 0% 0% 0% round 18px)', opacity: 1, duration: D(1.1), ease: motion ? 'inOut' : 'out', stagger: AT(0.1),
          clearProps: 'clipPath,opacity,visibility',
          scrollTrigger: { trigger: gallery, start: 'top 85%', once: true }
        });
      }

      /* ---------- FAQ ---------- */
      var faqItems = $$('[data-faq] .qa');
      if (faqItems.length && unseen($('[data-faq]'))) {
        gsap.fromTo(faqItems, { opacity: 0, y: Y(18) }, {
          opacity: 1, y: 0, duration: D(0.7), ease: 'out', stagger: AT(0.05), clearProps: 'transform,opacity,visibility',
          scrollTrigger: { trigger: $('[data-faq]'), start: 'top 88%', once: true }
        });
      }

    });

    /* ---------- profundidade ligada à rolagem: só com mouse e tela larga ----------
       No toque (celular/tablet) a rolagem roda fora do JavaScript e o transform chega um quadro
       atrasado: o parallax treme. Lá as fotos ficam paradas e o aparelho do app só faz a entrada.
       Contexto separado: girar o celular ou redimensionar não refaz as entradas já vistas. */
    mm.add('(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine) and (min-width: 900px)', function () {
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
      var device = $('[data-app-device]');
      if (device) {
        gsap.fromTo(device, { y: 80, rotation: -3 }, {
          y: -40, rotation: 1.5, ease: 'none',
          scrollTrigger: { trigger: $('[data-app]'), start: 'top bottom', end: 'bottom top', scrub: true }
        });
      }
    });

    /* ---------- transição hero → Sobre, ligada à rolagem ----------
       Progresso 0 → 1 = a borda de cima da página (.stage) vai do pé ao topo da tela, cobrindo o
       hero (sticky). Não prende a rolagem: é só o mapeamento da posição. O hero fica parado na tela
       nesse trecho, então mudar transform/opacity dele não treme, nem no toque.
       - Mouse, tela larga, sem reduced motion: vídeo 1 → 1,06 e escurece até 60%; textos sobem 4%
         e somem até 60% do percurso; a linha ciano cresce de 30% a 100% e acende.
       - Toque ou reduced motion: só opacidade (textos somem, vídeo escurece, a linha acende).
       Elementos animados aqui (vídeo, .hero__content, .hero__bar, véu, linha) não têm transição CSS
       nem são tocados pela entrada do hero (que anima os filhos deles). */
    var stageEl = $('.stage'), heroContent = $('.hero__content'), heroBar = $('.hero__bar');
    var dim = $('[data-hero-dim]'), edge = $('[data-stage-edge]');
    var sceneBack = $('.hero__scene--back'), sceneFront = $('.hero__scene--front');
    var heroEyebrow = $('.hero__eyebrow'), heroFade = $$('[data-hero-word], .hero__sub, .hero__foot');

    /* "Pulso de energia": a borda de cima da página vira uma onda (cubic Bézier num viewBox de
       1440×200, esticado na largura) cuja altura segue sen(π·p) — nasce reta no pé da tela, cresce
       enquanto sobe e volta a ser reta quando chega ao topo. A onda desliza um pouco para o lado
       (orgânica), um feixe de luz percorre a curva da esquerda para a direita e um brilho ciano sobe
       da borda para dentro do hero. Só atributos do SVG e opacidade: nada de layout. */
    var drawEdge = (function () {
      if (!edge) return function () {};
      var fill = $('.stage__edge-fill', edge), line = $('.stage__edge-line', edge);
      var halo = $('.stage__edge-halo', edge), bolt = $('.stage__edge-bolt', edge), glow = $('.stage__glow', edge);
      var last = -1;
      var Y = function (f, A) { return (200 - f * A).toFixed(1); };
      return function (p) {
        p = Math.min(1, Math.max(0, Math.round(p * 2000) / 2000));
        if (p === last) return;
        last = p;
        var A = 165 * Math.pow(Math.sin(Math.PI * p), 0.85), sh = Math.round(700 * p) / 10;
        var c = 'M0,' + Y(0.66, A) +
          ' C' + (250 + sh) + ',' + Y(1, A) + ' ' + (520 + sh) + ',' + Y(0.86, A) + ' ' + (760 + sh) + ',' + Y(0.4, A) +
          ' C' + (990 + sh) + ',' + Y(-0.04, A) + ' ' + (1230 + sh) + ',' + Y(0.12, A) + ' 1440,' + Y(0.4, A);
        fill.setAttribute('d', c + ' L1440,203 L0,203 Z');
        line.setAttribute('d', c); halo.setAttribute('d', c); bolt.setAttribute('d', c);
        var run = Math.min(1, p / 0.8);                                  // o feixe corre até 80% do percurso
        var off = (0.25 - 1.5 * run).toFixed(4);
        var on = p < 0.06 ? p / 0.06 : p > 0.7 ? Math.max(0, (0.8 - p) / 0.1) : 1;
        halo.style.strokeDashoffset = off; bolt.style.strokeDashoffset = off;
        bolt.style.opacity = on.toFixed(3); halo.style.opacity = (on * 0.28).toFixed(3);
        line.style.opacity = (0.6 + 0.4 * Math.sin(Math.PI * p)).toFixed(3);
        glow.style.opacity = Math.pow(Math.sin(Math.PI * Math.min(1, p * 1.15)), 1.3).toFixed(3);
      };
    })();

    if (stageEl && hero && heroContent && dim) {
      mm.add({
        cinema: '(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine) and (min-width: 900px)',
        reduce: '(prefers-reduced-motion: reduce)',
        any: 'all'
      }, function (ctx) {
        var cinema = ctx.conditions.cinema, reduce = ctx.conditions.reduce;
        var tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: stageEl, start: 'top bottom', end: 'top top',
            // roda do mouse anda aos degraus (~100 px): um pouco de suavização; no toque a
            // rolagem já é contínua, então acompanha o dedo sem atraso
            scrub: cinema ? 0.25 : true,
            invalidateOnRefresh: true
          }
        });
        // os textos somem cada um na própria camada (opacidade no bloco inteiro jogaria subtítulo, texto
        // e botões para trás da bomba e do piso). Nada de variável no .hero: ela é herdada pelos ~65
        // elementos do hero e recalculava o estilo de todos a cada quadro de rolagem.
        tl.fromTo(dim, { opacity: 0 }, { opacity: 0.6, duration: 1 }, 0)
          .fromTo(heroFade, { opacity: 1 }, { opacity: 0, duration: 0.6 }, 0);
        if (heroEyebrow) tl.fromTo(heroEyebrow, { '--o': 1 }, { '--o': 0, duration: 0.6 }, 0);
        if (edge && !reduce) {
          var wave = { p: 0 };
          tl.fromTo(wave, { p: 0 }, { p: 1, duration: 1, onUpdate: function () { drawEdge(wave.p); } }, 0);
        }
        if (heroBar) tl.fromTo(heroBar, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.25 }, 0); // fica no pé: some antes de ser coberta
        if (cinema) {
          // profundidade: o primeiro plano sobe mais rápido que o cenário enquanto a página cobre o hero
          // (o conteúdo não recebe transform: isso o tiraria da frente da bomba)
          var hh = function (k) { return function () { return k * hero.offsetHeight; }; };
          if (sceneBack) tl.fromTo(sceneBack, { y: 0 }, { y: hh(-0.03), duration: 1 }, 0);
          if (sceneFront) tl.fromTo(sceneFront, { y: 0 }, { y: hh(-0.08), duration: 1 }, 0);
          if (heroBar) tl.fromTo(heroBar, { y: 0 }, { y: hh(-0.04), duration: 0.25 }, 0);
        }
      });

      /* Movimento do hero no desktop (aprovado): as camadas andam no sentido oposto ao do mouse, em
         profundidades diferentes (cenário 6×4 px, bomba 16×8, carro 22×10; o título fica parado).
         - Cada camada do mouse é um elemento só dela (.hero__obj / foto do cenário): o transform dela
           nunca disputa com a entrada (escala da cena, carro) nem com a rolagem (y da cena).
         - pointermove só guarda o alvo (sem medir nada); um único laço no ticker do GSAP (o mesmo
           requestAnimationFrame de todas as animações) interpola e escreve os três transforms.
         - Interpolação exponencial por tempo (τ = 140 ms): suave e igual em 60 ou 120 Hz.
         - O laço para sozinho quando as camadas chegam ao alvo e quando a página cobre o hero.
         - Só com mouse, tela larga e sem reduced motion; começa depois que as letras entram. */
      mm.add('(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine) and (min-width: 900px)', function () {
        var layers = $$('[data-hero-obj]', hero).map(function (el) {
          var a = el.getAttribute('data-hero-obj').split(',');
          return { el: el, ax: +a[0], ay: +a[1], lx: null, ly: null };
        });
        if (!layers.length) return;
        var W = hero.clientWidth, H = hero.clientHeight;
        var tx = 0, ty = 0, cx = 0, cy = 0, running = false, armed = false;
        var measure = function () { W = hero.clientWidth || 1; H = hero.clientHeight || 1; };
        var write = function () {
          for (var i = 0; i < layers.length; i++) {
            var l = layers[i], x = Math.round(-cx * l.ax * 100) / 100, y = Math.round(-cy * l.ay * 100) / 100;
            if (x !== l.lx || y !== l.ly) { l.lx = x; l.ly = y; l.el.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)'; }
          }
        };
        var tick = function (time, dt) {
          var k = 1 - Math.exp(-Math.min(dt, 64) / 140);
          cx += (tx - cx) * k; cy += (ty - cy) * k;
          if (Math.abs(tx - cx) < 0.0008 && Math.abs(ty - cy) < 0.0008) { cx = tx; cy = ty; stop(); }
          write();
        };
        var start = function () { if (!running) { running = true; gsap.ticker.add(tick); } };
        var stop = function () { if (running) { running = false; gsap.ticker.remove(tick); } };
        var move = function (e) {
          if (!armed || window.scrollY > H) return;        // hero coberto pela página: nada a fazer
          tx = Math.max(-1, Math.min(1, e.clientX / W * 2 - 1));
          ty = Math.max(-1, Math.min(1, e.clientY / H * 2 - 1));
          start();
        };
        var leave = function () { tx = 0; ty = 0; start(); };
        var arm = function () { armed = true; };
        if (hero.__introDone) arm(); else hero.addEventListener('hero:intro', arm, { once: true });
        hero.addEventListener('pointermove', move, { passive: true });
        hero.addEventListener('pointerleave', leave);
        window.addEventListener('resize', measure);
        return function () {
          stop();
          hero.removeEventListener('pointermove', move);
          hero.removeEventListener('pointerleave', leave);
          hero.removeEventListener('hero:intro', arm);
          window.removeEventListener('resize', measure);
          layers.forEach(function (l) { l.el.style.transform = ''; });
        };
      });
    }

    // tudo pronto: os estados iniciais agora vêm do GSAP; a classe tira os do CSS
    motionReady = true;
    document.documentElement.classList.add('motion-ready');
    clearTimeout(window.__motionFallback);
  }

  if (hasGsap) {
    try { initMotion(); }
    catch (err) {
      if (window.console && console.error) console.error('[motion]', err);
      document.documentElement.classList.add('motion-fallback');
      clearTimeout(window.__motionFallback);
    }
  } else {
    document.documentElement.classList.add('motion-fallback');
    clearTimeout(window.__motionFallback);
  }
})();
