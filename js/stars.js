/* =========================================================================
   STARFIELD — Deep-space canvas animation
             + Auto shooting stars & Double-click giant comet (left → right)
   ========================================================================= */

/* 연출 설정값 (이 블록만 수정하면 간격·속도·크기·길이 등을 바로 조정할 수 있습니다) */
const STARFIELD_CONFIG = {
  // 자동 소형 유성 설정 (단위: 초)
  autoEnabled: true,
  autoIntervalMinSec: 5,        // 자동 유성 최소 간격 (초)
  autoIntervalMaxSec: 12,       // 자동 유성 최대 간격 (초)
  maxActiveMeteors: 8,          // 동시에 표시할 최대 소형 유성 개수
  speedMin: 680,                // 소형 유성 속도 최소 (px/초)
  speedMax: 980,                // 소형 유성 속도 최대 (px/초)
  lengthMin: 120,               // 소형 유성 꼬리 길이 최소 (px)
  lengthMax: 210,               // 소형 유성 꼬리 길이 최대 (px)
  lifeMinSec: 0.65,             // 소형 유성 유지 시간 최소 (초)
  lifeMaxSec: 1.05,             // 소형 유성 유지 시간 최대 (초)
  angleMinDeg: 24,              // 소형 유성 낙하 각도 최소 (도)
  angleMaxDeg: 38,              // 소형 유성 낙하 각도 최대 (도)
  allowReverseDirection: false, // true로 바꾸면 우→좌 소형 유성도 섞입니다

  // 빈 화면 더블클릭: 초거대 혜성 설정 (화면 왼쪽 끝 → 오른쪽 끝)
  dblClickEnabled: true,
  comet: {
    maxActive: 2,               // 동시에 지나갈 수 있는 최대 혜성 개수
    durationMinSec: 2.0,        // 왼쪽 진입 → 꼬리까지 오른쪽 완전 통과 시간 최소 (초)
    durationMaxSec: 2.6,        // 왼쪽 진입 → 꼬리까지 오른쪽 완전 통과 시간 최대 (초)
    coreRadiusMin: 12,          // 혜성 핵 반지름 최소 (px, 모바일 자동 축소)
    coreRadiusMax: 16,          // 혜성 핵 반지름 최대 (px, 모바일 자동 축소)
    tailLengthRatio: 0.62,      // 화면 너비 대비 꼬리 길이 비율
    tailLengthMax: 780,         // 꼬리 길이 최대 (px)
    startYMinRatio: 0.08,       // 왼쪽 시작 높이 최소 (화면 높이 비율)
    startYMaxRatio: 0.24,       // 왼쪽 시작 높이 최대 (화면 높이 비율)
    dropYMinRatio: 0.26,        // 가로지르며 떨어지는 높이 최소 (화면 높이 비율)
    dropYMaxRatio: 0.44,        // 가로지르며 떨어지는 높이 최대 (화면 높이 비율)
    particleRate: 95,           // 초당 흩뿌리는 얼음·먼지 입자 수
    maxParticles: 240,          // 동시 유지 최대 입자 수
    peakAlpha: 0.96             // 최대 밝기
  }
};

/* 더블클릭 시 혜성 생성을 막을 UI 요소·텍스트 선택자 */
const DBLCLICK_BLOCKED_SELECTOR = [
  '.glass-card',
  '.site-header',
  '.nav-mobile',
  '.modal-backdrop',
  '.site-footer',
  '.mode-badge',
  '#back-to-top',
  '#toast',
  'a', 'button', 'input', 'label', 'select', 'textarea',
  'h1', 'h2', 'h3', 'p', 'code', 'pre', 'blockquote', 'table', 'li'
].join(', ');

function initStarfield() {
  const canvas = document.querySelector('#starfield');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let width = 0;
  let height = 0;
  let stars = [];
  let meteors = [];
  let comets = [];
  let particles = [];
  let rafId = null;
  let lastTime = 0;
  let elapsedMs = 0;
  let nextAutoAt = 0;

  function randomRange(min, max) {
    const low = Math.min(min, max);
    const high = Math.max(min, max);
    return low + Math.random() * (high - low);
  }

  function getNextAutoDelayMs() {
    const minSec = Math.max(0.2, Math.min(STARFIELD_CONFIG.autoIntervalMinSec, STARFIELD_CONFIG.autoIntervalMaxSec));
    const maxSec = Math.max(minSec, STARFIELD_CONFIG.autoIntervalMaxSec);
    return randomRange(minSec, maxSec) * 1000;
  }

  function scheduleNextAuto(now) {
    nextAutoAt = now + getNextAutoDelayMs();
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;

    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = Math.min(130, Math.floor((width * height) / 14500));
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.25 + 0.35,
      a: Math.random() * 0.55 + 0.18,
      phase: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.008 + 0.003,
      drift: Math.random() * 0.045 + 0.01,
      tint: Math.random() > 0.72 ? '186, 230, 253' : '226, 238, 255'
    }));
  }

  /* ---------- 자동 소형 유성 ---------- */
  function spawnMeteor() {
    if (reduced || width <= 0 || height <= 0) return;
    if (meteors.length >= STARFIELD_CONFIG.maxActiveMeteors) return;

    const direction = STARFIELD_CONFIG.allowReverseDirection && Math.random() < 0.5 ? -1 : 1;
    const angleRad = (randomRange(STARFIELD_CONFIG.angleMinDeg, STARFIELD_CONFIG.angleMaxDeg) * Math.PI) / 180;
    const speed = randomRange(STARFIELD_CONFIG.speedMin, STARFIELD_CONFIG.speedMax);
    const length = randomRange(STARFIELD_CONFIG.lengthMin, STARFIELD_CONFIG.lengthMax);
    const lifeSec = randomRange(STARFIELD_CONFIG.lifeMinSec, STARFIELD_CONFIG.lifeMaxSec);

    const maxRatio = width < 640 ? 0.48 : 0.72;
    const startX = direction === 1
      ? randomRange(-0.05, maxRatio) * width
      : randomRange(1 - maxRatio, 1.05) * width;
    const startY = randomRange(-0.04, 0.36) * height;

    meteors.push({
      x: startX,
      y: startY,
      vx: Math.cos(angleRad) * speed * direction,
      vy: Math.sin(angleRad) * speed,
      length,
      lineWidth: randomRange(1.3, 2.0),
      ageSec: 0,
      lifeSec,
      peakAlpha: randomRange(0.72, 0.95)
    });
  }

  /* ---------- 더블클릭 초거대 혜성 (왼쪽 끝 → 오른쪽 끝) ---------- */
  function spawnComet() {
    const cfg = STARFIELD_CONFIG.comet;
    if (reduced || width <= 0 || height <= 0) return;
    if (comets.length >= cfg.maxActive) return;

    const scale = width < 720 ? Math.max(0.55, width / 960) : 1;
    const coreRadius = randomRange(cfg.coreRadiusMin, cfg.coreRadiusMax) * scale;
    const tailLength = Math.min(Math.max(width * cfg.tailLengthRatio, 240), cfg.tailLengthMax);
    const durationSec = randomRange(cfg.durationMinSec, cfg.durationMaxSec);

    // 어떤 화면 비율(울트라와이드·데스크톱·모바일)에서도 왼쪽 끝→오른쪽 끝을 대각선으로 통과하도록 좌표 계산
    const startX = -coreRadius * 6;
    const endX = width + tailLength * 1.15 + coreRadius * 6;
    const startY = randomRange(cfg.startYMinRatio, cfg.startYMaxRatio) * height;
    const dropY = randomRange(cfg.dropYMinRatio, cfg.dropYMaxRatio) * height;
    const headEndY = Math.min(height * 0.88, startY + dropY);
    const slopeY = (headEndY - startY) / Math.max(1, width - startX);
    const endY = startY + slopeY * (endX - startX);

    const dx = endX - startX;
    const dy = endY - startY;
    const dist = Math.hypot(dx, dy) || 1;

    comets.push({
      x: startX,
      y: startY,
      startX,
      startY,
      endX,
      endY,
      dirX: dx / dist,
      dirY: dy / dist,
      coreRadius,
      tailLength,
      ageSec: 0,
      durationSec,
      peakAlpha: cfg.peakAlpha,
      curveSign: Math.random() < 0.5 ? -1 : 1,
      spawnAccum: 0
    });
  }

  function emitCometParticles(comet, dtSec) {
    const cfg = STARFIELD_CONFIG.comet;
    if (comet.x < -comet.coreRadius * 2 || comet.x > width + comet.coreRadius * 2) return;

    comet.spawnAccum += cfg.particleRate * dtSec;
    const count = Math.floor(comet.spawnAccum);
    if (count <= 0) return;
    comet.spawnAccum -= count;

    const nx = -comet.dirY;
    const ny = comet.dirX;

    for (let i = 0; i < count; i += 1) {
      if (particles.length >= cfg.maxParticles) {
        particles.shift();
      }
      const backOffset = randomRange(0, comet.coreRadius * 2.2);
      const sideOffset = randomRange(-comet.coreRadius * 1.15, comet.coreRadius * 1.15);
      const backSpeed = randomRange(25, 115);
      const sideSpeed = randomRange(-36, 36);

      particles.push({
        x: comet.x - comet.dirX * backOffset + nx * sideOffset,
        y: comet.y - comet.dirY * backOffset + ny * sideOffset,
        vx: -comet.dirX * backSpeed + nx * sideSpeed,
        vy: -comet.dirY * backSpeed + ny * sideSpeed,
        r: randomRange(0.7, 2.4) * (comet.coreRadius / 14),
        ageSec: 0,
        lifeSec: randomRange(0.45, 1.15),
        alpha: randomRange(0.45, 0.9),
        isCyan: Math.random() > 0.35
      });
    }
  }

  function getMeteorAlpha(progress, peakAlpha) {
    if (progress < 0.14) {
      return peakAlpha * (progress / 0.14);
    }
    if (progress > 0.55) {
      const t = (progress - 0.55) / 0.45;
      return peakAlpha * (1 - t * t);
    }
    return peakAlpha;
  }

  function drawStars(dtScale) {
    const frameApprox = elapsedMs / (1000 / 60);
    for (const s of stars) {
      if (!reduced) {
        s.y -= s.drift * dtScale;
        if (s.y < -2) {
          s.y = height + 2;
          s.x = Math.random() * width;
        }
      }
      const twinkle = reduced ? 1 : 0.65 + 0.35 * Math.sin(frameApprox * s.speed + s.phase);
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${s.tint}, ${(s.a * twinkle).toFixed(3)})`;
      ctx.fill();
    }
  }

  function updateAndDrawMeteors(dtSec) {
    if (!meteors.length) return;

    const prevCap = ctx.lineCap;
    ctx.lineCap = 'round';

    const alive = [];
    for (const m of meteors) {
      m.ageSec += dtSec;
      m.x += m.vx * dtSec;
      m.y += m.vy * dtSec;

      const progress = m.ageSec / m.lifeSec;
      const outOfBounds =
        m.x < -m.length * 1.5 ||
        m.x > width + m.length * 1.5 ||
        m.y > height + m.length * 1.5;

      if (progress >= 1 || outOfBounds) continue;

      const alpha = getMeteorAlpha(progress, m.peakAlpha);
      const speedMag = Math.hypot(m.vx, m.vy) || 1;
      const dirX = m.vx / speedMag;
      const dirY = m.vy / speedMag;
      const currentLen = m.length * Math.min(1, progress * 3.6);
      const tailX = m.x - dirX * currentLen;
      const tailY = m.y - dirY * currentLen;

      const tailGrad = ctx.createLinearGradient(m.x, m.y, tailX, tailY);
      tailGrad.addColorStop(0, `rgba(240, 249, 255, ${alpha.toFixed(3)})`);
      tailGrad.addColorStop(0.28, `rgba(125, 211, 252, ${(alpha * 0.68).toFixed(3)})`);
      tailGrad.addColorStop(0.65, `rgba(56, 189, 248, ${(alpha * 0.24).toFixed(3)})`);
      tailGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');

      ctx.beginPath();
      ctx.moveTo(m.x, m.y);
      ctx.lineTo(tailX, tailY);
      ctx.strokeStyle = tailGrad;
      ctx.lineWidth = m.lineWidth;
      ctx.stroke();

      const glowRadius = m.lineWidth * 4.5;
      const headGrad = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, glowRadius);
      headGrad.addColorStop(0, `rgba(240, 249, 255, ${Math.min(1, alpha * 1.05).toFixed(3)})`);
      headGrad.addColorStop(0.35, `rgba(56, 189, 248, ${(alpha * 0.5).toFixed(3)})`);
      headGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');

      ctx.beginPath();
      ctx.arc(m.x, m.y, glowRadius, 0, Math.PI * 2);
      ctx.fillStyle = headGrad;
      ctx.fill();

      alive.push(m);
    }

    ctx.lineCap = prevCap;
    meteors = alive;
  }

  function drawCometBody(c) {
    const { x, y, dirX, dirY, coreRadius, tailLength, peakAlpha, curveSign } = c;
    const nx = -dirY;
    const ny = dirX;
    const a = peakAlpha;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // 1. 넓은 먼지 꼬리 (부드럽게 퍼지며 곡선을 그리는 푸른 베일)
    const dustLen = tailLength;
    const dustTailX = x - dirX * dustLen + nx * (coreRadius * 2.2 * curveSign);
    const dustTailY = y - dirY * dustLen + ny * (coreRadius * 2.2 * curveSign);
    const dustMidX = x - dirX * (dustLen * 0.45) + nx * (coreRadius * 0.7 * curveSign);
    const dustMidY = y - dirY * (dustLen * 0.45) + ny * (coreRadius * 0.7 * curveSign);
    const dustHalfStart = coreRadius * 1.25;
    const dustHalfEnd = coreRadius * 4.4;

    const dustGrad = ctx.createLinearGradient(x, y, dustTailX, dustTailY);
    dustGrad.addColorStop(0, `rgba(224, 242, 254, ${(a * 0.34).toFixed(3)})`);
    dustGrad.addColorStop(0.28, `rgba(96, 165, 250, ${(a * 0.22).toFixed(3)})`);
    dustGrad.addColorStop(0.68, `rgba(37, 99, 235, ${(a * 0.08).toFixed(3)})`);
    dustGrad.addColorStop(1, 'rgba(37, 99, 235, 0)');

    ctx.beginPath();
    ctx.moveTo(x + nx * dustHalfStart, y + ny * dustHalfStart);
    ctx.quadraticCurveTo(
      dustMidX + nx * (dustHalfEnd * 0.52),
      dustMidY + ny * (dustHalfEnd * 0.52),
      dustTailX + nx * dustHalfEnd,
      dustTailY + ny * dustHalfEnd
    );
    ctx.lineTo(dustTailX - nx * dustHalfEnd, dustTailY - ny * dustHalfEnd);
    ctx.quadraticCurveTo(
      dustMidX - nx * (dustHalfEnd * 0.52),
      dustMidY - ny * (dustHalfEnd * 0.52),
      x - nx * dustHalfStart,
      y - ny * dustHalfStart
    );
    ctx.closePath();
    ctx.fillStyle = dustGrad;
    ctx.fill();

    // 2. 직선으로 길게 뻗는 이온(플라즈마) 꼬리
    const ionLen = tailLength * 1.12;
    const ionTailX = x - dirX * ionLen;
    const ionTailY = y - dirY * ionLen;
    const ionHalfStart = coreRadius * 0.92;

    const ionGrad = ctx.createLinearGradient(x, y, ionTailX, ionTailY);
    ionGrad.addColorStop(0, `rgba(240, 249, 255, ${(a * 0.72).toFixed(3)})`);
    ionGrad.addColorStop(0.24, `rgba(125, 211, 252, ${(a * 0.44).toFixed(3)})`);
    ionGrad.addColorStop(0.62, `rgba(56, 189, 248, ${(a * 0.16).toFixed(3)})`);
    ionGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');

    ctx.beginPath();
    ctx.moveTo(x + nx * ionHalfStart, y + ny * ionHalfStart);
    ctx.lineTo(ionTailX, ionTailY);
    ctx.lineTo(x - nx * ionHalfStart, y - ny * ionHalfStart);
    ctx.closePath();
    ctx.fillStyle = ionGrad;
    ctx.fill();

    // 3. 중심부 선명한 코어 스트릭
    const coreTailX = x - dirX * (tailLength * 0.52);
    const coreTailY = y - dirY * (tailLength * 0.52);
    const streakGrad = ctx.createLinearGradient(x, y, coreTailX, coreTailY);
    streakGrad.addColorStop(0, `rgba(255, 255, 255, ${(a * 0.85).toFixed(3)})`);
    streakGrad.addColorStop(0.45, `rgba(186, 230, 253, ${(a * 0.40).toFixed(3)})`);
    streakGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(coreTailX, coreTailY);
    ctx.strokeStyle = streakGrad;
    ctx.lineWidth = Math.max(2, coreRadius * 0.34);
    ctx.lineCap = 'round';
    ctx.stroke();

    // 4. 거대 대기광 헤일로
    const haloRadius = coreRadius * 7.2;
    const haloGrad = ctx.createRadialGradient(x, y, 0, x, y, haloRadius);
    haloGrad.addColorStop(0, `rgba(186, 230, 253, ${(a * 0.36).toFixed(3)})`);
    haloGrad.addColorStop(0.32, `rgba(56, 189, 248, ${(a * 0.16).toFixed(3)})`);
    haloGrad.addColorStop(0.68, `rgba(37, 99, 235, ${(a * 0.05).toFixed(3)})`);
    haloGrad.addColorStop(1, 'rgba(37, 99, 235, 0)');

    ctx.beginPath();
    ctx.arc(x, y, haloRadius, 0, Math.PI * 2);
    ctx.fillStyle = haloGrad;
    ctx.fill();

    // 5. 코마(머리 주변 가스 빛무리)
    const comaRadius = coreRadius * 2.7;
    const comaGrad = ctx.createRadialGradient(x, y, 0, x, y, comaRadius);
    comaGrad.addColorStop(0, `rgba(255, 255, 255, ${(a * 0.94).toFixed(3)})`);
    comaGrad.addColorStop(0.38, `rgba(186, 230, 253, ${(a * 0.62).toFixed(3)})`);
    comaGrad.addColorStop(0.72, `rgba(56, 189, 248, ${(a * 0.22).toFixed(3)})`);
    comaGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');

    ctx.beginPath();
    ctx.arc(x, y, comaRadius, 0, Math.PI * 2);
    ctx.fillStyle = comaGrad;
    ctx.fill();

    // 6. 단단한 중심 핵
    const nucleusGrad = ctx.createRadialGradient(x, y, 0, x, y, coreRadius * 1.25);
    nucleusGrad.addColorStop(0, `rgba(255, 255, 255, ${a.toFixed(3)})`);
    nucleusGrad.addColorStop(0.65, `rgba(240, 249, 255, ${(a * 0.92).toFixed(3)})`);
    nucleusGrad.addColorStop(1, 'rgba(186, 230, 253, 0)');

    ctx.beginPath();
    ctx.arc(x, y, coreRadius * 1.25, 0, Math.PI * 2);
    ctx.fillStyle = nucleusGrad;
    ctx.fill();

    // 7. 은은한 십자 광채(회절 스파이크)
    const spikeLen = coreRadius * 3.9;
    ctx.strokeStyle = `rgba(224, 242, 254, ${(a * 0.36).toFixed(3)})`;
    ctx.lineWidth = Math.max(1, coreRadius * 0.11);
    ctx.beginPath();
    ctx.moveTo(x - spikeLen, y);
    ctx.lineTo(x + spikeLen, y);
    ctx.moveTo(x, y - spikeLen * 0.72);
    ctx.lineTo(x, y + spikeLen * 0.72);
    ctx.stroke();

    ctx.restore();
  }

  function updateAndDrawComets(dtSec) {
    if (!comets.length) return;

    const alive = [];
    for (const c of comets) {
      c.ageSec += dtSec;
      const progress = c.ageSec / c.durationSec;
      if (progress >= 1) continue;

      c.x = c.startX + (c.endX - c.startX) * progress;
      c.y = c.startY + (c.endY - c.startY) * progress;

      emitCometParticles(c, dtSec);
      drawCometBody(c);
      alive.push(c);
    }
    comets = alive;
  }

  function updateAndDrawParticles(dtSec) {
    if (!particles.length) return;

    const alive = [];
    for (const p of particles) {
      p.ageSec += dtSec;
      if (p.ageSec >= p.lifeSec) continue;

      p.x += p.vx * dtSec;
      p.y += p.vy * dtSec;
      p.vx *= 0.985;
      p.vy *= 0.985;

      const t = 1 - p.ageSec / p.lifeSec;
      const alpha = p.alpha * t * t;
      const radius = Math.max(0.35, p.r * (0.45 + 0.55 * t));

      ctx.beginPath();
      ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
      ctx.fillStyle = p.isCyan
        ? `rgba(125, 211, 252, ${alpha.toFixed(3)})`
        : `rgba(240, 249, 255, ${alpha.toFixed(3)})`;
      ctx.fill();

      alive.push(p);
    }
    particles = alive;
  }

  function renderStatic() {
    ctx.clearRect(0, 0, width, height);
    drawStars(0);
  }

  function tick() {
    const now = performance.now();
    if (!lastTime) lastTime = now;

    // 탭 전환 직후 큰 시간 점프로 별·유성·혜성이 순간이동하는 현상 방지
    const dtMs = Math.min(Math.max(now - lastTime, 0), 64);
    lastTime = now;
    elapsedMs += dtMs;

    const dtSec = dtMs / 1000;
    const dtScale = dtMs / (1000 / 60);

    if (STARFIELD_CONFIG.autoEnabled && now >= nextAutoAt) {
      spawnMeteor();
      scheduleNextAuto(now);
    }

    ctx.clearRect(0, 0, width, height);
    drawStars(dtScale);
    updateAndDrawMeteors(dtSec);
    updateAndDrawParticles(dtSec);
    updateAndDrawComets(dtSec);

    rafId = requestAnimationFrame(tick);
  }

  function startLoop() {
    if (reduced || rafId !== null) return;
    lastTime = performance.now();
    scheduleNextAuto(lastTime);
    rafId = requestAnimationFrame(tick);
  }

  function stopLoop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function handleDblClick(e) {
    if (reduced || !STARFIELD_CONFIG.dblClickEnabled) return;
    const target = e.target;
    if (!target || typeof target.closest !== 'function') return;
    if (target.closest(DBLCLICK_BLOCKED_SELECTOR)) return;

    spawnComet();
  }

  resize();
  window.addEventListener('resize', () => {
    resize();
    if (reduced) renderStatic();
  }, { passive: true });

  document.addEventListener('dblclick', handleDblClick);
  document.addEventListener('visibilitychange', () => {
    if (reduced) return;
    if (document.hidden) {
      stopLoop();
    } else {
      startLoop();
    }
  });

  if (reduced) {
    renderStatic();
  } else {
    startLoop();
  }
}

window.initStarfield = initStarfield;