/*
 * Views and routing.
 *
 * Hash-based routing with no build step and no framework, so the whole thing
 * can be opened straight from a file or served as static files.
 */

var App = (function () {
  var root;
  var session = null; /* the practice session in progress, if any */

  /* ---------------------------------------------------------------- utils */

  function esc(value) {
    return String(value === undefined || value === null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function el(id) {
    return document.getElementById(id);
  }

  function bar(done, total) {
    var pct = total ? Math.round((done / total) * 100) : 0;
    return '<div class="bar" role="img" aria-label="' + pct + ' प्रतिशत पूरा">' +
      '<span style="width:' + pct + '%"></span></div>';
  }

  /* itemId is optional: when present, tapping "listen" counts as having met
     the phrase, which moves it out of the "never seen" bucket in practice. */
  function speakButtons(text, itemId) {
    if (!Speech.hasVoice()) return '';
    var ref = itemId ? ' data-item="' + esc(itemId) + '"' : '';
    return '<div class="phrase-actions">' +
      '<button class="btn btn-listen" data-action="speak" data-text="' + esc(text) + '"' + ref + '>' +
        '<span aria-hidden="true">🔊</span> सुनें' +
      '</button>' +
      '<button class="btn btn-listen btn-slow" data-action="speak" data-text="' + esc(text) + '" data-speed="slow"' + ref + '>' +
        '<span aria-hidden="true">🐢</span> धीरे सुनें' +
      '</button>' +
    '</div>';
  }

  /* ---------------------------------------------------------------- views */

  function viewLearn() {
    var learnt = Store.totalLearnt();
    var streak = Store.currentStreak();

    var cards = Lessons.all.map(function (lesson) {
      var p = Store.lessonProgress(lesson);
      return '<a class="lesson-card" href="#/lesson/' + esc(lesson.id) + '">' +
        '<span class="lesson-icon" aria-hidden="true">' + lesson.icon + '</span>' +
        '<span class="lesson-body">' +
          '<span class="lesson-title">' + esc(lesson.titleHi) + '</span>' +
          '<span class="lesson-subtitle">' + esc(lesson.titleEn) + '</span>' +
          '<span class="lesson-blurb">' + esc(lesson.blurb) + '</span>' +
          bar(p.learnt, p.total) +
          '<span class="lesson-count">' + p.learnt + ' / ' + p.total + ' वाक्य याद हो गए</span>' +
        '</span>' +
      '</a>';
    }).join('');

    return '<section class="hero">' +
        '<h2>आज क्या सीखेंगे?</h2>' +
        '<p class="hero-line">' +
          'अब तक <strong>' + learnt + '</strong> वाक्य याद हो चुके हैं' +
          (streak > 0 ? ' &middot; <strong>' + streak + '</strong> दिन की लगातार पढ़ाई 🔥' : '') +
        '</p>' +
        '<button class="btn btn-primary btn-big" data-action="start" data-pool="daily">' +
          'आज का अभ्यास शुरू करें' +
        '</button>' +
      '</section>' +
      '<h3 class="section-heading">पाठ (Lessons)</h3>' +
      '<div class="lesson-list">' + cards + '</div>';
  }

  function viewLesson(lessonId) {
    var lesson = Lessons.get(lessonId);
    if (!lesson) return viewNotFound();

    var p = Store.lessonProgress(lesson);

    var phrases = lesson.items.map(function (item) {
      var learnt = Store.isLearnt(item.id);
      return '<article class="phrase' + (learnt ? ' is-learnt' : '') + '">' +
        (learnt ? '<span class="phrase-tick" title="याद हो गया" aria-label="याद हो गया">✓</span>' : '') +
        '<p class="phrase-en" lang="en">' + esc(item.en) + '</p>' +
        '<p class="phrase-say"><span class="label">बोलिए:</span> ' + esc(item.say) + '</p>' +
        '<p class="phrase-hi"><span class="label">मतलब:</span> ' + esc(item.hi) + '</p>' +
        (item.note ? '<p class="phrase-note">💡 ' + esc(item.note) + '</p>' : '') +
        speakButtons(item.en, item.id) +
      '</article>';
    }).join('');

    return '<a class="back-link" href="#/learn">&larr; सभी पाठ</a>' +
      '<section class="lesson-head">' +
        '<span class="lesson-icon big" aria-hidden="true">' + lesson.icon + '</span>' +
        '<h2>' + esc(lesson.titleHi) + '</h2>' +
        '<p class="lesson-subtitle">' + esc(lesson.titleEn) + '</p>' +
        bar(p.learnt, p.total) +
        '<p class="lesson-count">' + p.learnt + ' / ' + p.total + ' वाक्य याद हो गए</p>' +
      '</section>' +
      '<div class="phrase-list">' + phrases + '</div>' +
      '<div class="lesson-foot">' +
        '<button class="btn btn-primary btn-big" data-action="start" data-pool="' + esc(lesson.id) + '">' +
          'इस पाठ का अभ्यास करें' +
        '</button>' +
      '</div>';
  }

  function viewPractice() {
    var answered = Store.answeredToday();
    var streak = Store.currentStreak();

    var lessonButtons = Lessons.all.map(function (lesson) {
      var p = Store.lessonProgress(lesson);
      return '<button class="practice-pick" data-action="start" data-pool="' + esc(lesson.id) + '">' +
        '<span aria-hidden="true">' + lesson.icon + '</span> ' + esc(lesson.titleHi) +
        '<span class="practice-pick-count">' + p.learnt + '/' + p.total + '</span>' +
      '</button>';
    }).join('');

    return '<section class="hero">' +
        '<h2>रोज़ का अभ्यास</h2>' +
        '<p class="hero-line">' +
          (answered > 0
            ? 'आज आपने <strong>' + answered + '</strong> सवाल किए हैं। बहुत बढ़िया!'
            : 'रोज़ थोड़ा-थोड़ा अभ्यास कीजिए। दस सवाल, बस पाँच मिनट।') +
        '</p>' +
        (streak > 0 ? '<p class="streak-line">🔥 ' + streak + ' दिन से लगातार</p>' : '') +
        '<button class="btn btn-primary btn-big" data-action="start" data-pool="daily">' +
          'दस सवाल शुरू करें' +
        '</button>' +
      '</section>' +
      '<h3 class="section-heading">किसी एक पाठ का अभ्यास</h3>' +
      '<div class="practice-picks">' + lessonButtons + '</div>';
  }

  function viewProgress() {
    var learnt = Store.totalLearnt();
    var total = Lessons.itemCount;
    var streak = Store.currentStreak();

    var rows = Lessons.all.map(function (lesson) {
      var p = Store.lessonProgress(lesson);
      return '<a class="progress-row" href="#/lesson/' + esc(lesson.id) + '">' +
        '<span class="progress-row-title">' +
          '<span aria-hidden="true">' + lesson.icon + '</span> ' + esc(lesson.titleHi) +
        '</span>' +
        bar(p.learnt, p.total) +
        '<span class="progress-row-count">' + p.learnt + ' / ' + p.total + '</span>' +
      '</a>';
    }).join('');

    var storageWarning = Store.isPersistent() ? '' :
      '<p class="warn">⚠️ इस ब्राउज़र में प्रगति सहेजी नहीं जा सकती। ऐप बंद करने पर आँकड़े मिट जाएँगे।</p>';

    return '<section class="hero">' +
        '<h2>आपकी प्रगति</h2>' +
        '<div class="stat-row">' +
          '<div class="stat"><span class="stat-value">' + learnt + '</span><span class="stat-label">वाक्य याद</span></div>' +
          '<div class="stat"><span class="stat-value">' + streak + '</span><span class="stat-label">दिन लगातार</span></div>' +
          '<div class="stat"><span class="stat-value">' + Store.streak.longest + '</span><span class="stat-label">सबसे लंबा</span></div>' +
        '</div>' +
        bar(learnt, total) +
        '<p class="lesson-count">कुल ' + total + ' वाक्यों में से</p>' +
      '</section>' +
      storageWarning +
      '<h3 class="section-heading">पाठ के हिसाब से</h3>' +
      '<div class="progress-list">' + rows + '</div>' +
      '<h3 class="section-heading">सेटिंग</h3>' +
      '<div class="settings-block">' +
        '<p class="setting-label">अक्षरों का आकार</p>' +
        '<div class="font-controls">' +
          '<button class="btn btn-ghost" data-action="font" data-delta="-1">क&minus; छोटा</button>' +
          '<button class="btn btn-ghost" data-action="font" data-delta="1">क&plus; बड़ा</button>' +
        '</div>' +
        '<p class="setting-note">' + esc(voiceStatus()) + '</p>' +
        '<button class="btn btn-danger" data-action="reset">सारी प्रगति मिटाएँ</button>' +
      '</div>';
  }

  function voiceStatus() {
    if (!Speech.isSupported()) return 'इस ब्राउज़र में आवाज़ सुनने की सुविधा नहीं है।';
    if (!Speech.hasVoice()) {
      return 'इस फ़ोन में अंग्रेज़ी की आवाज़ नहीं मिली। फ़ोन की सेटिंग में ' +
        '“Text-to-speech” से अंग्रेज़ी आवाज़ डाउनलोड करें।';
    }
    return 'आवाज़: ' + (Speech.voiceName() || 'ब्राउज़र की डिफ़ॉल्ट अंग्रेज़ी आवाज़');
  }

  function viewNotFound() {
    return '<section class="hero">' +
      '<h2>यह पन्ना नहीं मिला</h2>' +
      '<a class="btn btn-primary btn-big" href="#/learn">शुरुआत पर जाएँ</a>' +
    '</section>';
  }

  /* ------------------------------------------------------------ practice */

  function startSession(poolId) {
    var questions;
    var title;

    if (poolId === 'daily') {
      questions = Quiz.daily(10);
      title = 'आज का अभ्यास';
    } else {
      var lesson = Lessons.get(poolId);
      if (!lesson) { go('#/practice'); return; }
      questions = Quiz.forLesson(lesson);
      title = lesson.titleHi;
    }

    if (!questions.length) { go('#/practice'); return; }

    session = {
      title: title,
      poolId: poolId,
      questions: questions,
      index: 0,
      correct: 0,
      answered: false
    };
    go('#/quiz');
  }

  function viewQuiz() {
    if (!session) return viewPractice();
    if (session.index >= session.questions.length) return viewResults();

    var q = session.questions[session.index];
    var position = (session.index + 1) + ' / ' + session.questions.length;

    var promptBlock;
    if (q.kind === 'listen' && !Speech.hasVoice()) {
      /* Voice disappeared after the session was built — fall back to reading
         the sentence rather than leaving an unanswerable question. */
      promptBlock = '<p class="q-text" lang="en">' + esc(q.item.en) + '</p>';
    } else if (q.kind === 'listen') {
      promptBlock = '<div class="q-listen">' +
          '<button class="btn btn-listen btn-big" data-action="speak" data-text="' + esc(q.item.en) + '">' +
            '<span aria-hidden="true">🔊</span> फिर से सुनें' +
          '</button>' +
          '<button class="btn btn-listen" data-action="speak" data-text="' + esc(q.item.en) + '" data-speed="slow">' +
            '<span aria-hidden="true">🐢</span> धीरे' +
          '</button>' +
        '</div>';
    } else {
      promptBlock = '<p class="q-text"' + (q.kind === 'reverse' ? ' lang="en"' : '') + '>' +
        esc(q.prompt.text) + '</p>';
    }

    var options = q.options.map(function (option, i) {
      return '<button class="option" data-action="answer" data-index="' + i + '"' +
        (q.kind === 'meaning' || q.kind === 'listen' ? ' lang="en"' : '') + '>' +
        esc(option.label) +
      '</button>';
    }).join('');

    return '<section class="quiz">' +
        '<div class="quiz-top">' +
          '<button class="quiz-quit" data-action="quit" aria-label="अभ्यास बंद करें">✕</button>' +
          bar(session.index, session.questions.length) +
          '<span class="quiz-position">' + position + '</span>' +
        '</div>' +
        '<p class="q-instruction">' + esc(q.prompt.hi) + '</p>' +
        promptBlock +
        '<div class="options" id="options">' + options + '</div>' +
        '<div id="feedback"></div>' +
      '</section>';
  }

  function answer(optionIndex) {
    if (!session || session.answered) return;
    var q = session.questions[session.index];
    var chosen = q.options[optionIndex];
    if (!chosen) return;

    session.answered = true;
    if (chosen.correct) session.correct += 1;
    Store.recordAnswer(q.item.id, chosen.correct);

    var buttons = el('options').querySelectorAll('.option');
    Array.prototype.forEach.call(buttons, function (button, i) {
      button.disabled = true;
      if (q.options[i].correct) button.classList.add('is-correct');
      else if (i === optionIndex) button.classList.add('is-wrong');
    });

    el('feedback').innerHTML =
      '<div class="feedback ' + (chosen.correct ? 'good' : 'bad') + '">' +
        '<p class="feedback-head">' +
          (chosen.correct ? '✓ बिल्कुल सही!' : '✗ सही जवाब यह था:') +
        '</p>' +
        '<p class="feedback-en" lang="en">' + esc(q.item.en) + '</p>' +
        '<p class="feedback-say">बोलिए: ' + esc(q.item.say) + '</p>' +
        '<p class="feedback-hi">मतलब: ' + esc(q.item.hi) + '</p>' +
        speakButtons(q.item.en) +
        '<button class="btn btn-primary btn-big" data-action="next">आगे बढ़ें &rarr;</button>' +
      '</div>';

    el('feedback').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function nextQuestion() {
    if (!session) return;
    session.index += 1;
    session.answered = false;
    if (session.index >= session.questions.length) Store.touchStreak();
    render();
    window.scrollTo(0, 0);
  }

  function viewResults() {
    var total = session.questions.length;
    var score = session.correct;
    var streak = Store.currentStreak();

    var message;
    if (score === total) message = 'शानदार! सब सही।';
    else if (score >= total * 0.6) message = 'बहुत अच्छे! अभ्यास जारी रखिए।';
    else message = 'कोई बात नहीं। दोबारा कीजिए, याद हो जाएगा।';

    return '<section class="results">' +
        '<p class="results-emoji" aria-hidden="true">' + (score >= total * 0.6 ? '🎉' : '💪') + '</p>' +
        '<h2>' + score + ' / ' + total + ' सही</h2>' +
        '<p class="results-message">' + esc(message) + '</p>' +
        (streak > 0 ? '<p class="streak-line">🔥 ' + streak + ' दिन से लगातार अभ्यास</p>' : '') +
        '<button class="btn btn-primary btn-big" data-action="start" data-pool="' + esc(session.poolId) + '">' +
          'एक बार और' +
        '</button>' +
        '<a class="btn btn-ghost btn-big" href="#/learn">पाठों पर वापस जाएँ</a>' +
      '</section>';
  }

  /* -------------------------------------------------------------- chrome */

  function applyFontScale() {
    document.documentElement.style.setProperty('--font-scale', Store.settings.fontScale);
  }

  function changeFont(delta) {
    var steps = [0.85, 1, 1.15, 1.3, 1.5];
    var current = steps.indexOf(Store.settings.fontScale);
    if (current === -1) current = 1;
    var next = Math.min(steps.length - 1, Math.max(0, current + delta));
    Store.updateSettings({ fontScale: steps[next] });
    applyFontScale();
    render();
  }

  function setActiveNav(route) {
    var tab = route.indexOf('/lesson') === 0 ? '/learn'
      : route.indexOf('/quiz') === 0 ? '/practice'
      : route;
    Array.prototype.forEach.call(document.querySelectorAll('.nav-item'), function (item) {
      var isActive = item.getAttribute('href') === '#' + tab;
      item.classList.toggle('is-active', isActive);
      if (isActive) item.setAttribute('aria-current', 'page');
      else item.removeAttribute('aria-current');
    });
  }

  function currentRoute() {
    var hash = window.location.hash.replace(/^#/, '');
    return hash || '/learn';
  }

  function go(hash) {
    if (window.location.hash === hash) render();
    else window.location.hash = hash;
  }

  function render() {
    var route = currentRoute();
    var html;

    if (route.indexOf('/lesson/') === 0) {
      html = viewLesson(route.slice('/lesson/'.length));
    } else if (route === '/practice') {
      html = viewPractice();
    } else if (route === '/quiz') {
      html = viewQuiz();
    } else if (route === '/progress') {
      html = viewProgress();
    } else if (route === '/learn') {
      html = viewLearn();
    } else {
      html = viewNotFound();
    }

    root.innerHTML = html;
    setActiveNav(route);

    /* The listening question should play as soon as it appears, but browsers
       only allow speech after a user gesture — which starting the session
       counts as, so this works from the second question onward. */
    if (route === '/quiz' && session && !session.answered) {
      var q = session.questions[session.index];
      if (q && q.kind === 'listen') Speech.say(q.item.en);
    }
  }

  /* ------------------------------------------------------------- actions */

  function onClick(event) {
    var node = event.target;
    if (!node || typeof node.closest !== 'function') return;
    var target = node.closest('[data-action]');
    if (!target) return;
    var action = target.getAttribute('data-action');

    if (action === 'speak') {
      Speech.say(target.getAttribute('data-text'), target.getAttribute('data-speed'));
      var itemId = target.getAttribute('data-item');
      if (itemId) Store.recordView(itemId);
      return;
    }
    if (action === 'start') {
      Speech.stop();
      startSession(target.getAttribute('data-pool'));
      return;
    }
    if (action === 'answer') {
      answer(parseInt(target.getAttribute('data-index'), 10));
      return;
    }
    if (action === 'next') {
      Speech.stop();
      nextQuestion();
      return;
    }
    if (action === 'quit') {
      Speech.stop();
      session = null;
      go('#/practice');
      return;
    }
    if (action === 'font') {
      changeFont(parseInt(target.getAttribute('data-delta'), 10));
      return;
    }
    if (action === 'reset') {
      if (window.confirm('क्या आप वाकई सारी प्रगति मिटाना चाहते हैं? यह वापस नहीं आएगी।')) {
        Store.reset();
        applyFontScale();
        render();
      }
    }
  }

  return {
    start: function () {
      root = el('view');
      applyFontScale();
      document.addEventListener('click', onClick);
      /* Listen buttons are only drawn once we know a voice exists. If the
         voice list arrives late, redraw — but never mid-question, which would
         wipe the answer feedback the learner is reading. */
      Speech.onVoiceReady(function () {
        if (currentRoute() !== '/quiz') render();
      });
      window.addEventListener('hashchange', function () {
        Speech.stop();
        render();
        window.scrollTo(0, 0);
      });
      render();
      registerServiceWorker();
    }
  };
})();

/*
 * Offline support for the hosted build. Skipped for the single-file bundle
 * (which has no separate files to cache) and on file://, where service
 * workers are unavailable and registering only logs an error.
 */
function registerServiceWorker() {
  if (window.__BUNDLED__) return;
  if (!('serviceWorker' in navigator)) return;
  /* isSecureContext is exactly the condition the API requires: true for
     https and for localhost/127.0.0.1, false for file:// . */
  if (!window.isSecureContext) return;
  navigator.serviceWorker.register('sw.js').catch(function () {
    /* Offline support is a bonus; the app works fine without it. */
  });
}

document.addEventListener('DOMContentLoaded', function () {
  App.start();
});
