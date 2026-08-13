/*
 * Progress and settings, kept in localStorage.
 *
 * There is no backend and no account, so everything lives on the one device.
 * If localStorage is unavailable (private browsing on some old phones), we
 * fall back to an in-memory object so the app still works for the session.
 */

var Store = (function () {
  var KEY = 'angrezi-progress-v1';

  var defaults = {
    version: 1,
    /* itemId -> { seen, correct, wrong, last } */
    items: {},
    /* 'YYYY-MM-DD' -> number of questions answered that day */
    days: {},
    streak: { count: 0, longest: 0, lastDay: null },
    settings: { fontScale: 1, rate: 0.8 }
  };

  var memoryFallback = null;
  var state = load();

  function canUseLocalStorage() {
    try {
      window.localStorage.setItem('__t', '1');
      window.localStorage.removeItem('__t');
      return true;
    } catch (err) {
      return false;
    }
  }

  var persistent = canUseLocalStorage();

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function load() {
    if (!canUseLocalStorage()) {
      memoryFallback = memoryFallback || clone(defaults);
      return memoryFallback;
    }
    try {
      var raw = window.localStorage.getItem(KEY);
      if (!raw) return clone(defaults);
      var parsed = JSON.parse(raw);
      /* Merge onto defaults so a stored object from an older build still has
         every key the current code expects. */
      var merged = clone(defaults);
      Object.keys(merged).forEach(function (key) {
        if (parsed[key] === undefined) return;
        if (key === 'streak' || key === 'settings') {
          Object.keys(merged[key]).forEach(function (sub) {
            if (parsed[key][sub] !== undefined) merged[key][sub] = parsed[key][sub];
          });
        } else {
          merged[key] = parsed[key];
        }
      });
      return merged;
    } catch (err) {
      return clone(defaults);
    }
  }

  function save() {
    if (!persistent) {
      memoryFallback = state;
      return;
    }
    try {
      window.localStorage.setItem(KEY, JSON.stringify(state));
    } catch (err) {
      /* Quota full or storage disabled mid-session: keep going in memory. */
      persistent = false;
      memoryFallback = state;
    }
  }

  function today() {
    var d = new Date();
    return d.getFullYear() + '-' +
      String(d.getMonth() + 1).padStart(2, '0') + '-' +
      String(d.getDate()).padStart(2, '0');
  }

  function daysBetween(fromKey, toKey) {
    var a = new Date(fromKey + 'T00:00:00');
    var b = new Date(toKey + 'T00:00:00');
    return Math.round((b - a) / 86400000);
  }

  function statsFor(itemId) {
    return state.items[itemId] || { seen: 0, correct: 0, wrong: 0, last: null };
  }

  /* A phrase counts as "learnt" once it has been answered right twice and is
     not currently in a wrong-answer streak. Deliberately forgiving. */
  function isLearnt(itemId) {
    var s = statsFor(itemId);
    return s.correct >= 2 && s.correct > s.wrong;
  }

  return {
    get settings() { return state.settings; },
    get streak() { return state.streak; },

    today: today,
    statsFor: statsFor,
    isLearnt: isLearnt,

    isPersistent: function () { return persistent; },

    recordView: function (itemId) {
      var s = statsFor(itemId);
      s.seen += 1;
      s.last = Date.now();
      state.items[itemId] = s;
      save();
    },

    recordAnswer: function (itemId, wasCorrect) {
      var s = statsFor(itemId);
      s.seen += 1;
      s.last = Date.now();
      if (wasCorrect) s.correct += 1; else s.wrong += 1;
      state.items[itemId] = s;

      var key = today();
      state.days[key] = (state.days[key] || 0) + 1;
      save();
    },

    /* Called when a practice session finishes. Extends the streak if the last
       practice was yesterday, restarts it if there was a gap. */
    touchStreak: function () {
      var key = today();
      var streak = state.streak;
      if (streak.lastDay === key) return streak;

      if (streak.lastDay && daysBetween(streak.lastDay, key) === 1) {
        streak.count += 1;
      } else {
        streak.count = 1;
      }
      streak.lastDay = key;
      if (streak.count > streak.longest) streak.longest = streak.count;
      save();
      return streak;
    },

    /* The streak is stale if the user has not practised today or yesterday. */
    currentStreak: function () {
      var streak = state.streak;
      if (!streak.lastDay) return 0;
      var gap = daysBetween(streak.lastDay, today());
      return gap <= 1 ? streak.count : 0;
    },

    answeredToday: function () {
      return state.days[today()] || 0;
    },

    lessonProgress: function (lesson) {
      var learnt = 0;
      lesson.items.forEach(function (item) {
        if (isLearnt(item.id)) learnt += 1;
      });
      return { learnt: learnt, total: lesson.items.length };
    },

    totalLearnt: function () {
      return Lessons.allItems.filter(function (item) {
        return isLearnt(item.id);
      }).length;
    },

    updateSettings: function (patch) {
      Object.keys(patch).forEach(function (key) {
        state.settings[key] = patch[key];
      });
      save();
    },

    reset: function () {
      state = clone(defaults);
      save();
    }
  };
})();
