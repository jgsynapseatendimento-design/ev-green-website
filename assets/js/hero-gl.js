/* EV GREEN — efeito WebGL do hero (sem bibliotecas).
   Desenha por cima da foto real (que continua sendo o <img> do HTML):
   - varredura de energia: uma faixa de luz ciano atravessa a foto e acende o letreiro;
   - luz que segue o cursor (só com mouse);
   - transição "líquida" quando a próxima seção cobre o hero (ligada à rolagem).
   O canvas é transparente onde não há efeito; se o WebGL faltar, nada muda no layout.
   Controle pelo main.js: HeroGL.create(canvas, img, onReady) → onReady({ set, setLive, resize, destroy }) */
(function () {
  'use strict';

  var VERT = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';

  var FRAG = [
    'precision mediump float;',
    'varying vec2 v;',
    'uniform sampler2D uTex;',
    'uniform vec2 uRes, uImg, uPos, uMouse;',
    'uniform float uTime, uSweep, uScroll, uMouseOn, uGlow, uZoom;',
    'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
    'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);',
    '  return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}',
    'float fbm(vec2 p){return n(p)*.55+n(p*2.1+3.7)*.3+n(p*4.3+7.1)*.15;}',
    'void main(){',
    '  vec2 uv=vec2(v.x,1.-v.y);',                                   // origem no topo, como no CSS
    '  float rs=uRes.x/uRes.y, ri=uImg.x/uImg.y;',
    '  vec2 s=rs>ri?vec2(1.,ri/rs):vec2(rs/ri,1.);',                  // object-fit: cover
    '  vec2 z=(uv-.5)/uZoom+.5;',                                     // acompanha o scale da foto no CSS
    '  vec2 t=z*s+(1.-s)*uPos;',                                      // object-position
    '  vec3 c=texture2D(uTex,t).rgb;',
    '  float l=dot(c,vec3(.299,.587,.114));',
    '  float neon=smoothstep(.55,.95,l)*(c.b>=c.r?1.:.5);',            // letreiro e moldura acesos
    '  vec3 cy=vec3(.18,.83,.95);',
    // varredura: faixa inclinada que cruza da esquerda para a direita
    '  float bx=uSweep*1.7-.35;',
    '  float d=uv.x-bx+(uv.y-.5)*.18;',
    '  float band=exp(-d*d*90.)+exp(-d*d*8.)*.25;',
    '  float sweepOn=step(.001,uSweep)*step(uSweep,.999);',
    '  vec3 add=(cy*.55+c*.9)*band*(.18+neon*1.4)*sweepOn;',
    // brilho constante do letreiro (respira devagar)
    '  add+=cy*neon*uGlow*(.75+.25*sin(uTime*1.4));',
    // luz do cursor
    '  vec2 a=vec2(rs,1.);',
    '  float md=distance(uv*a,uMouse*a);',
    '  float spot=exp(-md*md*10.)*uMouseOn;',
    '  add+=(c*.5+cy*.06)*spot;',
    // transição líquida: a base cobre primeiro, a borda acende em ciano
    '  float f=fbm(uv*vec2(3.,2.4)+vec2(0.,uTime*.06))*.42+(1.-uv.y)*.58;',
    '  float p=uScroll*1.08;',
    '  float cover=smoothstep(f-.015,f+.015,p);',
    '  float edge=(1.-smoothstep(0.,.05,abs(p-f)))*step(.002,uScroll);',
    '  vec3 bg=vec3(.0196,.051,.09);',
    '  vec3 col=add*(1.-cover)+bg*cover+cy*edge*.85;',
    '  gl_FragColor=vec4(col,cover);',                               // alfa pré-multiplicado: luz soma, cobertura tampa
    '}'
  ].join('\n');

  // Inicialização em etapas, um quadro de cada vez, para não travar a página:
  // 1) contexto + shaders (compilação paralela quando o navegador oferece KHR_parallel_shader_compile);
  // 2) foto decodificada fora do thread principal (createImageBitmap) e enviada como textura;
  // 3) onReady(controle). Se algo falhar, onReady nunca é chamado e a foto fica como está.
  function create(canvas, img, onReady) {
    var gl;
    try {
      // failIfMajorPerformanceCaveat: sem GPU (renderização por software) o efeito não roda
      gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true });
    } catch (e) { gl = null; }
    if (!gl) return;

    var dead = false;
    var next = function (fn) { requestAnimationFrame(function () { if (!dead) fn(); }); };

    var prog = gl.createProgram();
    var vs = gl.createShader(gl.VERTEX_SHADER);
    var fs = gl.createShader(gl.FRAGMENT_SHADER);
    gl.shaderSource(vs, VERT);
    gl.shaderSource(fs, FRAG);
    gl.compileShader(vs);
    gl.compileShader(fs);
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    var par = gl.getExtension('KHR_parallel_shader_compile');

    var U = {}, tex, src = '', raf = 0, t0 = 0, live = false;
    var state = { sweep: 0, scroll: 0, mouseOn: 0, mx: 0.5, my: 0.4, glow: 0, zoom: 1 };

    function waitLink() {
      if (par && !gl.getProgramParameter(prog, par.COMPLETION_STATUS_KHR)) { next(waitLink); return; }
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
      setup();
      loadImage(function () { resize(); t0 = performance.now(); onReady(api); });
    }

    function setup() {
      gl.useProgram(prog);
      var buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      var loc = gl.getAttribLocation(prog, 'p');
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      ['uTex', 'uRes', 'uImg', 'uPos', 'uMouse', 'uTime', 'uSweep', 'uScroll', 'uMouseOn', 'uGlow', 'uZoom'].forEach(function (k) {
        U[k] = gl.getUniformLocation(prog, k);
      });
      tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.uniform1i(U.uTex, 0);
    }

    function loadImage(done) {
      if (!img.naturalWidth) return;
      var wanted = img.currentSrc || img.src;
      var put = function (source) {
        if (dead) return;
        src = wanted;
        gl.bindTexture(gl.TEXTURE_2D, tex);
        try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, source); } catch (e) { return; }
        if (source.close) source.close();
        gl.uniform2f(U.uImg, img.naturalWidth, img.naturalHeight);
        if (done) done(); else draw();
      };
      if (window.createImageBitmap) {
        createImageBitmap(img).then(function (bmp) { next(function () { put(bmp); }); }, function () { put(img); });
      } else {
        put(img);
      }
    }

    function readPosition() {
      // acompanha o object-position do CSS (muda no celular em pé)
      var p = getComputedStyle(img).objectPosition.split(' ');
      var x = parseFloat(p[0]) / 100, y = parseFloat(p[1]) / 100;
      gl.uniform2f(U.uPos, isNaN(x) ? 0.5 : x, isNaN(y) ? 0.3 : y);
    }

    function resize() {
      var coarse = window.matchMedia('(pointer: coarse)').matches;
      var dpr = Math.min(window.devicePixelRatio || 1, coarse ? 1 : 1.5);
      var w = Math.max(1, Math.round(canvas.clientWidth * dpr));
      var hgt = Math.max(1, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== hgt) { canvas.width = w; canvas.height = hgt; }
      gl.viewport(0, 0, w, hgt);
      gl.uniform2f(U.uRes, w, hgt);
      if (src && (img.currentSrc || img.src) !== src) loadImage(null);
      readPosition();
      draw();
    }

    function draw() {
      if (dead) return;
      gl.uniform1f(U.uTime, (performance.now() - t0) / 1000);
      gl.uniform1f(U.uSweep, state.sweep);
      gl.uniform1f(U.uScroll, state.scroll);
      gl.uniform1f(U.uMouseOn, state.mouseOn);
      gl.uniform1f(U.uGlow, state.glow);
      gl.uniform1f(U.uZoom, state.zoom);
      gl.uniform2f(U.uMouse, state.mx, state.my);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    function loop() {
      raf = 0;
      if (dead) return;
      draw();
      // sem trabalho quando o hero está todo coberto
      if (live && state.scroll < 0.999 && !document.hidden) raf = requestAnimationFrame(loop);
    }

    function request() {
      if (!raf && !dead) raf = requestAnimationFrame(loop);
    }

    document.addEventListener('visibilitychange', function () { if (!document.hidden) request(); });

    var api = {
      set: function (name, value) {
        state[name] = value;
        request();
      },
      setLive: function (on) { live = on; request(); },
      resize: resize,
      destroy: function () {
        dead = true;
        if (raf) cancelAnimationFrame(raf);
        var lose = gl.getExtension('WEBGL_lose_context');
        if (lose) lose.loseContext();
      }
    };

    next(waitLink);
    return api; // permite destroy() antes de ficar pronto
  }

  window.HeroGL = { create: create };
})();
