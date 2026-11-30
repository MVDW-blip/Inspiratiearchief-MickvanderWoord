#!/usr/bin/osascript -l JavaScript
//
//  alive.js: something lives inside your MacBook.
//
//    · a heart you feel in the trackpad (rest a finger on it)
//      and see in the keyboard light: off → full on every beat
//    · moving the mouse makes its heart race, and the faster it goes the more irregular it gets
//    · it talks: a language of its own that means nothing, whenever it feels like it.
//      murmurs, questions, sudden bursts it cuts off, long silences, stretched-out words, stutters.
//      it keeps reusing some of its words, so you start to think they mean something.
//    · it overhears the internet: every minute or so it picks up a random Wikipedia article
//      (Dutch or English). Fragments of it come out of its mouth, real words creep into
//      its own language, and sometimes it slowly asks the title, as if it is wondering about it.
//
//    · its teeth: open ~/Downloads/alive-teeth/index.html (it opens by itself in Chrome).
//      every time it speaks, the teeth move along and the words appear underneath.
//
//  There is nothing behind it: a few timers, a lot of randomness, the mouse, and whatever
//  Wikipedia happens to hand it. The only thing it sends out is a request for a random article.
//
//  Start (in Terminal):  osascript -l JavaScript ~/Downloads/alive.js
//  Stop:  hold shift + option for a second (the keyboard light goes back to how it was)
//  If you pressed ctrl + C instead, put the keyboard light back with:
//    osascript -l JavaScript ~/Downloads/alive.js reset
//

ObjC.import('Cocoa');

// ---------- tune it here ----------
const CONFIG = {
  // heart
  heart: true,
  heartRest: 60,          // beats per minute while the mouse is still
  heartMax: 170,          // while you keep moving the mouse a lot
  restless: 1,            // how irregular the heart is (0 = metronome, 2 = very)
  moveGain: 0.6,          // how quickly moving the mouse speeds it up
  moveCalm: 6,            // seconds it takes to calm down once the mouse is still

  // keyboard light
  keyboard: true,
  keyLow: 0,              // between beats (0 = off)
  keyHigh: 1,             // on every beat (1 = full)
  flashHold: 0.05,        // seconds each beat stays at full before snapping off

  // voice
  talk: true,
  mainVoice: 'Whisper',   // the voice it uses most (falls back to another if it isn't installed)
  otherVoices: ['Fred', 'Kathy', 'Ralph', 'Albert', 'Xander', 'Ellen', 'Samantha', 'Daniel'],
  otherVoiceChance: 0.2,  // how often it suddenly speaks in a different voice (0–1)
  chatty: 1,              // 0.5 = quiet and shy, 1 = normal, 2 = can't stop talking
  showWords: true,        // print what it says in Terminal

  // the internet
  internet: true,         // overhear random Wikipedia articles and mix them into its talk
  languages: ['nl', 'en'],
  fetchEvery: [40, 120],  // seconds between overhearing something new
  dutchVoices: ['Xander', 'Ellen'], // used for Dutch fragments, if installed

  // the teeth page
  teeth: true,            // tell the teeth page what it says and when its heart beats
  openTeeth: true,        // open the teeth page in Chrome when it starts
  teethFolder: '/Downloads/alive-teeth',

  fps: 40,
};
// ----------------------------------

const rand = (a, b) => a + Math.random() * (b - a);
const randInt = (a, b) => Math.floor(rand(a, b + 1));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const lerp = (a, b, k) => a + (b - a) * k;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const log = (s) => console.log(s);
const now = () => Date.now() / 1000;
function weighted(options) { // [[value, weight], …]
  let total = 0; for (const o of options) total += o[1];
  let r = Math.random() * total;
  for (const o of options) { r -= o[1]; if (r <= 0) return o[0]; }
  return options[options.length - 1][0];
}

// =====================================================================
//  keyboard light
// =====================================================================
const HOME = $.NSHomeDirectory().js;
const SAVED = HOME + '/.alive-keyboard.json';
const kb = { client: null, id: 1, last: -1 };

function keyboardConnect() {
  try {
    $.NSBundle.bundleWithPath('/System/Library/PrivateFrameworks/CoreBrightness.framework').load;
    kb.client = $.NSClassFromString('KeyboardBrightnessClient').alloc.init;
    try {
      const ids = kb.client.copyKeyboardBacklightIDs;
      if (ids && ids.count > 0) kb.id = ids.objectAtIndex(0).unsignedLongLongValue;
    } catch (e) {}
    return true;
  } catch (e) {
    log('keyboard light not available (' + e + ')');
    kb.client = null;
    return false;
  }
}
function readFile(p) {
  try { const s = $.NSString.stringWithContentsOfFileEncodingError(p, $.NSUTF8StringEncoding, null); return s.isNil() ? null : s.js; } catch (e) { return null; }
}
function writeFile(p, text) {
  try { $.NSString.alloc.initWithUTF8String(text).writeToFileAtomicallyEncodingError(p, true, $.NSUTF8StringEncoding, null); } catch (e) {}
}
function removeFile(p) {
  try { $.NSFileManager.defaultManager.removeItemAtPathError(p, null); } catch (e) {}
}
function keyboardTakeOver() {
  if (!readFile(SAVED)) { // remember how it was (unless an earlier run already did)
    let level = 0.5, auto = true;
    try { level = kb.client.brightnessForKeyboard(kb.id); } catch (e) {}
    try { auto = !!kb.client.isAutoBrightnessEnabledForKeyboard(kb.id); } catch (e) {}
    writeFile(SAVED, JSON.stringify({ level: level, auto: auto }));
  }
  try { kb.client.enableAutoBrightnessForKeyboard(false, kb.id); } catch (e) {}
  try { kb.client.suspendIdleDimmingForKeyboard(true, kb.id); } catch (e) {}
}
function keyboardSet(v) {
  v = clamp(v, 0, 1);
  if (Math.abs(v - kb.last) < 0.004) return;
  kb.last = v;
  try { kb.client.setBrightnessForKeyboard(v, kb.id); } catch (e) {}
}
function keyboardGiveBack() {
  if (!kb.client) return;
  const saved = JSON.parse(readFile(SAVED) || '{"level":0.5,"auto":true}');
  try { kb.client.suspendIdleDimmingForKeyboard(false, kb.id); } catch (e) {}
  try { kb.client.setBrightnessForKeyboard(saved.level, kb.id); } catch (e) {}
  try { if (saved.auto) kb.client.enableAutoBrightnessForKeyboard(true, kb.id); } catch (e) {}
  removeFile(SAVED);
}

// =====================================================================
//  the teeth page: everything it says (and every heartbeat) goes to feed.js
// =====================================================================
const TEETH_DIR = HOME + CONFIG.teethFolder;
const feed = { seq: 0, text: '', source: null, rate: 170, start: 0, end: 0, speaking: false, cut: false, beat: 0, hr: 60, ex: 0 };
function writeFeed() {
  if (!CONFIG.teeth) return;
  writeFile(TEETH_DIR + '/feed.js', 'aliveFeed(' + JSON.stringify(feed) + ');');
}

// =====================================================================
//  trackpad
// =====================================================================
let haptic = null;
function tap(strong) {
  if (!haptic) return;
  try { haptic.performFeedbackPatternPerformanceTime(strong ? 2 : 0, 1); } catch (e) {}
}

// =====================================================================
//  senses
// =====================================================================
let lastMouse = null;
function mouseMovement(dt) {
  try {
    const m = $.NSEvent.mouseLocation;
    const speed = lastMouse && dt > 0 ? Math.hypot(m.x - lastMouse.x, m.y - lastMouse.y) / dt : 0; // px per second
    lastMouse = { x: m.x, y: m.y };
    return clamp(speed / 1000, 0, 1.5);
  } catch (e) { return 0; }
}
function stopKeysHeld() { // shift + option
  try {
    const f = Number($.NSEvent.modifierFlags);
    return (f & 0x20000) !== 0 && (f & 0x80000) !== 0;
  } catch (e) { return false; }
}

// =====================================================================
//  heart
// =====================================================================
const heart = { excited: 0, flashAt: -9, hr: CONFIG.heartRest, nextBeat: now() + 0.5, beats: [] };

function scheduleBeat(t, hr, strength) { // "lub" then "dub"
  const gap = clamp(0.22 * 60 / hr, 0.09, 0.26) * rand(0.85, 1.2);
  heart.beats.push({ at: t, strong: true, power: strength });
  if (strength > 1.1) heart.beats.push({ at: t + 0.03, strong: true, power: 0 }); // extra hard: a double tap
  heart.beats.push({ at: t + gap, strong: false, power: strength * rand(0.45, 0.65) });
  heart.beats.sort((a, b) => a.at - b.at);
}

function heartTick(t, dt) {
  heart.excited = clamp(heart.excited + mouseMovement(dt) * CONFIG.moveGain * dt, 0, 1) * Math.exp(-dt / CONFIG.moveCalm);
  const ex = heart.excited;
  let hr = lerp(CONFIG.heartRest, CONFIG.heartMax, ex);
  hr *= 1 + 0.05 * Math.sin(t * 0.23) + 0.03 * Math.sin(t * 0.71 + 2); // slowly wandering
  heart.hr = hr;

  if (t >= heart.nextBeat) {
    const r = Math.random(), wild = CONFIG.restless * (0.5 + ex);
    let interval = (60 / hr) * (1 + rand(-0.1, 0.1) * wild);
    if (r < 0.05 * wild) {            // skipped beat: nothing now, the next one lands harder
      interval *= 1.6;
      heart.beats.push({ at: t + interval, strong: true, power: 1.25 });
      interval *= 1.7;
    } else if (r < 0.11 * wild) {     // an early, weak extra beat
      scheduleBeat(t, hr, 0.6);
      interval *= rand(0.45, 0.6);
    } else if (ex > 0.6 && r < 0.2 * wild) { // a flutter when it's very excited
      scheduleBeat(t, hr, 0.9);
      heart.beats.push({ at: t + 0.14, strong: true, power: 0.7 });
      interval *= rand(0.8, 1.1);
    } else {
      scheduleBeat(t, hr, rand(0.92, 1.08));
    }
    heart.nextBeat = t + interval;
  }

  while (heart.beats.length && heart.beats[0].at <= t) {
    const b = heart.beats.shift();
    tap(b.strong);
    if (b.power > 0) heart.flashAt = t;
    if (b.strong && b.power > 0) { feed.beat++; feed.hr = Math.round(hr); feed.ex = Math.round(ex * 100) / 100; writeFeed(); }
  }
}

function keyboardTick(t) {
  if (!kb.client) return;
  const since = t - heart.flashAt;
  const hold = Math.min(CONFIG.flashHold, 3 / heart.hr), fade = Math.min(0.035, 1.6 / heart.hr);
  const flash = since < hold ? 1 : Math.exp(-(since - hold) / fade);
  keyboardSet(lerp(CONFIG.keyLow, CONFIG.keyHigh, flash));
}

// =====================================================================
//  its language: sounds that mean nothing
// =====================================================================
const ONSETS = ['', '', 'b', 'd', 'f', 'g', 'h', 'k', 'l', 'm', 'n', 'p', 'r', 's', 't', 'v', 'w', 'z',
  'sch', 'kr', 'gl', 'fl', 'tr', 'sn', 'bl', 'dr', 'vl', 'zw', 'j', 'sl', 'gr', 'pr'];
const VOWELS = ['a', 'e', 'i', 'o', 'u', 'oe', 'ie', 'ee', 'aa', 'oo', 'ui', 'ij', 'au', 'ou', 'eu', 'y'];
const CODAS = ['', '', '', '', 'n', 'm', 'k', 't', 's', 'l', 'r', 'p', 'ng', 'rt', 'st', 'f', 'ch'];

function syllable() { return pick(ONSETS) + pick(VOWELS) + pick(CODAS); }
function newWord() {
  let w = ''; const n = weighted([[1, 4], [2, 5], [3, 2], [4, 0.5]]);
  for (let i = 0; i < n; i++) w += syllable();
  return w;
}
// a small vocabulary it keeps coming back to, slowly changing over time
const lexicon = []; for (let i = 0; i < 24; i++) lexicon.push(newWord());
function aWord() {
  if (Math.random() < 0.7) return pick(lexicon);
  const w = newWord();
  if (Math.random() < 0.3) lexicon[Math.floor(Math.random() * lexicon.length)] = w; // it learns a "new word"
  return w;
}
function phrase(nWords, opts) {
  const parts = [];
  for (let i = 0; i < nWords; i++) {
    let w = aWord();
    if (opts.wobble && Math.random() < 0.25) w = '[[pbas ' + randInt(28, 62) + ']] ' + w;  // pitch jumps mid-sentence
    if (opts.wobble && Math.random() < 0.15) w = '[[rate ' + randInt(90, 380) + ']] ' + w; // speed jumps
    if (Math.random() < 0.08) w = '[[emph +]] ' + w;
    parts.push(w);
    if (i < nWords - 1) {
      const r = Math.random();
      if (r < 0.12) parts.push(',');
      else if (r < 0.18) parts.push('[[slnc ' + randInt(150, 900) + ']]');
    }
  }
  return parts.join(' ').replace(/ ,/g, ',');
}

// =====================================================================
//  the internet: it overhears random Wikipedia articles
// =====================================================================
let app = null;
const net = { pending: null, nextAt: 0, heard: [], dutchVoice: null };

function netStart(t) {
  const lang = pick(CONFIG.languages);
  const file = '/tmp/alive-net-' + Math.floor(Math.random() * 1e9) + '.json';
  const rest = 'https://' + lang + '.wikipedia.org/api/rest_v1/page/random/summary';
  const action = 'https://' + lang + '.wikipedia.org/w/api.php?action=query&format=json&generator=random&grnnamespace=0&prop=extracts&exintro=1&explaintext=1&exsentences=5';
  const ua = 'alive/1.0 (personal art project)';
  // fetch in the background, so its heart never waits for the internet
  const cmd = "(curl -sfL -m 10 -A '" + ua + "' -o '" + file + "' '" + rest + "' || curl -sf -m 10 -A '" + ua + "' -o '" + file + "' '" + action + "') > /dev/null 2>&1 &";
  try { app.doShellScript(cmd); net.pending = { file: file, lang: lang, started: t, lastCheck: 0 }; } catch (e) { net.pending = null; }
  net.nextAt = t + rand(CONFIG.fetchEvery[0], CONFIG.fetchEvery[1]);
}

function netTick(t) {
  if (!CONFIG.internet || !app) return;
  if (!net.pending && t >= net.nextAt) netStart(t);
  if (!net.pending || t - net.pending.lastCheck < 0.5) return;
  net.pending.lastCheck = t;
  const txt = readFile(net.pending.file);
  let data = null;
  if (txt) { try { data = JSON.parse(txt); } catch (e) {} }
  if (!data && t - net.pending.started < 15) return; // still on its way
  const p = net.pending; net.pending = null; removeFile(p.file);
  if (!data) return;                                  // no internet: it just keeps its own language
  let title = data.title, extract = data.extract;
  if (!extract && data.query && data.query.pages) {
    const pg = Object.values(data.query.pages)[0];
    if (pg) { title = pg.title; extract = pg.extract; }
  }
  if (title && extract) absorb(String(title), String(extract), p.lang);
}

function absorb(title, extract, lang) {
  const clean = extract.replace(/\([^)]*\)/g, '').replace(/[\[\]]/g, '').replace(/\s+/g, ' ').trim();
  const sentences = (clean.match(/[^.!?]+[.!?]*/g) || []).map((x) => x.trim()).filter((x) => x.split(' ').length >= 3);
  if (!sentences.length) return;
  const words = clean.split(/\s+/).map((w) => w.replace(/[^\p{L}'\-]/gu, '').toLowerCase()).filter((w) => w.length >= 4 && w.length <= 12);
  net.heard.push({ title: title.replace(/[\[\]]/g, ''), lang: lang, sentences: sentences, words: words });
  if (net.heard.length > 6) net.heard.shift();
  const n = randInt(3, 6);
  for (let i = 0; i < n && words.length; i++) lexicon[Math.floor(Math.random() * lexicon.length)] = pick(words); // real words creep into its language
  if (CONFIG.showWords) log('  (it overheard something: ' + title + ')');
}

function fragment(h) {
  const s = pick(h.sentences).split(' ');
  if (s.length <= 9 || Math.random() < 0.25) return s.slice(0, 14).join(' ');
  const len = randInt(3, 9), start = randInt(0, s.length - len);
  return s.slice(start, start + len).join(' ');
}

function voiceForLang(lang) {
  if (lang === 'nl' && net.dutchVoice && Math.random() < 0.75) return net.dutchVoice;
  return voices.main;
}

// =====================================================================
//  voice
// =====================================================================
const voices = { main: null, others: [], synths: {} };
let current = null;           // the synth speaking now
let nextTalkAt = 0, cutAt = null, speakingSince = 0;

function findVoiceId(name, ids) {
  const n = name.toLowerCase();
  for (const id of ids) if (id.toLowerCase().split('.').pop() === n || id.toLowerCase().indexOf('.' + n) !== -1) return id;
  return null;
}
function setupVoices() {
  let ids = [];
  try {
    const list = $.NSSpeechSynthesizer.availableVoices;
    for (let i = 0; i < list.count; i++) ids.push(list.objectAtIndex(i).js);
  } catch (e) {}
  voices.main = findVoiceId(CONFIG.mainVoice, ids);
  for (const n of CONFIG.otherVoices) { const id = findVoiceId(n, ids); if (id) voices.others.push(id); }
  if (!voices.main) voices.main = voices.others[0] || null;
  for (const n of CONFIG.dutchVoices) { const id = findVoiceId(n, ids); if (id) { net.dutchVoice = id; break; } }
  log('voice: ' + (voices.main ? voices.main.split('.').pop() : 'default') + (voices.others.length ? ' (+ ' + voices.others.length + ' others it sometimes uses)' : ''));
}
function synthFor(id) {
  const key = id || 'default';
  if (!voices.synths[key]) voices.synths[key] = id ? $.NSSpeechSynthesizer.alloc.initWithVoice(id) : $.NSSpeechSynthesizer.alloc.init;
  return voices.synths[key];
}
function isSpeaking() {
  try { return !!(current && current.isSpeaking); } catch (e) { return false; }
}
function speak(text, opts) {
  const id = opts.voice || ((voices.others.length && Math.random() < CONFIG.otherVoiceChance) ? pick(voices.others) : voices.main);
  const s = synthFor(id);
  try {
    s.setVolume(clamp(opts.volume, 0.05, 1));
    s.setRate(opts.rate);
    s.startSpeakingString(text);
    current = s;
    speakingSince = now();
    const shown = text.replace(/\[\[[^\]]*\]\]\s*/g, '').replace(/\s+/g, ' ').trim();
    feed.seq++; feed.text = shown; feed.source = opts.source || null; feed.rate = Math.round(opts.rate);
    feed.start = Date.now(); feed.speaking = true; feed.cut = false; writeFeed();
    if (CONFIG.showWords) log(opts.source ? '  "' + shown + '"   ← ' + opts.source : '  ' + shown);
  } catch (e) { log('could not speak (' + e + ')'); }
}

// one thing to say, chosen at random
function utterance() {
  const kinds = [
    ['murmur', 25], ['speak', 28], ['question', 11], ['burst', 9],
    ['stretch', 8], ['stutter', 9], ['single', 7], ['laugh', 3],
  ];
  if (net.heard.length) kinds.push(['overheard', 16], ['mixed', 10], ['title', 4]);
  const kind = weighted(kinds);
  const base = '[[pbas ' + randInt(34, 52) + ']] ';
  switch (kind) {
    case 'murmur':   // quiet, quick, to itself
      return { text: base + phrase(randInt(2, 6), { wobble: false }), volume: rand(0.2, 0.45), rate: rand(210, 300) };
    case 'speak':    // as if it's explaining something
      return { text: base + phrase(randInt(3, 10), { wobble: Math.random() < 0.4 }) + pick(['.', '.', '…', '!']), volume: rand(0.55, 0.95), rate: rand(140, 210) };
    case 'question': // it wants something from you
      return { text: base + phrase(randInt(1, 5), { wobble: false }) + '?', volume: rand(0.6, 1), rate: rand(130, 190) };
    case 'burst':    // too much at once; it cuts itself off
      return { text: base + phrase(randInt(10, 22), { wobble: true }), volume: rand(0.7, 1), rate: rand(300, 440), cut: rand(0.7, 2.4) };
    case 'stretch': {  // one word, pulled out very slowly
      return { text: '[[pbas ' + randInt(26, 40) + ']] ' + aWord() + '…', volume: rand(0.4, 0.9), rate: rand(45, 85) };
    }
    case 'stutter': {  // it gets stuck on a word
      const w = aWord(), n = randInt(2, 5);
      const reps = []; for (let i = 0; i < n; i++) reps.push(i === n - 1 && Math.random() < 0.5 ? w + '?' : w);
      return { text: base + reps.join(', '), volume: rand(0.5, 0.9), rate: rand(160, 260) };
    }
    case 'single':   // just one word, then nothing
      return { text: base + aWord() + pick(['.', '!', '?']), volume: rand(0.6, 1), rate: rand(120, 180) };
    case 'laugh': {  // a short, wrong-sounding laugh
      const h = pick(['ha', 'hi', 'he', 'ho']), n = randInt(3, 6);
      return { text: '[[pbas ' + randInt(45, 62) + ']] ' + Array(n).fill(h).join(' '), volume: rand(0.3, 0.7), rate: rand(250, 350) };
    }
    case 'overheard': { // a piece of something it read, repeated as if it half understands
      const h = pick(net.heard);
      return { text: '[[pbas ' + randInt(34, 50) + ']] ' + fragment(h) + pick(['', '…', '?']), volume: rand(0.45, 0.9),
        rate: rand(115, 185), voice: voiceForLang(h.lang), source: h.title, cut: Math.random() < 0.2 ? rand(0.8, 2.5) : null };
    }
    case 'mixed': {     // real words with its own words in between
      const h = pick(net.heard), out = [];
      for (const w of fragment(h).split(' ')) { out.push(w); if (Math.random() < 0.4) out.push(aWord()); }
      return { text: base + out.join(' '), volume: rand(0.4, 0.85), rate: rand(140, 230), source: h.title };
    }
    case 'title': {     // it slowly wonders about what it read
      const h = pick(net.heard);
      return { text: '[[pbas ' + randInt(30, 45) + ']] ' + h.title + pick(['?', '?', '…']), volume: rand(0.5, 0.9),
        rate: rand(70, 130), voice: voiceForLang(h.lang), source: h.title };
    }
  }
}

function talkTick(t) {
  if (!CONFIG.talk) return;
  if (cutAt !== null && t >= cutAt) { try { current.stopSpeaking; } catch (e) {} cutAt = null; feed.cut = true; } // stops mid-word
  const speaking = isSpeaking();
  if (!speaking && feed.speaking && t - speakingSince > 0.3) { feed.speaking = false; feed.end = Date.now(); writeFeed(); }
  if (speaking && t - speakingSince > 15) { try { current.stopSpeaking; } catch (e) {} }
  if (speaking) { nextTalkAt = Math.max(nextTalkAt, t); return; }
  if (t < nextTalkAt) return;

  const u = utterance();
  speak(u.text, u);
  cutAt = u.cut ? t + u.cut : (Math.random() < 0.12 ? t + rand(0.4, 2) : null); // sometimes it just breaks off

  // how long until it speaks again: usually a short pause, sometimes it goes quiet for a long time
  const chatty = Math.max(0.1, CONFIG.chatty);
  const pause = weighted([
    [rand(0.1, 0.6), 18],   // carries straight on
    [rand(0.8, 4), 40],
    [rand(5, 14), 27],
    [rand(15, 45), 15],     // long silence
  ]);
  nextTalkAt = t + pause / chatty;
}

// =====================================================================
//  run
// =====================================================================
function run(argv) {
  const args = Array.from(argv || []).map(String);

  if (args.includes('reset')) {
    if (keyboardConnect()) keyboardGiveBack();
    log('keyboard light put back');
    return;
  }

  $.NSApplication.sharedApplication;
  if (CONFIG.keyboard && keyboardConnect()) keyboardTakeOver();
  if (CONFIG.heart) {
    try { haptic = $.NSHapticFeedbackManager.defaultPerformer; } catch (e) { log('trackpad not available'); }
  }
  if (CONFIG.talk) { setupVoices(); nextTalkAt = now() + rand(0.5, 3); }
  if (CONFIG.internet) {
    try { app = Application.currentApplication(); app.includeStandardAdditions = true; } catch (e) { app = null; }
    net.nextAt = now() + 1;
  }

  if (CONFIG.teeth) {
    try { $.NSFileManager.defaultManager.createDirectoryAtPathWithIntermediateDirectoriesAttributesError(TEETH_DIR, true, null, null); } catch (e) {}
    writeFeed();
    if (CONFIG.openTeeth) {
      try {
        if (!app) { app = Application.currentApplication(); app.includeStandardAdditions = true; }
        app.doShellScript('open -a "Google Chrome" "' + TEETH_DIR + '/index.html" || open "' + TEETH_DIR + '/index.html"');
      } catch (e) { log('open ' + TEETH_DIR + '/index.html yourself to see its teeth'); }
    }
  }
  log('it is alive. Move the mouse, rest a finger on the trackpad, listen.');
  log('to stop: hold shift + option for a second.');

  let lastT = now(), stopHeld = 0, lastLog = 0;
  const frame = 1 / CONFIG.fps;
  while (true) {
    const waitFrom = now();
    $.NSRunLoop.currentRunLoop.runModeBeforeDate($.NSDefaultRunLoopMode, $.NSDate.dateWithTimeIntervalSinceNow(frame));
    if (now() - waitFrom < 0.003) delay(frame / 2);
    const t = now();
    const dt = clamp(t - lastT, 0, 0.2); lastT = t;

    stopHeld = stopKeysHeld() ? stopHeld + dt : 0;
    if (stopHeld > 0.8) break;

    if (CONFIG.heart) heartTick(t, dt);
    keyboardTick(t);
    talkTick(t);
    netTick(t);

    if (CONFIG.heart && t - lastLog > 15) { lastLog = t; log('heart ' + Math.round(heart.hr) + ' bpm'); }
  }

  keyboardGiveBack();
  feed.speaking = false; feed.end = Date.now(); writeFeed();
  try {
    if (current) current.stopSpeaking;
    speak('[[rate 60]] ' + aWord() + '…', { volume: 0.5, rate: 60 });
    delay(2);
  } catch (e) {}
  log('resting');
}
