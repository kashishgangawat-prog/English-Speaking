/*
 * Text-to-speech wrapper around the browser's built-in speechSynthesis.
 *
 * No audio files are shipped: every phrase is spoken by the device. We prefer
 * an Indian English voice when one is installed, since that is the accent the
 * learner will actually hear at the bank or the hospital.
 */

var Speech = (function () {
  var synth = window.speechSynthesis || null;
  var chosenVoice = null;
  var voicesReady = false;
  var readyCallbacks = [];

  /* Ordered by how useful the accent is to an Indian learner. */
  var LOCALE_PREFERENCE = ['en-IN', 'en-GB', 'en-AU', 'en-US'];

  function announceReady() {
    if (!voicesReady) return;
    var pending = readyCallbacks;
    readyCallbacks = [];
    pending.forEach(function (fn) { fn(); });
  }

  function pickVoice() {
    if (!synth || voicesReady) return;
    var voices = synth.getVoices();
    if (!voices.length) return;

    for (var i = 0; i < LOCALE_PREFERENCE.length && !chosenVoice; i++) {
      var wanted = LOCALE_PREFERENCE[i].toLowerCase();
      chosenVoice = voices.filter(function (voice) {
        return (voice.lang || '').toLowerCase().replace('_', '-') === wanted;
      })[0] || null;
    }

    if (!chosenVoice) {
      chosenVoice = voices.filter(function (voice) {
        return (voice.lang || '').toLowerCase().indexOf('en') === 0;
      })[0] || null;
    }

    voicesReady = !!chosenVoice;
    announceReady();
  }

  if (synth) {
    pickVoice();
    /* Chrome loads voices asynchronously and fires this once they arrive. */
    if (typeof synth.addEventListener === 'function') {
      synth.addEventListener('voiceschanged', pickVoice);
    } else {
      synth.onvoiceschanged = pickVoice;
    }
  }

  return {
    isSupported: function () { return !!synth; },

    /* Some budget Android builds expose speechSynthesis but ship no English
       voice at all. Callers that depend on actually hearing something — the
       listening questions — check this rather than isSupported(). */
    hasVoice: function () {
      if (!synth) return false;
      if (!voicesReady) pickVoice();
      return voicesReady;
    },

    /* Chrome populates the voice list asynchronously, so the first render can
       happen before we know whether audio is available. Callers register here
       to redraw once a voice turns up. Fires at most once. */
    onVoiceReady: function (callback) {
      if (!synth) return;
      if (voicesReady) { callback(); return; }
      readyCallbacks.push(callback);
    },

    /* rate: 'normal' uses the saved preference, 'slow' is deliberately
       laboured so each word can be copied. */
    say: function (text, speed) {
      if (!synth || !text) return false;
      try {
        synth.cancel();
        var utterance = new window.SpeechSynthesisUtterance(text);
        if (chosenVoice) {
          utterance.voice = chosenVoice;
          utterance.lang = chosenVoice.lang;
        } else {
          utterance.lang = 'en-IN';
        }
        utterance.rate = speed === 'slow' ? 0.55 : (Store.settings.rate || 0.8);
        utterance.pitch = 1;
        synth.speak(utterance);
        return true;
      } catch (err) {
        return false;
      }
    },

    stop: function () {
      if (synth) synth.cancel();
    },

    voiceName: function () {
      if (!synth) return null;
      if (!voicesReady) pickVoice();
      return chosenVoice ? chosenVoice.name + ' (' + chosenVoice.lang + ')' : null;
    }
  };
})();
