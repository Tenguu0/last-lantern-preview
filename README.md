# Last Lantern

Seven nights in an ancient Javanese village. Keep every flame alive until dawn.

During Suro, the month of watching, you are the new lantern keeper. On ronda
(night patrol) you relight six small ublik oil lamps hanging by ropes outside the joglo houses; villagers stroll the path and run indoors, shutting their doors, when ghosts approach while tuyul, pocong,
kuntilanak and genderuwo — figures of Javanese legend — hunt the flames.
Survive until dawn, choose an upgrade, and watch the village grow with you.
On the seventh night, Jumat Kliwon, the village walks the Lamporan torch
procession, praying tolak bala: may misfortune pass us by.

Story is original fiction inspired by documented Javanese traditions
(Lamporan, malam tirakatan, ronda/kentongan, ublik/dimar lamps); legends are
labelled as legends in-game. Sources: STORY-SOURCES.md.

## Controls
- Move: left virtual joystick (touch), drag (mouse), WASD, or arrow keys
- Relight: stand under a dark hanging ublik and press the LIGHT button
  (touch, right side) or E key — relighting is never automatic (costs oil)
- WARD button (touch, right side) / Space: place a protective ward (limited charges)
- Fullscreen: tap once on touch, the Fullscreen pill, or F key
- Pick up oil flasks to refill; ghosts steal oil on touch
- Choose 1 of 3 upgrades after each night (click or keys 1-3)
- M: mute · Esc: title screen

## Credits
Created by Zulfan Amin Taufiq (Tenguu_0) + muse.ai. Full credits (makers + tools) are shown in-game
after the final night-7 cutscene.

## Tech / tools used
- Phaser 3.90.0 (MIT), Canvas renderer, 960x540, scales to fit, touch friendly
- Art: painterly raster backgrounds/sprites generated with an image tool,
  chroma-key cut and resized with PIL/numpy + ffmpeg (no vector game elements)
- Audio: gamelan-inspired music + SFX synthesized with numpy, encoded OGG
  with ffmpeg
- Testing: Zulfan Amin Taufiq (Tenguu_0) + muse.ai

Built for AI Browser Game Jam 6 (itch.io, deadline 4 Jan 2027 11:00 WIB).
Preview build — not yet submitted.

## v10 (19 Dec 2026)
Cutscenes reworked: Slamet no longer monologues alone in two comic
boxes. He talks with Karto, his ronda partner (new generated figure,
3 expressions), in one shared village scene; the night's ghost appears
mid-conversation and both react. Dawn cutscenes are the two of them
retelling the night's real stats. Every day change is covered by a
black DAY 1-7 title card before that night's cutscene.

## v11 (19 Dec 2026)
Phone build: canvas truly fills the landscape screen (double-centering bug
fixed, dynamic viewport height, first touch goes fullscreen + landscape
lock), left analog virtual joystick moves Slamet, big LIGHT and WARD touch
buttons on the right. Relighting an ublik is now a deliberate button press
(LIGHT / E key) while standing under it — no more auto-relight on contact.

## v12 (19 Dec 2026)
Ghost spawns are fully random: no more right-left alternation. Each ghost
picks a random lit ublik (middle included) and arrives from a random
direction — left, right, from behind the rope (smaller/higher, walking
forward), or materialising in the centre beside that lantern. A warning
marker, position label ("middle lantern", "from behind…") and the ghost's
cue sound play while it materialises (~0.9s), during which it cannot
snuff a flame or steal oil.

## v13 (19 Dec 2026)
Ghosts now ATTACK Slamet: touching him hits him (WHAM, knockback, oil
stolen) and he is dizzy/stunned 2.3s (elite 2.7s, Buto Ijo 3.0s) — orbiting
stars, DIZZY label and a draining bar above his head, no movement, no
relight, no ward. Afterwards he is briefly immune (~2.5s, blinking) so
ghosts cannot stun-lock him.

## v14 (19 Dec 2026)
Kuntilanak's residual magenta shadow/fringe cleaned — and every other
ghost sprite audited the same way (stray edge fragments and baked magenta
ground slabs removed/despilled, tools/clean-ghost-sprites.py); flying
ghosts now cast only a faint ground shadow. Ghosts multiply as nights
deepen: queue 1/3/3/4/5/6/7, simultaneous cap 1/1/2/2/2/3/3, spawn gap
6.5s shrinking to 3s — spawn warnings and post-stun immunity keep it fair.
New sleepiness: sometimes Slamet gets drowsy, a vignette darkens the
screen with Zzz and a TAP! TAP! TAP! prompt; tap the screen (outside the
joystick zone) or press Enter 5-8 times within ~5s to wake him, or he
falls asleep for ~2.6s, unguarded. Deeper nights and more hunting ghosts
make drowsy spells more frequent.

## v15 (19 Dec 2026)
Audio balance: ghost cues and Slamet's dizzy/hurt SFX no longer overpower
the gamelan backsound. Every SFX passes through a per-key trim in
playSfx (ghost cues x0.28: spawn 0.9->0.25, elite 1.0->0.28, attack
0.8->0.22; hurt x0.5: 0.8->0.40; gong/laugh x0.3; clear/lose x0.45;
gust x0.5; LIGHT/WARD/tap/oil/snuff/steps x0.7), and the music duck
under ghost spawns softened from 0.04 (silence) to 0.55 so the
backsound stays audible. QC: qc-v15-audio.mjs captures actual Phaser
volumes; effective mean cue -30.1 dB and hurt -31.1 dB vs music-calm
-27.7 dB.

## v16 (19 Dec 2026)
Sleep lock fixed: while Slamet is drowsy OR asleep, EVERYTHING locks
except tap-tap — joystick, drag, WASD, LIGHT/E, WARD/Space, M and Esc
are all dead (tapping the LIGHT/WARD buttons counts only as a wake
tap). Waking takes exactly 15 taps (screen or Enter); there is no
auto-wake, oil and darkness keep running while he sleeps. Harder
overall: ghost queues 2/4/5/6/7/8/9, simultaneous cap 1/1/2/2/3/3/4,
spawn gap 5.5s shrinking to 2.6s, ghost speed x1.0 rising to x1.40,
oil burns faster (0.88/s, rain 1.24/s), relight costs 5 oil, oil
flasks refill less and spawn slower, gusts come sooner, wards last
11s, drowsy spells come more often. Offsets for fairness: darkness
accumulates slower (0.65/s per dark ublik, elite 0.95) and dawn
approaches at 58% while hunting (was 45%). QC: qc-v16-sleep-hard.mjs
(real clicks: keys/buttons dead, 14 taps do not wake, 15th does, no
auto-wake) and qc-v16-bot.mjs (policy bot wins all 7 nights, min oil
34, max darkness 31, 0 console errors).
