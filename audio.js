(function (scope) {
  'use strict';
  function normalLang(lang) {
    return String(lang || '').toLowerCase().replace(/_/g, '-');
  }

  function selectVoice(voices, requested) {
    const target = normalLang(requested);
    const language = target.split('-')[0];
    const preference = language === 'ar' ? ['ar-jo', 'ar-sa', 'ar-001', 'ar-ae', 'ar-eg'] : ['en-us', 'en-gb', 'en-ca', 'en-au'];
    const score = voice => {
      const dialect = normalLang(voice.lang);
      const region = preference.indexOf(dialect);
      const quality = /premium|enhanced|مُحسّن|محسن/i.test(voice.name || '') ? 15 : 0;
      return (dialect === target ? 100 : 0) + (region < 0 ? 0 : 30 - region * 6) + quality + (voice.default ? 1 : 0);
    };
    return Array.from(voices || [])
      .filter(voice => voice && voice.localService === true && normalLang(voice.lang).split('-')[0] === language)
      .sort((a, b) => score(b) - score(a) || String(a.name || '').localeCompare(String(b.name || '')))[0] || null;
  }

  function createPlayer({ synthesis, Utterance, audio, urlFor, revoke, schedule, unschedule, status }) {
    let current = null;
    function cleanup() {
      const previous = current;
      current = null;
      if (!previous) return;
      if (previous.timer != null) unschedule(previous.timer);
      if (previous.utterance) {
        const u = previous.utterance;
        u.onstart = u.onerror = u.onend = null;
        if (!previous.finished) {
          try { synthesis.cancel(); } catch {}
        }
      }
      if (previous.media) {
        const m = previous.media;
        m.onended = m.onerror = null;
        try { m.pause(); m.removeAttribute('src'); m.load(); } catch {}
      }
      if (previous.blobURL) revoke(previous.blobURL);
    }
    function stop() {
      cleanup();
      status('idle', false);
    }
    function finish(ticket, reason, completed = false) {
      if (current !== ticket) return;
      ticket.finished = completed;
      cleanup();
      status(reason, false);
    }
    function speak(raw, requested, slow = false) {
      cleanup();
      const text = String(raw ?? '').trim();
      if (!text) return status('idle', false);
      if (!synthesis || !Utterance) return status('speechUnsupported', false);
      const ticket = {};
      current = ticket;
      try {
        const voices = Array.from(synthesis.getVoices() || []);
        const voice = selectVoice(voices, requested);
        if (!voice) return finish(ticket, !voices.length ? 'loadingVoices' : normalLang(requested).startsWith('ar') ? 'arVoiceMissing' : 'enVoiceMissing');
        const u = ticket.utterance = new Utterance(text);
        // Match the actual selected dialect rather than requiring Jordanian support on iOS.
        u.lang = voice.lang;
        u.voice = voice;
        u.rate = slow ? (normalLang(requested).startsWith('ar') ? 0.72 : 0.76) : 0.90;
        u.pitch = 1;
        u.onerror = () => finish(ticket, 'speechError');
        u.onend = () => finish(ticket, 'idle', true);
        u.onstart = () => {
          if (current !== ticket) return;
          unschedule(ticket.timer);
          ticket.timer = schedule(() => finish(ticket, 'speechError'), Math.max(13000, text.length * 140));
          status('device', true);
        };
        ticket.timer = schedule(() => finish(ticket, 'speechError'), 5500);
        status('starting', true);
        // Invoke directly in the tap. Do not retry via timer or voiceschanged.
        synthesis.speak(u);
      } catch {
        finish(ticket, 'speechError');
      }
    }
    function media({ blob, src }, label, onFailure) {
      cleanup();
      const ticket = {};
      current = ticket;
      const fail = () => {
        if (current !== ticket) return;
        finish(ticket, label === 'animal' ? 'animalError' : 'recordingError', true);
        onFailure?.();
      };
      try {
        const m = ticket.media = audio(blob ? (ticket.blobURL = urlFor(blob)) : src);
        m.onended = () => finish(ticket, 'idle', true);
        m.onerror = fail;
        ticket.timer = schedule(fail, 7000);
        status('starting', true);
        Promise.resolve(m.play()).then(() => {
          if (current !== ticket) return;
          unschedule(ticket.timer);
          ticket.timer = null;
          status(label, true);
        }, fail);
      } catch { fail(); }
    }
    return { stop, speak, media };
  }

  const api = { selectVoice, createPlayer };
  if (typeof module !== 'undefined') module.exports = api;
  if (scope) scope.BadrAudio = api;
})(typeof window === 'undefined' ? null : window);
