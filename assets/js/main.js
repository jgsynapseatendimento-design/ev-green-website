/* EV GREEN — interações do site (sem dependências) */
(function () {
  'use strict';

  var WHATSAPP = '5595991386959';
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- entrada da hero ---------- */
  requestAnimationFrame(function () {
    requestAnimationFrame(function () { document.documentElement.classList.add('is-loaded'); });
  });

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

  /* ---------- revelação ao rolar ---------- */
  var revealEls = document.querySelectorAll('.reveal, [data-steps]');
  if ('IntersectionObserver' in window && !reduceMotion.matches) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        // escalona irmãos que entram juntos
        var siblings = el.parentElement ? el.parentElement.querySelectorAll(':scope > .reveal') : [];
        var idx = Array.prototype.indexOf.call(siblings, el);
        // o atraso vira variável CSS: só afeta a animação de entrada
        if (idx > 0) el.style.setProperty('--reveal-delay', Math.min(idx, 5) * 60 + 'ms');
        el.classList.add('is-in');
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-in'); });
  }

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
        { duration: opening ? 260 : 200, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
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
      dialog.showModal();
    });
    dialog.addEventListener('click', function (e) {
      if (e.target === dialog || e.target.closest('[data-lightbox-close]')) dialog.close();
    });
    dialog.addEventListener('close', function () { dialogImg.removeAttribute('src'); });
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
      return ok;
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validate()) {
        status.classList.remove('is-ok');
        status.textContent = 'Confira os campos destacados.';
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
      status.classList.add('is-ok');
      status.textContent = 'Abrimos o WhatsApp com sua mensagem. Confira e toque em enviar por lá.';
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
