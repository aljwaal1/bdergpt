const assert = require('node:assert/strict');
const { test } = require('node:test');
const { createPlayer, selectVoice } = require('../audio.js');
const voice = (lang, name = '', props = {}) => ({lang, name, localService: true, ...props});

test('selects local language only, preferring clear regional voices', () => {
  const match = voice('ar-JO', 'Enhanced');
  assert.equal(selectVoice([voice('en-US'), voice('ar-JO', 'Online', {localService:false}), voice('ar-SA'), match], 'ar-JO'), match);
  assert.equal(selectVoice([voice('ar-SA', 'Majed'), voice('ar-EG')], 'ar-JO').lang, 'ar-SA');
  assert.equal(selectVoice([voice('ar-US')], 'en-US'), null);
  assert.equal(selectVoice([voice('ar-JO', '', {localService:false})], 'ar-JO'), null);
  assert.equal(selectVoice([voice('en-GB'), voice('en_US')], 'en-US').lang, 'en_US');
});
function harness(voices = [voice('ar-SA'), voice('en-US')]) {
  const messages = [], utterances = [], audios = [], revoked = [], timers = new Map();
  let timeId = 0, cancels = 0;
  const player = createPlayer({
    synthesis: {getVoices: () => voices, speak: u => utterances.push(u), cancel: () => cancels++},
    Utterance: class { constructor(text) {this.text = text;} },
    audio: url => {
      const media = {url, pause(){this.paused = true;}, removeAttribute(){}, load(){}, play(){return Promise.resolve();}};
      audios.push(media);
      return media;
    },
    urlFor: () => 'blob:parent', revoke: url => revoked.push(url),
    schedule: fn => {timers.set(++timeId, fn); return timeId;},
    unschedule: id => timers.delete(id),
    status: (key, active) => messages.push([key, active]),
  });
  return {player, messages, utterances, audios, revoked, timers, cancels: () => cancels, voices};
}
test('uses selected local language and slow rate synchronously, latest tap wins', () => {
  const h = harness();
  h.player.speak('سَلَام', 'ar-JO', true);
  assert.equal(h.utterances[0].lang, 'ar-SA');
  assert(h.utterances[0].rate < 0.8);
  const oldError = h.utterances[0].onerror;
  h.player.speak('hello', 'en-US', false);
  assert.equal(h.utterances[1].lang, 'en-US');
  assert.equal(h.cancels(), 1);
  oldError({error:'interrupted'});
  assert.deepEqual(h.messages.at(-1), ['starting', true]);
  h.utterances[1].onstart();
  assert.deepEqual(h.messages.at(-1), ['device', true]);
  h.utterances[1].onend();
  assert.deepEqual(h.messages.at(-1), ['idle', false]);
});
test('does not silently use the wrong or remote voice; waits for a new tap', () => {
  const h = harness([]);
  h.player.speak('hello', 'en-US');
  assert.equal(h.utterances.length, 0);
  assert.equal(h.messages.at(-1)[0], 'loadingVoices');
  h.voices.push(voice('ar-SA'));
  h.player.speak('hello', 'en-US');
  assert.equal(h.messages.at(-1)[0], 'enVoiceMissing');
  h.voices.push(voice('en-US'));
  assert.equal(h.utterances.length, 0);
  h.player.speak('hello', 'en-US');
  const timeout = h.timers.values().next().value;
  timeout();
  assert.equal(h.messages.at(-1)[0], 'speechError');
});
test('recorded or packaged audio is released when replaced, and rejects stale events', async () => {
  const h = harness();
  h.player.media({blob:{}}, 'recording');
  const late = h.audios[0].onerror;
  h.player.media({src:'assets/audio/animals/meow.mp3'}, 'animal');
  assert.equal(h.audios[0].paused, true);
  assert.deepEqual(h.revoked, ['blob:parent']);
  await Promise.resolve();
  late();
  assert.deepEqual(h.messages.at(-1), ['animal', true]);
  h.player.stop();
  assert.equal(h.audios[1].paused, true);
  assert.deepEqual(h.messages.at(-1), ['idle', false]);
});
