/**
 * ゆうまの ほしぞら たんけん — アプリ本体コントローラー
 */
(function () {
  'use strict';

  const STORAGE_KEY = 'yuma_constellations_v1';
  const DATA = window.HoshizoraData;
  const AUDIO = window.HoshizoraAudio;

  // DOM 参照
  const el = {
    canvas: document.getElementById('sky-canvas'),
    rankIcon: document.getElementById('rank-icon'),
    rankText: document.getElementById('rank-text'),
    seasonTabs: document.getElementById('season-tabs'),
    progressCount: document.getElementById('progress-count'),
    skySubtitle: document.getElementById('sky-subtitle'),
    connectBar: document.getElementById('connect-bar'),
    connectTitle: document.getElementById('connect-title'),
    edgesPill: document.getElementById('edges-pill'),
    viewToggles: document.getElementById('view-toggles'),
    toggleLines: document.getElementById('toggle-lines'),
    toggleArt: document.getElementById('toggle-art'),
    toggleNames: document.getElementById('toggle-names'),
    dock: document.getElementById('constellation-dock'),
    dockList: document.getElementById('dock-list'),
    toast: document.getElementById('toast'),
    welcomeOverlay: document.getElementById('welcome-overlay'),
    btnStart: document.getElementById('btn-start-adventure'),
    btnBackSky: document.getElementById('btn-back-sky'),
    btnHint: document.getElementById('btn-hint'),
    btnZukan: document.getElementById('btn-zukan'),
    btnQuiz: document.getElementById('btn-quiz'),
    btnMute: document.getElementById('btn-mute'),
    muteIcon: document.getElementById('mute-icon'),
    // Info modal
    infoModal: document.getElementById('info-modal'),
    infoBanner: document.getElementById('info-banner'),
    infoPreview: document.getElementById('info-preview'),
    infoSeasonBadge: document.getElementById('info-season-badge'),
    infoLatin: document.getElementById('info-latin'),
    infoTitle: document.getElementById('info-title'),
    infoSummary: document.getElementById('info-summary'),
    infoFind: document.getElementById('info-find'),
    infoMyth: document.getElementById('info-myth'),
    infoFact: document.getElementById('info-fact'),
    infoStars: document.getElementById('info-stars'),
    starDetail: document.getElementById('star-detail'),
    btnSpeak: document.getElementById('btn-speak'),
    btnCloseInfo: document.getElementById('btn-close-info'),
    btnReplayConst: document.getElementById('btn-replay-const'),
    btnNextConst: document.getElementById('btn-next-const'),
    btnInfoToSky: document.getElementById('btn-info-to-sky'),
    // Zukan modal
    zukanModal: document.getElementById('zukan-modal'),
    btnCloseZukan: document.getElementById('btn-close-zukan'),
    zukanRankIcon: document.getElementById('zukan-rank-icon'),
    zukanRankTitle: document.getElementById('zukan-rank-title'),
    zukanRankCount: document.getElementById('zukan-rank-count'),
    zukanProgressFill: document.getElementById('zukan-progress-fill'),
    zukanRankNext: document.getElementById('zukan-rank-next'),
    zukanGroups: document.getElementById('zukan-groups'),
    btnResetProgress: document.getElementById('btn-reset-progress'),
    // Quiz modal
    quizModal: document.getElementById('quiz-modal'),
    btnCloseQuiz: document.getElementById('btn-close-quiz'),
    quizBody: document.getElementById('quiz-body')
  };

  let state = {
    season: 'winter',
    completed: [],
    seenWelcome: false,
    options: {
      showLines: true,
      showIllustrations: true,
      showStarNames: true
    },
    currentInfoId: null,
    isSpeaking: false
  };

  let toastTimer = null;
  let quizState = null;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.completed)) {
          state.completed = parsed.completed.filter(function (id) { return Boolean(DATA.getById(id)); });
        }
        state.seenWelcome = Boolean(parsed.seenWelcome);
        if (parsed.season && DATA.SEASONS.some(function (s) { return s.id === parsed.season; })) {
          state.season = parsed.season;
        }
        if (parsed.options && typeof parsed.options === 'object') {
          state.options = Object.assign({}, state.options, parsed.options);
        }
      }
    } catch (e) {
      // ignore storage errors
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        season: state.season,
        completed: state.completed,
        seenWelcome: state.seenWelcome,
        options: state.options
      }));
    } catch (e) {
      // ignore storage errors
    }
  }

  function isCompleted(id) {
    return state.completed.indexOf(id) !== -1;
  }

  function markCompleted(id) {
    if (!isCompleted(id)) {
      state.completed.push(id);
      saveState();
      return true;
    }
    return false;
  }

  function showToast(msg, durationMs) {
    if (toastTimer) clearTimeout(toastTimer);
    el.toast.textContent = msg;
    el.toast.classList.add('show');
    toastTimer = setTimeout(function () {
      el.toast.classList.remove('show');
      toastTimer = null;
    }, durationMs || 2400);
  }

  function createMiniSvg(c, size, showLines) {
    const pad = 12;
    const w = size;
    const h = size;
    const inner = size - pad * 2;
    const parts = [];
    parts.push('<svg width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '" xmlns="http://www.w3.org/2000/svg">');

    if (showLines) {
      c.edges.forEach(function (e) {
        const sa = c.stars.find(function (s) { return s.id === e[0]; });
        const sb = c.stars.find(function (s) { return s.id === e[1]; });
        if (!sa || !sb) return;
        const x1 = (pad + sa.x * inner).toFixed(1);
        const y1 = (pad + sa.y * inner).toFixed(1);
        const x2 = (pad + sb.x * inner).toFixed(1);
        const y2 = (pad + sb.y * inner).toFixed(1);
        parts.push('<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="#7dd3fc" stroke-width="2" stroke-linecap="round" opacity="0.88" />');
      });
    }

    c.stars.forEach(function (s) {
      const cx = (pad + s.x * inner).toFixed(1);
      const cy = (pad + s.y * inner).toFixed(1);
      const r = s.mag === 1 ? 4.4 : s.mag === 2 ? 3.5 : 2.7;
      const fill = showLines ? (s.color || '#fef08a') : '#e2e8f0';
      parts.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 1.9).toFixed(1) + '" fill="' + fill + '" opacity="0.24" />');
      parts.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + r.toFixed(1) + '" fill="' + (showLines ? '#ffffff' : '#fef9c3') + '" />');
    });

    parts.push('</svg>');
    return parts.join('');
  }

  // SkyCanvas 初期化
  const sky = new window.SkyCanvas(el.canvas, {
    onSelectConstellation: function (id) {
      openConstellation(id);
    },
    onProgressChange: function (doneCount, totalCount) {
      const left = Math.max(0, totalCount - doneCount);
      el.edgesPill.textContent = left > 0 ? ('あと ' + left + 'ほん') : '✨ かんせい！';
    },
    onConstellationComplete: function (id) {
      const isNew = markCompleted(id);
      sky.setCompleted(state.completed);
      renderHeader();
      renderDock();

      if (isNew && state.completed.length === DATA.CONSTELLATIONS.length) {
        AUDIO.playAllComplete();
        showToast('👑 ぜんぶの 13せいざ コンプリート！おめでとう！', 4200);
      }
      openInfoModal(id, true, isNew);
    },
    onShootingStar: function () {
      showToast('🌠 ながれぼしを みつけた！ ねがいごとを しよう！', 2800);
    }
  });

  function syncCanvasOptions() {
    sky.setOptions(state.options);
    el.toggleLines.classList.toggle('active', state.options.showLines);
    el.toggleLines.setAttribute('aria-pressed', String(state.options.showLines));
    el.toggleArt.classList.toggle('active', state.options.showIllustrations);
    el.toggleArt.setAttribute('aria-pressed', String(state.options.showIllustrations));
    el.toggleNames.classList.toggle('active', state.options.showStarNames);
    el.toggleNames.setAttribute('aria-pressed', String(state.options.showStarNames));
  }

  function renderHeader() {
    const doneTotal = state.completed.length;
    const total = DATA.CONSTELLATIONS.length;
    const rank = DATA.getRank(doneTotal);

    el.rankIcon.textContent = rank.icon;
    el.rankText.textContent = rank.titlePlain;
    el.progressCount.textContent = doneTotal + '/' + total;
    el.muteIcon.textContent = AUDIO.isMuted() ? '🔇' : '🔊';

    // 季節タブ
    el.seasonTabs.innerHTML = '';
    DATA.SEASONS.forEach(function (s) {
      const list = DATA.getBySeason(s.id);
      const doneInSeason = list.filter(function (c) { return isCompleted(c.id); }).length;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'season-tab' + (s.id === state.season ? ' active' : '');
      btn.innerHTML = '<span>' + s.emoji + '</span><span>' + s.label + '</span><span class="season-count">' + doneInSeason + '/' + list.length + '</span>';
      btn.addEventListener('click', function () {
        AUDIO.unlock();
        AUDIO.playStarSelect();
        switchSeason(s.id);
      });
      el.seasonTabs.appendChild(btn);
    });

    const curSeason = DATA.getSeason(state.season);
    el.skySubtitle.innerHTML = curSeason.emoji + ' ' + curSeason.subtitleHtml;
  }

  function renderDock() {
    const list = DATA.getBySeason(state.season);
    el.dockList.innerHTML = '';
    list.forEach(function (c) {
      const done = isCompleted(c.id);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'dock-card' + (done ? ' done' : '');
      btn.innerHTML =
        '<span class="dock-emoji">' + c.emoji + '</span>' +
        '<span class="dock-meta">' +
          '<span class="dock-name">' + c.nameHtml + '</span>' +
          '<span class="dock-status">' + (done ? '✨ かんせいずみ' : 'タップして つなごう') + '</span>' +
        '</span>';
      btn.addEventListener('click', function () {
        AUDIO.unlock();
        AUDIO.playStarSelect();
        openConstellation(c.id);
      });
      el.dockList.appendChild(btn);
    });
  }

  function setUiMode(mode) {
    const isConnect = mode === 'connect';
    el.connectBar.classList.toggle('hidden', !isConnect);
    el.skySubtitle.classList.toggle('hidden', isConnect);
    el.viewToggles.classList.toggle('hidden', isConnect);
    el.dock.classList.toggle('hidden', isConnect);
  }

  function switchSeason(seasonId) {
    state.season = seasonId;
    saveState();
    sky.setSeason(seasonId);
    sky.enterOverview();
    setUiMode('overview');
    renderHeader();
    renderDock();
  }

  function goOverview() {
    AUDIO.stopSpeaking();
    updateSpeakButton(false);
    sky.enterOverview();
    setUiMode('overview');
    renderHeader();
    renderDock();
  }

  function openConstellation(id) {
    const c = DATA.getById(id);
    if (!c) return;
    if (c.season !== state.season) {
      state.season = c.season;
      saveState();
      renderHeader();
      renderDock();
    }
    const alreadyDone = isCompleted(id);
    if (alreadyDone) {
      sky.startConnect(id, true);
      setUiMode('connect');
      el.connectTitle.innerHTML = c.nameHtml;
      el.edgesPill.textContent = '✨ かんせい！';
      openInfoModal(id, false, false);
    } else {
      startConnectMode(id);
    }
  }

  function startConnectMode(id) {
    const c = DATA.getById(id);
    if (!c) return;
    closeAllModals();
    state.season = c.season;
    saveState();
    el.connectTitle.innerHTML = c.nameHtml;
    el.edgesPill.textContent = 'あと ' + c.edges.length + 'ほん';
    setUiMode('connect');
    sky.startConnect(id, false);
    renderHeader();
    renderDock();
  }

  function updateSpeakButton(speaking) {
    state.isSpeaking = speaking;
    el.btnSpeak.classList.toggle('speaking', speaking);
    el.btnSpeak.textContent = speaking ? '⏹️ とめる' : '🔊 こえで きく';
  }

  function openInfoModal(id, justFinished, isNewRecord) {
    const c = DATA.getById(id);
    if (!c) return;
    const season = DATA.getSeason(c.season);
    state.currentInfoId = id;

    if (justFinished) {
      if (state.completed.length === DATA.CONSTELLATIONS.length && isNewRecord) {
        el.infoBanner.textContent = '👑 13せいざ ぜんぶ かんせい！ せいざマスター！ 👑';
      } else {
        el.infoBanner.textContent = '✨ かんせい おめでとう！ ✨';
      }
      el.infoBanner.classList.remove('hidden');
    } else {
      el.infoBanner.classList.add('hidden');
    }

    el.infoPreview.innerHTML = createMiniSvg(c, 120, true);
    el.infoSeasonBadge.textContent = season.emoji + ' ' + season.label + '（' + season.reading + '）';
    el.infoLatin.textContent = c.latinName;
    el.infoTitle.innerHTML = c.emoji + ' ' + c.nameHtml;
    el.infoSummary.innerHTML = c.summaryHtml;
    el.infoFind.innerHTML = c.findTipHtml;
    el.infoMyth.innerHTML = c.mythHtml;
    el.infoFact.innerHTML = c.funFactHtml;

    el.btnSpeak.classList.toggle('hidden', !AUDIO.isSpeechSupported());
    updateSpeakButton(false);

    // 星リスト
    el.infoStars.innerHTML = '';
    el.starDetail.classList.add('hidden');
    c.stars.forEach(function (s) {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'star-chip';
      const starColor = s.color || '#ffffff';
      chip.innerHTML = '<span class="star-dot" style="background:' + starColor + ';color:' + starColor + ';"></span><span>' + (s.nameHtml || s.namePlain) + '</span>';
      chip.addEventListener('click', function () {
        AUDIO.playStarSelect();
        sky.spotlightStar(c.id, s.id);
        Array.prototype.forEach.call(el.infoStars.querySelectorAll('.star-chip'), function (node) {
          node.classList.remove('active');
        });
        chip.classList.add('active');
        el.starDetail.innerHTML =
          '<strong>' + (s.nameHtml || s.namePlain) + '</strong>' +
          (s.distance ? ' <span style="color:#fde047;">（地球から ' + s.distance + '）</span>' : '') +
          '<div class="ruby-body" style="margin-top:4px;">' + (s.descHtml || '') + '</div>';
        el.starDetail.classList.remove('hidden');
      });
      el.infoStars.appendChild(chip);
    });

    // 「つぎの せいざへ」ボタンの対象を選ぶ
    const nextC = findNextConstellation(id);
    if (nextC) {
      el.btnNextConst.classList.remove('hidden');
      el.btnNextConst.dataset.nextId = nextC.id;
      el.btnNextConst.innerHTML = 'つぎの せいざへ（' + nextC.namePlain + '）→';
    } else {
      el.btnNextConst.classList.add('hidden');
    }

    el.infoModal.classList.remove('hidden');
  }

  function findNextConstellation(currentId) {
    const all = DATA.CONSTELLATIONS;
    const idx = all.findIndex(function (c) { return c.id === currentId; });
    // 未完成があれば優先して案内
    for (let step = 1; step <= all.length; step++) {
      const candidate = all[(idx + step) % all.length];
      if (!isCompleted(candidate.id)) return candidate;
    }
    return all[(idx + 1) % all.length];
  }

  function openZukan() {
    AUDIO.unlock();
    AUDIO.playStarSelect();
    closeAllModals();

    const done = state.completed.length;
    const total = DATA.CONSTELLATIONS.length;
    const rank = DATA.getRank(done);
    const nextRank = DATA.getNextRank(done);

    el.zukanRankIcon.textContent = rank.icon;
    el.zukanRankTitle.textContent = rank.titlePlain;
    el.zukanRankCount.textContent = done + ' / ' + total + ' かんせい';
    el.zukanProgressFill.style.width = Math.round((done / total) * 100) + '%';
    el.zukanRankNext.textContent = nextRank
      ? ('つぎの ランク「' + nextRank.icon + ' ' + nextRank.titlePlain + '」まで あと ' + (nextRank.min - done) + 'こ！')
      : '👑 さいこう ランク「せいざ マスター」になったよ！すごい！';

    el.zukanGroups.innerHTML = '';
    DATA.SEASONS.forEach(function (season) {
      const group = document.createElement('div');
      group.className = 'zukan-group';
      group.innerHTML = '<h3>' + season.emoji + ' ' + season.label + '（' + season.reading + '）の せいざ</h3>';

      const grid = document.createElement('div');
      grid.className = 'zukan-grid';

      DATA.getBySeason(season.id).forEach(function (c) {
        const doneFlag = isCompleted(c.id);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'zukan-item' + (doneFlag ? ' done' : '');
        btn.innerHTML =
          createMiniSvg(c, 84, doneFlag) +
          '<div class="zukan-item-name">' + c.emoji + ' ' + c.nameHtml + '</div>' +
          '<div class="zukan-item-state">' + (doneFlag ? '⭐ スタンプ GET!' : 'まだ つないでいないよ') + '</div>';
        btn.addEventListener('click', function () {
          AUDIO.playStarSelect();
          closeAllModals();
          openConstellation(c.id);
        });
        grid.appendChild(btn);
      });

      group.appendChild(grid);
      el.zukanGroups.appendChild(group);
    });

    el.zukanModal.classList.remove('hidden');
  }

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function openQuiz() {
    AUDIO.unlock();
    AUDIO.playStarSelect();
    closeAllModals();

    const pool = shuffle(DATA.CONSTELLATIONS).slice(0, 5);
    quizState = {
      questions: pool,
      index: 0,
      score: 0,
      answered: false
    };
    renderQuizStep();
    el.quizModal.classList.remove('hidden');
  }

  function renderQuizStep() {
    if (!quizState) return;
    if (quizState.index >= quizState.questions.length) {
      const s = quizState.score;
      const total = quizState.questions.length;
      const comment = s === total
        ? 'すごーい！ まんてん！ ゆうまくんは ほしぞら はかせだね！'
        : s >= 3
          ? 'とっても よく できたね！ また ほしぞらを たんけんしよう！'
          : 'いい チャレンジだったね！ ずかんで かたちを みてみよう！';
      el.quizBody.innerHTML =
        '<div class="quiz-score">' + s + ' / ' + total + ' せいかい！</div>' +
        '<p class="ruby-body" style="font-size:1.02rem;margin-bottom:20px;">' + comment + '</p>' +
        '<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">' +
          '<button type="button" class="action-pill hint" id="quiz-retry">もういちど チャレンジ</button>' +
          '<button type="button" class="action-pill secondary" id="quiz-done">とじる</button>' +
        '</div>';
      document.getElementById('quiz-retry').addEventListener('click', openQuiz);
      document.getElementById('quiz-done').addEventListener('click', closeAllModals);
      return;
    }

    const target = quizState.questions[quizState.index];
    const distractors = shuffle(DATA.CONSTELLATIONS.filter(function (c) { return c.id !== target.id; })).slice(0, 3);
    const choices = shuffle([target].concat(distractors));
    quizState.answered = false;

    el.quizBody.innerHTML =
      '<div class="quiz-step">だい ' + (quizState.index + 1) + ' / ' + quizState.questions.length + ' もん</div>' +
      '<div class="quiz-svg-box" id="quiz-svg">' + createMiniSvg(target, 186, false) + '</div>' +
      '<p class="quiz-question">この <ruby>星<rt>ほし</rt></ruby>の ならびは どの せいざ かな？</p>' +
      '<div class="quiz-choices" id="quiz-choices"></div>' +
      '<div class="quiz-feedback" id="quiz-feedback"></div>' +
      '<button type="button" class="action-pill primary hidden" id="quiz-next">つぎの もんだいへ →</button>';

    const choicesBox = document.getElementById('quiz-choices');
    const feedback = document.getElementById('quiz-feedback');
    const nextBtn = document.getElementById('quiz-next');
    const svgBox = document.getElementById('quiz-svg');

    choices.forEach(function (ch) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'quiz-choice';
      btn.innerHTML = ch.emoji + ' ' + ch.nameHtml;
      btn.addEventListener('click', function () {
        if (quizState.answered) return;
        quizState.answered = true;
        const ok = ch.id === target.id;
        AUDIO.playQuizAnswer(ok);
        if (ok) {
          quizState.score += 1;
          btn.classList.add('correct');
          feedback.textContent = '⭕ せいかい！ ' + target.namePlain + ' だよ！';
        } else {
          btn.classList.add('wrong');
          feedback.textContent = 'おしい！ こたえは「' + target.namePlain + '」だったよ！';
        }
        // 正解をハイライト & 星座線を表示
        svgBox.innerHTML = createMiniSvg(target, 186, true);
        Array.prototype.forEach.call(choicesBox.querySelectorAll('.quiz-choice'), function (node, idx) {
          node.disabled = true;
          if (choices[idx].id === target.id) {
            node.classList.add('correct');
          }
        });
        nextBtn.textContent = quizState.index + 1 >= quizState.questions.length ? 'けっかを みる！' : 'つぎの もんだいへ →';
        nextBtn.classList.remove('hidden');
      });
      choicesBox.appendChild(btn);
    });

    nextBtn.addEventListener('click', function () {
      quizState.index += 1;
      renderQuizStep();
    });
  }

  function closeAllModals() {
    AUDIO.stopSpeaking();
    updateSpeakButton(false);
    el.infoModal.classList.add('hidden');
    el.zukanModal.classList.add('hidden');
    el.quizModal.classList.add('hidden');
  }

  // イベント登録
  el.btnStart.addEventListener('click', function () {
    AUDIO.unlock();
    AUDIO.playConstellationComplete();
    state.seenWelcome = true;
    saveState();
    el.welcomeOverlay.classList.add('hidden');
    showToast('🌟 気になる せいざを タップしてみよう！', 2800);
  });

  el.btnBackSky.addEventListener('click', function () {
    AUDIO.playStarSelect();
    goOverview();
  });

  el.btnHint.addEventListener('click', function () {
    AUDIO.unlock();
    if (!sky.triggerHint()) {
      showToast('もう ぜんぶ つながっているよ！', 1800);
    }
  });

  el.btnZukan.addEventListener('click', openZukan);
  el.btnQuiz.addEventListener('click', openQuiz);

  el.btnMute.addEventListener('click', function () {
    const m = AUDIO.toggleMute();
    el.muteIcon.textContent = m ? '🔇' : '🔊';
    if (!m) AUDIO.playStarSelect();
    showToast(m ? 'おとを オフにしたよ' : 'おとを オンにしたよ', 1500);
  });

  // 表示トグル
  el.toggleLines.addEventListener('click', function () {
    state.options.showLines = !state.options.showLines;
    saveState();
    syncCanvasOptions();
    AUDIO.playStarSelect();
  });
  el.toggleArt.addEventListener('click', function () {
    state.options.showIllustrations = !state.options.showIllustrations;
    saveState();
    syncCanvasOptions();
    AUDIO.playStarSelect();
  });
  el.toggleNames.addEventListener('click', function () {
    state.options.showStarNames = !state.options.showStarNames;
    saveState();
    syncCanvasOptions();
    AUDIO.playStarSelect();
  });

  // モーダルボタン
  el.btnCloseInfo.addEventListener('click', closeAllModals);
  el.btnCloseZukan.addEventListener('click', closeAllModals);
  el.btnCloseQuiz.addEventListener('click', closeAllModals);

  el.infoModal.addEventListener('click', function (e) {
    if (e.target === el.infoModal) closeAllModals();
  });
  el.zukanModal.addEventListener('click', function (e) {
    if (e.target === el.zukanModal) closeAllModals();
  });
  el.quizModal.addEventListener('click', function (e) {
    if (e.target === el.quizModal) closeAllModals();
  });

  el.btnSpeak.addEventListener('click', function () {
    const c = DATA.getById(state.currentInfoId);
    if (!c) return;
    if (state.isSpeaking) {
      AUDIO.stopSpeaking();
      updateSpeakButton(false);
    } else {
      AUDIO.unlock();
      updateSpeakButton(true);
      const started = AUDIO.speak(c.ttsText, function () {
        updateSpeakButton(false);
      });
      if (!started) {
        updateSpeakButton(false);
        showToast('おとが オフか、よみあげできない じょうたいだよ', 2200);
      }
    }
  });

  el.btnReplayConst.addEventListener('click', function () {
    if (!state.currentInfoId) return;
    AUDIO.playStarSelect();
    startConnectMode(state.currentInfoId);
  });

  el.btnNextConst.addEventListener('click', function () {
    const nextId = el.btnNextConst.dataset.nextId;
    if (!nextId) return;
    AUDIO.playStarSelect();
    startConnectMode(nextId);
  });

  el.btnInfoToSky.addEventListener('click', function () {
    AUDIO.playStarSelect();
    closeAllModals();
    goOverview();
  });

  el.btnResetProgress.addEventListener('click', function () {
    const ok = window.confirm('これまで あつめた スタンプを リセットして、さいしょから あそびますか？');
    if (!ok) return;
    state.completed = [];
    saveState();
    sky.setCompleted([]);
    renderHeader();
    renderDock();
    openZukan();
    showToast('さいしょから スタートしたよ！', 2000);
  });

  // 初期描画
  loadState();
  sky.setSeason(state.season);
  sky.setCompleted(state.completed);
  syncCanvasOptions();
  renderHeader();
  renderDock();
  if (state.seenWelcome) {
    el.welcomeOverlay.classList.add('hidden');
  }

  // 自動テスト (?selftest=1 のときのみ DOM に結果を出力)
  function runSelfTest() {
    const errors = [];
    const list = DATA.CONSTELLATIONS;
    if (list.length !== 13) {
      errors.push('expected 13 constellations, got ' + list.length);
    }
    const seasons = ['winter', 'spring', 'summer', 'autumn'];
    seasons.forEach(function (sid) {
      const inSeason = DATA.getBySeason(sid);
      if (inSeason.length < 3) {
        errors.push('season ' + sid + ' has fewer than 3 constellations');
      }
      for (let i = 0; i < inSeason.length; i++) {
        for (let j = i + 1; j < inSeason.length; j++) {
          const d = Math.hypot(
            inSeason[i].skyPos.x - inSeason[j].skyPos.x,
            inSeason[i].skyPos.y - inSeason[j].skyPos.y
          );
          if (d < 0.20) {
            errors.push('skyPos too close in ' + sid + ': ' + inSeason[i].id + ' & ' + inSeason[j].id + ' = ' + d.toFixed(3));
          }
        }
      }
    });

    list.forEach(function (c) {
      const starIds = new Set();
      c.stars.forEach(function (s) {
        if (s.x < 0.08 || s.x > 0.92 || s.y < 0.08 || s.y > 0.92) {
          errors.push(c.id + '.' + s.id + ' out of bounds: ' + s.x + ',' + s.y);
        }
        starIds.add(s.id);
      });
      if (!c.edges.length) {
        errors.push(c.id + ' has no edges');
      }
      const seenEdges = new Set();
      const adj = {};
      c.stars.forEach(function (s) { adj[s.id] = []; });
      c.edges.forEach(function (e) {
        const a = e[0];
        const b = e[1];
        if (!starIds.has(a) || !starIds.has(b)) {
          errors.push(c.id + ' edge references unknown star: ' + a + ',' + b);
          return;
        }
        if (a === b) {
          errors.push(c.id + ' self-loop on ' + a);
          return;
        }
        const key = a < b ? a + '|' + b : b + '|' + a;
        if (seenEdges.has(key)) {
          errors.push(c.id + ' duplicate edge: ' + key);
        }
        seenEdges.add(key);
        adj[a].push(b);
        adj[b].push(a);
      });
      // BFS 連結性チェック
      if (c.stars.length > 0) {
        const visited = new Set();
        const queue = [c.stars[0].id];
        visited.add(c.stars[0].id);
        while (queue.length) {
          const cur = queue.shift();
          adj[cur].forEach(function (nb) {
            if (!visited.has(nb)) {
              visited.add(nb);
              queue.push(nb);
            }
          });
        }
        if (visited.size !== c.stars.length) {
          errors.push(c.id + ' graph is disconnected: visited ' + visited.size + '/' + c.stars.length);
        }
      }
    });

    try {
      const okConnect = sky.startConnect('orion', false);
      if (!okConnect) errors.push('sky.startConnect(orion) returned false');
      sky.enterOverview();
    } catch (err) {
      errors.push('sky connect test threw: ' + (err && err.message ? err.message : String(err)));
    }

    const res = document.createElement('div');
    res.id = 'selftest-result';
    res.hidden = true;
    res.setAttribute('data-status', errors.length === 0 ? 'PASS' : 'FAIL');
    res.textContent = JSON.stringify({
      status: errors.length === 0 ? 'PASS' : 'FAIL',
      count: list.length,
      errors: errors
    });
    document.body.appendChild(res);
  }

  if (window.location.search.indexOf('selftest=1') !== -1) {
    runSelfTest();
  }
})();
