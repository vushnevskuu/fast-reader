/**
 * Speed Reader AI — TTS Engine (Web Speech API)
 * Free browser TTS for hybrid RSVP + voice.
 */
(function () {
  let synth = null;
  let currentUtterance = null;

  function init() {
    if (typeof speechSynthesis !== 'undefined') synth = speechSynthesis;
    return !!synth;
  }

  function speak(text, options = {}) {
    if (!synth && !init()) return;
    stop();
    const u = new SpeechSynthesisUtterance(String(text).slice(0, 200));
    u.rate = options.rate ?? 1;
    u.pitch = options.pitch ?? 1;
    u.volume = options.volume ?? 1;
    if (options.lang) u.lang = options.lang;
    if (options.voice) u.voice = options.voice;
    currentUtterance = u;
    synth.speak(u);
  }

  function stop() {
    if (synth) synth.cancel();
    currentUtterance = null;
  }

  function getVoices() {
    return init() ? speechSynthesis.getVoices() : [];
  }

  if (typeof window !== 'undefined') {
    window.SpeedReaderTtsEngine = { speak, stop, getVoices, init };
  }
})();
