'use strict';
/* Last Lantern — AI Browser Game Jam 6 (preview build v7 natural movement, dynamic gamelan, longer nights, Javanese theme)
   Engine: Phaser 3.90.0 (MIT). Art: generated painterly raster sprites/backgrounds
   (media image tool) cut with PIL/numpy chroma-key. Audio: numpy synth rendered
   to OGG with ffmpeg. No vector-drawn game elements, no copyrighted assets. */

const W = 960, H = 540;
const QC = new URLSearchParams(location.search).has('qc');
const FONT = 'Georgia, "Times New Roman", serif';

const GHOSTS = {
  // Locomotion follows the legends: tuyul RUNS on the ground, pocong HOPS,
  // genderuwo WALKS heavily, kuntilanak FLIES. lane = feet/bottom y.
  tuyul:      { name: 'Tuyul',      mode: 'run',  speed: 155, scale: 0.29, lane: 514, steal: 22, label: 'Tuyul snatched your oil!' },
  pocong:     { name: 'Pocong',     mode: 'hop',  speed: 105, scale: 0.54, lane: 514, steal: 10, hop: true, label: 'Pocong hopped through!' },
  kuntilanak: { name: 'Kuntilanak', mode: 'fly',  speed: 88,  scale: 0.54, lane: 330, steal: 12, laugh: true, label: 'Kuntilanak laughed in the dark\u2026' },
  genderuwo:  { name: 'Genderuwo',  mode: 'walk', speed: 44,  scale: 1.11, lane: 520, steal: 18, gust: true, label: 'Genderuwo shook the village!' },
  spirit:     { name: 'Wind Spirit', mode: 'fly', speed: 100, scale: 0.55, lane: 345, steal: 12, label: 'A wind spirit slipped past!' },
  // ELITE red variants from Javanese legend — bigger stats, harder to face:
  // faster, steal more oil, snuff more often, resist wards/gong (need 2 ward
  // hits to flee, trapped only briefly, keeper repels them from closer).
  'kuntilanak-merah': { name: 'Kuntilanak Merah', mode: 'fly', speed: 134, scale: 0.56, lane: 322, steal: 20, laugh: true, elite: true, label: 'Kuntilanak Merah is hunting you!' },
  'pocong-merah':     { name: 'Pocong Merah',     mode: 'hop', speed: 152, scale: 0.56, lane: 514, steal: 18, hop: true, elite: true, label: 'Pocong Merah leapt through!' },
  'tuyul-hitam':      { name: 'Tuyul Kepala Hitam', mode: 'run', speed: 208, scale: 0.31, lane: 514, steal: 34, elite: true, label: 'Tuyul Kepala Hitam snatched your oil!' },
  'genderuwo-ganas':  { name: 'Genderuwo Ganas',  mode: 'walk', speed: 63, scale: 0.72, lane: 522, steal: 28, gust: true, elite: true, label: 'Genderuwo Ganas shook the village!' },
  // Buto Ijo, the green giant of the Timun Mas legend: heaviest stats of all,
  // stomps so the ground shakes, needs 3 ward hits, snuffing shakes darkness in.
  'buto-ijo': { name: 'Buto Ijo', mode: 'stomp', speed: 50, scale: 1.03, lane: 528, steal: 36, gust: true, elite: true, boss: true, wardNeed: 3, label: 'Buto Ijo stomped through the village!' },
};

const NIGHTS = [
  { lanterns: 6, ghosts: ['tuyul', 'tuyul'], maxGhosts: 1, spawnGap: 5.5, speedMul: 1.0, dawn: 80, gustEvery: 0, rain: false,
    chapter: "Night 1 \u2014 The First Ronda", story: "Suro has come, the month when our village keeps malam tirakatan \u2014 staying awake to guard against misfortune. Grandfather shows you six small ublik oil lamps hanging on drop ropes from one long rope tied pole-to-pole between the two corner joglo houses. 'A lit house is a guarded house,' he says. Then something small giggles by the banyan tree\u2026 a tuyul, legend says, stealing whatever shines." },
  { lanterns: 6, ghosts: ['tuyul', 'pocong', 'tuyul', 'pocong'], maxGhosts: 1, spawnGap: 4.6, speedMul: 1.06, dawn: 90, gustEvery: 13, rain: false,
    chapter: "Night 2 \u2014 The Hopping Shroud", story: "The kentongan drum beats twice: all is safe. But a white shape hops between the joglo houses. Legend says a pocong is a soul whose shroud ties were never loosened. It does not want your life \u2014 only to be remembered. Keep the hanging ublik lit so it can find its way past." },
  { lanterns: 6, ghosts: ['kuntilanak', 'tuyul', 'kuntilanak', 'pocong', 'tuyul'], maxGhosts: 2, spawnGap: 4.2, speedMul: 1.12, dawn: 100, gustEvery: 11, rain: false,
    chapter: "Night 3 \u2014 Laughter Over the Fields", story: "A laugh rings over the rice fields, far away, then suddenly near. Kuntilanak, the woman in white of legend, is said to laugh like that. Mother leaves flowers and incense by the door \u2014 a small tolak bala, a warding prayer. Your hanging ublik must answer her darkness." },
  { lanterns: 6, ghosts: ['pocong', 'kuntilanak', 'pocong', 'kuntilanak', 'tuyul', 'pocong'], maxGhosts: 2, spawnGap: 3.8, speedMul: 1.18, dawn: 110, gustEvery: 10, rain: true,
    chapter: "Night 4 \u2014 Rain on the Damar", story: "Rain hisses on every flame, as it did in the old stories of ublik lamps before electricity. The villagers huddle under the joglo roofs and watch your light move through the storm. If the damar dies tonight, the whole village feels it." },
  { lanterns: 6, ghosts: ['genderuwo-ganas', 'tuyul', 'spirit', 'tuyul', 'spirit', 'pocong', 'kuntilanak'], maxGhosts: 3, spawnGap: 3.4, speedMul: 1.24, dawn: 120, gustEvery: 9, rain: false,
    chapter: "Night 5 \u2014 Beneath the Banyan", story: "The great banyan is older than the village. Legend says genderuwo, the huge hairy spirit, dwells in such trees and avoids houses that are lit and lived in. Tonight the fierce one stirs — elders call it genderuwo ganas, red-eyed and far stronger than its kin. Sound the gong, raise the wards, and do not let a single room of the village go dark." },
  { lanterns: 6, ghosts: ['kuntilanak-merah', 'pocong', 'tuyul-hitam', 'pocong', 'kuntilanak-merah', 'tuyul-hitam', 'spirit', 'pocong'], maxGhosts: 3, spawnGap: 3.0, speedMul: 1.32, dawn: 135, gustEvery: 8, rain: true,
    chapter: "Night 6 \u2014 The Eve of Jumat Kliwon", story: "Tomorrow is Jumat Kliwon, the night our elders treat with the greatest caution \u2014 extra lamps are lit, and no one walks alone. Legend warns of the red ones: kuntilanak merah, said to be born of vengeance and far more aggressive than the white, and the black-headed tuyul. The storm is rising and every spirit of the village seems awake at once. Hold on. Dawn is your only ally." },
  { lanterns: 6, ghosts: ['buto-ijo', 'kuntilanak-merah', 'pocong-merah', 'tuyul-hitam', 'kuntilanak-merah', 'pocong-merah', 'tuyul-hitam', 'spirit', 'kuntilanak-merah'], maxGhosts: 4, spawnGap: 2.6, speedMul: 1.40, dawn: 150, gustEvery: 7.5, rain: true,
    chapter: "Night 7 \u2014 Lamporan", story: "Jumat Kliwon in Suro. Tonight the village walks the Lamporan: every family circles the village carrying obor torches, praying tolak bala \u2014 that misfortune pass us by. But first, keeper, the six hanging ublik must burn until the procession begins. Tonight every red legend comes at once — kuntilanak merah, pocong merah the vengeful leader of pocong, tuyul kepala hitam — and the ground itself trembles: Buto Ijo, the green giant of the Timun Mas legend, is coming for the village. Wards barely slow them. This is the longest night." },
];



// Cutscenes v10: Slamet talks WITH Karto, his ronda partner — never alone
// in two comic boxes (Zulfan 19 Des 14:48). One shared scene, dialogue
// back-and-forth, and the night's ghost appears mid-conversation.
const CUT_INTRO = {
  title: '1 Suro — The Village Wakes at Night',
  ghost: 'tuyul', ghostAt: 6,
  lines: [
    ['Karto', 'Coffee, Slamet? Seven nights of Suro, and you still look like you have not slept since last year.'],
    ['Slamet', 'Fiuh. Tonight is 1 Suro, Karto. For seven nights we keep malam tirakatan — no one truly sleeps.'],
    ['Karto', 'Grandfather tied that long rope between the two corner houses again. Six little ublik hanging in a row.'],
    ['Slamet', 'As long as every flame burns, the village is guarded. That is our job now — yours and mine.'],
    ['Karto', 'And Pak Kyai? He only walks in when truly needed, tasbih in hand, prayer on his lips.'],
    ['Slamet', 'When he comes, even the boldest spirits scatter. But most nights it is just us, the kentongan, and six small flames.'],
    ['Karto', 'Eh — did you hear that? Something small is giggling by the banyan tree…'],
    ['Slamet', 'A tuyul already?! Karto, inside the rope line, quick — keep every ublik lit!'],
  ]};
const CUT_OPEN = [
  { ghostAt: 2, lines: [
    ['Karto', 'First night of Suro. Gamelan is calm, coffee is hot. Too calm, if you ask me.'],
    ['Slamet', 'Do not say that, Karto. Every time you say "too calm", something—'],
    ['Karto', '—giggles by the banyan?! Slamet! Small, naked, and far too pleased with itself!'],
    ['Slamet', 'Tuyul! It steals whatever shines — guard the ublik, Karto!'],
    ['Karto', 'I am guarding, I am guarding! You run the rope, I will shout very bravely from here!'],
  ]},
  { ghostAt: 2, lines: [
    ['Slamet', 'Second night. Kentongan twice: all is safe.'],
    ['Karto', 'Safe, safe. Then why is my coffee rippling like something is hopping closer?'],
    ['Slamet', 'Because something IS hopping, Karto. White shroud, between the houses — pocong.'],
    ['Karto', 'A soul whose shroud ties were never loosened… it only wants to be remembered, yes?'],
    ['Slamet', 'Then we keep its way lit. Inside if it comes close — I will run the rope.'],
  ]},
  { ghostAt: 2, lines: [
    ['Karto', 'Third night. Your mother left flowers by the door again — tolak bala. Smells lovely.'],
    ['Slamet', 'Do not eat the offerings, Karto. And listen… that laugh over the rice fields.'],
    ['Karto', 'Far away… now near… Slamet, that is kuntilanak, is it not? My knees say yes.'],
    ['Slamet', 'Do not answer her laugh. Just keep the ublik burning and let her pass.'],
    ['Karto', 'Burning, burning! I am a very brave man behind this torch!'],
  ]},
  { ghostAt: 2, lines: [
    ['Karto', 'Fourth night and rain on every flame. My sarong is a river, Slamet.'],
    ['Slamet', 'Fiuh… the damar hisses, the path is mud, but the village watches our light.'],
    ['Karto', 'The village AND that hopping shape in the rain! Pocong again — and kuntilanak behind it!'],
    ['Slamet', 'Rain, ghosts, and you. One of you I can relight. Stay by the houses, Karto.'],
    ['Karto', 'Gladly! Shout if you need a hero. I will send the kentongan.'],
  ]},
  { ghostAt: 2, lines: [
    ['Slamet', 'Fifth night, beneath the banyan older than the village.'],
    ['Karto', 'Legend says genderuwo lives in that tree and avoids lit, lived-in houses. So we are safe, yes?'],
    ['Slamet', 'Karto. Behind you. Red eyes, three metres of hair — genderuwo ganas.'],
    ['Karto', 'THAT is not avoiding us! Gong, Slamet, gong! My coffee has left my body!'],
    ['Slamet', 'Gong ready, wards ready. Heart… less ready. Run the rope with me!'],
  ]},
  { ghostAt: 2, lines: [
    ['Karto', 'Tomorrow is Jumat Kliwon. Tonight my grandmother lit extra lamps and locked me OUT.'],
    ['Slamet', 'She knows the red ones come tonight, Karto. Kuntilanak merah, tuyul kepala hitam.'],
    ['Karto', 'Red dress, red eyes — Slamet, she is laughing and she is NOT far away!'],
    ['Slamet', 'Legends with teeth. Stay by the rope, keep your torch high.'],
    ['Karto', 'High! Highest! If I survive, I am telling grandmother everything!'],
  ]},
  { ghostAt: 2, lines: [
    ['Slamet', 'Jumat Kliwon, Karto. At dawn we walk the Lamporan with obor torches.'],
    ['Karto', 'At dawn, yes. And tonight every red legend at once. Why is the ground trembling, Slamet?'],
    ['Slamet', 'Because Buto Ijo is coming — the green giant of the Timun Mas legend. Five metres of him.'],
    ['Karto', 'He does not fear wards, he does not fear us… Pak Kyai, we need Pak Kyai!'],
    ['Slamet', 'He will come when truly needed. Until then — one last night, Karto. Keep them burning!'],
  ]},
];
// Dawn cutscene: Slamet + Karto retell what ACTUALLY happened tonight —
// which ghosts came, how many ublik went out / were relit, whether the
// villagers fled indoors, and whether Pak Kyai came. Stats recorded live.
function closeLines(night, stats) {
  const s = stats || {};
  const ghosts = (s.ghostsSeen && s.ghostsSeen.length)
    ? s.ghostsSeen.map(t => (GHOSTS[t] || {}).name || t) : [];
  const ghostList = ghosts.length > 1
    ? ghosts.slice(0, -1).join(', ') + ' and ' + ghosts[ghosts.length - 1]
    : (ghosts[0] || 'no spirit at all');
  const snuffed = s.snuffed || 0, relit = s.relit || 0;
  const fled = s.villagersFled || 0, vTotal = s.villagersTotal || 0;
  const ublikLine = snuffed === 0
    ? 'Not one ublik went out — all six flames burned from dusk to dawn.'
    : snuffed + ' ublik went out tonight; I relit ' + relit +
      ' of them, running the rope until every flame answered again.';
  const villagerLine = fled > 0
    ? fled + ' of ' + vTotal + ' villagers ran inside and shut their doors — and at dawn they all came out safe.'
    : 'The villagers slept through it all, doors shut, trusting the light on the rope.';
  if (night >= 6) {
    return [
      ['Karto', 'Fiuh… the last night is over, Slamet. ' + ghostList + ' came for our village. ' + ublikLine],
      ['Slamet', villagerLine + ' But Buto Ijo feared no one — until Pak Kyai stood between him and us, tasbih in hand, calm as dawn.'],
      ['Pak Kyai', 'Go in peace, Buto Ijo. This village is guarded by prayer and light.'],
      ['Karto', 'The giant bowed and sank into the mist! We survived, Slamet — light the obor, Lamporan!'],
    ];
  }
  const kyaiLine = s.kyaiCame
    ? 'And Pak Kyai came tonight — walking slow, tasbih in hand, prayer on his lips — and the spirits scattered before him. Matur nuwun, Pak Kyai.'
    : 'Pak Kyai did not come tonight. Just you, me, the kentongan, and six small flames — and we held until dawn.';
  return [
    ['Karto', 'Fiuh… dawn at last. Tell me truly, Slamet — what came for us tonight?'],
    ['Slamet', ghostList + ' came to test the rope. ' + ublikLine],
    ['Karto', 'I saw the villagers too — ' + villagerLine.charAt(0).toLowerCase() + villagerLine.slice(1)],
    ['Slamet', kyaiLine + ' Beat the kentongan once more, Karto. Safe — until the next night of Suro.'],
  ];
}
const INTRO = [
  'Long ago in an ancient Javanese village,',
  'the month of Suro was a month of watching.',
  '',
  'For seven nights the village keeps malam tirakatan —',
  'staying awake, beating the kentongan drum,',
  'and keeping six small ublik lamps hanging outside the houses burning,',
  'so that darkness and misfortune pass them by.',
  '',
  'You are the new lantern keeper.',
  'The old keeper, your grandfather, trusts you',
  'with the flame. Do not let it die.',
];
const OUTRO = [
  'Dawn breaks over the candi stones.',
  'One by one the families light their obor torches',
  'and walk the Lamporan around the village,',
  'praying tolak bala — may misfortune pass us by.',
  '',
  'The tuyul, the pocong, the kuntilanak, the genderuwo —',
  'legends of the old village — fade with the mist.',
  'Whether they were ever truly there,',
  'the village slept safe. And that is enough.',
  '',
  'Matur nuwun, keeper. Thank you.',
];

// Credits shown after the final (night 7) cutscene + Lamporan outro.
const CREDITS = [
  ['LAST LANTERN', ''],
  ['Created by', 'Zulfan Amin Taufiq (Tenguu_0) + muse.ai'],
  ['Story, design & direction', 'Zulfan Amin Taufiq (Tenguu_0) + muse.ai'],
  ['Programming', 'muse.ai'],
  ['Art', 'Painterly sprites & backgrounds generated\nwith an AI image tool, cut & resized\nwith PIL / numpy + ffmpeg'],
  ['Music & sound', 'Original gamelan-inspired synthesis\nwith numpy, encoded with ffmpeg\n(no sampled or copyrighted audio)'],
  ['Engine', 'Phaser 3.90 (MIT) · HTML5 / JavaScript · Canvas'],
  ['Folklore research', 'Javanese traditions & legends,\nsources recorded in STORY-SOURCES.md'],
  ['Testing', 'Zulfan Amin Taufiq (Tenguu_0) + muse.ai'],
  ['', 'Matur nuwun for keeping the flames alive.'],
];

const UPGRADES = [
  { id: 'gold',  icon: 'ublik-lit', name: 'Golden Ublik', desc: 'Relight from farther away.\nRelighting costs half oil.' },
  { id: 'ward',  icon: 'ward',         name: 'Village Ward',   desc: '+2 ward charges each night.\nWards slow and repel ghosts.' },
  { id: 'gong',  icon: 'gong',         name: 'Gamelan Gong',   desc: 'Every 20s the gong sounds\nand scares every ghost away.' },
  { id: 'speed', icon: 'keeper1',      name: 'Swift Sandals',  desc: 'Run 22% faster\nalong the village path.' },
  { id: 'oil',   icon: 'oil',          name: 'Deep Oil Flask', desc: 'Oil burns 35% slower.\nFlasks refill more.' },
  { id: 'trap',  icon: 'trap',         name: 'Bamboo Trap',    desc: 'Wards also trap ghosts\nin place for 3 seconds.' },
];

const VILLAGER_LINES = {
  calm: ['The lanterns keep us safe.', 'Matur nuwun, keeper.', 'The village sleeps well tonight.', 'What a beautiful night.'],
  dark: ['It is getting dark!', 'Keeper, hurry!', 'The children are scared…', 'Please, relight them!'],
  ghost: ['Did you hear that laugh?', 'Something moved by the banyan!', 'Stay close to the light!'],
  relit: ['The light is back!', 'Thank you, keeper!', 'Warm again…'],
};

function txt(scene, x, y, s, size, color, bold) {
  return scene.add.text(x, y, s, {
    fontFamily: FONT, fontSize: size + 'px', color: color || '#f5ecd2',
    fontStyle: bold ? 'bold' : 'normal', align: 'center',
    shadow: { offsetX: 0, offsetY: 2, color: '#000000', blur: 5, fill: true },
  }).setOrigin(0.5);
}

function panel(scene, x, y, w, h, alpha) {
  const g = scene.add.graphics();
  g.fillStyle(0x0a1428, alpha == null ? 0.82 : alpha);
  g.fillRoundedRect(x - w / 2, y - h / 2, w, h, 16);
  g.lineStyle(2, 0xd9a441, 0.75);
  g.strokeRoundedRect(x - w / 2, y - h / 2, w, h, 16);
  return g;
}

function button(scene, x, y, label, cb, wdt) {
  const w = wdt || 300, h = 54;
  const bg = scene.add.graphics().setDepth(70);
  const draw = (hover) => {
    bg.clear();
    bg.fillStyle(hover ? 0x8a5a1e : 0x5d3d12, 0.94);
    bg.fillRoundedRect(x - w / 2, y - h / 2, w, h, 14);
    bg.lineStyle(2, 0xffd97a, 0.9);
    bg.strokeRoundedRect(x - w / 2, y - h / 2, w, h, 14);
  };
  draw(false);
  const t = txt(scene, x, y, label, 23, '#fff3c4', true).setDepth(71);
  const zone = scene.add.zone(x, y, w, h).setInteractive({ useHandCursor: true }).setDepth(72);
  zone.on('pointerover', () => draw(true));
  zone.on('pointerout', () => draw(false));
  zone.on('pointerdown', () => { playSfx(scene, 'click'); cb(); });
  return { bg, t, zone };
}

// Audio balance (Zulfan 19 Dec v15): SFX must sit UNDER the gamelan
// backsound, never over it. Measured with ffmpeg volumedetect: ghost cues
// peak at ~-0.5 dB / mean ~-18 dB in the raw files, while music-calm at
// volume 0.55 sits at mean ~-27.7 dB — cues at the old 0.9-1.0 call-site
// volumes were ~9 dB louder than the music. Every SFX now passes through
// a per-key trim here, so no call site can overpower the backsound:
// ghost cues x0.28 (spawn 0.9 -> 0.25, elite 1.0 -> 0.28, attack 0.8 ->
// 0.22), hurt (Slamet dizzy) x0.5, gong/laugh x0.3, clear/lose x0.45,
// gust x0.5, the rest (LIGHT relight, WARD, click/tap, oil, snuff, hop,
// steps, giggle) x0.7.
const SFX_TRIM = {
  hurt: 0.5, gong: 0.3, laugh: 0.3, clear: 0.45, lose: 0.45, gust: 0.5,
};
function sfxVolume(key, vol) {
  const trim = key.startsWith('cue-') ? 0.28 : (SFX_TRIM[key] == null ? 0.7 : SFX_TRIM[key]);
  return (vol == null ? 0.8 : vol) * trim;
}
function playSfx(scene, key, vol) {
  if (scene.registry.get('muted')) return;
  try { scene.sound.play(key, { volume: sfxVolume(key, vol) }); } catch (e) { /* audio locked */ }
}
function startMusic(scene) {
  // Two synced 24s gamelan loops crossfade: calm slendro <-> tense pelog.
  if (scene.registry.get('muted')) return;
  try {
    if (!scene._calm || !scene._calm.isPlaying) {
      scene._calm = scene.sound.add('music-calm', { loop: true, volume: 0.55 });
      scene._tense = scene.sound.add('music-tense', { loop: true, volume: 0 });
      scene._calm.play(); scene._tense.play();
      scene._threat = 0;
    }
  } catch (e) { /* locked */ }
}
function setThreat(scene, target, dt) {
  // Smooth 0..1 threat: ghost appears -> gamelan turns tense, gone -> calm.
  const cur = scene._threat || 0;
  const next = cur + Phaser.Math.Clamp(target - cur, -dt * 0.45, dt * 0.8);
  scene._threat = next;
  if (!scene._calm) return;
  try {
    // Gentle duck only (v15): the old 0.04 silence cut killed the
    // backsound under every ghost cue, making the SFX feel huge.
    // Music now dips to 0.55 briefly and stays clearly audible.
    const duck = (scene._duckUntil && Date.now() < scene._duckUntil) ? 0.55 : 1;
    scene._calm.setVolume((0.55 * (1 - next) + 0.08 * next) * duck);
    scene._calm.setRate(1 + next * 0.10);
    if (scene._tense) {
      scene._tense.setVolume(0.78 * next * duck);
      scene._tense.setRate(1 + next * 0.38); // tempo percepat saat hantu muncul
    }
  } catch (e) { /* noop */ }
}
function stopMusic(scene) {
  ['_calm', '_tense'].forEach(k => { if (scene[k]) { scene[k].stop(); scene[k] = null; } });
  const cur = scene.sound.get('music'); if (cur) cur.stop();
}

class BootScene extends Phaser.Scene {
  constructor() { super('boot'); }
  preload() {
    const imgs = ['bg-java', 'bg-night', 'bg-dawn'];
    imgs.forEach(k => this.load.image(k, 'assets/' + k + '.jpg'));
    ['keeper0', 'keeper1', 'keeper2', 'keeper3', 'slamet-run0','slamet-run1','slamet-run2','slamet-run3','tuyul-run0','tuyul-run1','tuyul-run2','tuyul-run3','pocong-hop0','pocong-hop1','pocong-hop2','pocong-hop3','kunti-fly0','kunti-fly1','kunti-fly2','kunti-fly3', 'spirit', 'lantern-lit', 'lantern-out',
     'oil', 'glow', 'dot', 'rain', 'kuntilanak', 'pocong', 'genderuwo', 'tuyul',
     'villager-elder', 'villager-woman', 'villager-farmer', 'villager-child',
     'ward', 'lantern-gold', 'trap', 'gong', 'ublik-lit', 'ublik-out', 'house-open', 'house-closed', 'rope', 'house-side-open', 'house-side-closed', 'slamet', 'slamet-shocked', 'slamet-fear', 'slamet-angry', 'slamet-relieved', 'karto', 'karto-shocked', 'karto-relieved', 'pak-kyai', 'pak-kyai-walk0','pak-kyai-walk1','pak-kyai-walk2','pak-kyai-walk3', 'kuntilanak-merah', 'pocong-merah', 'tuyul-hitam', 'genderuwo-ganas', 'buto-ijo'].forEach(k => this.load.image(k, 'assets/' + k + '.png'));
    ['music', 'music-calm', 'music-tense', 'relight', 'snuff', 'oil', 'gust', 'hurt', 'gong', 'ward', 'click',
     'clear', 'lose', 'laugh', 'hop', 'cue-tuyul', 'cue-tuyul-hitam', 'cue-pocong', 'cue-pocong-merah',
     'cue-kuntilanak', 'cue-kuntilanak-merah', 'cue-genderuwo', 'cue-genderuwo-ganas', 'cue-buto-ijo',
     'cue-spirit', 'step-heavy', 'step-soft', 'giggle-soft'].forEach(k => this.load.audio(k, 'assets/' + k + '.ogg'));
    txt(this, W / 2, H / 2, 'Lighting the lanterns…', 26, '#ffd97a', true);
  }
  create() {
    if (QC) this.registry.set('muted', true);
    this.anims.create({
      key: 'keeper-walk',
      frames: [{ key: 'keeper0' }, { key: 'keeper1' }, { key: 'keeper2' }, { key: 'keeper3' }],
      frameRate: 7, repeat: -1,
    });
    // Tool-generated locomotion cycles: Slamet run, tuyul run, pocong hop, kuntilanak fly
    [['slamet-run', 10], ['tuyul-run', 11], ['pocong-hop', 5], ['kunti-fly', 7], ['pak-kyai-walk', 4]].forEach(([key, fps]) => {
      this.anims.create({ key, frames: [0,1,2,3].map(i => ({ key: key + i })), frameRate: fps, repeat: -1 });
    });
    // Straight from loading into Slamet's cutscene — no title screen first.
    this.scene.start('cutscene', cutsceneData('intro', 0, 'daycard',
      dayCardData(0, 'cutscene', cutsceneData('open', 0, 'play', { night: 0, score: 0, up: {} }))));
  }
}

function bgImage(scene, key, tint) {
  const img = scene.add.image(W / 2, H / 2, key).setDisplaySize(W, H).setDepth(0);
  if (tint) img.setTint(tint);
  return img;
}

function hangingUblik(scene, x, ropeY, drop, scale, depth, gold) {
  // One drop rope hanging down from the long horizontal rope, ublik at its end.
  const c = scene.add.container(x, ropeY).setDepth(depth);
  const dropRope = scene.add.image(0, drop / 2, 'rope').setDisplaySize(drop, 5).setRotation(Math.PI / 2);
  const u = scene.add.image(0, drop, 'ublik-lit').setOrigin(0.5, 0).setScale(scale);
  if (gold) u.setTint(0xffd97a);
  c.add([dropRope, u]);
  scene.tweens.add({ targets: c, angle: 2.0, duration: 1500 + x % 500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  return { container: c, img: u };
}

function decoLanterns(scene, gold) {
  // Long rope stretched right-to-left across the village; ublik hang from it.
  scene.add.image(W / 2, 258, 'rope').setDisplaySize(880, 9).setDepth(2);
  [120, 840].forEach(x => {
    scene.add.image(x, 360, 'glow').setScale(0.75).setAlpha(0.45).setDepth(2).setBlendMode('ADD');
    hangingUblik(scene, x, 258, 42, 0.28, 3, gold);
  });
}

class TitleScene extends Phaser.Scene {
  constructor() { super('title'); }
  create() {
    bgImage(this, 'bg-java');
    this.add.rectangle(0, 0, W, H, 0x04081a, 0.28).setOrigin(0).setDepth(1);
    decoLanterns(this, false);
    const keeper = this.add.sprite(250, 518, 'keeper0').setOrigin(0.5, 1).setScale(0.70).setDepth(4);
    keeper.play('keeper-walk');
    this.add.image(400, 512, 'villager-elder').setOrigin(0.5, 1).setScale(0.64).setDepth(3);
    this.add.image(565, 512, 'villager-child').setOrigin(0.5, 1).setScale(0.48).setDepth(3);
    txt(this, W / 2, 78, 'LAST LANTERN', 70, '#ffd97a', true).setDepth(5);
    txt(this, W / 2, 132, 'Seven nights in an ancient Javanese village.\nKeep every flame alive until dawn.', 21, '#eef3ff').setDepth(5);
    const best = Number(localStorage.getItem('lastLanternBest') || 0);
    if (best > 0) txt(this, W / 2, 188, 'Best: survived ' + best + ' night' + (best > 1 ? 's' : ''), 18, '#cfe0ff').setDepth(5);
    button(this, W / 2, 252, '▶  Start Night 1', () => {
      startMusic(this);
      this.scene.start('cutscene', cutsceneData('intro', 0, 'daycard',
        dayCardData(0, 'cutscene', cutsceneData('open', 0, 'play', { night: 0, score: 0, up: {} }))));
    });
    button(this, W / 2, 322, 'How to Play', () => this.scene.start('howto'));
    button(this, W / 2, 392, this.registry.get('muted') ? 'Sound: OFF' : 'Sound: ON', () => {
      const m = !this.registry.get('muted');
      this.registry.set('muted', m);
      if (m) stopMusic(this); else startMusic(this);
      this.scene.restart();
    }, 220);
    txt(this, W / 2, H - 16, 'Joystick / WASD move · LIGHT button or E relights ublik · WARD or Space · M mute', 16, '#cfe0ff').setDepth(5);
    window.LAST_LANTERN = { scene: this, state: () => ({ scene: 'title' }) };
  }
}

class HowtoScene extends Phaser.Scene {
  constructor() { super('howto'); }
  create() {
    bgImage(this, 'bg-java', 0x8fa3c9);
    panel(this, W / 2, 262, 680, 448, 0.9).setDepth(5);
    txt(this, W / 2, 74, 'HOW TO PLAY', 36, '#ffd97a', true).setDepth(6);
    const lines = [
      'You are Slamet, the ronda night-watchman of an ancient Javanese village.',
      'Tuyul, pocong, kuntilanak and genderuwo hunt the flames.',
      '',
      'Move: left joystick (touch), drag, WASD, or arrow keys.',
      'Six small ublik hang on drop ropes from a long rope tied pole-to-pole',
      'between the two corner houses, which face each other.',
      'Ghosts appear at a RANDOM ublik — left, right, behind or centre.',
      'Tuyul runs, pocong hops, genderuwo walks, kuntilanak flies.',
      'Calm gamelan turns tense when a ghost appears.',
      'While a ghost hunts, the night itself stretches longer.',
      'Each night brings MORE, FASTER ghosts — up to four hunting together.',
      'Red elite variants in late nights: faster, tougher, ward-resistant.',
      'Stand under a dark ublik and press LIGHT (E) to relight it (costs oil).',
      'Villagers walk the path; when a ghost nears they run inside and shut the door.',
      'Pick up oil flasks. Ghosts that touch Slamet HIT him: dizzy 2-3s,',
      'cannot move or relight — then brief immunity. Keep your distance!',
      'Ward button (right) / Space: place a protective ward.',
      'Sometimes Slamet gets sleepy and the screen darkens. EVERYTHING',
      'locks except TAP-TAP: tap the screen (or Enter) 15 times to wake!',
      'Dark ublik raise Darkness — at 100% the village falls.',
      'Survive until dawn, then choose an upgrade.',
      'The village grows with you across seven nights.',
    ];
    this.add.text(W / 2, 100, lines.join('\n'), {
      fontFamily: FONT, fontSize: '15px', color: '#eef3ff', align: 'center', lineSpacing: 3,
    }).setOrigin(0.5, 0).setDepth(6);
    // ghost portraits row
    ['tuyul', 'pocong', 'kuntilanak', 'genderuwo'].forEach((k, i) => {
      this.add.image(300 + i * 120, 470, k).setOrigin(0.5, 1)
        .setScale(Math.min(0.62, GHOSTS[k].scale * 0.8)).setDepth(6);
    });
    button(this, W / 2, 502, 'Back', () => this.scene.start('title'), 200);
    window.LAST_LANTERN = { scene: this, state: () => ({ scene: 'howto' }) };
  }
}


class CutsceneScene extends Phaser.Scene {
  constructor() { super('cutscene'); }
  create(data) {
    this.cameras.main.fadeIn(320, 0, 0, 0);
    this.dataIn = data; this.idx = 0; this.done = false; this.ghostShown = false;
    const dawn = data.kind === 'close';
    const bg = bgImage(this, dawn ? 'bg-dawn' : 'bg-java');
    bg.setScale(1.12);
    this.tweens.add({ targets: bg, x: W / 2 + (dawn ? -26 : 26), scale: 1.02, duration: 16000, ease: 'Sine.easeInOut' });
    this.add.rectangle(0, 0, W, H, dawn ? 0x1a0e04 : 0x04081a, dawn ? 0.16 : 0.32).setOrigin(0).setDepth(1);
    decoLanterns(this, dawn);
    // Village both stand in — NO comic boxes/panels (v10).
    this.add.image(0, 526, 'house-side-open').setOrigin(0.5, 1).setDisplaySize(360, 345).setDepth(2);
    this.add.image(960, 526, 'house-side-open').setOrigin(0.5, 1).setDisplaySize(360, 345).setDepth(2).setFlipX(true);
    // Contact shadows (multiply-ish dark ellipses via glow texture tinted)
    [[268, 524], [692, 524]].forEach(([x, y]) => {
      this.add.image(x, y, 'glow').setDisplaySize(190, 34).setTint(0x000000).setAlpha(0.42).setDepth(3);
    });
    // Ghost waits hidden between them; appears mid-conversation.
    this.ghostImg = null;
    if (data.ghost) {
      const fly = /kuntilanak|spirit/.test(data.ghost);
      const big = data.ghost === 'buto-ijo' || data.ghost === 'genderuwo-ganas';
      this.ghostImg = this.add.image(480, fly ? 415 : 438, data.ghost)
        .setOrigin(0.5, 1).setDepth(5).setAlpha(0)
        .setScale(((GHOSTS[data.ghost] || {}).scale || 0.5) * (big ? 1.05 : (/tuyul|pocong/.test(data.ghost) ? 2.7 : 1.75)));
      this.ghostGlow = this.add.image(480, fly ? 300 : 400, 'glow')
        .setScale(2.2).setAlpha(0).setDepth(3).setBlendMode('ADD').setTint(0x9fd8ff);
    }
    // Pak Kyai centre for intro / final night.
    this.kyaiImg = null;
    if (data.kind === 'intro' || (data.kind === 'close' && data.night === 6) || (data.kind === 'open' && data.night === 6)) {
      this.kyaiImg = this.add.image(480, 526, 'pak-kyai').setOrigin(0.5, 1).setScale(0.46).setDepth(6).setAlpha(0);
      this.tweens.add({ targets: this.kyaiImg, y: 521, duration: 2000, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      this.kyaiLabel = txt(this, 480, 352, 'PAK KYAI', 16, '#fff3c4', true).setDepth(8).setAlpha(0);
    }
    // The two ronda partners, facing each other, full figure in the scene.
    this.slametImg = this.add.image(268, 526, 'slamet').setOrigin(0.5, 1).setScale(0.52).setDepth(6);
    this.kartoImg = this.add.image(692, 526, 'karto').setOrigin(0.5, 1).setScale(0.52).setDepth(6);
    this.tweens.add({ targets: this.slametImg, y: 521, duration: 1700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.tweens.add({ targets: this.kartoImg, y: 522, duration: 1900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut', delay: 400 });
    txt(this, 268, 126, 'SLAMET', 16, '#ffe9a8', true).setDepth(8);
    txt(this, 692, 126, 'KARTO', 16, '#bfe8c9', true).setDepth(8);
    txt(this, W / 2, 44, data.title, 31, '#ffd97a', true).setDepth(8);
    // ONE shared speech balloon at the bottom; tail + name pill move to
    // whoever is speaking. No second box, no brown balloon.
    this.balloon = this.add.graphics().setDepth(7);
    this.speaker = txt(this, 250, 423, '', 16, '#ffe9a8', true).setDepth(8);
    this.lineText = this.add.text(132, 446, '', {
      fontFamily: FONT, fontSize: '19px', color: '#f4f7ff', align: 'left', lineSpacing: 4,
      wordWrap: { width: 696 },
    }).setOrigin(0, 0).setDepth(8);
    this.progress = txt(this, 828, 508, '', 14, '#ffd97a', true).setDepth(8);
    txt(this, 480, 532, 'Click / Space ▶', 13, '#cfe0ff').setDepth(8);
    const skip = button(this, 868, 44, 'Skip ≫', () => this.finish(), 130);
    skip.bg.setDepth(9); skip.t.setDepth(10); skip.zone.setDepth(11);
    this.showLine();
    this.input.on('pointerdown', (ptr) => { if (ptr.x > 790 && ptr.y < 80) { this.finish(); return; } this.next(); });
    this.input.keyboard.on('keydown-SPACE', () => this.next());
    this.input.keyboard.on('keydown-ENTER', () => this.next());
    this.input.keyboard.on('keydown-ESC', () => this.finish());
    startMusic(this);
    this.input.once('pointerdown', () => startMusic(this));
    window.LAST_LANTERN = { scene: this, state: () => ({ scene: 'cutscene', kind: data.kind, night: data.night, line: this.idx, slides: (data.lines || []).length, lines: data.lines || [], stats: data.stats || null, ghostShown: this.ghostShown }) };
  }
  drawBalloon(speakerName) {
    const left = speakerName !== 'Karto' && speakerName !== 'Pak Kyai';
    const centre = speakerName === 'Pak Kyai';
    const tailX = centre ? 480 : (left ? 268 : 692);
    const g = this.balloon; g.clear();
    g.fillStyle(0x0d1b33, 0.97);
    g.fillTriangle(tailX - 34, 430, tailX + 34, 430, tailX, 386);
    g.lineStyle(4, 0xffd97a, 0.95);
    g.lineBetween(tailX - 34, 430, tailX, 386); g.lineBetween(tailX + 34, 430, tailX, 386);
    g.fillRoundedRect(96, 420, 768, 108, 28);
    g.strokeRoundedRect(96, 420, 768, 108, 28);
    const pillX = centre ? 480 : (left ? 250 : 710);
    g.fillStyle(speakerName === 'Karto' ? 0x1d4a2a : 0x14424a, 1);
    g.fillRoundedRect(pillX - 124, 408, 248, 30, 15);
    g.lineStyle(3, 0xffd97a, 0.9); g.strokeRoundedRect(pillX - 124, 408, 248, 30, 15);
    this.speaker.setX(pillX);
  }
  showLine() {
    const lines = this.dataIn.lines || [];
    const cur = lines[Math.min(this.idx, lines.length - 1)] || ['', ''];
    const who = cur[0] || 'Slamet';
    this.speaker.setText(who.toUpperCase());
    this.drawBalloon(who);
    // Ghost appears mid-conversation (open/intro), or fades at dawn close.
    const ghostAt = this.dataIn.ghostAt == null ? 2 : this.dataIn.ghostAt;
    if (this.ghostImg && !this.ghostShown && this.idx >= ghostAt) {
      this.ghostShown = true;
      const cue = 'cue-' + this.dataIn.ghost;
      playSfx(this, this.cache.audio.exists(cue) ? cue : 'gust', 0.9);
      this.cameras.main.shake(220, 0.004);
      this.tweens.add({ targets: this.ghostImg, alpha: 0.96, duration: 650, ease: 'Sine.easeOut' });
      if (this.ghostGlow) this.tweens.add({ targets: this.ghostGlow, alpha: 0.5, duration: 650, yoyo: true, repeat: 2 });
      this.tweens.add({ targets: this.ghostImg, y: this.ghostImg.y - 14, duration: 2400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut', delay: 700 });
    }
    if (this.kyaiImg && (who === 'Pak Kyai' || this.idx >= lines.length - 2)) {
      this.tweens.add({ targets: [this.kyaiImg, this.kyaiLabel], alpha: 1, duration: 250 });
      if (who === 'Pak Kyai' && this.ghostImg)
        this.tweens.add({ targets: this.ghostImg, alpha: 0.22, scale: this.ghostImg.scale * 0.72, duration: 900, ease: 'Sine.easeInOut' });
    }
    // Expressions + who is talking (active pops, partner dims a little).
    const t = (cur[1] || '').toLowerCase();
    const scared = this.ghostShown && this.dataIn.kind !== 'close';
    let sExpr = 'slamet', kExpr = 'karto';
    if (this.dataIn.kind === 'close') { sExpr = 'slamet-relieved'; kExpr = 'karto-relieved'; }
    else if (scared && this.idx <= ghostAt + 1) { sExpr = 'slamet-shocked'; kExpr = 'karto-shocked'; }
    else if (/keep|stay|guard|burning|run the rope|wards ready/.test(t)) sExpr = 'slamet-angry';
    else if (/dawn|safe|survived|lamporan/.test(t)) { sExpr = 'slamet-relieved'; kExpr = 'karto-relieved'; }
    this.slametImg.setTexture(sExpr); this.kartoImg.setTexture(kExpr);
    const active = who === 'Karto' ? this.kartoImg : (who === 'Pak Kyai' ? this.kyaiImg : this.slametImg);
    [this.slametImg, this.kartoImg].forEach(img => {
      const on = img === active;
      this.tweens.add({ targets: img, alpha: on ? 1 : 0.82, scale: on ? 0.545 : 0.52, duration: 220, ease: 'Sine.easeOut' });
    });
    this.lineText.setText(cur[1]).setAlpha(0);
    if (this.progress) this.progress.setText((this.idx + 1) + ' / ' + lines.length);
    this.tweens.add({ targets: this.lineText, alpha: 1, duration: 350 });
    if (this.autoTimer) this.autoTimer.remove();
    this.autoTimer = this.time.delayedCall(QC ? 600 : 5600, () => this.next());
  }
  next() {
    if (this.done) return;
    this.idx++;
    if (this.idx >= (this.dataIn.lines || []).length) this.finish();
    else this.showLine();
  }
  finish() {
    if (this.done) return; this.done = true;
    if (this.autoTimer) this.autoTimer.remove();
    // Cinematic cover: fade to black before the next scene / DAY card.
    this.cameras.main.fadeOut(420, 0, 0, 0);
    this.time.delayedCall(QC ? 80 : 450, () => this.scene.start(this.dataIn.next, this.dataIn.nextData || {}));
  }
}
// DAY card (Zulfan 19 Des 14:49): screen fully covered black, big
// DAY 1..7 with a lantern glow, then fade into that night's cutscene.
class DayCardScene extends Phaser.Scene {
  constructor() { super('daycard'); }
  create(data) {
    this.done = false;
    this.add.rectangle(0, 0, W, H, 0x000000, 1).setOrigin(0).setDepth(0);
    const glow = this.add.image(W / 2, H / 2 - 10, 'glow').setScale(4.2).setAlpha(0).setDepth(1).setBlendMode('ADD');
    const lamp = this.add.image(W / 2, 148, 'ublik-lit').setScale(0.34).setAlpha(0).setDepth(2);
    const day = txt(this, W / 2, H / 2 - 6, 'DAY ' + (data.night + 1), 118, '#ffd97a', true).setDepth(3).setAlpha(0);
    day.setScale(0.86);
    const sub = txt(this, W / 2, H / 2 + 86, NIGHTS[data.night].chapter.replace(/^Night \d+ — /, ''), 27, '#eef3ff').setDepth(3).setAlpha(0);
    const rule = this.add.graphics().setDepth(3).setAlpha(0);
    rule.lineStyle(3, 0xd9a441, 0.9); rule.lineBetween(W / 2 - 190, H / 2 + 52, W / 2 + 190, H / 2 + 52);
    this.tweens.add({ targets: glow, alpha: 0.55, duration: 900, ease: 'Sine.easeOut' });
    this.tweens.add({ targets: lamp, alpha: 1, y: 158, duration: 900, ease: 'Sine.easeOut' });
    this.tweens.add({ targets: day, alpha: 1, scale: 1, duration: 950, ease: 'Cubic.easeOut' });
    this.tweens.add({ targets: [sub, rule], alpha: 1, duration: 800, delay: 350 });
    playSfx(this, 'gong', 0.55);
    const go = () => {
      if (this.done) return; this.done = true;
      this.cameras.main.fadeOut(380, 255, 248, 230); // white flash into the night
      this.time.delayedCall(QC ? 70 : 400, () => this.scene.start(data.next, data.nextData || {}));
    };
    this.input.on('pointerdown', go);
    this.input.keyboard.on('keydown-SPACE', go);
    this.input.keyboard.on('keydown-ENTER', go);
    this.time.delayedCall(QC ? 900 : 2400, go);
    window.LAST_LANTERN = { scene: this, state: () => ({ scene: 'daycard', night: data.night, day: data.night + 1 }) };
  }
}
function dayCardData(night, next, nextData) { return { night, next, nextData }; }
function cutsceneData(kind, night, next, nextData, stats) {
  if (kind === 'intro') return { kind, night: 0, title: CUT_INTRO.title, lines: CUT_INTRO.lines,
    ghost: CUT_INTRO.ghost, ghostAt: CUT_INTRO.ghostAt, next, nextData };
  const cfg = NIGHTS[night];
  if (kind === 'close') return { kind, night, title: cfg.chapter + ' — Dawn',
    lines: closeLines(night, stats), stats: stats || null,
    ghost: night >= 6 ? 'buto-ijo' : null, ghostAt: 0, next, nextData };
  const open = CUT_OPEN[night];
  return { kind, night, title: cfg.chapter, lines: open.lines,
    ghost: cfg.ghosts[0], ghostAt: open.ghostAt, next, nextData };
}

class StoryScene extends Phaser.Scene {
  constructor() { super('story'); }
  create(data) {
    bgImage(this, data.bg || 'bg-java');
    this.add.rectangle(0, 0, W, H, 0x04081a, 0.45).setOrigin(0).setDepth(1);
    decoLanterns(this, false);
    this.add.image(150, 526, 'slamet-relieved').setOrigin(0.5, 1).setScale(0.5).setDepth(4);
    this.add.image(810, 526, 'karto-relieved').setOrigin(0.5, 1).setScale(0.5).setDepth(4);
    txt(this, 150, 148, 'SLAMET', 15, '#ffe9a8', true).setDepth(6);
    txt(this, 810, 148, 'KARTO', 15, '#bfe8c9', true).setDepth(6);
    txt(this, W / 2, 84, data.title, 34, '#ffd97a', true).setDepth(6);
    this.add.text(W / 2, 118, data.lines.join('\n'), {
      fontFamily: FONT, fontSize: '19px', color: '#eef3ff', align: 'center', lineSpacing: 5,
      wordWrap: { width: 560 },
    }).setOrigin(0.5, 0).setDepth(6);
    const go = () => this.scene.start(data.next, data.nextData || {});
    button(this, W / 2, 478, data.button || 'Continue  ▶', go, 280);
    this.input.keyboard.once('keydown-ENTER', go);
    this.input.keyboard.once('keydown-SPACE', go);
    if (QC) this.time.delayedCall(900, go);
    window.LAST_LANTERN = { scene: this, state: () => ({ scene: 'story', title: data.title }) };
  }
}

class UpgradeScene extends Phaser.Scene {
  constructor() { super('upgrade'); }
  create(data) {
    this.picked = false; this.upgradeData = data;
    bgImage(this, 'bg-dawn');
    this.add.rectangle(0, 0, W, H, 0x1a0e04, 0.35).setOrigin(0).setDepth(1);
    txt(this, W / 2, 62, 'Dawn breaks — Night ' + (data.night + 1) + ' survived!', 36, '#fff3c4', true).setDepth(5);
    txt(this, W / 2, 104, 'The village grows stronger. Choose one gift for the keeper:', 20, '#eef3ff').setDepth(5);
    const pool = UPGRADES.filter(u => !(data.up && data.up[u.id] >= 2));
    const choices = Phaser.Utils.Array.Shuffle(pool.slice()).slice(0, 3);
    this.choices = choices;
    choices.forEach((u, i) => {
      const x = 220 + i * 260;
      panel(this, x, 300, 236, 300, 0.9).setDepth(5);
      this.add.image(x, 238, u.icon).setOrigin(0.5, 1).setScale(u.icon === 'keeper1' ? 0.62 : 0.66).setDepth(6);
      txt(this, x, 268, (i + 1) + '. ' + u.name, 21, '#ffd97a', true).setDepth(6);
      this.add.text(x, 296, u.desc, {
        fontFamily: FONT, fontSize: '16px', color: '#eef3ff', align: 'center', lineSpacing: 4,
      }).setOrigin(0.5, 0).setDepth(6);
      const zone = this.add.zone(x, 300, 236, 300).setInteractive({ useHandCursor: true }).setDepth(7);
      zone.on('pointerdown', () => this.pick(data, u));
    });
    ['ONE', 'TWO', 'THREE'].forEach((k, i) => {
      this.input.keyboard.once('keydown-' + k, () => { if (choices[i]) this.pick(data, choices[i]); });
    });
    if (QC) this.time.delayedCall(400, () => this.pick(data, choices[0]));
    window.LAST_LANTERN = { scene: this, state: () => ({ scene: 'upgrade', choices: choices.map(c => c.id) }) };
  }
  pick(data, u) {
    if (this.picked) return;
    this.picked = true;
    playSfx(this, 'ward');
    const up = Object.assign({}, data.up || {});
    up[u.id] = (up[u.id] || 0) + 1;
    const nextNight = data.night + 1;
    this.scene.start('daycard', dayCardData(nextNight, 'cutscene',
      cutsceneData('open', nextNight, 'play', { night: nextNight, score: data.score, up })));
  }
}

class PlayScene extends Phaser.Scene {
  constructor() { super('play'); }

  create(data) {
    this.cameras.main.fadeIn(260, 0, 0, 0);
    this.night = data.night || 0;
    this.score = data.score || 0;
    this.up = data.up || {};
    const cfg = NIGHTS[this.night];
    this.cfg = cfg;
    this.dawnLeft = cfg.dawn;
    this.darkness = 0;
    this.oil = 100;
    this.over = false;
    this.gustTimer = cfg.gustEvery || 9999;
    this.oilTimer = 6;
    this.relitCount = 0;
    // Tonight's actual events, retold in the 3-slide dawn cutscene.
    this.nightStats = { ghostsSeen: [], ghostVisits: 0, snuffed: 0,
      villagersFled: 0, villagersTotal: 0, kyaiCame: false, butoDefeated: false };
    this.wardCharges = 2 + (this.up.ward || 0) * 2;
    this.wardCooldown = 0;
    this.gongTimer = this.up.gong ? 20 : 9999;
    this.invuln = 0;
    this.stunT = 0; this.stunDur = 0; this.stunCount = 0;
    // Sleepiness (Zulfan 19 Dec v14): sometimes Slamet gets drowsy, the
    // screen darkens (vignette closes in) and the player must TAP-TAP to
    // wake him. Deeper nights + more ghosts hunting = more often.
    this.sleepState = 'awake'; // awake | drowsy | asleep
    this.sleepP = 0;           // 0 clear .. 1 eyes shut
    this.sleepTaps = 0; this.sleepNeed = 15;
    this.sleepTimer = this.nextSleepDelay(true);
    this.sleepCount = 0; this.sleptCount = 0;
    this.bubbleTimer = 3;

    bgImage(this, 'bg-java');
    // Two joglo houses HALF CUT OFF at the very screen edges (centres on
    // x=0 and x=960, half of each house off-screen), facing each other:
    // left house faces RIGHT, right house faces LEFT. No house in the
    // middle. One long rope is tied from the left house's front pole to
    // the right house's front pole; six small ublik hang from it on drop
    // ropes, now much farther apart (116px spacing, was 72px).
    this.houses = [];
    this.lanterns = [];
    const ROPE_Y = 318, DROP = 34;
    const leftHouse = this.add.image(0, 526, 'house-side-open')
      .setOrigin(0.5, 1).setDisplaySize(360, 345).setDepth(3);
    const rightHouse = this.add.image(960, 526, 'house-side-open')
      .setOrigin(0.5, 1).setDisplaySize(360, 345).setDepth(3).setFlipX(true);
    // doorX = where villagers run in (front door, facing the centre)
    this.houses.push({ x: 95, img: leftHouse, closed: false, inside: 0, safeTimer: 0, flip: false });
    this.houses.push({ x: 865, img: rightHouse, closed: false, inside: 0, safeTimer: 0, flip: true });
    // Rope tied pole-to-pole (front poles at x~137 and x~823), slight sag
    // drawn as two rope segments; knots at both poles.
    const poleL = 137, poleR = 823;
    [[poleL, ROPE_Y, 480, ROPE_Y + 14], [480, ROPE_Y + 14, poleR, ROPE_Y]].forEach(([x1, y1, x2, y2]) => {
      const len = Math.hypot(x2 - x1, y2 - y1);
      this.add.image((x1 + x2) / 2, (y1 + y2) / 2, 'rope')
        .setDisplaySize(len + 26, 10).setRotation(Math.atan2(y2 - y1, x2 - x1)).setDepth(31);
    });
    [poleL, poleR].forEach(px => {
      this.add.image(px, ROPE_Y, 'rope').setDisplaySize(30, 13).setRotation(0.5).setDepth(32);
    });
    for (let i = 0; i < 6; i++) {
      const x = 190 + i * 116;
      const sagY = ROPE_Y + 14 * (1 - Math.pow((x - 480) / 343, 2));
      const gold = this.up.gold && i % 2 === 0;
      const glow = this.add.image(x, sagY + DROP + 34, 'glow').setScale(0.60).setAlpha(0.5).setDepth(33).setBlendMode('ADD');
      const h = hangingUblik(this, x, sagY, DROP, 0.28, 34, gold); // ublik always on top, never covered
      this.lanterns.push({ x, y: sagY + DROP + 34, lit: true, img: h.img, glow, gold,
        house: this.houses[i < 3 ? 0 : 1], flick: Math.random() * 10 });
    }
    // Villagers walk the village path; ghosts send them running indoors.
    this.villagers = [];
    const vKeys = ['villager-elder', 'villager-woman', 'villager-farmer', 'villager-child'];
    const vCount = Math.min(4, 2 + this.night);
    const vX = [170, 790, 352, 608];
    for (let i = 0; i < vCount; i++) {
      const v = this.add.image(vX[i], 518, vKeys[i]).setOrigin(0.5, 1)
        .setScale(i === 3 ? 0.48 : 0.66).setDepth(8);
      const vshadow = this.add.image(vX[i], 520, 'dot').setTint(0x000000).setAlpha(0.35).setScale(2.0, 0.45).setDepth(4);
      const bubble = txt(this, vX[i], 424, '', 15, '#fff3c4').setDepth(55).setAlpha(0);
      bubble.setBackgroundColor('rgba(10,20,40,0.82)');
      bubble.setPadding(8, 4, 8, 4);
      this.villagers.push({ img: v, shadow: vshadow, bubble, x: vX[i], baseY: 518, phase: Math.random() * 9,
        dir: i % 2 ? -1 : 1, state: 'walk', home: null, safeTimer: 0, vx: 0, pauseT: Math.random() * 4, speed: 27 + i * 4 });
    }
    if (this.night >= 1) this.add.image(168, 516, 'ward').setOrigin(0.5, 1).setScale(0.48).setDepth(3);
    if (this.night >= 2) this.add.image(792, 516, 'gong').setOrigin(0.5, 1).setScale(0.48).setDepth(3);

    this.skyTint = this.add.rectangle(0, 0, W, H, 0x000000, 0).setOrigin(0).setDepth(10);

    this.add.particles(0, 0, 'dot', {
      x: { min: 0, max: W }, y: { min: 280, max: 470 },
      lifespan: 4200, speedX: { min: -16, max: 16 }, speedY: { min: -9, max: 9 },
      scale: { start: 0.55, end: 0 }, alpha: { start: 0.85, end: 0 },
      tint: 0xffe9a3, frequency: 320, quantity: 1, blendMode: 'ADD',
    }).setDepth(6);

    if (cfg.rain) {
      this.add.particles(0, -20, 'rain', {
        x: { min: -40, max: W + 40 }, lifespan: 650,
        speedY: { min: 560, max: 740 }, speedX: -130,
        scale: { start: 0.8, end: 0.8 }, alpha: 0.55,
        frequency: 10, quantity: 3,
      }).setDepth(30);
    }

    // keeper
    this.keeper = this.physics.add.sprite(W / 2, 512, 'keeper0')
      .setOrigin(0.5, 1).setScale(0.70).setDepth(26); // Slamet always above ghosts
    this.keeper.setCollideWorldBounds(true);
    this.keeperGlow = this.add.image(W / 2, 448, 'glow').setScale(1.15).setAlpha(0.6).setDepth(25).setBlendMode('ADD');
    this.facing = 1;
    // Dizzy stars + stun bar above Slamet's head (ghost attack, v13).
    this.stunStars = [0,1,2].map(() => txt(this, W/2, 400, '✦', 24, '#ffe36b', true).setDepth(66).setAlpha(0));
    this.stunGfx = this.add.graphics().setDepth(66);
    this.stunLabel = txt(this, W/2, 372, 'DIZZY!', 17, '#ffe36b', true).setDepth(66).setAlpha(0);
    this.stunLabel.setBackgroundColor('rgba(60,8,4,0.85)'); this.stunLabel.setPadding(8,2,8,2);
    // Sleep vignette: radial-gradient canvas texture, transparent centre
    // closing to black edges; alpha/scale driven by sleepP in update.
    if (!this.textures.exists('sleep-vignette')) {
      const ct = this.textures.createCanvas('sleep-vignette', W, H);
      const cx = ct.getContext();
      const grad = cx.createRadialGradient(W/2, H/2, H*0.18, W/2, H/2, H*0.78);
      grad.addColorStop(0, 'rgba(2,4,16,0)');
      grad.addColorStop(0.55, 'rgba(2,4,16,0.55)');
      grad.addColorStop(1, 'rgba(1,2,10,0.98)');
      cx.fillStyle = grad; cx.fillRect(0, 0, W, H); ct.refresh();
    }
    this.sleepVignette = this.add.image(W/2, H/2, 'sleep-vignette')
      .setDepth(64).setAlpha(0).setScale(1.25);
    this.sleepPrompt = txt(this, W/2, 196, 'TAP! TAP! TAP!', 42, '#ffe36b', true)
      .setDepth(68).setAlpha(0);
    this.sleepPrompt.setBackgroundColor('rgba(10,16,44,0.88)');
    this.sleepPrompt.setPadding(16, 6, 16, 6);
    this.sleepSub = txt(this, W/2, 240, 'Slamet is falling asleep — tap the screen!', 19, '#cfe0ff')
      .setDepth(68).setAlpha(0);
    this.sleepZzz = txt(this, W/2, 380, 'Z z z', 30, '#aebfff', true).setDepth(68).setAlpha(0);
    this.sleepGfx = this.add.graphics().setDepth(68);

    this.ghosts = [];
    // More ghosts every night (Zulfan 19 Dec v14): the queue grows
    // 1->3->3->4->5->6->7, simultaneous cap 1,1,2,2,2,3,3 and the gap
    // between spawns shrinks 6.5s->3s. Fairness stays: every spawn still
    // warns (ring + '!' + label + cue) while materialising, and post-stun
    // immunity prevents stun-lock even with three hunters out.
    this.ghostQueue = cfg.ghosts.slice();
    this.maxGhosts = cfg.maxGhosts || 1;
    this.spawnGap = cfg.spawnGap || 5;
    this.spawnTimer = 1.6;
    this.spawnLog = []; // {type, lantern, approach} — random-spawn audit/QC
    this.keeperVx = 0; this.keeperVy = 0; this.keeperPhase = 0;
    // Pak Kyai: rare random help (NOT every night), guaranteed only on
    // night 7 near dawn to defeat Buto Ijo.
    this.kyai = null; this.kyaiDone = false;
    this.kyaiTimer = (this.night >= 1 && this.night < 6 && Math.random() < 0.35)
      ? Phaser.Math.Between(25, 55) : 9999;
    this.oils = [];
    this.spawnOil();
    this.wards = [];

    this.keys = this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT');
    this.pointerTarget = null;
    // Virtual joystick (left, touch): floating base where the thumb lands,
    // analog drag vector drives Slamet. Mouse keeps drag-to-move.
    this.input.addPointer(2); // joystick thumb + ward thumb at once
    this.joy = { active: false, id: null, baseX: 112, baseY: 428, r: 64, dx: 0, dy: 0 };
    this.joyGfx = this.add.graphics().setDepth(70);
    this.drawJoystick();
    this.input.on('pointerdown', p => {
      startMusic(this);
      // Sleep lock (Zulfan v16): while drowsy OR asleep the ONLY input
      // that works is tap-tap (15 taps). Joystick, drag, LIGHT and WARD
      // are all dead — a tap on those buttons counts as a wake tap only.
      if (this.sleepLocked()) { this.wakeTap(); return; }
      if (p.wasTouch || p.pointerType === 'touch') {
        if (p.x < W * 0.45 && p.y > 240 && !this.joy.active) {
          this.joy.active = true; this.joy.id = p.id;
          this.joy.baseX = Phaser.Math.Clamp(p.x, 76, 330);
          this.joy.baseY = Phaser.Math.Clamp(p.y, 300, 464);
          this.joy.dx = 0; this.joy.dy = 0;
          this.drawJoystick();
        }
        return; // touch never uses drag-to-move
      }
      if (p.y < 430) return; // HUD area
      this.pointerTarget = { x: p.worldX, y: p.worldY };
    });
    this.input.on('pointermove', p => {
      if (this.joy.active && p.id === this.joy.id) {
        let dx = (p.x - this.joy.baseX) / this.joy.r;
        let dy = (p.y - this.joy.baseY) / this.joy.r;
        const m = Math.hypot(dx, dy);
        if (m > 1) { dx /= m; dy /= m; }
        if (Math.hypot(dx, dy) < 0.16) { dx = 0; dy = 0; } // deadzone
        this.joy.dx = dx; this.joy.dy = dy;
        this.drawJoystick();
        return;
      }
      if (!this.sleepLocked() && !(p.wasTouch || p.pointerType === 'touch') && p.isDown && p.y >= 430)
        this.pointerTarget = { x: p.worldX, y: p.worldY };
    });
    const joyEnd = p => {
      if (this.joy.active && p.id === this.joy.id) {
        this.joy.active = false; this.joy.id = null;
        this.joy.dx = 0; this.joy.dy = 0;
        this.joy.baseX = 112; this.joy.baseY = 428;
        this.drawJoystick();
      }
      if (!(p.wasTouch || p.pointerType === 'touch')) this.pointerTarget = null;
    };
    this.input.on('pointerup', joyEnd);
    this.input.on('pointerupoutside', joyEnd);
    this.input.keyboard.on('keydown-SPACE', () => this.placeWard());
    this.input.keyboard.on('keydown-E', () => this.tryRelight());
    this.input.keyboard.on('keydown-ENTER', () => { if (this.sleepLocked()) this.wakeTap(); });
    this.input.keyboard.on('keydown-M', () => {
      if (this.sleepLocked()) return;
      const m = !this.registry.get('muted');
      this.registry.set('muted', m);
      if (m) stopMusic(this); else startMusic(this);
    });
    this.input.keyboard.on('keydown-ESC', () => { if (this.sleepLocked()) return; stopMusic(this); this.scene.start('title'); });

    // HUD
    panel(this, 196, 58, 372, 104, 0.72).setDepth(49);
    this.hudNight = txt(this, 196, 26, '', 21, '#ffd97a', true).setDepth(50);
    this.bars = this.add.graphics().setDepth(50);
    this.add.text(26, 40, 'Dawn\nDarkness\nOil', {
      fontFamily: FONT, fontSize: '14px', color: '#eef3ff', lineSpacing: 5,
    }).setDepth(50);
    this.hudScore = txt(this, W - 120, 28, '', 22, '#eef3ff', true).setDepth(50);
    this.hudWard = txt(this, W - 120, 58, '', 18, '#ffd97a').setDepth(50);
    // Big touch Ward button, bottom-right thumb zone (Space still works).
    const wardX = W - 84, wardY = 452, wardR = 50;
    this.wardGfx = this.add.graphics().setDepth(70);
    const drawWard = (pressed) => {
      this.wardGfx.clear();
      this.wardGfx.fillStyle(0x2a1c05, pressed ? 0.95 : 0.65);
      this.wardGfx.fillCircle(wardX, wardY, wardR);
      this.wardGfx.lineStyle(3, 0xffd97a, 0.9);
      this.wardGfx.strokeCircle(wardX, wardY, wardR);
      this.wardGfx.lineStyle(1, 0xffd97a, 0.45);
      this.wardGfx.strokeCircle(wardX, wardY, wardR - 9);
    };
    drawWard(false);
    txt(this, wardX, wardY - 10, 'WARD', 24, '#ffd97a', true).setDepth(71);
    txt(this, wardX, wardY + 18, 'Space', 13, '#cfe0ff').setDepth(71);
    const wardZone = this.add.zone(wardX, wardY, wardR * 2 + 16, wardR * 2 + 16)
      .setInteractive({ useHandCursor: true }).setDepth(72);
    wardZone.on('pointerdown', () => { drawWard(true); this.placeWard(); });
    wardZone.on('pointerup', () => drawWard(false));
    wardZone.on('pointerout', () => drawWard(false));
    // LIGHT button (right, above Ward): relighting is a deliberate press,
    // never automatic on touch. Glows when Slamet stands under a dark ublik.
    const lightX = W - 84, lightY = 330, lightR = 54;
    this.lightGfx = this.add.graphics().setDepth(70);
    this.lightReady = false;
    this.drawLight = (pressed) => {
      const ready = this.lightReady;
      this.lightGfx.clear();
      this.lightGfx.fillStyle(ready ? 0x6b4205 : 0x2a1c05, pressed ? 0.92 : (ready ? 0.8 : 0.5));
      this.lightGfx.fillCircle(lightX, lightY, lightR);
      this.lightGfx.lineStyle(ready ? 4 : 3, ready ? 0xffe9a8 : 0xffd97a, ready ? 1 : 0.75);
      this.lightGfx.strokeCircle(lightX, lightY, lightR);
      this.lightGfx.lineStyle(1, 0xffd97a, 0.45);
      this.lightGfx.strokeCircle(lightX, lightY, lightR - 9);
    };
    this.drawLight(false);
    this.lightLabel = txt(this, lightX, lightY - 11, 'LIGHT', 25, '#ffd97a', true).setDepth(71);
    txt(this, lightX, lightY + 19, 'E key', 13, '#cfe0ff').setDepth(71);
    const lightZone = this.add.zone(lightX, lightY, lightR * 2 + 16, lightR * 2 + 16)
      .setInteractive({ useHandCursor: true }).setDepth(72);
    lightZone.on('pointerdown', () => { this.drawLight(true); this.tryRelight(); });
    lightZone.on('pointerup', () => this.drawLight(false));
    lightZone.on('pointerout', () => this.drawLight(false));
    // Floating prompt over Slamet when a dark ublik is in reach.
    this.lightPrompt = txt(this, W / 2, 380, 'Press LIGHT / E', 19, '#ffe9a8', true)
      .setDepth(71).setAlpha(0);
    this.tweens.add({ targets: this.lightPrompt, y: '+=6', duration: 520,
      yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.msg = txt(this, W / 2, 128, '', 32, '#ffd97a', true).setDepth(60).setAlpha(0);
    this.hudStretch = txt(this, 196, 112, '', 15, '#c9b8ff', true).setDepth(50);

    startMusic(this);
    this.showMsg(cfg.chapter, 2200);
    this.villagerSay('calm');
    window.LAST_LANTERN = { scene: this, state: () => this.debugState() };
  }

  drawJoystick() {
    if (!this.joyGfx) return;
    const j = this.joy, g = this.joyGfx;
    const touch = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
    g.clear();
    if (!touch && !j.active) return; // desktop: hidden, keyboard/drag instead
    g.fillStyle(0x0a1428, j.active ? 0.5 : 0.34);
    g.fillCircle(j.baseX, j.baseY, j.r);
    g.lineStyle(3, 0xffd97a, j.active ? 0.95 : 0.55);
    g.strokeCircle(j.baseX, j.baseY, j.r);
    g.lineStyle(1, 0xffd97a, 0.35);
    g.strokeCircle(j.baseX, j.baseY, j.r * 0.55);
    const kx = j.baseX + j.dx * j.r * 0.72, ky = j.baseY + j.dy * j.r * 0.72;
    g.fillStyle(0xffd97a, j.active ? 0.9 : 0.55);
    g.fillCircle(kx, ky, 27);
    g.lineStyle(2, 0x2a1c05, 0.8);
    g.strokeCircle(kx, ky, 27);
  }

  debugState() {
    return {
      scene: 'play', night: this.night + 1, over: this.over,
      dawnLeft: Math.round(this.dawnLeft), darkness: Math.round(this.darkness),
      oil: Math.round(this.oil), score: this.score, relit: this.relitCount,
      keeper: { x: Math.round(this.keeper.x), y: Math.round(this.keeper.y) },
      lanterns: this.lanterns.map(l => ({ x: Math.round(l.x), lit: l.lit })),
      oils: this.oils.map(o => ({ x: Math.round(o.x), y: Math.round(o.y) })),
      ghosts: this.ghosts.map(g => g.type),
      ghostDetail: this.ghosts.map(g => ({ type: g.type, x: Math.round(g.spr.x), state: g.state,
        lantern: g.spawnLantern, approach: g.approach })),
      spawnLog: this.spawnLog.slice(),
      ghostQueue: this.ghostQueue.slice(), maxGhosts: this.maxGhosts, spawnGap: this.spawnGap, speedMul: this.cfg.speedMul || 1, oilBurn: Math.round((this.oilBurn||0)*100)/100, gustEvery: this.cfg.gustEvery, sleepLocked: this.sleepLocked(), threat: Math.round((this._threat||0)*100)/100, nightRate: this.nightRate || 1, kyai: !!this.kyai, kyaiDone: this.kyaiDone,
      stunT: Math.round(this.stunT*100)/100, stunCount: this.stunCount, sleepState: this.sleepState, sleepP: Math.round(this.sleepP*100)/100, sleepTaps: this.sleepTaps, sleepNeed: this.sleepNeed, sleepTimer: Math.round(this.sleepTimer*10)/10, sleepCount: this.sleepCount, sleptCount: this.sleptCount, invuln: Math.round(this.invuln*100)/100,
      wardCharges: this.wardCharges, up: this.up, nightStats: this.nightStats, houses: this.houses.map(h=>({x:h.x,closed:h.closed,inside:h.inside})), villagers: this.villagers.map(v=>({x:Math.round(v.x),state:v.state})),
    };
  }

  showMsg(s, dur) {
    this.tweens.killTweensOf(this.msg);
    this.msg.setText(s).setAlpha(1).setScale(0.85);
    this.tweens.add({ targets: this.msg, scale: 1, duration: 220, ease: 'Back.easeOut' });
    this.tweens.add({ targets: this.msg, alpha: 0, delay: dur || 1400, duration: 500 });
  }

  villagerSay(kind) {
    if (!this.villagers.length) return;
    const pool = this.villagers.filter(v => v.state === 'walk'); if (!pool.length) return; const v = Phaser.Utils.Array.GetRandom(pool);
    const line = Phaser.Utils.Array.GetRandom(VILLAGER_LINES[kind] || VILLAGER_LINES.calm);
    v.bubble.setText(line).setAlpha(1);
    v.bubble.x = Phaser.Math.Clamp(v.x, 135, W - 135);
    this.tweens.add({ targets: v.bubble, alpha: 0, delay: 2600, duration: 600 });
  }

  spawnGhost(type) {
    const def = GHOSTS[type];
    if (!this.nightStats.ghostsSeen.includes(type)) this.nightStats.ghostsSeen.push(type);
    this.nightStats.ghostVisits++;
    // RANDOM spawn (Zulfan 19 Dec): no more right-left-right alternation.
    // The ghost picks a RANDOM lit ublik (any of the six, middle included,
    // avoiding the other ghost's target when possible) and arrives from a
    // RANDOM direction: from the left, from the right, from BEHIND the
    // rope (smaller, higher, walks forward), or materialising in the
    // CENTRE right beside that lantern.
    const taken = this.ghosts.filter(o => o.target).map(o => o.target);
    let pool = this.lanterns.filter(l => l.lit && !taken.includes(l));
    if (!pool.length) pool = this.lanterns.filter(l => l.lit);
    if (!pool.length) pool = this.lanterns.slice();
    const target = Phaser.Utils.Array.GetRandom(pool);
    const lanternIdx = this.lanterns.indexOf(target);
    const approach = Phaser.Utils.Array.GetRandom(['left', 'right', 'back', 'center']);
    const animKey = def.mode === 'run' ? 'tuyul-run' : def.mode === 'hop' ? 'pocong-hop' : def.mode === 'fly' && type.includes('kuntilanak') ? 'kunti-fly' : null;
    let sx, dir, spawnYOff = 0, spawnScale = 1;
    if (approach === 'left') {
      sx = target.x - Phaser.Math.Between(175, 255); dir = 1;
    } else if (approach === 'right') {
      sx = target.x + Phaser.Math.Between(175, 255); dir = -1;
    } else if (approach === 'back') {
      sx = target.x + Phaser.Math.Between(-42, 42);
      dir = this.keeper.x >= sx ? 1 : -1;
      spawnYOff = -112; spawnScale = 0.44; // far behind the rope, walks in
    } else { // center: materialises beside the lantern itself
      sx = target.x + (Math.random() < 0.5 ? -1 : 1) * Phaser.Math.Between(52, 76);
      dir = target.x >= sx ? 1 : -1;
      spawnYOff = -26; spawnScale = 0.35;
    }
    sx = Phaser.Math.Clamp(sx, -50, W + 50);
    const baseAlpha = def.boss || def.scale >= 0.7 ? 0.78 : 0.90;
    const spr = this.physics.add.sprite(sx, def.lane + spawnYOff, animKey ? animKey + '0' : type)
      .setOrigin(0.5, 1).setScale(def.scale * spawnScale)
      .setDepth(approach === 'back' ? 9 : 13)
      .setAlpha(0); // fades in during the warning window, never pops
    if (animKey) spr.play(animKey);
    if (def.elite && animKey) spr.setTint(0xff9a8a);
    const shadow = this.add.image(spr.x, def.mode === 'fly' ? 520 : def.lane + 4, 'dot')
      .setTint(0x000000).setAlpha(0).setScale(1.2 + def.scale * 2.6, 0.55).setDepth(4);
    this.ghosts.push({
      type, def, spr, shadow, animKey, target, retarget: 4, vx: 0,
      state: 'materialize', spawnT: 0, spawnDur: def.boss ? 1.15 : 0.9,
      spawnYOff, spawnScale, baseAlpha, approach, spawnLantern: lanternIdx,
      windup: 0, wob: Math.random() * 10, flee: 0, trapped: 0, hopT: 0,
      phase: Math.random() * 9, dir, leap: 0, snuffCd: 0, wardHits: 0,
      wardHitCd: 0, cueTimer: 4 + Math.random() * 3, stepSide: 0,
    });
    this.spawnLog.push({ type, lantern: lanternIdx, approach });
    // Fair warning: marker + label on the threatened lantern and the
    // ghost's own cue sound, while it is still materialising and cannot
    // snuff or steal yet. Position word tells the player where to run.
    const where = lanternIdx <= 1 ? 'left' : lanternIdx >= 4 ? 'right' : 'middle';
    const how = approach === 'back' ? 'from behind the ' + where + ' lanterns'
      : approach === 'center' ? 'at the ' + where + ' lantern'
      : 'from the ' + approach + ', toward the ' + where + ' lantern';
    const mark = this.add.image(target.x, target.y, 'glow')
      .setScale(1.5).setAlpha(0.95).setTint(0xff7a6b).setDepth(58).setBlendMode('ADD');
    const ring = this.add.graphics().setDepth(58);
    ring.lineStyle(4, 0xff5a4a, 0.95); ring.strokeCircle(target.x, target.y, 34);
    ring.lineStyle(2, 0xffdf6b, 0.9); ring.strokeCircle(target.x, target.y, 44);
    const markTxt = txt(this, target.x, target.y - 66, '!', 40, '#ffdf6b', true).setDepth(59);
    markTxt.setBackgroundColor('rgba(60,8,4,0.85)'); markTxt.setPadding(10, 2, 10, 2);
    this.tweens.add({ targets: [mark, ring, markTxt], alpha: 0,
      delay: 550, duration: 600, ease: 'Sine.easeOut',
      onComplete: () => { mark.destroy(); ring.destroy(); markTxt.destroy(); } });
    this._duckUntil = Date.now() + 950;
    playSfx(this, 'cue-' + type, def.elite ? 1.0 : 0.9);
    this.showMsg(def.name + ' ' + how + '!', 1250);
  }

  spawnKyai(finale) {
    if (this.kyai || this.kyaiDone) return;
    this.nightStats.kyaiCame = true;
    const fromLeft = Math.random() < 0.5;
    // Pak Kyai WALKS in slowly, reciting prayer, tasbih in hand — grounded
    // walk cycle + shadow, never a floating dragged picture.
    const img = this.add.sprite(fromLeft ? -50 : W + 50, 522, 'pak-kyai-walk0')
      .setOrigin(0.5, 1).setScale(0.45).setDepth(24);
    img.play('pak-kyai-walk');
    if (!fromLeft) img.setFlipX(true);
    const shadow = this.add.image(img.x, 524, 'dot').setTint(0x000000).setAlpha(0.4).setScale(2.4, 0.5).setDepth(4);
    const glow = this.add.image(img.x, 430, 'glow').setScale(1.7).setAlpha(0.5).setDepth(23).setBlendMode('ADD');
    const bubble = txt(this, img.x, 338, 'Bismillah…', 16, '#fff3c4', true).setDepth(56);
    bubble.setBackgroundColor('rgba(10,20,40,0.82)'); bubble.setPadding(8, 4, 8, 4);
    this.kyai = { img, glow, shadow, bubble, x: img.x, vx: 0, state: 'enter', timer: finale ? 7 : 6, finale: !!finale, phase: 0 };
    playSfx(this, 'gong', 0.7); playSfx(this, 'ward', 0.8);
    this.showMsg(finale ? 'Pak Kyai has come — Buto Ijo, be gone!' : 'Pak Kyai has come to help!', 1800);
    this.villagerSay('calm');
    // Ghosts STARTLE the moment Pak Kyai appears, then bolt in their own
    // way: kuntilanak flies straight up and away, pocong hops frantically,
    // tuyul sprints, genderuwo lumbers off. EXCEPT Buto Ijo the boss: he
    // does NOT fear Pak Kyai — he stands his ground and is only defeated
    // when Pak Kyai reaches him and prays on night 7.
    this.ghosts.forEach(g => {
      if (g.type === 'buto-ijo') {
        g.bossStand = true;
        const ex = txt(this, g.spr.x, g.spr.y - 190, '!', 34, '#ffdf6b', true).setDepth(57);
        this.tweens.add({ targets: ex, y: ex.y - 26, alpha: 0, duration: 900, onComplete: () => ex.destroy() });
        this.showMsg('Buto Ijo does not fear Pak Kyai!', 1600);
        return;
      }
      g.state = 'startle'; g.startleT = 0.55; g.panic = true; g.target = null;
      g.dir = g.spr.x >= img.x ? 1 : -1;
      const ex = txt(this, g.spr.x, g.spr.y - (g.def.mode === 'fly' ? 150 : 130), '!', 34, '#ffdf6b', true).setDepth(57);
      g.exclaim = ex;
      playSfx(this, 'cue-' + g.type, 0.55);
    });
    if (finale) this.ghostQueue = this.ghostQueue.filter(t => t !== 'buto-ijo');
  }
  updateKyai(dt) {
    // Rare random visit
    if (!this.kyai && !this.kyaiDone) {
      this.kyaiTimer -= dt;
      if (this.kyaiTimer <= 0) this.spawnKyai(false);
      // Guaranteed finale: night 7, night nearly over, Buto Ijo present/queued
      if (this.night === 6 && this.dawnLeft < 20) this.spawnKyai(true);
    }
    const k = this.kyai; if (!k) return;
    const targetX = k.finale ? 480 : this.keeper.x + (this.keeper.x < W / 2 ? 90 : -90);
    if (k.state === 'enter') {
      const want = Phaser.Math.Clamp((targetX - k.x) * 1.2, -52, 52); // slow prayer walk
      k.vx += (want - k.vx) * (1 - Math.exp(-dt * 2.6));
      k.x += k.vx * dt;
      if (Math.abs(targetX - k.x) < 16) {
        k.state = 'pray';
        k.img.anims.stop(); k.img.setTexture('pak-kyai-walk1'); // standing in prayer
        if (k.bubble) k.bubble.setText('…amin.');
        // Prayer defeats Buto Ijo (who never fled) on night 7.
        this.ghosts.forEach(g => {
          if (g.type === 'buto-ijo') {
            g.state = 'leave'; g.panic = true; g.dir = g.spr.x >= k.x ? 1 : -1;
            this.nightStats.butoDefeated = true;
            this.score += 500;
            this.showMsg('Pak Kyai defeated Buto Ijo! +500', 2200);
          } else if (g.state !== 'leave' && g.state !== 'startle') {
            g.state = 'startle'; g.startleT = 0.4; g.panic = true; g.dir = g.spr.x >= k.x ? 1 : -1;
          }
        });
        if (k.finale) this.ghostQueue = this.ghostQueue.filter(t => t !== 'buto-ijo');
        this.darkness = Math.max(0, this.darkness - 22);
        this.oil = Math.min(100, this.oil + 18);
        playSfx(this, 'clear', 0.7);
        this.cameras.main.flash(350, 255, 230, 170);
      }
    } else if (k.state === 'pray') {
      k.timer -= dt; k.vx *= 0.9;
      if (k.timer <= 0) k.state = 'leave';
    } else {
      const dir = k.x >= W / 2 ? 1 : -1;
      if (!k.img.anims.isPlaying) k.img.play('pak-kyai-walk');
      k.vx += (dir * 52 - k.vx) * (1 - Math.exp(-dt * 2.6));
      k.x += k.vx * dt;
      if (k.x < -70 || k.x > W + 70) {
        k.img.destroy(); k.glow.destroy(); if (k.shadow) k.shadow.destroy();
        if (k.bubble) k.bubble.destroy(); this.kyai = null; this.kyaiDone = true;
        return;
      }
    }
    k.img.x = k.x;
    k.phase += dt * (1 + Math.abs(k.vx) * 0.06);
    k.img.y = 522 - (k.state === 'pray' ? Math.sin(this.time.now * 0.002) * 1.2
      : Math.abs(Math.sin(k.phase)) * 2.5); // grounded steps, no floating
    k.img.setFlipX(k.vx < -4);
    if (k.img.anims && k.img.anims.isPlaying)
      k.img.anims.timeScale = Phaser.Math.Clamp(Math.abs(k.vx) / 52, 0.45, 1.1);
    if (k.shadow) k.shadow.x = k.x;
    if (k.bubble) k.bubble.x = Phaser.Math.Clamp(k.x, 90, W - 90);
    k.glow.x = k.x; k.glow.setAlpha(0.4 + Math.sin(this.time.now * 0.006) * 0.12);
  }
  spawnOil() {
    const x = Phaser.Math.Between(90, W - 90);
    const img = this.physics.add.sprite(x, 506, 'oil').setOrigin(0.5, 1).setScale(0.42).setDepth(8);
    const glow = this.add.image(x, 488, 'glow').setScale(0.55).setAlpha(0.5).setDepth(7).setBlendMode('ADD');
    this.tweens.add({ targets: img, y: 498, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    img.glowImg = glow;
    this.oils.push(img);
  }

  nextSleepDelay(first) {
    // Seconds until the next drowsy spell: deeper night = sooner, and
    // each ghost currently hunting shaves a little more off.
    const base = [[24, 32], [21, 28], [18, 25], [16, 22], [14, 19], [12, 17], [10, 15]][this.night] || [16, 22];
    const hunting = this.ghosts ? this.ghosts.filter(g => g.state !== 'leave').length : 0;
    return Math.max(7, Phaser.Math.Between(base[0], base[1]) - hunting * 2 + (first ? 6 : 0));
  }

  sleepLocked() { return this.sleepState === 'drowsy' || this.sleepState === 'asleep'; }

  wakeTap() {
    if (!this.sleepLocked()) return;
    this.sleepTaps++;
    if (this.sleepState === 'drowsy')
      this.sleepP = Math.max(0.05, this.sleepP - 0.045); // dark pushes back a little
    playSfx(this, 'click', 0.7);
    this.cameras.main.flash(50, 255, 240, 190, false);
    if (this.sleepTaps >= this.sleepNeed) { // exactly 15 taps, no shortcut
      this.sleepState = 'awake'; this.sleepP = 0; this.sleepTaps = 0;
      this.sleepTimer = this.nextSleepDelay(false);
      this.invuln = Math.max(this.invuln, 1.2); // brief grace on waking
      this.showMsg('Slamet jolts awake!', 1100);
      playSfx(this, 'gong', 0.35);
    }
  }

  updateSleep(dt, time) {
    if (this.over) return;
    if (this.sleepState === 'awake') {
      // No drowsy spell while dizzy, immune-blinking, or Pak Kyai prays —
      // one crisis at a time keeps it fair.
      if (this.stunT <= 0 && !this.kyai) this.sleepTimer -= dt;
      if (this.sleepTimer <= 0 && this.stunT <= 0 && !this.kyai) {
        this.sleepState = 'drowsy'; this.sleepP = 0.08; this.sleepTaps = 0;
        this.sleepNeed = 15; // 15 taps every night (Zulfan v16)
        this.sleepCount++;
        // Everything locks NOW: kill held movement so he cannot slide.
        this.joy.active = false; this.joy.id = null; this.joy.dx = 0; this.joy.dy = 0;
        this.pointerTarget = null; this.keeperVx = 0; this.keeperVy = 0;
        this.drawJoystick();
        this.showMsg('Slamet is getting sleepy…', 1300);
        playSfx(this, 'giggle-soft', 0.5);
      }
    } else if (this.sleepState === 'drowsy') {
      // Eyes close over ~7s (time for 15 taps); each tap pushes back.
      this.sleepP += dt / 7.0;
      if (this.sleepP >= 1) {
        this.sleepState = 'asleep'; this.sleepT = 0; this.sleptCount++;
        this.darkness = Math.min(99, this.darkness + 3);
        this.showMsg('Slamet fell asleep — TAP 15x!', 1500);
        this.villagerSay('dark');
      }
    } else if (this.sleepState === 'asleep') {
      // No auto-wake: he stays asleep, everything locked, until the
      // player lands the full 15 taps (wakeTap). Oil/darkness keep
      // running — that is the danger.
      this.sleepT += dt;
    }
    // Presentation: vignette closes in, prompt pulses, Zzz drifts up.
    const p = this.sleepState === 'asleep' ? 1 : this.sleepP;
    this.sleepVignette.setAlpha(p * 0.96).setScale(1.25 - p * 0.32);
    const show = this.sleepState !== 'awake';
    this.sleepPrompt.setAlpha(show ? 0.75 + Math.sin(time * 0.02) * 0.25 : 0)
      .setScale(show ? 1 + Math.sin(time * 0.02) * 0.06 : 1);
    this.sleepPrompt.setText(this.sleepState === 'asleep' ? 'ASLEEP — TAP 15x!' : 'TAP! TAP! TAP!');
    this.sleepSub.setAlpha(show ? 1 : 0);
    this.sleepSub.setText((this.sleepState === 'asleep'
      ? 'Only tap-tap works now! (' : 'Everything locks — tap-tap only! (') +
        this.sleepTaps + '/' + this.sleepNeed + ')');
    this.sleepZzz.setAlpha(show ? 0.9 : 0)
      .setPosition(this.keeper.x + 44, this.keeper.y - 128 - Math.sin(time * 0.004) * 8)
      .setAngle(Math.sin(time * 0.005) * 8);
    this.sleepGfx.clear();
    if (show) { // eyelid bar: fills as eyes shut
      this.sleepGfx.fillStyle(0x0a1428, 0.85);
      this.sleepGfx.fillRoundedRect(W/2 - 90, 262, 180, 12, 6);
      this.sleepGfx.fillStyle(0xaebfff, 1);
      this.sleepGfx.fillRoundedRect(W/2 - 90, 262, 180 * Phaser.Math.Clamp(p, 0, 1), 12, 6);
      this.sleepGfx.lineStyle(1, 0xcfe0ff, 0.8);
      this.sleepGfx.strokeRoundedRect(W/2 - 90, 262, 180, 12, 6);
    }
  }

  placeWard() {
    if (this.sleepLocked()) { this.showMsg('Tap-tap only — Slamet is ' + this.sleepState + '!', 700); return; }
    if (this.stunT > 0) { this.showMsg('Slamet is dizzy!', 700); return; }
    if (this.over || this.wardCharges <= 0 || this.wardCooldown > 0) return;
    this.wardCharges--;
    this.wardCooldown = 1.6;
    const x = this.keeper.x;
    const img = this.add.image(x, 516, this.up.trap ? 'trap' : 'ward')
      .setOrigin(0.5, 1).setScale(this.up.trap ? 0.55 : 0.62).setDepth(6);
    const glow = this.add.image(x, 470, 'glow').setScale(1.0).setAlpha(0.45).setDepth(5).setBlendMode('ADD');
    glow.setTint(0xa8ffc9);
    this.wards.push({ x, img, glow, life: 11 });
    playSfx(this, 'ward');
    this.showMsg('Ward raised!', 900);
    this.villagerSay('calm');
  }

  // Manual relight mechanic: Slamet must stand under a dark ublik and
  // press LIGHT (touch) or E (keyboard). No auto-relight on contact.
  tryRelight() {
    if (this.sleepLocked()) { this.showMsg('Tap-tap only — cannot relight!', 800); return; }
    if (this.stunT > 0) { this.showMsg('Slamet is dizzy — cannot relight!', 800); playSfx(this, 'click', 0.5); return; }
    if (this.over) return;
    const radius = this.up.gold ? 86 : 56;
    const cost = this.up.gold ? 3 : 5;
    const dark = this.lanterns.filter(l => !l.lit);
    if (!dark.length) { this.showMsg('All ublik are lit', 900); playSfx(this, 'click', 0.5); return; }
    dark.sort((a, b) => Math.abs(a.x - this.keeper.x) - Math.abs(b.x - this.keeper.x));
    const l = dark[0];
    if (Math.abs(this.keeper.x - l.x) >= radius) {
      this.showMsg('Too far — stand under the dark ublik', 1100);
      playSfx(this, 'click', 0.5);
      // nudge marker on the target lantern
      const ring = this.add.graphics().setDepth(65);
      ring.lineStyle(3, 0xffe9a8, 0.95); ring.strokeCircle(l.x, l.y, 30);
      this.tweens.add({ targets: ring, alpha: 0, duration: 700, onComplete: () => ring.destroy() });
      return;
    }
    if (this.oil <= cost) { this.showMsg('Not enough oil!', 1100); playSfx(this, 'click', 0.5); return; }
    this.oil -= cost;
    this.setLantern(l, true); // sfx + particles + score inside
    this.showMsg('Relit! +50', 800);
    this.cameras.main.flash(160, 255, 220, 150, false);
  }

  setLantern(l, lit) {
    if (!lit && l.lit) this.nightStats.snuffed++;
    l.lit = lit;
    l.img.setTexture(lit ? 'ublik-lit' : 'ublik-out'); if (lit && l.gold) l.img.setTint(0xffd97a); else l.img.clearTint();
    l.glow.setVisible(lit);
    if (lit) {
      this.relitCount++; this.score += 50;
      playSfx(this, 'relight');
      const p = this.add.particles(l.x, l.y, 'dot', {
        speed: { min: 30, max: 95 }, lifespan: 650, quantity: 16, emitting: false,
        scale: { start: 0.8, end: 0 }, tint: [0xffd97a, 0xff9d2e, 0xfff3c4], blendMode: 'ADD',
      }).setDepth(20);
      p.explode(16, l.x, l.y);
      this.time.delayedCall(900, () => p.destroy());
      if (Math.random() < 0.5) this.villagerSay('relit');
    } else {
      playSfx(this, 'snuff');
    }
  }

  endNight(won, reason) {
    if (this.over) return;
    this.over = true;
    this.physics.pause();
    if (won) {
      this.score += 200 + Math.round(this.oil) + Math.max(0, 100 - Math.round(this.darkness));
      playSfx(this, 'clear');
      const best = Number(localStorage.getItem('lastLanternBest') || 0);
      if (this.night + 1 > best) localStorage.setItem('lastLanternBest', String(this.night + 1));
      this.villagers.forEach(v => { v.img.setVisible(true); v.state='walk'; this.tweens.add({ targets: v.img, y: v.baseY - 14, duration: 220, yoyo: true, repeat: 3 }); });
      this.houses.forEach(h => { h.closed=false; h.inside=0; h.img.setTexture('house-side-open'); h.img.setFlipX(h.flip); });
      this.showMsg('Dawn breaks — Night ' + (this.night + 1) + ' survived!', 2400);
      const stats = { ...this.nightStats, relit: this.relitCount,
        villagersTotal: this.villagers.length,
        litAtDawn: this.lanterns.filter(l => l.lit).length };
      this.time.delayedCall(QC ? 500 : 2600, () => {
        if (this.night >= 6) {
          this.scene.start('cutscene', cutsceneData('close', this.night, 'story', {
            title: 'Lamporan — The Procession', lines: OUTRO, bg: 'bg-dawn',
            button: 'Credits  ▶', next: 'credits',
            nextData: { won: true, score: this.score, nights: 7 },
          }, stats));
        } else {
          this.scene.start('cutscene', cutsceneData('close', this.night, 'upgrade',
            { night: this.night, score: this.score, up: this.up }, stats));
        }
      });
    } else {
      playSfx(this, 'lose');
      stopMusic(this);
      this.skyTint.setFillStyle(0x000000, 0.55);
      this.showMsg(reason, 2400);
      this.time.delayedCall(QC ? 500 : 2600, () =>
        this.scene.start('end', { won: false, score: this.score, nights: this.night, reason }));
    }
  }

  update(time, deltaMs) {
    if (this.over) return;
    const dt = Math.min(QC ? 0.25 : 0.05, deltaMs / 1000) * (QC ? 8 : 1);
    const cfg = this.cfg;

    // Longer nights, and while a ghost hunts the night stretches: dawn
    // approaches at 45% speed, so the haunting itself makes the night longer.
    const hunting = this.ghosts.some(g => g.state !== 'leave');
    this.nightRate = hunting ? 0.58 : 1;
    this.dawnLeft -= dt * this.nightRate;
    if (this.hudStretch) this.hudStretch.setText(hunting ? '🌙 The night stretches… dawn slows' : '');
    setThreat(this, hunting ? (this.ghosts.some(g => g.def.elite) ? 1 : 0.78) : 0, dt);
    // Spawner: fill up to this night's simultaneous cap, one warning at a
    // time, gap shrinking as nights deepen (see NIGHTS spawnGap).
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0 && !this.kyai && this.ghosts.length < this.maxGhosts && this.ghostQueue.length) {
      const type = this.ghostQueue.shift();
      this.spawnGhost(type);
      this.spawnTimer = this.spawnGap;
    }
    this.updateKyai(dt);
    if (this.dawnLeft <= 0) { this.endNight(true); return; }
    this.wardCooldown = Math.max(0, this.wardCooldown - dt);

    // keeper movement + walk animation
    let vx = 0, vy = 0;
    this.updateSleep(dt, time);
    const stunned = this.stunT > 0 || this.sleepLocked();
    if (stunned) this.stunT = Math.max(0, this.stunT - dt);
    const SPEED = 275 * (1 + (this.up.speed || 0) * 0.22);
    if (this.keys.A.isDown || this.keys.LEFT.isDown) vx -= 1;
    if (this.keys.D.isDown || this.keys.RIGHT.isDown) vx += 1;
    if (this.keys.W.isDown || this.keys.UP.isDown) vy -= 1;
    if (this.keys.S.isDown || this.keys.DOWN.isDown) vy += 1;
    let analog = false;
    if (vx === 0 && vy === 0 && this.joy.active && (this.joy.dx || this.joy.dy)) {
      vx = this.joy.dx; vy = this.joy.dy; analog = true; // magnitude = speed
    }
    if (stunned) { vx = 0; vy = 0; }
    if (vx === 0 && vy === 0 && this.pointerTarget && !stunned) {
      const dx = this.pointerTarget.x - this.keeper.x, dy = this.pointerTarget.y - this.keeper.y;
      const d = Math.hypot(dx, dy);
      if (d > 16) { vx = dx / d; vy = dy / d; }
    }
    const len = Math.hypot(vx, vy) || 1;
    const mag = analog ? Math.min(1, len) : 1;
    // Natural keeper: accelerate / decelerate instead of instant velocity.
    const ease = 1 - Math.exp(-dt * 7);
    if (this.sleepLocked()) { this.keeperVx = 0; this.keeperVy = 0; }
    else if (stunned) { this.keeperVx *= Math.exp(-dt * 6); this.keeperVy = 0; }
    else {
      this.keeperVx += ((vx ? vx / len * SPEED * mag : 0) - this.keeperVx) * ease;
      this.keeperVy += ((vy ? vy / len * SPEED * 0.55 * mag : 0) - this.keeperVy) * ease;
    }
    const kSpeed = Math.hypot(this.keeperVx, this.keeperVy);
    const moving = kSpeed > 18;
    this.keeper.setVelocity(this.keeperVx, this.keeperVy);
    this.keeperPhase += dt * (4 + kSpeed * 0.045);
    this.keeper.setAngle(Phaser.Math.Clamp(this.keeperVx * 0.012, -4, 4) + (this.sleepState === 'drowsy' ? Math.sin(time * 0.006) * 5 * this.sleepP : this.sleepState === 'asleep' ? 7 : 0));
    this.keeper.y = Phaser.Math.Clamp(this.keeper.y, 452, 526);
    this.keeper.x = Phaser.Math.Clamp(this.keeper.x, 36, W - 36);
    if (vx !== 0) this.facing = vx > 0 ? 1 : -1;
    this.keeper.setFlipX(this.facing < 0);
    if (moving) {
      const wantAnim = kSpeed > 175 ? 'slamet-run' : 'keeper-walk';
      if (!this.keeper.anims.isPlaying || this.keeper.anims.currentAnim.key !== wantAnim) this.keeper.play(wantAnim);
      this.keeper.anims.timeScale = (QC ? 3 : 1) * Phaser.Math.Clamp(kSpeed / 190, 0.55, 1.7);
      this.keeper.setScale(wantAnim === 'slamet-run' ? 0.54 : 0.70);
    } else {
      this.keeper.anims.stop();
      this.keeper.setTexture('keeper1');
    }
    this.keeperGlow.setPosition(this.keeper.x + this.facing * 34, this.keeper.y - 72);
    this.keeperGlow.setAlpha(0.30 + 0.42 * (this.oil / 100) + Math.sin(time * 0.012) * 0.06);
    if (this.invuln > 0) {
      this.invuln -= dt;
      // Blink only during post-stun immunity, not while dizzy.
      this.keeper.setAlpha(this.stunT > 0 ? 1 : (Math.sin(time * 0.05) > 0 ? 0.4 : 1));
    } else this.keeper.setAlpha(1);
    // Dizzy presentation: wobbling Slamet, orbiting stars, draining bar.
    if (this.stunT > 0) {
      this.keeper.anims.stop(); this.keeper.setTexture('keeper1');
      this.keeper.setAngle(Math.sin(time * 0.02) * 9);
      this.keeper.setTint(0xffc9b8);
      const hx = this.keeper.x, hy = this.keeper.y - 118;
      this.stunStars.forEach((st, i) => {
        const a = time * 0.008 + i * (Math.PI * 2 / 3);
        st.setPosition(hx + Math.cos(a) * 34, hy + Math.sin(a) * 10)
          .setAlpha(1).setAngle(Math.sin(a) * 40);
      });
      this.stunLabel.setPosition(hx, hy - 34).setAlpha(1);
      const frac = this.stunDur ? this.stunT / this.stunDur : 0;
      this.stunGfx.clear();
      this.stunGfx.fillStyle(0x0a1428, 0.85); this.stunGfx.fillRoundedRect(hx - 42, hy + 16, 84, 10, 5);
      this.stunGfx.fillStyle(0xffe36b, 1); this.stunGfx.fillRoundedRect(hx - 42, hy + 16, 84 * frac, 10, 5);
      this.stunGfx.lineStyle(1, 0xffd97a, 0.8); this.stunGfx.strokeRoundedRect(hx - 42, hy + 16, 84, 10, 5);
    } else {
      this.keeper.clearTint();
      this.stunStars.forEach(st => st.setAlpha(0));
      this.stunLabel.setAlpha(0); this.stunGfx.clear();
    }

    // oil burns
    const burn = (cfg.rain ? 1.24 : 0.88) * (1 - (this.up.oil || 0) * 0.35); this.oilBurn = burn;
    this.oil -= dt * burn;
    if (this.oil <= 0) { this.oil = 0; this.endNight(false, 'Your flame died in the dark…'); return; }

    // No auto-relight: flicker only. LIGHT/E press does the relighting;
    // button glows + prompt shows while a dark ublik is in reach.
    const radius = this.up.gold ? 86 : 56;
    let nearDark = null;
    for (const l of this.lanterns) {
      l.flick += dt * 9;
      if (l.lit) l.glow.setAlpha(0.48 + Math.sin(l.flick) * 0.09);
      else if (Math.abs(this.keeper.x - l.x) < radius) nearDark = l;
    }
    const ready = !!nearDark && this.stunT <= 0 && !this.sleepLocked();
    if (ready !== this.lightReady) { this.lightReady = ready; this.drawLight(false); }
    if (this.lightPrompt) {
      this.lightPrompt.setAlpha(ready ? 1 : 0);
      if (ready) this.lightPrompt.x = Phaser.Math.Clamp(this.keeper.x, 90, W - 90);
    }

    const unlit = this.lanterns.filter(l => !l.lit).length;
    if (unlit > 0) this.darkness += dt * unlit * (this.ghosts.some(g => g.def.elite) ? 0.95 : 0.65);
    else this.darkness = Math.max(0, this.darkness - dt * 3.2);
    if (this.darkness >= 100) { this.endNight(false, 'Darkness swallowed the village…'); return; }
    this.skyTint.setFillStyle(0x000000, this.darkness / 100 * 0.42);

    // Villagers stroll the path. A nearby ghost sends them running into the
    // nearest joglo house; the door shuts behind them until it is safe.
    this.bubbleTimer -= dt;
    if (this.bubbleTimer <= 0) {
      this.bubbleTimer = Phaser.Math.Between(6, 10);
      if (this.villagers.some(v => v.state === 'walk'))
        this.villagerSay(this.darkness > 45 ? 'dark' : (unlit > 0 ? 'ghost' : 'calm'));
    }
    for (const v of this.villagers) {
      v.phase += dt * (v.state === 'flee' ? 14 : 5);
      // The moment ANY ghost appears, every villager is shocked and runs
      // straight indoors — no waiting until it gets close.
      const ghostOut = this.ghosts.some(g => g.state !== 'leave');
      if (v.state === 'walk') {
        if (ghostOut) {
          v.state = 'shock'; v.shockT = 0.32;
          if (!v.fledOnce) { v.fledOnce = true; this.nightStats.villagersFled++; }
          v.home = this.houses.reduce((a, h) => Math.abs(h.x - v.x) < Math.abs(a.x - v.x) ? h : a, this.houses[0]);
          v.bubble.setText('! Ghost! Inside!').setAlpha(1);
          this.tweens.add({ targets: v.bubble, alpha: 0, delay: 1500, duration: 400 });
          this.tweens.add({ targets: v.img, y: v.baseY - 16, duration: 130, yoyo: true, ease: 'Quad.easeOut' });
          playSfx(this, 'hop', 0.35);
        } else {
          // Stroll with pauses to look around; ease in/out, gentle bob+sway.
          v.pauseT -= dt;
          if (v.pauseT <= 0) { v.pauseT = 2.5 + Math.random() * 4; if (Math.random() < 0.35) v.dir *= -1; }
          const want = v.pauseT < 0.9 ? 0 : v.dir * v.speed;
          v.vx += (want - v.vx) * (1 - Math.exp(-dt * 3.2));
          v.x += v.vx * dt;
          if (v.x < 258) { v.x = 258; v.dir = 1; }
          if (v.x > W - 258) { v.x = W - 258; v.dir = -1; }
          if (Math.abs(v.vx) > 4) v.img.setFlipX(v.vx < 0);
          v.img.y = v.baseY - Math.abs(Math.sin(v.phase)) * Math.min(3, Math.abs(v.vx) * 0.09);
          v.img.setAngle(Math.sin(v.phase) * Math.min(2.2, Math.abs(v.vx) * 0.06));
        }
      }
      if (v.state === 'shock') {
        v.shockT -= dt;
        v.img.setAngle(Math.sin(v.phase * 3) * 4);
        if (v.shockT <= 0) { v.state = 'flee'; v.vx = 0; }
      }
      if (v.state === 'flee') {
        const dx = v.home.x - v.x;
        v.dir = dx >= 0 ? 1 : -1;
        v.img.setFlipX(v.dir < 0);
        v.vx += (v.dir * 195 - v.vx) * (1 - Math.exp(-dt * 5.5));
        v.x += v.vx * dt;
        v.img.y = v.baseY - Math.abs(Math.sin(v.phase)) * 7;
        v.img.setAngle(v.dir * 5);
        if (Math.abs(dx) < 14) {
          v.state = 'inside'; v.safeTimer = 0;
          if (!v.fledOnce) { v.fledOnce = true; this.nightStats.villagersFled++; }
          v.home.inside++;
          v.home.closed = true;
          v.home.img.setTexture('house-side-closed'); v.home.img.setFlipX(v.home.flip);
          v.img.setVisible(false); v.bubble.setAlpha(0);
          playSfx(this, 'click', 0.5);
        }
      } else if (v.state === 'inside') {
        const danger = this.ghosts.some(g => g.state !== 'leave');
        v.safeTimer = danger ? 0 : v.safeTimer + dt;
        if (v.safeTimer > 2.5) {
          v.state = 'walk'; v.x = v.home.x; v.dir = Math.random() < 0.5 ? -1 : 1;
          v.home.inside = Math.max(0, v.home.inside - 1);
          if (v.home.inside === 0) { v.home.closed = false; v.home.img.setTexture('house-side-open'); v.home.img.setFlipX(v.home.flip); }
          v.img.setVisible(true);
          v.bubble.setText('Safe again…').setAlpha(1);
          this.tweens.add({ targets: v.bubble, alpha: 0, delay: 1600, duration: 400 });
        }
      }
      v.img.x = v.x; if (v.shadow) { v.shadow.x = v.x; v.shadow.setVisible(v.img.visible); }
      v.bubble.x = Phaser.Math.Clamp(v.x, 120, W - 120);
    }

    // wards age + repel
    for (let i = this.wards.length - 1; i >= 0; i--) {
      const w = this.wards[i];
      w.life -= dt;
      w.glow.setAlpha(0.30 + Math.sin(time * 0.008) * 0.12);
      if (w.life <= 0) { w.img.destroy(); w.glow.destroy(); this.wards.splice(i, 1); }
    }

    // gong upgrade
    if (this.up.gong) {
      this.gongTimer -= dt;
      if (this.gongTimer <= 0) {
        this.gongTimer = 20;
        playSfx(this, 'gong');
        this.showMsg('The gamelan gong sounds!', 1200);
        this.ghosts.forEach(g => { if (!g.def.elite || Math.random() < 0.6) { g.state = 'leave'; g.dir = g.spr.x >= W / 2 ? 1 : -1; } });
        this.cameras.main.shake(160, 0.002);
      }
    }

    // Ghosts hunt ONE or TWO at a time, focused on the ublik: enter from the
    // dark, pick the nearest lit flame, approach with easing, wind up, snuff
    // it, then retreat off-screen before the next ghost is allowed in.
    for (let gi = this.ghosts.length - 1; gi >= 0; gi--) {
      const g = this.ghosts[gi], spr = g.spr, def = g.def;
      g.wob += dt * 5; g.retarget -= dt; g.snuffCd = Math.max(0, g.snuffCd - dt);
      const distKeeper = Phaser.Math.Distance.Between(spr.x, spr.y - 50, this.keeper.x, this.keeper.y - 60);
      const nearWard = this.wards.find(w => Math.abs(spr.x - w.x) < (def.elite ? 95 : 120));
      // signature sound repeats softly while it hunts (distance-scaled)
      g.cueTimer -= dt;
      if (g.cueTimer <= 0 && g.state !== 'leave') {
        g.cueTimer = 6 + Math.random() * 5;
        playSfx(this, 'cue-' + g.type, Phaser.Math.Clamp(0.55 - Math.abs(spr.x - this.keeper.x) / 1400, 0.12, 0.5));
      }
      if (nearWard && this.up.trap && g.trapped <= 0 && g.state !== 'leave') {
        g.trapped = def.elite ? 1.1 : 3;
        this.showMsg(def.name + ' trapped!', 1000);
      }
      let wantVx = 0;
      if (g.trapped > 0) {
        g.trapped -= dt; spr.setTint(0xa8ffc9);
      } else {
        spr.clearTint();
        g.wardHitCd = Math.max(0, g.wardHitCd - dt);
        if (nearWard && g.wardHitCd <= 0) { g.wardHits++; g.wardHitCd = 1.5; }
        const wardRepels = !g.bossStand && nearWard && (!def.elite || g.wardHits >= (def.wardNeed || 2));
        if (g.state !== 'leave' && (wardRepels || g.flee > 0)) {
          g.state = 'leave';
          g.dir = spr.x >= (nearWard ? nearWard.x : this.keeper.x) ? 1 : -1;
          this.showMsg(def.name + ' retreats into the dark…', 900);
        }
        if (g.state === 'startle') {
          // Frozen in shock, shaking, then bolts.
          g.startleT -= dt; wantVx = 0;
          spr.x += Math.sin(time * 0.12) * 1.1;
          if (g.exclaim) { g.exclaim.x = spr.x; }
          if (g.startleT <= 0) {
            g.state = 'leave';
            if (g.exclaim) { g.exclaim.destroy(); g.exclaim = null; }
            this.showMsg(def.name + (def.mode === 'fly' ? ' flies away in fright!' :
              def.mode === 'hop' ? ' hops away in fright!' :
              def.mode === 'run' ? ' sprints away in fright!' : ' flees from Pak Kyai!'), 1100);
          }
        } else if (g.state === 'leave') {
          const panicMul = g.panic ? (def.mode === 'fly' ? 2.6 : def.mode === 'run' ? 2.2 :
            def.mode === 'hop' ? 1.9 : 1.8) : 1.35;
          wantVx = g.dir * def.speed * panicMul;
          if (g.panic && def.mode === 'fly') g.flyUp = (g.flyUp || 0) + dt * 190; // straight up and gone
          if (spr.x < -70 || spr.x > W + 70) {
            spr.destroy(); if (g.shadow) g.shadow.destroy(); this.ghosts.splice(gi, 1);
            // It will return later — except a defeated Buto Ijo, never.
            if (this.dawnLeft > 12 && g.type !== 'buto-ijo') this.ghostQueue.push(g.type);
            this.spawnTimer = Math.max(this.spawnTimer, this.spawnGap * 0.45);
            continue;
          }
        } else if (g.state === 'windup') {
          // Telegraph: hover/shake at the flame, then snuff it.
          g.windup -= dt; wantVx = 0;
          spr.x += Math.sin(time * 0.09) * 0.7;
          if (g.target && g.target.lit) g.target.glow.setAlpha(0.25 + Math.abs(Math.sin(time * 0.02)) * 0.6);
          if (g.windup <= 0) {
            if (g.target && g.target.lit) {
              g.leap = 0.5; g.snuffCd = def.elite ? 1.1 : 2.2;
              this.setLantern(g.target, false);
              this.showMsg(def.name + ' snuffed an ublik!', 1000);
              if (def.gust) { playSfx(this, 'gust', 0.6); this.cameras.main.shake(def.boss ? 340 : 200, def.boss ? 0.006 : 0.003); if (def.boss) this.darkness = Math.min(99, this.darkness + 4); }
            }
            g.target = null;
            if (g.bossStand) { g.state = 'hunt'; } // Buto stands until Pak Kyai prays
            else { g.state = 'leave'; g.dir = spr.x >= W / 2 ? 1 : -1; }
          }
        } else if (g.state === 'materialize') {
          // Warning window: fades/scales in at its random lantern and
          // drifts toward it, but cannot snuff or steal yet.
          g.spawnT += dt;
          if (g.target) {
            const dx = g.target.x - spr.x;
            g.dir = dx >= 0 ? 1 : -1;
            wantVx = Math.abs(dx) > 30 ? g.dir * def.speed * 0.45 : 0;
          }
          if (g.spawnT >= g.spawnDur) { g.state = 'hunt'; spr.setDepth(13); }
        } else {
          g.state = 'hunt';
          if (!g.target || !g.target.lit || g.retarget <= 0) {
            // Focused: nearest lit ublik, not shared with the other ghost.
            const taken = this.ghosts.filter(o => o !== g && o.target).map(o => o.target);
            const lit = this.lanterns.filter(l => l.lit && !taken.includes(l));
            const pool = lit.length ? lit : this.lanterns.filter(l => l.lit);
            g.target = pool.length ? pool.reduce((a, l) => Math.abs(l.x - spr.x) < Math.abs(a.x - spr.x) ? l : a, pool[0]) : null;
            g.retarget = 3;
          }
          if (g.target) {
            const dx = g.target.x - spr.x;
            g.dir = dx >= 0 ? 1 : -1;
            // Ease in as it nears the flame; stop and wind up.
            const arrive = Phaser.Math.Clamp(Math.abs(dx) / 130, 0.22, 1);
            wantVx = Math.abs(dx) > 26 ? g.dir * def.speed * arrive : 0;
            if (Math.abs(dx) <= 30 && g.snuffCd <= 0) { g.state = 'windup'; g.windup = def.elite ? 0.28 : 0.42; }
          } else {
            wantVx = Math.sin(g.wob * 0.5) * 36;
            g.dir = wantVx >= 0 ? 1 : -1;
          }
        }
      }
      // Gentle separation so two ghosts never overlap into a crowd.
      for (const o of this.ghosts) {
        if (o !== g && Math.abs(o.spr.x - spr.x) < 90) wantVx += (spr.x >= o.spr.x ? 1 : -1) * 26;
      }
      // Smooth velocity (acceleration/deceleration) for natural motion.
      wantVx *= (cfg.speedMul || 1);
      g.vx += (wantVx - g.vx) * (1 - Math.exp(-dt * (def.mode === 'fly' ? 2.2 : 3.4)));
      let vx = g.vx;
      let yOff = 0, squash = 1;
      const spd = Math.abs(vx);
      if (def.mode === 'run') {
        g.phase += dt * (6 + spd * 0.075);
        yOff = -Math.abs(Math.sin(g.phase)) * Math.min(8, spd * 0.05);
        spr.setAngle(Phaser.Math.Clamp(vx * 0.035, -8, 8));
      } else if (def.mode === 'hop') {
        // Anticipation squash -> airborne arc -> landing squash -> pause.
        g.hopT += dt * (g.panic && g.state === 'leave' ? 1.9 : 1); // frantic hops
        const cyc = g.hopT % 1.05;
        if (cyc < 0.18) { squash = 0.82; vx *= 0.15; spr.setAngle(0); }
        else if (cyc < 0.72) {
          const t = (cyc - 0.18) / 0.54;
          yOff = -Math.sin(Math.PI * t) * (def.elite ? 84 : 54);
          squash = 1.07; vx *= def.elite ? 2.3 : 1.8;
          spr.setAngle(0); // pocong hops with body upright (tegap), never tilted
        } else {
          squash = cyc < 0.84 ? 0.84 : 0.94; vx *= 0.06; spr.setAngle(0);
          if (cyc - dt < 0.72 && spd > 12) playSfx(this, 'hop', 0.3);
        }
      } else if (def.mode === 'walk') {
        g.phase += dt * (2 + spd * 0.055);
        yOff = -Math.abs(Math.sin(g.phase)) * Math.min(5, spd * 0.07);
        spr.setAngle(Math.sin(g.phase) * 3.2);
        const side = Math.sin(g.phase) > 0 ? 1 : -1;
        if (side !== g.stepSide && spd > 14) { g.stepSide = side; playSfx(this, 'step-soft', 0.35); }
      } else if (def.mode === 'stomp') {
        g.phase += dt * (1.8 + spd * 0.05);
        yOff = -Math.abs(Math.sin(g.phase)) * Math.min(7, spd * 0.09);
        spr.setAngle(Math.sin(g.phase) * 2.4);
        const side = Math.sin(g.phase) > 0 ? 1 : -1;
        if (side !== g.stepSide && spd > 10) {
          g.stepSide = side; playSfx(this, 'step-heavy', 0.55);
          this.cameras.main.shake(90, 0.0022);
        }
      } else { // fly: lagging drift, slow bob, hair-sway tilt
        yOff = Math.sin(g.wob * 0.85) * 18 + Math.sin(g.wob * 0.37) * 8;
        spr.setAngle(Phaser.Math.Clamp(vx * 0.045, -9, 9) + Math.sin(g.wob * 0.6) * 3.5);
      }
      if (g.leap > 0) { g.leap -= dt; yOff -= Math.sin(Math.PI * Math.max(0, g.leap) / 0.5) * 74; }
      // Materialise interpolation: behind = higher+smaller walking forward,
      // centre = grows out of the dark beside its lantern, sides fade in.
      let spawnMul = 1;
      if (g.state === 'materialize') {
        const p = Phaser.Math.Clamp(g.spawnT / g.spawnDur, 0, 1);
        const e = 1 - Math.pow(1 - p, 2);
        yOff += g.spawnYOff * (1 - e);
        spawnMul = g.spawnScale + (1 - g.spawnScale) * e;
        spr.setAlpha(g.baseAlpha * e);
        if (g.shadow) g.shadow.setAlpha((def.mode === 'fly' ? 0.14 : 0.38) * e);
      } else if (g.baseAlpha != null) spr.setAlpha(g.baseAlpha);
      spr.x = Phaser.Math.Clamp(spr.x + vx * dt, -80, W + 80);
      spr.y = def.lane + yOff - (g.flyUp || 0);
      spr.setScale(def.scale * spawnMul, def.scale * squash * spawnMul);
      spr.setFlipX(g.dir < 0);
      spr.setVelocity(0, 0);
      // Grounding shadow shrinks/fades with height; cycle speed follows velocity
      if (g.shadow) {
        const air = Phaser.Math.Clamp(-yOff / 90, 0, 1);
        g.shadow.x = spr.x;
        g.shadow.setScale(2.6 - air * 1.1, 0.55 - air * 0.2);
        g.shadow.setAlpha(((def.mode === 'fly' ? 0.16 : 0.38) - air * 0.08) * spawnMul);
      }
      if (g.animKey && spr.anims) spr.anims.timeScale = Phaser.Math.Clamp(spd / 120, 0.35, 1.9);
      if (distKeeper < 46 && this.invuln <= 0 && this.stunT <= 0 && !this.sleepLocked() && g.trapped <= 0 && g.state !== 'leave' && g.state !== 'startle' && g.state !== 'materialize') {
        // Ghost ATTACK (Zulfan 19 Dec): touching Slamet hits him — he is
        // dizzy/stunned for a few seconds (no move, no relight, no ward),
        // then briefly immune so ghosts cannot stun-lock him.
        this.oil = Math.max(0, this.oil - def.steal);
        this.stunDur = def.boss ? 3.0 : def.elite ? 2.7 : 2.3;
        this.stunT = this.stunDur;
        this.stunCount++;
        this.invuln = this.stunDur + 2.5; // immunity outlasts the stun
        this.keeperVx = (this.keeper.x >= spr.x ? 1 : -1) * 130; // knockback
        g.leap = 0.45; // attack lunge
        if (!g.bossStand) { g.state = 'leave'; g.dir = spr.x >= this.keeper.x ? 1 : -1; }
        playSfx(this, 'hurt'); playSfx(this, 'cue-' + g.type, 0.8);
        this.cameras.main.shake(200, 0.006);
        this.cameras.main.flash(180, 255, 90, 70, false);
        const hit = txt(this, this.keeper.x, this.keeper.y - 185, 'WHAM!', 30, '#ff8a6b', true).setDepth(67);
        this.tweens.add({ targets: hit, y: hit.y - 34, alpha: 0, duration: 850, onComplete: () => hit.destroy() });
        this.showMsg(def.name + ' hit Slamet — dizzy!', 1400);
        this.villagerSay('ghost');
      }
    }

    // wind gusts
    if (cfg.gustEvery) {
      this.gustTimer -= dt;
      if (this.gustTimer <= 0) {
        this.gustTimer = cfg.gustEvery * Phaser.Math.FloatBetween(0.8, 1.25);
        playSfx(this, 'gust');
        this.showMsg('Wind gust from the hills!', 1000);
        const lit = this.lanterns.filter(l => l.lit);
        Phaser.Utils.Array.Shuffle(lit.slice())
          .slice(0, this.night >= 4 ? 2 : 1)
          .forEach(l => this.setLantern(l, false));
        this.cameras.main.shake(220, 0.003);
      }
    }

    // oil pickups
    this.oilTimer -= dt;
    if (this.oilTimer <= 0) {
      this.oilTimer = Phaser.Math.Between(11, 16);
      if (this.oils.length < 2) this.spawnOil();
    }
    for (let i = this.oils.length - 1; i >= 0; i--) {
      const o = this.oils[i];
      if (!this.sleepLocked() && Phaser.Math.Distance.Between(o.x, o.y, this.keeper.x, this.keeper.y - 30) < 50) {
        const gain = 28 + (this.up.oil || 0) * 12;
        this.oil = Math.min(100, this.oil + gain);
        this.score += 20;
        playSfx(this, 'oil');
        this.showMsg('Oil +' + gain, 800);
        if (o.glowImg) o.glowImg.destroy();
        o.destroy(); this.oils.splice(i, 1);
      }
    }

    // HUD
    const litN = this.lanterns.filter(l => l.lit).length;
    this.hudNight.setText('Night ' + (this.night + 1) + ' / 7 · Ublik ' + litN + '/' + this.lanterns.length);
    this.hudScore.setText('Score ' + this.score);
    this.hudWard.setText('Wards: ' + this.wardCharges);
    const g2 = this.bars; g2.clear();
    const bar = (y, frac, color) => {
      g2.fillStyle(0x0a1428, 0.8); g2.fillRoundedRect(104, y, 252, 13, 6);
      g2.fillStyle(color, 1); g2.fillRoundedRect(104, y, Math.max(0, 252 * Phaser.Math.Clamp(frac, 0, 1)), 13, 6);
      g2.lineStyle(1, 0xffd97a, 0.55); g2.strokeRoundedRect(104, y, 252, 13, 6);
    };
    bar(42, 1 - this.dawnLeft / cfg.dawn, 0xffb35c);
    bar(63, this.darkness / 100, 0x7a4fd0);
    bar(84, this.oil / 100, this.oil < 25 ? 0xe0483e : 0xffd97a);
  }
}

class CreditsScene extends Phaser.Scene {
  constructor() { super('credits'); }
  create(data) {
    this.cameras.main.fadeIn(400, 0, 0, 0);
    bgImage(this, 'bg-dawn');
    this.add.rectangle(0, 0, W, H, 0x1a0e04, 0.45).setOrigin(0).setDepth(1);
    decoLanterns(this, true);
    panel(this, W / 2, 250, 760, 470, 0.88).setDepth(5);
    txt(this, W / 2, 44, 'CREDITS', 34, '#ffd97a', true).setDepth(6);
    // Two columns: role (right-aligned) + name/tool (left-aligned),
    // rising gently like a closing roll, then settling readable.
    const roll = this.add.container(0, 26).setDepth(6);
    let y = 78;
    CREDITS.forEach(([role, name]) => {
      if (!name) { // game title row
        roll.add(txt(this, W / 2, y, role, 24, '#fff3c4', true)); y += 34; return;
      }
      if (!role) { // closing line
        roll.add(txt(this, W / 2, y + 12, name, 18, '#ffe9a8', true)); y += 38; return;
      }
      const r = txt(this, 452, y, role, 16, '#ffd97a', true); r.setOrigin(1, 0);
      const n = this.add.text(472, y, name, {
        fontFamily: FONT, fontSize: '16px', color: '#eef3ff', align: 'left', lineSpacing: 2,
      }).setOrigin(0, 0);
      roll.add([r, n]);
      y += Math.max(26, name.split('\n').length * 19 + 7);
    });
    this.tweens.add({ targets: roll, y: 0, duration: 2600, ease: 'Sine.easeOut' });
    const go = () => this.scene.start('end', data || { won: true, score: 0, nights: 7 });
    button(this, W / 2, 502, 'Continue  ▶', go, 260);
    this.input.keyboard.once('keydown-ENTER', go);
    this.input.keyboard.once('keydown-SPACE', go);
    if (QC) this.time.delayedCall(1400, go);
    window.LAST_LANTERN = {
      scene: this,
      state: () => ({ scene: 'credits', won: !!(data && data.won), score: data && data.score }),
    };
  }
}

class EndScene extends Phaser.Scene {
  constructor() { super('end'); }
  create(data) {
    bgImage(this, data.won ? 'bg-dawn' : 'bg-java');
    if (!data.won) this.add.rectangle(0, 0, W, H, 0x04081a, 0.5).setOrigin(0).setDepth(1);
    decoLanterns(this, data.won);
    const keeper = this.add.sprite(480, 520, 'keeper0').setOrigin(0.5, 1).setScale(0.70).setDepth(4);
    keeper.play('keeper-walk');
    ['villager-elder', 'villager-woman', 'villager-farmer', 'villager-child'].forEach((k, i) => {
      const x = [330, 400, 560, 630][i];
      const v = this.add.image(x, 516, k).setOrigin(0.5, 1).setScale(i === 3 ? 0.48 : 0.66).setDepth(3);
      if (x > W / 2) v.setFlipX(true);
      if (data.won) this.tweens.add({ targets: v, y: 502, duration: 300, yoyo: true, repeat: -1, delay: i * 120 });
    });
    if (data.won) {
      txt(this, W / 2, 84, 'SEVEN NIGHTS SURVIVED', 50, '#fff3c4', true).setDepth(5);
      txt(this, W / 2, 134, 'The Lamporan procession circles the village at dawn.\nThe last lantern still burns.', 21, '#3d2408').setDepth(5);
    } else {
      txt(this, W / 2, 84, 'THE LIGHT WENT OUT', 50, '#c9b8ff', true).setDepth(5);
      txt(this, W / 2, 134, (data.reason || 'Darkness took the village.') +
        '\nYou survived ' + data.nights + ' night' + (data.nights === 1 ? '' : 's') + '.', 21, '#eef3ff').setDepth(5);
    }
    txt(this, W / 2, 204, 'Final score: ' + data.score, 30, '#ffd97a', true).setDepth(5);
    const best = Number(localStorage.getItem('lastLanternBest') || 0);
    txt(this, W / 2, 240, 'Best: survived ' + best + ' night' + (best === 1 ? '' : 's'), 19, '#ffffff').setDepth(5);
    button(this, W / 2, 316, '↻  Play Again', () => {
      startMusic(this);
      this.scene.start('cutscene', cutsceneData('intro', 0, 'daycard',
      dayCardData(0, 'cutscene', cutsceneData('open', 0, 'play', { night: 0, score: 0, up: {} }))));
    });
    button(this, W / 2, 390, 'Title Screen', () => this.scene.start('title'), 240);
    window.LAST_LANTERN = {
      scene: this,
      state: () => ({ scene: 'end', won: !!data.won, score: data.score, nights: data.nights }),
    };
  }
}

// Title start goes through intro + chapter 1
const _titleCreate = TitleScene.prototype.create;
TitleScene.prototype.create = function () {
  _titleCreate.call(this);
  // rewire: first button zone is at y=252; add invisible overlay zone on top
  const zone = this.add.zone(W / 2, 252, 300, 54).setInteractive({ useHandCursor: true }).setDepth(80);
  zone.on('pointerdown', () => {
    playSfx(this, 'click');
    startMusic(this);
    this.scene.start('cutscene', cutsceneData('intro', 0, 'daycard',
      dayCardData(0, 'cutscene', cutsceneData('open', 0, 'play', { night: 0, score: 0, up: {} }))));
  });
};

new Phaser.Game({
  type: Phaser.CANVAS,
  parent: 'game',
  width: W, height: H,
  backgroundColor: '#060b1a',
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH, width: W, height: H },
  render: { antialias: true, roundPixels: false },
  physics: { default: 'arcade', arcade: { gravity: { y: 0 }, debug: false } },
  fps: { target: 60 },
  scene: [BootScene, TitleScene, HowtoScene, CutsceneScene, DayCardScene, StoryScene, PlayScene, UpgradeScene, CreditsScene, EndScene],
});
