/*
 * Question generation for practice sessions.
 *
 * Three question shapes, all multiple choice with four options. Nothing is
 * timed and nothing is typed: reading Hindi and tapping a large button is the
 * only interaction required.
 *
 *   meaning  - shows the Hindi, learner picks the English sentence
 *   reverse  - shows the English, learner picks the Hindi meaning
 *   listen   - plays the English aloud, learner picks what they heard
 */

var Quiz = (function () {

  function shuffle(list) {
    var out = list.slice();
    for (var i = out.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }

  /*
   * Score every phrase by how badly it needs review, lowest first:
   *   phrases answered wrong recently come first,
   *   then phrases never seen,
   *   then whatever was practised longest ago.
   */
  function priority(item) {
    var s = Store.statsFor(item.id);
    if (s.wrong > s.correct) return 0;
    if (s.seen === 0) return 1;
    if (Store.isLearnt(item.id)) return 3;
    return 2;
  }

  function selectItems(pool, count) {
    var ranked = shuffle(pool).sort(function (a, b) {
      var diff = priority(a) - priority(b);
      if (diff !== 0) return diff;
      return (Store.statsFor(a.id).last || 0) - (Store.statsFor(b.id).last || 0);
    });
    return ranked.slice(0, Math.min(count, ranked.length));
  }

  /* Distractors are drawn from the same lesson first — same topic makes the
     choice meaningful rather than obvious. */
  function pickDistractors(answer, pool, howMany) {
    var sameLesson = pool.filter(function (item) {
      return item.lessonId === answer.lessonId && item.id !== answer.id;
    });
    var elsewhere = Lessons.allItems.filter(function (item) {
      return item.lessonId !== answer.lessonId;
    });

    var picked = shuffle(sameLesson).slice(0, howMany);
    if (picked.length < howMany) {
      picked = picked.concat(shuffle(elsewhere).slice(0, howMany - picked.length));
    }
    return picked;
  }

  function buildQuestion(answer, pool, kind) {
    var distractors = pickDistractors(answer, pool, 3);
    var options = shuffle([answer].concat(distractors)).map(function (item) {
      return {
        id: item.id,
        label: kind === 'reverse' ? item.hi : item.en,
        correct: item.id === answer.id
      };
    });

    var prompts = {
      meaning: { hi: 'इसे अंग्रेज़ी में कैसे कहेंगे?', text: answer.hi },
      reverse: { hi: 'इसका मतलब क्या है?', text: answer.en },
      listen: { hi: 'सुनिए और चुनिए — आपने क्या सुना?', text: null }
    };

    return {
      kind: kind,
      item: answer,
      prompt: prompts[kind],
      options: options
    };
  }

  /*
   * Build a session.
   *   pool  - the phrases to draw from (one lesson, or everything)
   *   count - how many questions
   */
  function build(pool, count) {
    var kinds = ['meaning', 'reverse'];
    if (Speech.hasVoice()) kinds.push('listen');

    /* A four-option question needs at least four phrases to choose between. */
    if (pool.length < 4) return [];

    return selectItems(pool, count).map(function (item, index) {
      return buildQuestion(item, pool, kinds[index % kinds.length]);
    });
  }

  return {
    build: build,
    forLesson: function (lesson, count) {
      return build(lesson.items, count || Math.min(10, lesson.items.length));
    },
    daily: function (count) {
      return build(Lessons.allItems, count || 10);
    }
  };
})();
