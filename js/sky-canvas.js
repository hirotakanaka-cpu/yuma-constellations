/**
 * ゆうまの ほしぞら たんけん — インタラクティブ星空 & 星つなぎキャンバスエンジン
 */
(function () {
  'use strict';

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function edgeKey(a, b) {
    return a < b ? a + '|' + b : b + '|' + a;
  }

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function hexToRgba(hex, alpha) {
    const clean = (hex || '#ffffff').replace('#', '');
    const full = clean.length === 3
      ? clean[0] + clean[0] + clean[1] + clean[1] + clean[2] + clean[2]
      : clean;
    const num = parseInt(full, 16);
    const r = (num >> 16) & 255;
    const g = (num >> 8) & 255;
    const b = num & 255;
    return 'rgba(' + r + ',' + g + ',' + b + ',' + alpha + ')';
  }

  function createBgStars(count) {
    const palette = ['#ffffff', '#dbeafe', '#fef9c3', '#e0f2fe', '#ffedd5', '#f1f5f9'];
    const arr = [];
    for (let i = 0; i < count; i++) {
      arr.push({
        x: Math.random(),
        y: Math.random() * 0.92,
        r: Math.random() < 0.14 ? 1.8 + Math.random() * 1.1 : 0.65 + Math.random() * 1.05,
        alpha: 0.35 + Math.random() * 0.6,
        twinkleSpeed: 0.8 + Math.random() * 2.2,
        twinklePhase: Math.random() * Math.PI * 2,
        color: palette[Math.floor(Math.random() * palette.length)]
      });
    }
    return arr;
  }

  function createMilkyWayDust(count) {
    const arr = [];
    for (let i = 0; i < count; i++) {
      const t = Math.random();
      const spread = (Math.random() + Math.random() - 1) * 0.14;
      const x = clamp(0.10 + t * 0.82 + spread * 0.65, 0, 1);
      const y = clamp(0.05 + t * 0.78 - spread * 0.55, 0, 0.90);
      arr.push({
        x: x,
        y: y,
        r: 0.5 + Math.random() * 1.1,
        alpha: 0.08 + Math.random() * 0.24
      });
    }
    return arr;
  }

  function SkyCanvas(canvas, callbacks) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.cb = callbacks || {};

    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.mode = 'overview'; // 'overview' | 'connect'
    this.seasonId = 'winter';
    this.completedSet = new Set();
    this.options = {
      showLines: true,
      showIllustrations: true,
      showStarNames: true
    };

    // Connect mode state
    this.activeConstellation = null;
    this.connectedKeys = new Set();
    this.edgePopTimes = new Map();
    this.selectedStarId = null;
    this.hoveredStarId = null;
    this.hoveredConstId = null;
    this.isDragging = false;
    this.pointer = { x: 0, y: 0, down: false, id: null };
    this.lastTapStarId = null;
    this.completeTriggered = false;
    this.completeAnimStart = 0;
    this.completeTimerId = null;

    // Transitions
    this.modeTransition = 0; // 0 = overview, 1 = connect
    this.connectEnterTime = 0;

    // Feedback
    this.particles = [];
    this.wrongFlash = null; // { ax, ay, bx, by, start }
    this.hintState = null;  // { edge: [a,b], start, duration }
    this.spotlight = null;  // { constId, starId, start }
    this.floatingHint = null; // { text, x, y, start }

    // Ambient sky
    this.bgStars = createBgStars(230);
    this.dustStars = createMilkyWayDust(160);
    this.shootingStars = [];
    this.nextShootingAt = performance.now() + 3500 + Math.random() * 5500;

    this.rafId = null;
    this.time = 0;
    this.lastFrame = performance.now();

    this._onResize = this.resize.bind(this);
    this._onPointerDown = this.handlePointerDown.bind(this);
    this._onPointerMove = this.handlePointerMove.bind(this);
    this._onPointerUp = this.handlePointerUp.bind(this);
    this._onPointerCancel = this.handlePointerUp.bind(this);
    this._loop = this.loop.bind(this);

    window.addEventListener('resize', this._onResize);
    canvas.addEventListener('pointerdown', this._onPointerDown);
    window.addEventListener('pointermove', this._onPointerMove);
    window.addEventListener('pointerup', this._onPointerUp);
    window.addEventListener('pointercancel', this._onPointerCancel);

    this.resize();
    this.rafId = requestAnimationFrame(this._loop);
  }

  SkyCanvas.prototype.destroy = function () {
    if (this.rafId) cancelAnimationFrame(this.rafId);
    if (this.completeTimerId) clearTimeout(this.completeTimerId);
    window.removeEventListener('resize', this._onResize);
    this.canvas.removeEventListener('pointerdown', this._onPointerDown);
    window.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('pointerup', this._onPointerUp);
    window.removeEventListener('pointercancel', this._onPointerCancel);
  };

  SkyCanvas.prototype.resize = function () {
    const rect = this.canvas.getBoundingClientRect();
    this.width = Math.max(320, rect.width || window.innerWidth);
    this.height = Math.max(360, rect.height || window.innerHeight);
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  };

  SkyCanvas.prototype.setSeason = function (seasonId) {
    this.seasonId = seasonId;
    this.hoveredConstId = null;
  };

  SkyCanvas.prototype.setCompleted = function (completedIds) {
    this.completedSet = new Set(completedIds || []);
  };

  SkyCanvas.prototype.setOptions = function (opts) {
    this.options = Object.assign({}, this.options, opts || {});
  };

  SkyCanvas.prototype.getSafeArea = function (isConnect) {
    const narrow = this.width < 680;
    const top = isConnect ? (narrow ? 116 : 112) : (narrow ? 104 : 84);
    const bottom = isConnect ? (narrow ? 72 : 64) : (narrow ? 118 : 110);
    const side = narrow ? 18 : 44;
    return {
      left: side,
      top: top,
      right: this.width - side,
      bottom: this.height - bottom,
      width: Math.max(200, this.width - side * 2),
      height: Math.max(200, this.height - top - bottom)
    };
  };

  SkyCanvas.prototype.getOverviewBox = function (c) {
    const safe = this.getSafeArea(false);
    const cx = safe.left + c.skyPos.x * safe.width;
    const cy = safe.top + c.skyPos.y * safe.height;
    const base = Math.min(safe.width * 0.27, safe.height * 0.44);
    const size = clamp(base * (c.skyPos.scale || 1), 108, 250);
    return { x: cx - size / 2, y: cy - size / 2, w: size, h: size, cx: cx, cy: cy, size: size };
  };

  SkyCanvas.prototype.getConnectBox = function () {
    const safe = this.getSafeArea(true);
    const size = clamp(Math.min(safe.width * 0.88, safe.height * 0.90), 230, 560);
    const cx = safe.left + safe.width / 2;
    const cy = safe.top + safe.height / 2;
    return { x: cx - size / 2, y: cy - size / 2, w: size, h: size, cx: cx, cy: cy, size: size };
  };

  SkyCanvas.prototype.starToScreen = function (star, box) {
    return {
      x: box.x + star.x * box.w,
      y: box.y + star.y * box.h
    };
  };

  SkyCanvas.prototype.enterOverview = function () {
    if (this.completeTimerId) {
      clearTimeout(this.completeTimerId);
      this.completeTimerId = null;
    }
    this.mode = 'overview';
    this.selectedStarId = null;
    this.hoveredStarId = null;
    this.isDragging = false;
    this.hintState = null;
    this.wrongFlash = null;
    this.floatingHint = null;
    this.canvas.style.cursor = 'default';
  };

  SkyCanvas.prototype.startConnect = function (constellationId, alreadySolvedView) {
    const c = window.HoshizoraData.getById(constellationId);
    if (!c) return false;
    if (this.completeTimerId) {
      clearTimeout(this.completeTimerId);
      this.completeTimerId = null;
    }
    this.seasonId = c.season;
    this.activeConstellation = c;
    this.mode = 'connect';
    this.connectEnterTime = performance.now();
    this.connectedKeys = new Set();
    this.edgePopTimes = new Map();
    this.selectedStarId = null;
    this.hoveredStarId = null;
    this.lastTapStarId = null;
    this.isDragging = false;
    this.hintState = null;
    this.wrongFlash = null;
    this.floatingHint = null;
    this.completeTriggered = Boolean(alreadySolvedView);
    this.completeAnimStart = alreadySolvedView ? performance.now() - 800 : 0;

    if (alreadySolvedView) {
      const now = performance.now();
      c.edges.forEach(function (e) {
        const k = edgeKey(e[0], e[1]);
        this.connectedKeys.add(k);
        this.edgePopTimes.set(k, now - 800);
      }, this);
    }

    if (this.cb.onProgressChange) {
      this.cb.onProgressChange(this.connectedKeys.size, c.edges.length, c);
    }
    return true;
  };

  SkyCanvas.prototype.triggerHint = function () {
    if (this.mode !== 'connect' || !this.activeConstellation || this.completeTriggered) return false;
    const c = this.activeConstellation;
    const remaining = c.edges.filter(function (e) {
      return !this.connectedKeys.has(edgeKey(e[0], e[1]));
    }, this);
    if (!remaining.length) return false;

    // 選択中の星につながっている辺があればそれを優先
    let target = remaining[0];
    if (this.selectedStarId) {
      const linked = remaining.find(function (e) {
        return e[0] === this.selectedStarId || e[1] === this.selectedStarId;
      }, this);
      if (linked) target = linked;
    }

    this.hintState = {
      edge: target,
      start: performance.now(),
      duration: 3600
    };
    this.selectedStarId = target[0];
    if (window.HoshizoraAudio) {
      window.HoshizoraAudio.playStarSelect();
    }
    return true;
  };

  SkyCanvas.prototype.spotlightStar = function (constId, starId) {
    this.spotlight = {
      constId: constId,
      starId: starId,
      start: performance.now()
    };
    const c = window.HoshizoraData.getById(constId);
    if (!c) return;
    const s = c.stars.find(function (st) { return st.id === starId; });
    if (!s) return;
    const box = this.mode === 'connect' && this.activeConstellation && this.activeConstellation.id === constId
      ? this.getConnectBox()
      : this.getOverviewBox(c);
    const pt = this.starToScreen(s, box);
    this.spawnBurst(pt.x, pt.y, 16, s.color || '#fde047', 110);
  };

  SkyCanvas.prototype.spawnBurst = function (x, y, count, color, speed) {
    const spd = speed || 120;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const v = spd * (0.35 + Math.random() * 0.85);
      this.particles.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * v,
        vy: Math.sin(angle) * v,
        r: 1.8 + Math.random() * 2.8,
        life: 0,
        maxLife: 0.5 + Math.random() * 0.45,
        color: color || '#fde047'
      });
    }
  };

  SkyCanvas.prototype.spawnEdgeSparkles = function (ax, ay, bx, by, color) {
    const steps = 10;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = lerp(ax, bx, t);
      const y = lerp(ay, by, t);
      const angle = Math.random() * Math.PI * 2;
      const v = 22 + Math.random() * 68;
      this.particles.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * v,
        vy: Math.sin(angle) * v,
        r: 1.5 + Math.random() * 2.4,
        life: 0,
        maxLife: 0.48 + Math.random() * 0.35,
        color: i % 2 === 0 ? (color || '#fef08a') : '#7dd3fc'
      });
    }
  };

  SkyCanvas.prototype.spawnShootingStar = function () {
    const fromLeft = Math.random() < 0.65;
    const x = fromLeft ? Math.random() * 0.45 : 0.55 + Math.random() * 0.38;
    const y = 0.06 + Math.random() * 0.30;
    const angle = fromLeft ? (0.42 + Math.random() * 0.25) : (Math.PI - 0.42 - Math.random() * 0.25);
    const speed = 380 + Math.random() * 190;
    this.shootingStars.push({
      x: x * this.width,
      y: y * this.height,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 0,
      maxLife: 0.95 + Math.random() * 0.55,
      length: 90 + Math.random() * 75,
      caught: false
    });
  };

  SkyCanvas.prototype.getCanvasPoint = function (evt) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: evt.clientX - rect.left,
      y: evt.clientY - rect.top
    };
  };

  SkyCanvas.prototype.findStarAt = function (x, y, radius) {
    if (!this.activeConstellation) return null;
    const box = this.getConnectBox();
    let best = null;
    let bestDist = radius;
    const stars = this.activeConstellation.stars;
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      const pt = this.starToScreen(s, box);
      const d = Math.hypot(x - pt.x, y - pt.y);
      if (d <= bestDist) {
        bestDist = d;
        best = s;
      }
    }
    return best;
  };

  SkyCanvas.prototype.findConstellationAt = function (x, y) {
    const list = window.HoshizoraData.getBySeason(this.seasonId);
    let best = null;
    let bestScore = Infinity;
    for (let i = 0; i < list.length; i++) {
      const c = list[i];
      const box = this.getOverviewBox(c);
      const d = Math.hypot(x - box.cx, y - box.cy);
      const hitRadius = box.size * 0.58;
      if (d <= hitRadius && d < bestScore) {
        bestScore = d;
        best = c;
      }
    }
    return best;
  };

  SkyCanvas.prototype.checkShootingStarHit = function (x, y) {
    for (let i = 0; i < this.shootingStars.length; i++) {
      const st = this.shootingStars[i];
      if (st.caught) continue;
      const d = Math.hypot(x - st.x, y - st.y);
      if (d < 46) {
        st.caught = true;
        this.spawnBurst(st.x, st.y, 26, '#fef08a', 170);
        if (window.HoshizoraAudio) {
          window.HoshizoraAudio.playShootingStar();
        }
        if (this.cb.onShootingStar) {
          this.cb.onShootingStar();
        }
        return true;
      }
    }
    return false;
  };

  SkyCanvas.prototype.isValidUnconnectedEdge = function (aId, bId) {
    if (!this.activeConstellation || aId === bId) return false;
    const key = edgeKey(aId, bId);
    if (this.connectedKeys.has(key)) return false;
    return this.activeConstellation.edges.some(function (e) {
      return edgeKey(e[0], e[1]) === key;
    });
  };

  SkyCanvas.prototype.isValidEdge = function (aId, bId) {
    if (!this.activeConstellation || aId === bId) return false;
    const key = edgeKey(aId, bId);
    return this.activeConstellation.edges.some(function (e) {
      return edgeKey(e[0], e[1]) === key;
    });
  };

  SkyCanvas.prototype.tryConnectStars = function (aId, bId, viaDrag) {
    if (!this.activeConstellation || this.completeTriggered) return false;
    const c = this.activeConstellation;
    const key = edgeKey(aId, bId);
    const box = this.getConnectBox();
    const starA = c.stars.find(function (s) { return s.id === aId; });
    const starB = c.stars.find(function (s) { return s.id === bId; });
    if (!starA || !starB) return false;
    const pA = this.starToScreen(starA, box);
    const pB = this.starToScreen(starB, box);

    if (this.isValidUnconnectedEdge(aId, bId)) {
      this.connectedKeys.add(key);
      this.edgePopTimes.set(key, performance.now());
      if (this.hintState && edgeKey(this.hintState.edge[0], this.hintState.edge[1]) === key) {
        this.hintState = null;
      }
      this.spawnEdgeSparkles(pA.x, pA.y, pB.x, pB.y, '#fef08a');
      this.spawnBurst(pB.x, pB.y, 14, starB.color || '#fef08a', 105);

      if (window.HoshizoraAudio) {
        window.HoshizoraAudio.playLineConnect(this.connectedKeys.size - 1);
      }

      if (this.cb.onProgressChange) {
        this.cb.onProgressChange(this.connectedKeys.size, c.edges.length, c);
      }

      // ぜんぶ つながった？
      if (this.connectedKeys.size >= c.edges.length) {
        this.finishConstellation();
      }
      return true;
    }

    // すでに接続済みの線なら静かにアンカーを移動するだけ
    if (this.isValidEdge(aId, bId)) {
      return false;
    }

    // ドラッグ中は通りすがりの誤判定を防ぐためタップ時のみやさしいフィードバック
    if (!viaDrag) {
      this.wrongFlash = {
        ax: pA.x, ay: pA.y,
        bx: pB.x, by: pB.y,
        start: performance.now()
      };
      this.floatingHint = {
        text: 'ちかくの ひかる星と つないでみよう！',
        x: (pA.x + pB.x) / 2,
        y: Math.min(pA.y, pB.y) - 24,
        start: performance.now()
      };
      if (window.HoshizoraAudio) {
        window.HoshizoraAudio.playWrongLine();
      }
    }
    return false;
  };

  SkyCanvas.prototype.finishConstellation = function () {
    const self = this;
    const c = this.activeConstellation;
    if (!c || this.completeTriggered) return;

    this.completeTriggered = true;
    this.completeAnimStart = performance.now();
    this.selectedStarId = null;
    this.isDragging = false;
    this.hintState = null;

    const box = this.getConnectBox();
    c.stars.forEach(function (s) {
      const pt = self.starToScreen(s, box);
      self.spawnBurst(pt.x, pt.y, 14, s.color || '#fef08a', 150);
    });
    c.edges.forEach(function (e) {
      const sa = c.stars.find(function (s) { return s.id === e[0]; });
      const sb = c.stars.find(function (s) { return s.id === e[1]; });
      if (sa && sb) {
        const pa = self.starToScreen(sa, box);
        const pb = self.starToScreen(sb, box);
        self.spawnEdgeSparkles(pa.x, pa.y, pb.x, pb.y, '#7dd3fc');
      }
    });

    if (window.HoshizoraAudio) {
      window.HoshizoraAudio.playConstellationComplete();
    }

    this.completeTimerId = setTimeout(function () {
      self.completeTimerId = null;
      if (self.cb.onConstellationComplete) {
        self.cb.onConstellationComplete(c.id);
      }
    }, 1150);
  };

  SkyCanvas.prototype.handlePointerDown = function (evt) {
    if (window.HoshizoraAudio) {
      window.HoshizoraAudio.unlock();
    }
    const pt = this.getCanvasPoint(evt);
    this.pointer.x = pt.x;
    this.pointer.y = pt.y;
    this.pointer.down = true;
    this.pointer.id = evt.pointerId;

    // ながれぼしタップ判定
    if (this.checkShootingStarHit(pt.x, pt.y)) {
      return;
    }

    if (this.mode === 'overview') {
      const hit = this.findConstellationAt(pt.x, pt.y);
      if (hit && this.cb.onSelectConstellation) {
        if (window.HoshizoraAudio) window.HoshizoraAudio.playStarSelect();
        this.cb.onSelectConstellation(hit.id);
      }
      return;
    }

    // Connect mode
    if (this.completeTriggered) return;

    const snapRadius = this.width < 640 ? 40 : 36;
    const star = this.findStarAt(pt.x, pt.y, snapRadius);
    if (!star) {
      this.selectedStarId = null;
      this.isDragging = false;
      return;
    }

    // タップ-トゥ-タップで別星とつなげる場合
    if (this.selectedStarId && this.selectedStarId !== star.id) {
      const didConnect = this.tryConnectStars(this.selectedStarId, star.id, false);
      if (didConnect) {
        this.selectedStarId = star.id;
        this.isDragging = true;
        return;
      }
      // つながらなかったら新しい星を選択してドラッグ開始
      this.selectedStarId = star.id;
      this.isDragging = true;
      return;
    }

    this.selectedStarId = star.id;
    this.isDragging = true;
    if (window.HoshizoraAudio) {
      window.HoshizoraAudio.playStarSelect();
    }
    const box = this.getConnectBox();
    const spt = this.starToScreen(star, box);
    this.spawnBurst(spt.x, spt.y, 7, star.color || '#fef08a', 60);
  };

  SkyCanvas.prototype.handlePointerMove = function (evt) {
    const pt = this.getCanvasPoint(evt);
    this.pointer.x = pt.x;
    this.pointer.y = pt.y;

    if (this.mode === 'overview') {
      const hit = this.findConstellationAt(pt.x, pt.y);
      const nextId = hit ? hit.id : null;
      if (nextId !== this.hoveredConstId) {
        this.hoveredConstId = nextId;
        if (nextId && window.HoshizoraAudio) {
          window.HoshizoraAudio.playStarHover();
        }
      }
      this.canvas.style.cursor = nextId ? 'pointer' : 'default';
      return;
    }

    // Connect mode
    const hoverRadius = this.width < 640 ? 38 : 34;
    const star = this.findStarAt(pt.x, pt.y, hoverRadius);
    const nextStarId = star ? star.id : null;
    if (nextStarId !== this.hoveredStarId) {
      this.hoveredStarId = nextStarId;
      if (nextStarId && !this.completeTriggered && window.HoshizoraAudio) {
        window.HoshizoraAudio.playStarHover();
      }
    }
    this.canvas.style.cursor = (!this.completeTriggered && nextStarId) ? 'pointer' : 'default';

    // ドラッグ＆連続なぞり判定（磁石スナップ）
    if (this.isDragging && this.selectedStarId && !this.completeTriggered) {
      const magnetRadius = this.width < 640 ? 36 : 32;
      const target = this.findStarAt(pt.x, pt.y, magnetRadius);
      if (target && target.id !== this.selectedStarId) {
        if (this.isValidUnconnectedEdge(this.selectedStarId, target.id)) {
          this.tryConnectStars(this.selectedStarId, target.id, true);
          this.selectedStarId = target.id;
        }
      }
    }
  };

  SkyCanvas.prototype.handlePointerUp = function () {
    this.pointer.down = false;
    this.isDragging = false;
  };

  SkyCanvas.prototype.loop = function (now) {
    const dt = clamp((now - this.lastFrame) / 1000, 0.001, 0.05);
    this.lastFrame = now;
    this.time = now / 1000;

    // モード遷移のなめらか補間
    const targetT = this.mode === 'connect' ? 1 : 0;
    this.modeTransition += (targetT - this.modeTransition) * Math.min(1, dt * 8.5);

    // 流れ星スポーン
    if (now >= this.nextShootingAt) {
      this.spawnShootingStar();
      this.nextShootingAt = now + 5200 + Math.random() * 6800;
    }

    this.updateEffects(dt);
    this.render(now);
    this.rafId = requestAnimationFrame(this._loop);
  };

  SkyCanvas.prototype.updateEffects = function (dt) {
    // Particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.94;
      p.vy *= 0.94;
    }

    // Shooting stars
    for (let i = this.shootingStars.length - 1; i >= 0; i--) {
      const st = this.shootingStars[i];
      st.life += dt;
      if (st.life >= st.maxLife || st.caught) {
        this.shootingStars.splice(i, 1);
        continue;
      }
      st.x += st.vx * dt;
      st.y += st.vy * dt;
    }
  };

  SkyCanvas.prototype.render = function (now) {
    const ctx = this.ctx;
    const season = window.HoshizoraData.getSeason(this.seasonId);

    this.drawSkyBackground(ctx, season);
    this.drawMilkyWay(ctx);
    this.drawBackgroundStars(ctx);
    this.drawShootingStars(ctx);
    this.drawHorizon(ctx, season);

    if (this.modeTransition < 0.98) {
      ctx.save();
      ctx.globalAlpha = 1 - easeOutCubic(this.modeTransition);
      this.drawOverviewConstellations(ctx, now);
      ctx.restore();
    }

    if (this.modeTransition > 0.02 && this.activeConstellation) {
      ctx.save();
      ctx.globalAlpha = easeOutCubic(this.modeTransition);
      this.drawConnectConstellation(ctx, now);
      ctx.restore();
    }

    this.drawParticles(ctx);
    this.drawFloatingHint(ctx, now);
  };

  SkyCanvas.prototype.drawSkyBackground = function (ctx, season) {
    const grad = ctx.createLinearGradient(0, 0, 0, this.height);
    grad.addColorStop(0, season.skyTop || '#040a1e');
    grad.addColorStop(0.55, season.skyMid || '#0d224b');
    grad.addColorStop(1, season.skyBottom || '#1c3563');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.width, this.height);

    // 淡いオーロラ風の星空の深み
    const glow = ctx.createRadialGradient(
      this.width * 0.52, this.height * 0.35, 30,
      this.width * 0.52, this.height * 0.35, Math.max(this.width, this.height) * 0.65
    );
    glow.addColorStop(0, hexToRgba(season.accent || '#7dd3fc', 0.09));
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, this.width, this.height);
  };

  SkyCanvas.prototype.drawMilkyWay = function (ctx) {
    ctx.save();
    ctx.translate(this.width * 0.5, this.height * 0.44);
    ctx.rotate(-0.56);
    const mwGrad = ctx.createLinearGradient(0, -135, 0, 135);
    mwGrad.addColorStop(0, 'rgba(186, 230, 253, 0)');
    mwGrad.addColorStop(0.5, 'rgba(186, 230, 253, 0.085)');
    mwGrad.addColorStop(1, 'rgba(186, 230, 253, 0)');
    ctx.fillStyle = mwGrad;
    ctx.fillRect(-this.width, -135, this.width * 2, 270);
    ctx.restore();

    for (let i = 0; i < this.dustStars.length; i++) {
      const d = this.dustStars[i];
      ctx.fillStyle = 'rgba(224, 242, 254,' + d.alpha.toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(d.x * this.width, d.y * this.height, d.r, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  SkyCanvas.prototype.drawBackgroundStars = function (ctx) {
    for (let i = 0; i < this.bgStars.length; i++) {
      const s = this.bgStars[i];
      const twinkle = 0.62 + 0.38 * Math.sin(this.time * s.twinkleSpeed + s.twinklePhase);
      ctx.fillStyle = hexToRgba(s.color, s.alpha * twinkle);
      ctx.beginPath();
      ctx.arc(s.x * this.width, s.y * this.height, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  SkyCanvas.prototype.drawShootingStars = function (ctx) {
    for (let i = 0; i < this.shootingStars.length; i++) {
      const st = this.shootingStars[i];
      const progress = st.life / st.maxLife;
      const alpha = progress < 0.15 ? progress / 0.15 : Math.max(0, 1 - (progress - 0.15) / 0.85);
      const speed = Math.hypot(st.vx, st.vy);
      const tx = st.x - (st.vx / speed) * st.length;
      const ty = st.y - (st.vy / speed) * st.length;

      const grad = ctx.createLinearGradient(tx, ty, st.x, st.y);
      grad.addColorStop(0, 'rgba(255,255,255,0)');
      grad.addColorStop(0.7, 'rgba(254, 240, 138,' + (alpha * 0.6).toFixed(3) + ')');
      grad.addColorStop(1, 'rgba(255,255,255,' + alpha.toFixed(3) + ')');

      ctx.strokeStyle = grad;
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(st.x, st.y);
      ctx.stroke();

      ctx.fillStyle = 'rgba(255, 255, 240,' + alpha.toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(st.x, st.y, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  SkyCanvas.prototype.drawHorizon = function (ctx, season) {
    const baseY = this.height - 46;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, this.height);
    ctx.lineTo(0, baseY + 12);
    ctx.quadraticCurveTo(this.width * 0.18, baseY - 14, this.width * 0.36, baseY + 6);
    ctx.quadraticCurveTo(this.width * 0.56, baseY + 22, this.width * 0.74, baseY - 10);
    ctx.quadraticCurveTo(this.width * 0.90, baseY - 22, this.width, baseY + 8);
    ctx.lineTo(this.width, this.height);
    ctx.closePath();
    ctx.fillStyle = season.horizon || '#09152b';
    ctx.fill();

    // 方位ラベル（overview モードのみ控えめに）
    if (this.modeTransition < 0.7) {
      ctx.globalAlpha = (1 - this.modeTransition) * 0.48;
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '700 12px "Zen Maru Gothic", "Hiragino Maru Gothic ProN", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('東（ひがし）', this.width * 0.14, this.height - 10);
      ctx.fillText('南（みなみ）', this.width * 0.50, this.height - 10);
      ctx.fillText('西（にし）', this.width * 0.86, this.height - 10);
    }
    ctx.restore();
  };

  SkyCanvas.prototype.drawIllustration = function (ctx, c, box, alpha, color) {
    if (!c.illustration || !c.illustration.length || alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = color || '#7dd3fc';
    ctx.fillStyle = hexToRgba(color || '#7dd3fc', 0.14);
    ctx.lineWidth = Math.max(1.4, box.size * 0.009);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.shadowColor = color || '#7dd3fc';
    ctx.shadowBlur = 10;

    c.illustration.forEach(function (item) {
      ctx.beginPath();
      if (item.type === 'circle' || item.type === 'ellipse') {
        const cx = box.x + item.cx * box.w;
        const cy = box.y + item.cy * box.h;
        ctx.ellipse(cx, cy, item.rx * box.w, item.ry * box.h, item.rot || 0, 0, Math.PI * 2);
        ctx.stroke();
        if (item.type === 'ellipse') {
          ctx.fill();
        }
      } else if (item.points && item.points.length >= 2) {
        const pts = item.points;
        ctx.moveTo(box.x + pts[0][0] * box.w, box.y + pts[0][1] * box.h);
        for (let i = 1; i < pts.length; i++) {
          ctx.lineTo(box.x + pts[i][0] * box.w, box.y + pts[i][1] * box.h);
        }
        ctx.stroke();
      }
    });
    ctx.restore();
  };

  SkyCanvas.prototype.drawExtras = function (ctx, c, box, alpha) {
    if (!c.extras || !c.extras.length || alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    c.extras.forEach(function (ex) {
      const x = box.x + ex.x * box.w;
      const y = box.y + ex.y * box.h;
      if (ex.type === 'pleiades') {
        const offsets = [[0, 0], [-6, -4], [6, -2], [-3, 5], [4, 6], [9, 3]];
        offsets.forEach(function (o) {
          ctx.fillStyle = '#bae6fd';
          ctx.shadowColor = '#7dd3fc';
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(x + o[0], y + o[1], 1.8, 0, Math.PI * 2);
          ctx.fill();
        });
      } else if (ex.type === 'galaxy') {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(-0.45);
        const g = ctx.createRadialGradient(0, 0, 1, 0, 0, Math.max(14, box.size * 0.08));
        g.addColorStop(0, 'rgba(255, 244, 214, 0.72)');
        g.addColorStop(0.5, 'rgba(186, 230, 253, 0.30)');
        g.addColorStop(1, 'rgba(186, 230, 253, 0)');
        ctx.fillStyle = g;
        ctx.scale(1.6, 0.65);
        ctx.beginPath();
        ctx.arc(0, 0, Math.max(14, box.size * 0.08), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    });
    ctx.restore();
  };

  SkyCanvas.prototype.drawStarGlow = function (ctx, x, y, radius, color, pulse, isSelected) {
    // 外側のやわらかい光輪
    const glowR = radius * (isSelected ? 4.4 : 3.2) * (pulse || 1);
    const g = ctx.createRadialGradient(x, y, 0.5, x, y, glowR);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.28, hexToRgba(color, 0.85));
    g.addColorStop(0.6, hexToRgba(color, 0.25));
    g.addColorStop(1, hexToRgba(color, 0));

    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, glowR, 0, Math.PI * 2);
    ctx.fill();

    // 明るい星（1〜2等星）は十字きらめき
    if (radius >= 4.2) {
      ctx.save();
      ctx.strokeStyle = hexToRgba(color, 0.72);
      ctx.lineWidth = 1.4;
      const spike = radius * 2.5 * (pulse || 1);
      ctx.beginPath();
      ctx.moveTo(x - spike, y);
      ctx.lineTo(x + spike, y);
      ctx.moveTo(x, y - spike);
      ctx.lineTo(x, y + spike);
      ctx.stroke();
      ctx.restore();
    }

    // 中心コア
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x, y, radius * 0.76, 0, Math.PI * 2);
    ctx.fill();
  };

  SkyCanvas.prototype.drawAsterisms = function (ctx, list) {
    const asterisms = window.HoshizoraData.ASTERISMS || [];
    const byId = {};
    list.forEach(function (c) { byId[c.id] = c; });

    asterisms.forEach(function (ast) {
      if (ast.season !== this.seasonId) return;
      const pts = [];
      let allCompleted = true;
      for (let i = 0; i < ast.vertices.length; i++) {
        const v = ast.vertices[i];
        const c = byId[v.constellationId];
        if (!c) return;
        if (!this.completedSet.has(c.id)) allCompleted = false;
        const st = c.stars.find(function (s) { return s.id === v.starId; });
        if (!st) return;
        const box = this.getOverviewBox(c);
        pts.push(this.starToScreen(st, box));
      }
      if (pts.length < 2 || !allCompleted) return;

      ctx.save();
      ctx.strokeStyle = hexToRgba(ast.color || '#fde047', 0.42);
      ctx.lineWidth = 1.8;
      ctx.setLineDash([7, 7]);
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        ctx.lineTo(pts[i].x, pts[i].y);
      }
      if (ast.closed) ctx.closePath();
      ctx.stroke();
      ctx.setLineDash([]);

      // ラベルを重心に表示
      let cx = 0;
      let cy = 0;
      pts.forEach(function (p) { cx += p.x; cy += p.y; });
      cx /= pts.length;
      cy /= pts.length;
      ctx.fillStyle = hexToRgba(ast.color || '#fde047', 0.85);
      ctx.font = '700 12px "Zen Maru Gothic", "Hiragino Maru Gothic ProN", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('✨ ' + ast.namePlain, cx, cy + 4);
      ctx.restore();
    }, this);
  };

  SkyCanvas.prototype.drawOverviewConstellations = function (ctx, now) {
    const list = window.HoshizoraData.getBySeason(this.seasonId);
    this.drawAsterisms(ctx, list);

    list.forEach(function (c) {
      const box = this.getOverviewBox(c);
      const isDone = this.completedSet.has(c.id);
      const isHovered = this.hoveredConstId === c.id;

      // ターゲットリング（未完成 or ホバー時）
      if (!isDone || isHovered) {
        const pulse = 0.5 + 0.5 * Math.sin(this.time * 2.4 + box.cx * 0.02);
        ctx.save();
        ctx.strokeStyle = isDone
          ? 'rgba(125, 211, 252, 0.55)'
          : 'rgba(253, 224, 71,' + (0.20 + 0.22 * pulse).toFixed(3) + ')';
        ctx.lineWidth = isHovered ? 2.4 : 1.5;
        ctx.setLineDash(isDone ? [] : [6, 6]);
        ctx.beginPath();
        ctx.arc(box.cx, box.cy, box.size * (isHovered ? 0.56 : 0.50), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // イラスト（完成 & ON）
      if (isDone && this.options.showIllustrations) {
        this.drawIllustration(ctx, c, box, isHovered ? 0.65 : 0.42, '#7dd3fc');
      }

      // すばる / M31
      this.drawExtras(ctx, c, box, isDone ? 0.9 : 0.5);

      // 星座線（完成 & ON）
      if (isDone && this.options.showLines) {
        ctx.save();
        ctx.strokeStyle = isHovered ? '#fde047' : 'rgba(186, 230, 253, 0.85)';
        ctx.lineWidth = isHovered ? 2.6 : 1.9;
        ctx.shadowColor = isHovered ? '#fde047' : '#38bdf8';
        ctx.shadowBlur = isHovered ? 12 : 7;
        c.edges.forEach(function (e) {
          const sa = c.stars.find(function (s) { return s.id === e[0]; });
          const sb = c.stars.find(function (s) { return s.id === e[1]; });
          if (!sa || !sb) return;
          const pa = this.starToScreen(sa, box);
          const pb = this.starToScreen(sb, box);
          ctx.beginPath();
          ctx.moveTo(pa.x, pa.y);
          ctx.lineTo(pb.x, pb.y);
          ctx.stroke();
        }, this);
        ctx.restore();
      } else if (!isDone && isHovered) {
        // 未完成でもホバー時はうっすら案内リング
        ctx.save();
        ctx.strokeStyle = 'rgba(253, 224, 71, 0.25)';
        ctx.lineWidth = 1.4;
        ctx.setLineDash([4, 6]);
        c.edges.forEach(function (e) {
          const sa = c.stars.find(function (s) { return s.id === e[0]; });
          const sb = c.stars.find(function (s) { return s.id === e[1]; });
          if (!sa || !sb) return;
          const pa = this.starToScreen(sa, box);
          const pb = this.starToScreen(sb, box);
          ctx.beginPath();
          ctx.moveTo(pa.x, pa.y);
          ctx.lineTo(pb.x, pb.y);
          ctx.stroke();
        }, this);
        ctx.restore();
      }

      // 星
      c.stars.forEach(function (s, idx) {
        const pt = this.starToScreen(s, box);
        const baseR = s.mag === 1 ? 5.2 : s.mag === 2 ? 4.0 : s.mag === 3 ? 3.2 : 2.6;
        const pulse = 0.9 + 0.14 * Math.sin(this.time * 2.6 + idx * 1.1);
        this.drawStarGlow(ctx, pt.x, pt.y, baseR, s.color || '#ffffff', pulse, false);

        // スポットライト
        if (this.spotlight && this.spotlight.constId === c.id && this.spotlight.starId === s.id) {
          const age = (now - this.spotlight.start) / 1000;
          if (age < 4) {
            ctx.save();
            ctx.strokeStyle = '#fde047';
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, 12 + 8 * Math.abs(Math.sin(age * 4)), 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }
        }

        // 1等星・完成時の星名ラベル
        if (isDone && this.options.showStarNames && s.mag <= 1 && s.namePlain) {
          ctx.save();
          ctx.font = '700 11px "Zen Maru Gothic", "Hiragino Maru Gothic ProN", sans-serif';
          ctx.fillStyle = 'rgba(254, 240, 138, 0.92)';
          ctx.textAlign = 'center';
          ctx.fillText(s.namePlain, pt.x, pt.y - 11);
          ctx.restore();
        }
      }, this);

      // 星座名ピルラベル
      const pillY = box.cy + box.size * 0.50;
      const label = isDone ? ('✨ ' + c.namePlain) : (isHovered ? ('タップでつなぐ！ ' + c.namePlain) : ('？ ' + c.namePlain));
      ctx.save();
      ctx.font = '700 12.5px "Zen Maru Gothic", "Hiragino Maru Gothic ProN", sans-serif';
      const tw = ctx.measureText(label).width;
      const pw = tw + 20;
      const ph = 25;
      const px = clamp(box.cx - pw / 2, 10, this.width - pw - 10);
      const py = clamp(pillY - ph / 2, 70, this.height - 126);

      ctx.fillStyle = isDone
        ? (isHovered ? 'rgba(14, 165, 233, 0.88)' : 'rgba(15, 23, 42, 0.78)')
        : (isHovered ? 'rgba(245, 158, 11, 0.92)' : 'rgba(15, 23, 42, 0.68)');
      ctx.strokeStyle = isDone ? 'rgba(125, 211, 252, 0.65)' : 'rgba(253, 224, 71, 0.62)';
      ctx.lineWidth = 1.4;
      this.roundRect(ctx, px, py, pw, ph, 999);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = (!isDone && isHovered) ? '#0f172a' : '#f8fafc';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, px + pw / 2, py + ph / 2 + 0.5);
      ctx.restore();
    }, this);
  };

  SkyCanvas.prototype.drawConnectConstellation = function (ctx, now) {
    const c = this.activeConstellation;
    if (!c) return;
    const box = this.getConnectBox();

    // やわらかな星座フレーム（宇宙の望遠鏡みたいな雰囲気）
    ctx.save();
    const frameGrad = ctx.createRadialGradient(box.cx, box.cy, box.size * 0.12, box.cx, box.cy, box.size * 0.56);
    frameGrad.addColorStop(0, 'rgba(56, 189, 248, 0.08)');
    frameGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = frameGrad;
    ctx.beginPath();
    ctx.arc(box.cx, box.cy, box.size * 0.56, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 完成後のイラストフェードイン
    if (this.completeTriggered && this.options.showIllustrations) {
      const fade = clamp((now - this.completeAnimStart) / 700, 0, 1);
      this.drawIllustration(ctx, c, box, fade * 0.78, '#7dd3fc');
    }

    // すばる・M31などの装飾
    this.drawExtras(ctx, c, box, this.completeTriggered ? 1 : 0.62);

    // まだつながっていないガイド点線（超うっすら）
    if (!this.completeTriggered) {
      ctx.save();
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.11)';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([5, 9]);
      c.edges.forEach(function (e) {
        if (this.connectedKeys.has(edgeKey(e[0], e[1]))) return;
        const sa = c.stars.find(function (s) { return s.id === e[0]; });
        const sb = c.stars.find(function (s) { return s.id === e[1]; });
        if (!sa || !sb) return;
        const pa = this.starToScreen(sa, box);
        const pb = this.starToScreen(sb, box);
        ctx.beginPath();
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(pb.x, pb.y);
        ctx.stroke();
      }, this);
      ctx.restore();
    }

    // ヒントの光のビーム
    if (this.hintState && !this.completeTriggered) {
      const elapsed = now - this.hintState.start;
      if (elapsed < this.hintState.duration) {
        const sa = c.stars.find(function (s) { return s.id === this.hintState.edge[0]; }, this);
        const sb = c.stars.find(function (s) { return s.id === this.hintState.edge[1]; }, this);
        if (sa && sb) {
          const pa = this.starToScreen(sa, box);
          const pb = this.starToScreen(sb, box);
          const t = (elapsed % 1200) / 1200;
          const orbX = lerp(pa.x, pb.x, t);
          const orbY = lerp(pa.y, pb.y, t);

          ctx.save();
          ctx.strokeStyle = 'rgba(253, 224, 71, 0.85)';
          ctx.lineWidth = 3.2;
          ctx.setLineDash([8, 8]);
          ctx.lineDashOffset = -elapsed * 0.04;
          ctx.shadowColor = '#fde047';
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.moveTo(pa.x, pa.y);
          ctx.lineTo(pb.x, pb.y);
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.fillStyle = '#fef9c3';
          ctx.beginPath();
          ctx.arc(orbX, orbY, 6.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      } else {
        this.hintState = null;
      }
    }

    // 接続済みの黄金/シアン星座線
    c.edges.forEach(function (e) {
      const key = edgeKey(e[0], e[1]);
      if (!this.connectedKeys.has(key)) return;
      const sa = c.stars.find(function (s) { return s.id === e[0]; });
      const sb = c.stars.find(function (s) { return s.id === e[1]; });
      if (!sa || !sb) return;
      const pa = this.starToScreen(sa, box);
      const pb = this.starToScreen(sb, box);
      const pop = clamp((now - (this.edgePopTimes.get(key) || 0)) / 360, 0, 1);
      const glow = 1 + (1 - pop) * 0.85;

      ctx.save();
      ctx.strokeStyle = this.completeTriggered ? '#7dd3fc' : '#fde047';
      ctx.lineWidth = (this.completeTriggered ? 3.4 : 3.0) * glow;
      ctx.lineCap = 'round';
      ctx.shadowColor = this.completeTriggered ? '#38bdf8' : '#facc15';
      ctx.shadowBlur = 14 * glow;
      ctx.beginPath();
      ctx.moveTo(pa.x, pa.y);
      ctx.lineTo(pb.x, pb.y);
      ctx.stroke();
      ctx.restore();
    }, this);

    // まちがった線のやさしいゆらぎフィードバック
    if (this.wrongFlash) {
      const elapsed = now - this.wrongFlash.start;
      if (elapsed < 450) {
        const alpha = 1 - elapsed / 450;
        const wob = Math.sin(elapsed * 0.05) * 4;
        ctx.save();
        ctx.strokeStyle = 'rgba(251, 146, 60,' + (alpha * 0.85).toFixed(3) + ')';
        ctx.lineWidth = 2.6;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.moveTo(this.wrongFlash.ax, this.wrongFlash.ay);
        ctx.quadraticCurveTo(
          (this.wrongFlash.ax + this.wrongFlash.bx) / 2 + wob,
          (this.wrongFlash.ay + this.wrongFlash.by) / 2 + wob,
          this.wrongFlash.bx,
          this.wrongFlash.by
        );
        ctx.stroke();
        ctx.restore();
      } else {
        this.wrongFlash = null;
      }
    }

    // ドラッグ中の光のテザー（ほうき星みたいな線）
    if (this.isDragging && this.selectedStarId && !this.completeTriggered) {
      const anchor = c.stars.find(function (s) { return s.id === this.selectedStarId; }, this);
      if (anchor) {
        const pa = this.starToScreen(anchor, box);
        const grad = ctx.createLinearGradient(pa.x, pa.y, this.pointer.x, this.pointer.y);
        grad.addColorStop(0, 'rgba(254, 240, 138, 0.95)');
        grad.addColorStop(1, 'rgba(125, 211, 252, 0.65)');
        ctx.save();
        ctx.strokeStyle = grad;
        ctx.lineWidth = 3.2;
        ctx.lineCap = 'round';
        ctx.shadowColor = '#fde047';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(this.pointer.x, this.pointer.y);
        ctx.stroke();
        ctx.restore();
      }
    }

    // 星を描画
    const selected = this.selectedStarId;
    c.stars.forEach(function (s, idx) {
      const pt = this.starToScreen(s, box);
      const isSelected = selected === s.id;
      const isHovered = this.hoveredStarId === s.id;
      const isNeighborHint = selected && this.isValidUnconnectedEdge(selected, s.id);
      const baseR = s.mag === 1 ? 8.2 : s.mag === 2 ? 6.6 : s.mag === 3 ? 5.6 : 4.8;
      const pulse = 0.92 + 0.12 * Math.sin(this.time * 3.0 + idx * 0.9);

      // 選択中の星からつながる未接続の星にやさしいリング
      if (isNeighborHint && !this.completeTriggered) {
        ctx.save();
        ctx.strokeStyle = 'rgba(125, 211, 252,' + (0.45 + 0.35 * Math.sin(this.time * 5)).toFixed(3) + ')';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, baseR + 11 + 3 * Math.sin(this.time * 5), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 選択中の星のくるくるリング
      if (isSelected && !this.completeTriggered) {
        ctx.save();
        ctx.translate(pt.x, pt.y);
        ctx.rotate(this.time * 1.9);
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2.6;
        ctx.setLineDash([7, 6]);
        ctx.beginPath();
        ctx.arc(0, 0, baseR + 14, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // スポットライト
      if (this.spotlight && this.spotlight.constId === c.id && this.spotlight.starId === s.id) {
        const age = (now - this.spotlight.start) / 1000;
        if (age < 4.5) {
          ctx.save();
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, baseR + 16 + 7 * Math.abs(Math.sin(age * 4)), 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      }

      this.drawStarGlow(ctx, pt.x, pt.y, baseR * (isHovered ? 1.15 : 1), s.color || '#ffffff', pulse, isSelected);

      // 星の名前（完成時・ホバー時・1等星は表示）
      const showLabel = this.completeTriggered || isHovered || isSelected || (this.options.showStarNames && s.mag <= 1);
      if (showLabel && s.namePlain) {
        ctx.save();
        ctx.font = '700 12.5px "Zen Maru Gothic", "Hiragino Maru Gothic ProN", sans-serif';
        ctx.textAlign = 'center';
        const ly = pt.y - baseR - 14;
        ctx.fillStyle = 'rgba(2, 6, 23, 0.72)';
        const tw = ctx.measureText(s.namePlain).width;
        this.roundRect(ctx, pt.x - tw / 2 - 7, ly - 9, tw + 14, 19, 999);
        ctx.fill();
        ctx.fillStyle = s.mag === 1 ? '#fef08a' : '#e0f2fe';
        ctx.textBaseline = 'middle';
        ctx.fillText(s.namePlain, pt.x, ly + 0.5);
        ctx.restore();
      }
    }, this);
  };

  SkyCanvas.prototype.drawParticles = function (ctx) {
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      const alpha = Math.max(0, 1 - p.life / p.maxLife);
      ctx.fillStyle = hexToRgba(p.color, alpha);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * (0.4 + 0.6 * alpha), 0, Math.PI * 2);
      ctx.fill();
    }
  };

  SkyCanvas.prototype.drawFloatingHint = function (ctx, now) {
    if (!this.floatingHint) return;
    const elapsed = now - this.floatingHint.start;
    if (elapsed > 1500) {
      this.floatingHint = null;
      return;
    }
    const alpha = elapsed < 1100 ? 1 : 1 - (elapsed - 1100) / 400;
    const y = this.floatingHint.y - elapsed * 0.015;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = '700 13px "Zen Maru Gothic", "Hiragino Maru Gothic ProN", sans-serif';
    const tw = ctx.measureText(this.floatingHint.text).width;
    const px = clamp(this.floatingHint.x - tw / 2 - 12, 12, this.width - tw - 36);
    const py = clamp(y - 14, 90, this.height - 90);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
    ctx.strokeStyle = 'rgba(251, 146, 60, 0.85)';
    ctx.lineWidth = 1.6;
    this.roundRect(ctx, px, py, tw + 24, 28, 999);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fef3c7';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.floatingHint.text, px + (tw + 24) / 2, py + 14.5);
    ctx.restore();
  };

  SkyCanvas.prototype.roundRect = function (ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  };

  window.SkyCanvas = SkyCanvas;
})();
