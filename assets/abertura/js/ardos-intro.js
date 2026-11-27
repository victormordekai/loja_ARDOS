/* ARDOS SPORTSWEAR — Kinetic Brand Intro & HUD Curtain V003 (fusão com a cortina do Champions ARDOS)
 * Componente isolado. Requer, nesta ordem: js/config.js, js/assets.js, js/ardos-intro.js (no <head>, sem defer)
 * e css/ardos-intro.css.
 *
 * Seções: 1 utilidades · 2 tipografia/layout · 3 entrada · 4 espiral · 5 pulsação · 6 metamorfose
 *         7 física · 8 sombra · 9 fundo e cortina em elipse (Champions) · 10 timeline e ciclo de vida · 11 API pública
 *
 * API: ArdosIntro.init(opcoes) · play() · skip() · destroy() · seek(ms) (revisão quadro a quadro)
 * Evento: document 'ardos:intro:complete' (detail.motivo: concluida | pulada | reduzida | limite | erro | destruida)
 */
(function (win, doc) {
  'use strict';
  if (win.ArdosIntro && win.ArdosIntro.__ardos) return; // nunca duas instâncias do script

  var SVGNS = 'http://www.w3.org/2000/svg';
  var BASE_MS = 3000;
  var N = 72; // pontos por contorno na metamorfose

  /* ---------- 1. Utilidades ---------- */
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function seg(t, j) { return j[1] <= j[0] ? (t >= j[1] ? 1 : 0) : clamp((t - j[0]) / (j[1] - j[0]), 0, 1); }
  function easeOutCubic(u) { return 1 - Math.pow(1 - u, 3); }
  function easeInOutCubic(u) { return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; }
  function wrapPi(a) { while (a <= -Math.PI) a += 2 * Math.PI; while (a > Math.PI) a -= 2 * Math.PI; return a; }
  function el(nome, attrs, pai) {
    var e = doc.createElementNS(SVGNS, nome);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (pai) pai.appendChild(e);
    return e;
  }
  function mesclar(base, extra) {
    var out = {}, k;
    for (k in base) out[k] = base[k];
    for (k in (extra || {})) {
      out[k] = (extra[k] && typeof extra[k] === 'object' && !Array.isArray(extra[k]) && base[k] && typeof base[k] === 'object')
        ? mesclar(base[k], extra[k]) : extra[k];
    }
    return out;
  }
  function prefereMenosMovimento() {
    try { return win.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
  }

  /* ---------- 2. Tipografia e layout ---------- */
  // Cada caractere vira um <path> com o contorno do glifo original; o pivô é o centro da tinta do glifo.
  function pivo(g) { return [(g.bbox[0] + g.bbox[2]) / 2, (g.bbox[1] + g.bbox[3]) / 2]; }

  function construirLayout(cfg, A) {
    var R = cfg.reference, S = cfg.brandScale;
    var ga = A.glyphs.ardos, gs = A.glyphs.sportswear;
    var nome = cfg.ardosText.split(''), desc = cfg.sportswearText.split('');
    var chars = [];

    // composição final em px de referência (origem: centro horizontal e topo do contêiner do ARDOS.html)
    var simAdv = ga.A.advance / 1000 * R.symbolSize;
    var nomeW = R.namePaddingLeft;
    nome.forEach(function (c) { nomeW += ga[c].advance / 1000 * R.nameSize + R.nameLetterSpacing; });
    var contW = Math.max(simAdv, nomeW);
    function addFinal(fonte, g, ch, xLeft, base, fs) {
      var p = pivo(g);
      chars.push({ fonte: fonte, ch: ch, g: g, pivo: p,
        fin: { x: xLeft + p[0] * fs / 1000, y: base + p[1] * fs / 1000, k: fs / 1000 } });
    }
    addFinal('ardos', ga.A, 'A', -simAdv / 2, R.symbolBaseline, R.symbolSize);                  // 0: símbolo
    var x = -contW / 2 + R.namePaddingLeft;
    nome.forEach(function (c) { addFinal('ardos', ga[c], c, x, R.nameBaseline, R.nameSize); x += ga[c].advance / 1000 * R.nameSize + R.nameLetterSpacing; });
    var fsS = R.sportswearSize, trS = R.sportswearTracking * fsS, wS = trS * (desc.length - 1);
    desc.forEach(function (c) { wS += gs[c].advance / 1000 * fsS; });
    // centralizado sob a TINTA de ARDOS (não sob o contêiner, que inclui a compensação de 10 px)
    var nA = chars[1], nS = chars[5];
    var tintaA0 = nA.fin.x + (nA.g.bbox[0] - nA.pivo[0]) * nA.fin.k, tintaA1 = nS.fin.x + (nS.g.bbox[2] - nS.pivo[0]) * nS.fin.k;
    var g0 = gs[desc[0]], gN = gs[desc[desc.length - 1]];
    var tinta0 = g0.bbox[0] / 1000 * fsS, tinta1 = wS - gN.advance / 1000 * fsS + gN.bbox[2] / 1000 * fsS;
    x = (tintaA0 + tintaA1) / 2 - (tinta0 + tinta1) / 2;
    var baseS = R.nameBaseline + R.sportswearBaselineGap;
    desc.forEach(function (c) { addFinal('sportswear', gs[c], c, x, baseS, fsS); x += gs[c].advance / 1000 * fsS + trS; });

    // caixa de tinta da composição → centro óptico no palco
    var bx0 = 1e9, by0 = 1e9, bx1 = -1e9, by1 = -1e9;
    chars.forEach(function (c) {
      var k = c.fin.k, b = c.g.bbox;
      bx0 = Math.min(bx0, c.fin.x + (b[0] - c.pivo[0]) * k); bx1 = Math.max(bx1, c.fin.x + (b[2] - c.pivo[0]) * k);
      by0 = Math.min(by0, c.fin.y + (b[1] - c.pivo[1]) * k); by1 = Math.max(by1, c.fin.y + (b[3] - c.pivo[1]) * k);
    });
    var C = { x: cfg.stageWidth / 2, y: cfg.stageHeight / 2 + (cfg.compositionOffsetY || 0) };
    var mx = (bx0 + bx1) / 2, my = (by0 + by1) / 2;
    chars.forEach(function (c) { c.fin = { x: C.x + (c.fin.x - mx) * S, y: C.y + (c.fin.y - my) * S, k: c.fin.k * S, rot: 0, op: 1 }; });

    // formação horizontal: sportswear à esquerda, ARDOS à direita, linhas de base alinhadas
    var fsA = R.nameSize * S * cfg.row.ardosScale, espA = R.nameLetterSpacing * S * cfg.row.ardosScale;
    var fsR = R.sportswearSize * S * cfg.row.sportswearScale, trR = cfg.row.sportswearTracking * fsR;
    var wA = espA * (nome.length - 1), wR = trR * (desc.length - 1);
    nome.forEach(function (c) { wA += ga[c].advance / 1000 * fsA; });
    desc.forEach(function (c) { wR += gs[c].advance / 1000 * fsR; });
    var total = wR + cfg.row.gap + wA;
    var capH = -ga.D.bbox[1] / 1000 * fsA;
    var baseRow = C.y + capH / 2;
    x = C.x - total / 2;
    desc.forEach(function (c, i) {
      var ch = chars[6 + i], k = fsR / 1000;
      ch.row = { x: x + ch.pivo[0] * k, y: baseRow + ch.pivo[1] * k, k: k, rot: 0, op: 1 };
      x += gs[c].advance / 1000 * fsR + trR;
    });
    x += cfg.row.gap - trR;
    nome.forEach(function (c, i) {
      var ch = chars[1 + i], k = fsA / 1000;
      ch.row = { x: x + ch.pivo[0] * k, y: baseRow + ch.pivo[1] * k, k: k, rot: 0, op: 1 };
      x += ga[c].advance / 1000 * fsA + espA;
    });
    var alt = function (ids) { var a = 1e9, b = -1e9; ids.forEach(function (i) { var c = chars[i]; a = Math.min(a, (c.g.bbox[1] - c.pivo[1]) * c.row.k); b = Math.max(b, (c.g.bbox[3] - c.pivo[1]) * c.row.k + c.row.y - chars[ids[0]].row.y); }); return b - a; };
    return { chars: chars, C: C, altArdos: alt([1, 2, 3, 4, 5]), altSport: alt([6, 7, 8, 9, 10, 11, 12, 13, 14, 15]) };
  }

  /* ---------- 3. Entrada em campo ---------- */
  // Progresso monotônico: arrancada curta, velocidade alta e desaceleração longa (inércia),
  // mais uma ultrapassagem curta em px que estabiliza. Quem entra depois passa pelos anteriores
  // ainda em alta velocidade (dois a três quadros), como jogadores ocupando posições.
  function avanco(u) { return 1 - Math.pow(1 - Math.pow(u, 1.15), 4); }
  // Raias: quem entra depois corre numa raia acima ou abaixo (alternadas) enquanto passa pelos que já
  // chegaram, e só desce à linha da formação depois de passar — sem atropelar ninguém.
  function estadoEntrada(ch, t, ini, run, startX, en, raia) {
    var u = clamp((t - ini) / run, 0, 1);
    var p = avanco(u);
    var v = clamp((avanco(Math.min(1, u + 0.01)) - avanco(Math.max(0, u - 0.01))) / 0.02 / 3.2, 0, 1);
    var w = clamp((u - 0.62) / 0.38, 0, 1);
    var ultra = en.overshoot * Math.sin(2 * Math.PI * w) * (1 - w);            // passa um pouco e volta
    return {
      x: lerp(startX, ch.row.x, p) + ultra,
      y: ch.row.y + raia * (1 - easeInOutCubic(clamp((u - 0.5) / 0.38, 0, 1)))
         - en.bob * Math.abs(Math.sin(2.5 * Math.PI * u)) * (1 - u),
      k: ch.row.k,
      rot: u >= 1 ? 0 : en.lean * v - en.lean * 0.35 * Math.sin(2 * Math.PI * w) * (1 - w),
      op: 1
    };
  }

  /* ---------- 4. Espiral ---------- */
  function prepararEspiral(chars, C, cfg) {
    var dir = cfg.spiralDirection === 'counterclockwise' ? -1 : 1;
    chars.forEach(function (c) {
      if (!c.row) return;
      var a0 = Math.atan2(c.row.y - C.y, c.row.x - C.x), a1 = Math.atan2(c.fin.y - C.y, c.fin.x - C.x);
      c.esp = { a0: a0, r0: Math.hypot(c.row.x - C.x, c.row.y - C.y), r1: Math.hypot(c.fin.x - C.x, c.fin.y - C.y),
                d: dir * 2 * Math.PI * cfg.spiralTurns + wrapPi(a1 - a0), dir: dir };
    });
  }
  function estadoEspiral(c, u, C, spin) {
    var e = easeInOutCubic(u), s = c.esp, a = s.a0 + s.d * e, r = lerp(s.r0, s.r1, e);
    return { x: C.x + r * Math.cos(a), y: C.y + r * Math.sin(a), k: lerp(c.row.k, c.fin.k, e), rot: s.dir * spin * e, op: 1 };
  }

  /* ---------- 5. Dupla pulsação ---------- */
  function batida(u, pico) {
    if (u <= 0 || u >= 1) return 1;
    var b = u < 0.35 ? easeOutCubic(u / 0.35) : 1 - easeInOutCubic((u - 0.35) / 0.65);
    return 1 + (pico - 1) * b;
  }

  /* ---------- 6. Metamorfose (estratégia híbrida) ---------- */
  // Todos os contornos de cada glifo (72 pontos cada) são interpolados ponto a ponto: as partes cheias
  // viram fatias do anel externo da bola e as contraformas encolhem até sumir. No mesmo intervalo, a bola
  // original (ball.svg, geometria intacta) é revelada por uma máscara circular a partir do centro.
  function alinhar(src, dst) {
    var melhor = 0, menor = Infinity, j, off;
    for (off = 0; off < N; off++) {
      var soma = 0;
      for (j = 0; j < N; j++) { var p = src[(j + off) % N], q = dst[j]; soma += (p[0] - q[0]) * (p[0] - q[0]) + (p[1] - q[1]) * (p[1] - q[1]); }
      if (soma < menor) { menor = soma; melhor = off; }
    }
    return src.slice(melhor).concat(src.slice(0, melhor));
  }
  function setor(C, Ro, Ri, a0, a1) {
    var dst = [], nArc = 30, nLado = 6, j;
    for (j = 0; j < nArc; j++) { var a = lerp(a0, a1, j / (nArc - 1)); dst.push([C.x + Ro * Math.cos(a), C.y + Ro * Math.sin(a)]); }
    for (j = 1; j <= nLado; j++) { var r = lerp(Ro, Ri, j / (nLado + 1)); dst.push([C.x + r * Math.cos(a1), C.y + r * Math.sin(a1)]); }
    for (j = 0; j < nArc; j++) { var b = lerp(a1, a0, j / (nArc - 1)); dst.push([C.x + Ri * Math.cos(b), C.y + Ri * Math.sin(b)]); }
    for (j = 1; j <= nLado; j++) { var r2 = lerp(Ri, Ro, j / (nLado + 1)); dst.push([C.x + r2 * Math.cos(a0), C.y + r2 * Math.sin(a0)]); }
    return dst;
  }
  function prepararMorph(chars, C, bola) {
    var n = chars.length, span = 2 * Math.PI / n, pad = 0.6 * Math.PI / 180;
    var ord = chars.map(function (c, i) { return { i: i, a: Math.atan2(c.fin.y - C.y, c.fin.x - C.x) }; })
      .sort(function (p, q) { return p.a - q.a; });
    var base = ord[0].a - span / 2, Ro = bola.R, Ri = bola.R - bola.anel;
    ord.forEach(function (o, rank) {
      var c = chars[o.i], f = c.fin;
      var a0 = base + rank * span - pad, a1 = a0 + span + 2 * pad;
      var partes = c.g.contours.map(function (ct) {
        var pts = [], j;
        for (j = 0; j < N; j++) pts.push([f.x + (ct.pts[2 * j] - c.pivo[0]) * f.k, f.y + (ct.pts[2 * j + 1] - c.pivo[1]) * f.k]);
        var cx = 0, cy = 0; pts.forEach(function (p) { cx += p[0] / N; cy += p[1] / N; });
        return { furo: ct.hole, src: pts, cx: cx, cy: cy };
      });
      var cheias = partes.filter(function (p) { return !p.furo; })
        .sort(function (p, q) { return Math.atan2(p.cy - C.y, p.cx - C.x) - Math.atan2(q.cy - C.y, q.cx - C.x); });
      cheias.forEach(function (p, i) {
        var b0 = lerp(a0, a1, i / cheias.length), b1 = lerp(a0, a1, (i + 1) / cheias.length);
        p.dst = setor(C, Ro, Ri, b0, b1); p.src = alinhar(p.src, p.dst);
      });
      var am = (a0 + a1) / 2, rm = (Ro + Ri) / 2, mx = C.x + rm * Math.cos(am), my = C.y + rm * Math.sin(am);
      partes.filter(function (p) { return p.furo; }).forEach(function (p) {
        var dst = [], j;            // contraforma: encolhe até um ponto do anel (sentido inverso, como no glifo)
        for (j = 0; j < N; j++) { var a = -2 * Math.PI * j / N; dst.push([mx + 0.01 * Math.cos(a), my + 0.01 * Math.sin(a)]); }
        p.dst = dst; p.src = alinhar(p.src, dst);
      });
      c.morph = partes;
    });
  }
  function dMorph(c, e, C, giro) {
    var a = giro * Math.sin(Math.PI * e) * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), s = '';
    c.morph.forEach(function (pt) {
      for (var j = 0; j < N; j++) {
        var p = pt.src[j], q = pt.dst[j];
        var x = lerp(p[0], q[0], e) - C.x, y = lerp(p[1], q[1], e) - C.y;
        s += (j ? 'L' : 'M') + (C.x + x * ca - y * sa).toFixed(1) + ',' + (C.y + x * sa + y * ca).toFixed(1);
      }
      s += 'Z';
    });
    return s;
  }

  /* ---------- 7. Física determinística (queda + um quique) ---------- */
  // Superfície invisível em groundY (nunca renderizada). Colisão pelo raio real da tinta de ball.svg.
  function prepararFisica(cfg, C, bola, janela) {
    var groundY = cfg.stageHeight * cfg.groundRatio;
    var yRepouso = groundY - bola.R;               // centro da bola apoiada
    var h = Math.max(1, yRepouso - C.y);
    var e = clamp(cfg.restitution, 0, 0.9);
    var W = janela[1] - janela[0], assento = W * 0.12;
    var tf = (W - assento) / (1 + 2 * e * Math.min(1, cfg.bounceCount));
    var g = 2 * h / (tf * tf);                     // px/ms²
    if (typeof cfg.gravity === 'number' && cfg.gravity > 0) {
      var gCfg = cfg.gravity / 1e6;                // px/s² → px/ms²
      var tfCfg = Math.sqrt(2 * h / gCfg);
      if (tfCfg <= tf) { tf = tfCfg; g = gCfg; }
      else if (win.console) console.warn('[ArdosIntro] gravity não cabe na janela; recalculada para manter a sincronia.');
    }
    var v = g * tf;
    return { groundY: groundY, y0: C.y, yRepouso: yRepouso, h: h, g: g, tf: tf, v: v, e: e,
             tb: cfg.bounceCount >= 1 ? 2 * v * e / g : 0 };
  }
  function estadoFisica(F, t) {                     // t em ms desde o início da queda
    var y, sobe = 0;
    if (t <= 0) y = F.y0;
    else if (t < F.tf) y = F.y0 + 0.5 * F.g * t * t;
    else if (t < F.tf + F.tb) { var s = t - F.tf; sobe = F.v * F.e * s - 0.5 * F.g * s * s; y = F.yRepouso - sobe; }
    else y = F.yRepouso;
    return Math.min(y, F.yRepouso);                 // nunca atravessa o plano virtual
  }
  function impacto(F, t, larg) {                    // 0..1 perto dos contatos
    var a = Math.max(0, 1 - Math.abs(t - F.tf) / larg);
    var b = F.tb ? F.e * Math.max(0, 1 - Math.abs(t - F.tf - F.tb) / larg) : 0;
    return Math.max(a, b);
  }

  /* ---------- 9. Cortina em elipse ---------- */
  // cubic-bezier(.7, 0, .2, 1), a curva da cortina do Champions, resolvida por bisseção
  function curvaCortina(u) {
    if (u <= 0) return 0; if (u >= 1) return 1;
    var bz = function (a, b, t) { return 3 * a * t * (1 - t) * (1 - t) + 3 * b * t * t * (1 - t) + t * t * t; };
    var lo = 0, hi = 1, m;
    for (var i = 0; i < 24; i++) { m = (lo + hi) / 2; if (bz(0.7, 0.2, m) < u) lo = m; else hi = m; }
    return bz(0, 1, (lo + hi) / 2);
  }
  function elipse(e) { return e <= 0 ? '' : 'ellipse(80% ' + (140 * (1 - e)).toFixed(2) + '% at 50% 0%)'; }

  /* ---------- 10. Timeline e ciclo de vida ---------- */
  var estado = { cfg: null, inst: null, tocouNesteCarregamento: false };

  function criarInstancia(cfg) {
    var A = win.ARDOS_INTRO_ASSETS;
    if (!A) throw new Error('js/assets.js não carregado');
    var k = clamp(cfg.durationMs, 2000, 4000) / BASE_MS;
    var T = {}, nome;
    for (nome in cfg.timeline) T[nome] = [cfg.timeline[nome][0] * k, cfg.timeline[nome][1] * k];
    var lay = construirLayout(cfg, A), C = lay.C, chars = lay.chars;
    var sb = cfg.ballSize * cfg.stageWidth / (2 * A.ball.r);
    var bola = { s: sb, R: A.ball.r * sb, anel: Math.max(3, A.ball.ring * sb) };
    prepararEspiral(chars, C, cfg);
    prepararMorph(chars, C, bola);
    var F = prepararFisica(cfg, C, bola, T.queda);

    // DOM
    var raiz = doc.createElement('div');
    raiz.className = 'ardos-intro';
    raiz.setAttribute('aria-hidden', 'true');
    raiz.style.setProperty('--ardos-intro-fundo', cfg.backgroundColor);
    raiz.style.setProperty('--ardos-intro-acessoria', cfg.accentColor);
    raiz.style.setProperty('--ardos-intro-brilho', cfg.glowColor);
    raiz.style.setProperty('--ardos-intro-z', String(cfg.zIndex));
    raiz.style.setProperty('--ardos-intro-max', cfg.maxOverlayDurationMs + 'ms');
    // Cortina do Champions: a capa (azul profundo, com o palco) sobe em elipse e revela a camada
    // acessória (rosa), que sobe em seguida e libera a página.
    var acess = doc.createElement('div'), capa = doc.createElement('div');
    var grade = doc.createElement('div'), varre = doc.createElement('div');
    acess.className = 'ardos-intro__acessoria';
    capa.className = 'ardos-intro__capa';
    grade.className = 'ardos-intro__grade';
    varre.className = 'ardos-intro__varredura';
    capa.appendChild(grade); capa.appendChild(varre);
    raiz.appendChild(acess); raiz.appendChild(capa);
    var svg = el('svg', { 'class': 'ardos-intro__palco', viewBox: '0 0 ' + cfg.stageWidth + ' ' + cfg.stageHeight,
                          preserveAspectRatio: 'xMidYMid meet', focusable: 'false' });
    capa.appendChild(svg);
    var uid = 'ardos-intro-' + Math.random().toString(36).slice(2, 8);
    var defs = el('defs', {}, svg);
    var grad = el('radialGradient', { id: uid + '-sombra' }, defs);
    var st0 = el('stop', { offset: '0', 'stop-color': cfg.shadow.color, 'stop-opacity': '1' }, grad);
    var st1 = el('stop', { offset: '0.4', 'stop-color': cfg.shadow.color, 'stop-opacity': '1' }, grad);
    el('stop', { offset: '1', 'stop-color': cfg.shadow.color, 'stop-opacity': '0' }, grad);
    var mask = el('mask', { id: uid + '-revela', maskUnits: 'userSpaceOnUse', x: '-4000', y: '-4000', width: '9080', height: '9080' }, defs);
    var maskC = el('circle', { cx: C.x, cy: C.y, r: '0', fill: '#fff' }, mask);

    // a sombra não aparece "através" dos gomos vazados da bola: o disco da bola é recortado dela
    var maskS = el('mask', { id: uid + '-oclusao', maskUnits: 'userSpaceOnUse', x: '-4000', y: '-4000', width: '9080', height: '9080' }, defs);
    el('rect', { x: '-4000', y: '-4000', width: '9080', height: '9080', fill: '#fff' }, maskS);
    var oclusao = el('circle', { cx: C.x, cy: C.y, r: (bola.R - 1).toFixed(1), fill: '#000' }, maskS);
    var sombra = el('ellipse', { cx: C.x, cy: F.groundY, rx: '0', ry: '0', fill: 'url(#' + uid + '-sombra)', opacity: '0', mask: 'url(#' + uid + '-oclusao)' }, svg);
    var marca = el('g', { fill: cfg.brandColor }, svg);
    chars.forEach(function (c) { c.node = el('path', { d: c.g.d, opacity: '0' }, marca); });
    var morphG = el('g', { fill: cfg.brandColor, opacity: '1' }, svg);
    chars.forEach(function (c) { c.mNode = el('path', { d: '', opacity: '0' }, morphG); });
    var bolaWrap = el('g', { mask: 'url(#' + uid + '-revela)', opacity: '0' }, svg);
    var bolaG = el('g', {}, bolaWrap);
    el('path', { d: A.ball.d, fill: cfg.brandColor, 'fill-rule': A.ball.fillRule }, bolaG);

    return { cfg: cfg, T: T, k: k, C: C, chars: chars, altArdos: lay.altArdos, altSport: lay.altSport, bola: bola, F: F, A: A,
             raiz: raiz, acess: acess, capa: capa, grade: grade, varre: varre, svg: svg, sombra: sombra, st1: st1, marca: marca, morphG: morphG,
             bolaWrap: bolaWrap, bolaG: bolaG, maskC: maskC, oclusao: oclusao, leftEdge: -400, fase: '' };
  }

  function atualizarBorda(I) {
    var lado = Math.min(win.innerWidth, win.innerHeight) || 1;
    I.leftEdge = -((win.innerWidth - lado) / 2) / (lado / I.cfg.stageWidth);
  }

  function aplicar(c, s) {
    c.node.setAttribute('transform', 'translate(' + s.x.toFixed(2) + ' ' + s.y.toFixed(2) + ') rotate(' + (s.rot || 0).toFixed(2) +
      ') scale(' + s.k.toFixed(5) + ') translate(' + (-c.pivo[0]).toFixed(1) + ' ' + (-c.pivo[1]).toFixed(1) + ')');
    c.node.setAttribute('opacity', s.op.toFixed(3));
  }

  function quadro(I, t) {
    I.tAtual = t;
    var cfg = I.cfg, T = I.T, C = I.C, chars = I.chars, en = cfg.entry, k = I.k;

    // Etapas 01–04: personagens
    if (t < T.morph[1]) {
      var maxRowX = -1e9;
      chars.forEach(function (c) { if (c.row) maxRowX = Math.max(maxRowX, c.row.x); });
      var startX = Math.min(I.leftEdge - 160, -160); // começa fora da viewport, à esquerda
      chars.forEach(function (c, i) {
        var s;
        if (i === 0) return;
        var ehArdos = i <= 5, idx = ehArdos ? i - 1 : i - 6;
        if (t < T.espiral[0]) {
          var j = ehArdos ? T.entradaArdos : T.entradaSportswear;
          var ini = j[0] + idx * (ehArdos ? en.ardosStagger : en.sportswearStagger) * k;
          var run = (ehArdos ? en.ardosRun : en.sportswearRun) * k;
          var dx = c.row.x - maxRowX;                 // mesma distância para todos: formação sem atropelos
          var raia = idx === 0 ? 0 : (idx % 2 ? -1 : 1) * en.lane * (ehArdos ? I.altArdos : I.altSport);
          s = estadoEntrada(c, t, ini, run, startX + dx, en, raia);
        } else {
          var ord = ehArdos ? 10 + idx : idx;         // segue a ordem da linha: s p o r t s w e a r A R D O S
          var u = clamp((t - T.espiral[0] - ord * cfg.spiral.stagger * k) / (cfg.spiral.run * k), 0, 1);
          s = u >= 1 ? c.fin : estadoEspiral(c, u, C, cfg.spiral.spin);
        }
        c.atual = s; aplicar(c, s);
      });
      // Etapa 04: símbolo A — instância adicional do glifo, duplicada a partir do A de ARDOS
      var sym = chars[0], us = seg(t, T.simbolo);
      if (us <= 0) { sym.node.setAttribute('opacity', '0'); }
      else {
        var src = chars[1].atual || chars[1].fin, e = easeOutCubic(us);
        aplicar(sym, { x: lerp(src.x, sym.fin.x, e), y: lerp(src.y, sym.fin.y, e), k: lerp(src.k, sym.fin.k, e),
                       rot: lerp(src.rot || 0, 0, e), op: clamp(us * 2.5, 0, 1) });
      }
    }

    // Etapa 05: dupla pulsação, no centro óptico
    var p = 1;
    if (cfg.pulseCount >= 1) p = batida(seg(t, T.pulso1), cfg.pulseScaleFirst);
    if (cfg.pulseCount >= 2 && p === 1) p = batida(seg(t, T.pulso2), cfg.pulseScaleSecond);
    I.escalaPulso = p;
    I.marca.setAttribute('transform', p === 1 ? '' : 'translate(' + C.x + ' ' + C.y + ') scale(' + p.toFixed(4) + ') translate(' + (-C.x) + ' ' + (-C.y) + ')');

    // Etapa 06: metamorfose
    var um = seg(t, T.morph), b = I.bola, F = I.F;
    if (t >= T.morph[0] && t < T.morph[1]) {
      // o glifo dá lugar à sua cópia amostrada no primeiro quadro (mesma forma); a cópia some no fim
      var em = easeInOutCubic(um), opM = 1 - seg(um, [0.82, 1]);
      chars.forEach(function (c) {
        c.node.setAttribute('opacity', '0');
        c.mNode.setAttribute('d', dMorph(c, em, C, cfg.morphSwirl));
        c.mNode.setAttribute('opacity', opM.toFixed(3));
      });
    } else if (t >= T.morph[1] && !I.morphLimpo) {
      chars.forEach(function (c) { c.node.setAttribute('opacity', '0'); c.mNode.setAttribute('opacity', '0'); c.mNode.setAttribute('d', ''); });
      I.morphLimpo = true;
    }
    var ub = seg(um, [0.55, 1]);
    I.maskC.setAttribute('r', (b.R * (0.15 + 0.95 * easeOutCubic(ub))).toFixed(1));
    if (t >= T.morph[1] && I.bolaWrap.getAttribute('mask')) I.bolaWrap.removeAttribute('mask');

    // Etapas 07–08: queda, quique e sombra
    var tq = t - T.queda[0], y = estadoFisica(F, tq), imp = impacto(F, tq, 28 * k);
    var rot = lerp(-25, 0, easeOutCubic(ub)) + cfg.ballRotation * easeOutCubic(seg(t, T.queda));
    var sq = cfg.squash * imp;
    var opBola = ub;                              // a bola sai com a capa (recortada pela elipse)
    I.bolaWrap.setAttribute('opacity', opBola.toFixed(3));
    I.bolaG.setAttribute('transform',
      (sq > 0 ? 'translate(' + C.x + ' ' + F.groundY + ') scale(' + (1 + sq).toFixed(4) + ' ' + (1 - sq).toFixed(4) + ') translate(' + (-C.x) + ' ' + (-F.groundY) + ') ' : '') +
      'translate(' + C.x + ' ' + y.toFixed(2) + ') rotate(' + rot.toFixed(2) + ') scale(' + b.s.toFixed(5) + ') translate(' + (-I.A.ball.cx) + ' ' + (-I.A.ball.cy) + ')');
    I.bolaY = y;
    I.oclusao.setAttribute('cy', y.toFixed(2));
    if (cfg.shadowEnabled) {
      var sh = cfg.shadow, hN = clamp((F.yRepouso - y) / F.h, 0, 1);
      var rx = b.R * sh.widthRatio * (1 + sh.spread * hN) * (1 + sh.impactStretch * imp);
      var op = (sh.minOpacity + (sh.maxOpacity - sh.minOpacity) * Math.pow(1 - hN, 1.5)) * opBola;
      I.sombra.setAttribute('rx', rx.toFixed(1));
      I.sombra.setAttribute('ry', (rx * 0.16 * (1 - 0.25 * imp)).toFixed(1));
      I.sombra.setAttribute('opacity', op.toFixed(3));
      I.st1.setAttribute('offset', (0.1 + 0.55 * (1 - hN)).toFixed(3));   // mais definida perto do contato
    }

    // Fundo técnico do Champions: grade que acende e assenta, varredura ciano de cima para baixo
    var ug = seg(t, T.grade);
    I.grade.style.opacity = (ug < 0.6 ? ug / 0.6 : 1 - 0.45 * (ug - 0.6) / 0.4).toFixed(3);
    I.grade.style.transform = 'scale(' + (1 + 0.33 * (1 - easeOutCubic(ug))).toFixed(4) + ')';
    var uv = seg(t, T.varredura);
    I.varre.style.opacity = (uv <= 0 || uv >= 1 ? 0 : uv < 0.12 ? uv / 0.12 : uv > 0.88 ? (1 - uv) / 0.12 : 1).toFixed(3);
    I.varre.style.transform = 'translate3d(0,' + (easeInOutCubic(uv) * 100).toFixed(2) + 'vh,0)';

    // Etapa 09: cortina em elipse (mesma curva da abertura Champions/Everest)
    if (cfg.curtainEnabled) {
      I.capa.style.clipPath = elipse(curvaCortina(seg(t, T.cortinaCapa)));
      I.acess.style.clipPath = elipse(curvaCortina(seg(t, T.cortinaAcessoria)));
    } else {
      I.raiz.style.opacity = String(1 - seg(t, T.cortina));
    }
  }

  // bloqueio temporário de interação sem tocar na página: a camada intercepta o ponteiro; roda, toque e
  // teclas de rolagem/Tab são barrados enquanto ela existe (sem overflow:hidden → sem deslocamento de layout)
  var TECLAS = { ' ': 1, PageUp: 1, PageDown: 1, End: 1, Home: 1, ArrowUp: 1, ArrowDown: 1, ArrowLeft: 1, ArrowRight: 1, Tab: 1 };
  function bloquear(ev) { ev.preventDefault(); }
  function teclado(ev) {
    var I = estado.inst; if (!I) return;
    if (ev.key === 'Escape' && I.cfg.skipEnabled) { ev.preventDefault(); api.skip(); return; }
    if (TECLAS[ev.key]) ev.preventDefault();
  }

  function montar(I) {
    doc.body.appendChild(I.raiz);
    doc.documentElement.classList.remove('ardos-intro-pendente');
    doc.documentElement.classList.add('ardos-intro-ativa');
    win.addEventListener('wheel', bloquear, { passive: false });
    win.addEventListener('touchmove', bloquear, { passive: false });
    doc.addEventListener('keydown', teclado, true);
    I.aoRedimensionar = function () { atualizarBorda(I); };
    win.addEventListener('resize', I.aoRedimensionar);
    atualizarBorda(I);
  }

  function liberar(motivo) {
    var I = estado.inst;
    if (!I || I.fim) return;
    I.fim = true;
    if (I.raf) win.cancelAnimationFrame(I.raf);
    clearTimeout(I.limite); clearTimeout(I.saida);
    win.removeEventListener('wheel', bloquear, { passive: false });
    win.removeEventListener('touchmove', bloquear, { passive: false });
    doc.removeEventListener('keydown', teclado, true);
    if (I.aoRedimensionar) win.removeEventListener('resize', I.aoRedimensionar);
    doc.documentElement.classList.remove('ardos-intro-pendente', 'ardos-intro-ativa');
    if (I.raiz.parentNode) I.raiz.parentNode.removeChild(I.raiz);
    estado.inst = null;
    if (motivo !== 'destruida') {
      try { doc.dispatchEvent(new CustomEvent('ardos:intro:complete', { detail: { motivo: motivo, duracaoRealMs: Math.round(performance.now() - I.t0) } })); } catch (e) { /* segue */ }
    }
  }

  function iniciar() {
    var cfg = estado.cfg;
    var I;
    try { I = criarInstancia(cfg); } catch (e) { if (win.console) console.error('[ArdosIntro]', e); doc.documentElement.classList.remove('ardos-intro-pendente'); return; }
    estado.inst = I;
    I.t0 = performance.now();
    // trava: nunca além de maxOverlayDurationMs (ou da própria duração configurada, se ela for maior)
    I.limiteMs = Math.max(cfg.maxOverlayDurationMs, I.T.cortina[1] + 100);
    I.raiz.style.setProperty('--ardos-intro-max', I.limiteMs + 'ms');
    I.limite = setTimeout(function () { liberar('limite'); }, I.limiteMs);
    try { montar(I); } catch (e) { liberar('erro'); return; }

    if (cfg.forceReducedMotion || prefereMenosMovimento()) {                 // composição estática + transição curta de opacidade
      I.raiz.classList.add('ardos-intro--reduzida');
      I.chars.forEach(function (c) { aplicar(c, c.fin); });
      I.saida = setTimeout(function () {
        I.raiz.classList.add('ardos-intro--saindo');
        I.saida = setTimeout(function () { liberar('reduzida'); }, 300);
      }, cfg.reducedMotionHoldMs);
      return;
    }
    var fimMs = I.T.cortina[1];
    function passo(agora) {
      if (I.fim) return;
      try {
        var t = I.pausado ? I.tManual : agora - I.t0;
        quadro(I, Math.min(t, fimMs));
        if (!I.pausado && t >= fimMs) { liberar('concluida'); return; }
      } catch (e) { if (win.console) console.error('[ArdosIntro]', e); liberar('erro'); return; }
      I.raf = win.requestAnimationFrame(passo);
    }
    try { quadro(I, 0); } catch (e) { if (win.console) console.error('[ArdosIntro]', e); liberar('erro'); return; }
    I.raf = win.requestAnimationFrame(passo);
  }

  /* ---------- 11. API pública ---------- */
  var api = {
    __ardos: true,
    init: function (opcoes) {
      if (!estado.cfg || opcoes) estado.cfg = mesclar(win.ARDOS_INTRO_CONFIG || {}, opcoes || {});
      return api;
    },
    play: function () {
      api.init();
      if (estado.inst) return api;                 // já em execução: não duplica
      estado.tocouNesteCarregamento = true;
      if (doc.body) iniciar();
      else doc.addEventListener('DOMContentLoaded', function () { if (!estado.inst) iniciar(); }, { once: true });
      return api;
    },
    skip: function () {
      var I = estado.inst; if (!I || I.saindo) return api;
      I.saindo = true; I.tManual = I.tAtual || 0; I.pausado = true;
      I.raiz.classList.add('ardos-intro--saindo');
      I.saida = setTimeout(function () { liberar('pulada'); }, 200);
      return api;
    },
    destroy: function () { liberar('destruida'); doc.documentElement.classList.remove('ardos-intro-pendente'); return api; },
    seek: function (ms) {                          // revisão quadro a quadro (pausa a timeline)
      var I = estado.inst; if (!I) return api;
      I.pausado = true; I.tManual = clamp(ms, 0, I.T.cortina[1]);
      clearTimeout(I.limite);                      // em revisão manual a trava de 4 s não se aplica
      quadro(I, I.tManual);
      return api;
    },
    get emExecucao() { return !!estado.inst; },
    _interno: { construirLayout: construirLayout, prepararFisica: prepararFisica, estadoFisica: estadoFisica, batida: batida,
                instancia: function () { return estado.inst; } }
  };
  win.ArdosIntro = api;

  // Execução automática a cada carregamento completo (nada é guardado no navegador entre visitas)
  var cfg0 = win.ARDOS_INTRO_CONFIG || {};
  if (cfg0.autoplay !== false && cfg0.playOnReload !== false && !win.ARDOS_INTRO_MANUAL) {
    doc.documentElement.classList.add('ardos-intro-pendente');  // cobre a página antes da 1ª pintura
    try { api.init().play(); } catch (e) { doc.documentElement.classList.remove('ardos-intro-pendente'); }
  }
})(window, document);
