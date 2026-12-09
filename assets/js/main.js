/* EV GREEN — interações do site (sem dependências) */
(function () {
  'use strict';

  var WHATSAPP = '5595991386959';
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- entrada da hero ---------- */
  requestAnimationFrame(function () {
    requestAnimationFrame(function () { document.documentElement.classList.add('is-loaded'); });
  });

  var hasIO = 'IntersectionObserver' in window;

  /* ---------- header: estado ao rolar ----------
     Sentinela a 24px do topo + IntersectionObserver: sem ler scrollY nem
     forçar layout a cada rolagem (mais leve no celular). */
  var header = document.querySelector('[data-header]');
  if (header && hasIO) {
    var sentinel = document.createElement('div');
    sentinel.setAttribute('aria-hidden', 'true');
    sentinel.style.cssText = 'position:absolute;top:24px;left:0;width:1px;height:1px;pointer-events:none;';
    document.body.insertBefore(sentinel, document.body.firstChild);
    new IntersectionObserver(function (entries) {
      header.classList.toggle('is-scrolled', !entries[0].isIntersecting);
    }).observe(sentinel);
  } else if (header) {
    var onScrollHeader = function () { header.classList.toggle('is-scrolled', window.scrollY > 24); };
    window.addEventListener('scroll', onScrollHeader, { passive: true });
    onScrollHeader();
  }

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
    // com o menu cobrindo a tela, o resto da página não deve receber foco
    ['.skip-link', 'main', '.site-footer', '[data-wa-float]'].forEach(function (sel) {
      var el = document.querySelector(sel);
      if (el) el.inert = open;
    });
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

  /* ---------- menu: seção ativa ----------
     Uma faixa fina a 35% da altura da tela; a seção que a cruza fica ativa.
     Feito com IntersectionObserver (sem getBoundingClientRect na rolagem). */
  var links = Array.prototype.slice.call(document.querySelectorAll('.nav__link'));
  var linkIds = links.map(function (a) { return a.getAttribute('href').slice(1); });
  // ordem do documento (não a do menu)
  var sections = Array.prototype.slice.call(document.querySelectorAll('main section[id]'))
    .filter(function (s) { return linkIds.indexOf(s.id) !== -1; });

  function setActive(id) {
    links.forEach(function (a) {
      var on = a.getAttribute('href') === '#' + id;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
    });
  }
  if (hasIO && sections.length) {
    var inBand = {};
    var atEnd = false;
    var refreshActive = function () {
      var id = null;
      if (atEnd) id = sections[sections.length - 1].id;
      else {
        for (var i = 0; i < sections.length; i++) {
          if (inBand[sections[i].id]) { id = sections[i].id; break; }
        }
      }
      if (id) setActive(id);
    };
    var bandIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { inBand[e.target.id] = e.isIntersecting; });
      refreshActive();
    }, { rootMargin: '-35% 0px -64% 0px' });
    sections.forEach(function (s) { bandIO.observe(s); });
    // fim da página: último item (Contato divide a linha com o FAQ no desktop)
    var pageEnd = document.querySelector('.site-footer__bottom');
    if (pageEnd) {
      new IntersectionObserver(function (entries) {
        atEnd = entries[0].isIntersecting;
        refreshActive();
      }, { threshold: 0.9 }).observe(pageEnd);
    }
  }

  /* ---------- atalho fixo do WhatsApp ----------
     Aparece depois da Hero; some enquanto a seção de contato está na tela
     (lá já há WhatsApp e o botão poderia cobrir o "Enviar"). */
  var waFloat = document.querySelector('[data-wa-float]');
  var heroEl = document.getElementById('inicio');
  var contactEl = document.getElementById('contato');
  if (waFloat && hasIO && heroEl && contactEl) {
    var seen = { inicio: true, contato: false };
    new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { seen[e.target.id] = e.isIntersecting; });
      waFloat.classList.toggle('is-visible', !seen.inicio && !seen.contato);
    }).observe(heroEl);
    // observer separado: o contato só esconde quando ocupa boa parte da tela
    new IntersectionObserver(function (entries) {
      seen.contato = entries[0].isIntersecting;
      waFloat.classList.toggle('is-visible', !seen.inicio && !seen.contato);
    }, { rootMargin: '0px 0px -40% 0px' }).observe(contactEl);
  } else if (waFloat) {
    waFloat.classList.add('is-visible');
  }

  /* ---------- revelação ao rolar ---------- */
  var revealEls = document.querySelectorAll('.reveal, [data-steps]');
  if (hasIO && !reduceMotion.matches) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        // escalona irmãos que entram juntos
        var siblings = el.parentElement ? el.parentElement.querySelectorAll(':scope > .reveal') : [];
        var idx = Array.prototype.indexOf.call(siblings, el);
        if (idx > 0) el.style.transitionDelay = Math.min(idx, 5) * 70 + 'ms';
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
        { duration: 320, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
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
