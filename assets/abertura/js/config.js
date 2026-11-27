/* ARDOS SPORTSWEAR — Kinetic Brand Intro & HUD Curtain V003 (fusão com a cortina do Champions ARDOS)
 * Configuração central. Todos os tempos da timeline estão na base de 3.000 ms e são
 * reescalados proporcionalmente quando durationMs muda (2.000 a 4.000 ms).
 * Itens marcados "Suposição" são decisões estéticas que o prompt não definiu.
 */
window.ARDOS_INTRO_CONFIG = {
  durationMs: 2500,              // 2000 a 4000 (2.500 escolhido por Rafael em 27/11/2026)
  maxOverlayDurationMs: 4000,    // trava de segurança: a HUD nunca fica mais que isto
  stageWidth: 1080,
  stageHeight: 1080,
  aspectRatio: '1:1',
  // Cores do Champions ARDOS (assets/css/styles.css)
  backgroundColor: '#0d152b',    // --ardos-navy (azul profundo)
  accentColor: '#ba0064',        // --logo-magenta-deep (rosa da camada acessória)
  brandColor: '#65e3df',         // --cyan (verde-água / turquesa): marca e bola
  glowColor: '#07ddf4',          // --logo-cyan: brilho, grade e varredura
  zIndex: 2147483000,

  ardosText: 'ARDOS',
  sportswearText: 'sportswear',
  ardosFont: 'fonts/ardos_fonte.otf',            // contornos extraídos em js/assets.js
  sportswearFont: 'fonts/ardos_sportswear.otf',  // contornos extraídos em js/assets.js

  // Composição final — relações do ARDOS.html (px de referência), medidas no Chromium
  reference: {
    symbolSize: 95,            // símbolo A
    symbolLineHeight: 0.5,
    nameSize: 40,              // ARDOS
    nameLetterSpacing: 2,
    nameMarginTop: 10,
    namePaddingLeft: 10,       // compensação de alinhamento do original
    symbolBaseline: 56.35,     // linha de base do A, a partir do topo do contêiner
    nameBaseline: 94.7,        // linha de base de ARDOS, a partir do topo do contêiner
    // Suposição: tamanho e espaçamento de "sportswear" (o ARDOS.html não traz o descritor)
    sportswearSize: 11,
    sportswearTracking: 1.0,   // em; ≈ espaçamento medido no logotipo horizontal (kit tipográfico)
    sportswearBaselineGap: 16  // da linha de base de ARDOS à de sportswear
  },
  brandScale: 3.4,             // Suposição: escala da composição dentro do palco 1080
  compositionOffsetY: 0,

  // Formação horizontal "sportswear     ARDOS" (Suposição: proporções)
  row: {
    ardosScale: 1.0,           // relativo ao tamanho final de ARDOS
    sportswearScale: 1.6,      // relativo ao tamanho final de sportswear
    sportswearTracking: 0.12,  // em
    gap: 64                    // px de palco entre as duas palavras
  },

  // Entrada em campo (ms na base de 3.000)
  entry: {
    ardosStagger: 40, ardosRun: 220,
    sportswearStagger: 18, sportswearRun: 200,
    overshoot: 18,             // ultrapassagem da posição final, px de palco (depois estabiliza)
    bob: 10,                   // oscilação vertical, px de palco
    lane: 1.08,                // raia de ultrapassagem, em alturas da palavra
    lean: 12                   // inclinação máxima, graus
  },

  spiralTurns: 1,
  spiralDirection: 'clockwise',  // ou 'counterclockwise'
  spiral: { stagger: 12, run: 320, spin: 360 },

  pulseCount: 2,
  pulseScaleFirst: 1.06,
  pulseScaleSecond: 1.10,

  // Bola e física (unidades do palco)
  ballSize: 0.30,              // diâmetro, fração do palco (Suposição)
  ballRotation: 28,            // giro total durante queda e quique, graus
  morphSwirl: 24,              // giro da convergência, graus
  gravity: 'auto',             // 'auto' = calculada para caber na janela; ou número em px/s²
  restitution: 0.32,
  bounceCount: 1,
  squash: 0.035,               // achatamento no impacto (pequeno, sem exagero)
  groundRatio: 0.86,           // groundY = 86% da altura do palco (nunca renderizado)
  groundVisible: false,

  shadowEnabled: true,
  shadow: { color: '#000000', widthRatio: 0.85, spread: 1.6, minOpacity: 0.18, maxOpacity: 0.95, impactStretch: 0.22 },

  curtainEnabled: true,          // cortina do Champions; false: a camada só esmaece

  autoplay: true,
  playOnReload: true,
  loop: false,
  audioEnabled: false,
  skipEnabled: true,
  reducedMotionHoldMs: 700,
  forceReducedMotion: false,     // força o modo reduzido (útil para testar)

  // Timeline (ms na base de 3.000)
  timeline: {
    entradaArdos: [0, 400],
    entradaSportswear: [400, 800],
    espiral: [800, 1300],
    simbolo: [1180, 1400],
    pulso1: [1400, 1580],
    pulso2: [1600, 1800],
    morph: [1800, 2150],
    queda: [2150, 2500],
    grade: [40, 1440],             // grade técnica acende e assenta
    varredura: [100, 1000],        // linha ciano de cima para baixo
    cortinaCapa: [2520, 2880],     // capa azul sobe (leva a bola junto)
    cortinaAcessoria: [2640, 3000],// camada rosa sobe e libera a página
    cortina: [2520, 3000]          // intervalo total da cortina (fim = fim da abertura)
  }
};
