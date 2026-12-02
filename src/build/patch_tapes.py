import os, re
p = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'app.template.html')
s = open(p).read()
def rep(a, b, cnt=1):
    global s
    assert a in s, 'MISSING: ' + a[:100]
    s = s.replace(a, b, cnt)

# ======================= CSS =======================
rep('</style>', r'''
/* ===== Tape shelf (Lock-in setup) ===== */
.shelf{perspective:1100px;perspective-origin:50% -30%;padding:14px 2px 96px;display:flex;flex-direction:column}
.tape{position:relative;display:block;width:100%;height:132px;margin-top:-66px;transform-origin:50% 0;transform:rotateX(34deg);
  transition:transform .4s cubic-bezier(.2,.8,.2,1),opacity .3s,filter .3s;text-align:left;filter:drop-shadow(0 -12px 16px rgba(0,0,0,.5));-webkit-tap-highlight-color:transparent}
.tape:first-child{margin-top:0}
.tape:hover,.tape:focus-visible{transform:rotateX(24deg) translateY(-12px)}
.tape:focus-visible{outline:none}
.tape-body{position:absolute;inset:0;border-radius:12px;padding:8px 10px;display:flex;flex-direction:column;gap:9px;
  background:linear-gradient(180deg,color-mix(in srgb,var(--tc) 82%,#fff),var(--tc) 22%,color-mix(in srgb,var(--tc) 78%,#000));
  box-shadow:inset 0 1px 0 rgba(255,255,255,.35),inset 0 -2px 0 rgba(0,0,0,.25)}
.tape-label{display:flex;align-items:baseline;justify-content:center;gap:8px;background:var(--tl);color:#1d1b1a;border-radius:4px;padding:6px 10px;font-size:13px;white-space:nowrap;overflow:hidden}
.tape-label b{font-weight:700;letter-spacing:.01em}
.tape-label span{opacity:.6;font-size:12px}
.tape-win{display:flex;align-items:center;margin:0 17%;height:40px;padding:0 12px;border-radius:20px;background:rgba(10,10,10,.6);box-shadow:inset 0 2px 6px rgba(0,0,0,.7)}
.reel{width:26px;height:26px;border-radius:50%;flex:none;background:radial-gradient(circle,#151515 0 16%,#e9e4dc 18% 30%,#2f2b28 32% 62%,#4a4542 64%)}
.tape-band{flex:1;height:14px;margin:0 6px;border-radius:3px;background:linear-gradient(#3a2e28,#20190f)}
.tape.pulling{transform:rotateX(0deg) translateY(-30px) scale(1.04);z-index:99!important;filter:drop-shadow(0 20px 30px rgba(0,0,0,.6))}
.shelf.dim .tape:not(.pulling){opacity:.25;filter:blur(1.5px)}
.tape-new{height:56px}
.tape-new .tape-body{background:transparent;border:1.5px dashed var(--ink-3);box-shadow:none;justify-content:center}
.tape-new .tape-label{background:transparent;color:var(--ink-2)}
#focusToday{margin-top:-4px}

/* ===== Album (pulled-out tape) ===== */
.album{position:fixed;inset:0;z-index:70;overflow-y:auto;overflow-x:hidden;scrollbar-width:none;
  background:color-mix(in srgb,var(--ground-3) 80%,transparent);-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px);
  padding:calc(env(safe-area-inset-top,0px) + 14px) 20px calc(env(safe-area-inset-bottom,0px) + 26px)}
.album::-webkit-scrollbar{display:none}
@media (min-width:521px){.album{padding-top:50px}}
.album-in{display:flex;flex-direction:column;gap:16px;max-width:420px;margin:0 auto}
.album-top{display:flex;justify-content:space-between;align-items:center}
.album-cover{width:min(76%,270px);aspect-ratio:1;margin:0 auto;border-radius:6px;overflow:hidden;box-shadow:0 34px 60px -22px rgba(0,0,0,.8),0 0 0 1px rgba(255,255,255,.06);transform-origin:0 0}
.cover-art{position:relative;width:100%;height:100%;display:block;overflow:hidden}
.cover-art .cv-name{position:absolute;left:8%;top:8%;right:8%;font:800 clamp(22px,13cqw,40px)/.95 var(--sans,system-ui);letter-spacing:-.03em;color:#1b1b1b;overflow-wrap:anywhere}
.cover-art .cv-style{position:absolute;right:8%;top:9%;font-size:10px;font-weight:600;letter-spacing:.12em;text-transform:uppercase;color:rgba(27,27,27,.55)}
.cover-art img{position:absolute;left:50%;bottom:-6%;width:74%;transform:translateX(-50%);filter:drop-shadow(0 12px 14px rgba(0,0,0,.28))}
.cover-art .cv-band{position:absolute;left:0;right:0;bottom:0;height:7%}
.album-cover .cover-art{container-type:inline-size}
.album-head{text-align:center;display:flex;flex-direction:column;gap:4px}
.album-head .title{font-size:34px}
.album-sec{display:flex;flex-direction:column;gap:10px}
.trk{display:grid;grid-template-columns:22px 1fr auto;align-items:center;gap:12px;padding:10px 4px;border-bottom:1px solid var(--line);text-align:left;color:var(--ink-2);font-size:15px}
.trk .n{font-size:12px;color:var(--ink-3)}
.trk.on{color:var(--ink)}
.trk.on .n{color:var(--accent)}
.trk .pp{width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:var(--glass);border:1px solid var(--glass-edge)}
.trk.playing .pp{background:var(--accent);color:var(--on-accent);border-color:transparent}
.album .chips{justify-content:flex-start}
.album .sound-rows{padding:6px 16px}
.album .sound-rows .row{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:46px;font-size:14px;color:var(--ink-2)}
.album .sound-rows .row+.row{border-top:1px solid var(--line)}
.album #startBtn{background:var(--accent);color:var(--on-accent)}
.album-stats{font-size:13px;color:var(--ink-2)}
.album .btn-ghost{align-self:center}

/* ===== Mini album in the Lock-in header ===== */
.mini-album{width:46px;height:46px;border-radius:7px;overflow:hidden;position:relative;flex:none;padding:0;
  box-shadow:0 10px 20px -8px rgba(0,0,0,.75),0 0 0 1px rgba(255,255,255,.08);transition:transform .2s}
.mini-album:active{transform:scale(.94)}
.mini-album .cover-art .cv-name,.mini-album .cover-art .cv-style{display:none}
.mini-album .cover-art img{width:96%;bottom:-10%}
.eq{position:absolute;right:4px;top:4px;display:flex;gap:1.5px;align-items:flex-end;height:10px;padding:2px;border-radius:3px;background:rgba(27,27,27,.55)}
.eq i{width:2px;background:#fff;border-radius:1px;animation:eq 1s ease-in-out infinite}
.eq i:nth-child(2){animation-delay:-.4s}.eq i:nth-child(3){animation-delay:-.7s}
.mini-album.muted .eq i{animation:none;height:2px!important}
@keyframes eq{0%,100%{height:2px}50%{height:8px}}
.pop{width:286px}
.pop-head{display:flex;gap:12px;align-items:center;padding-bottom:10px;border-bottom:1px solid var(--line);margin-bottom:6px}
.pop-head .mini-album{box-shadow:none}
.pop-head b{display:block;font-size:15px;color:var(--ink)}
.pop-head span{font-size:12px;color:var(--ink-2)}
.pop .eyebrow{margin:8px 0 6px}
.pop-tracks{display:flex;flex-direction:column}
.pop-tracks button{text-align:left;padding:7px 2px;font-size:13px;color:var(--ink-2);display:flex;justify-content:space-between}
.pop-tracks button.on{color:var(--ink)}
.pop-tracks button.on::after{content:'';width:6px;height:6px;border-radius:50%;background:var(--accent);align-self:center}
.pop-tapes{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;padding-bottom:2px}
.pop-tapes::-webkit-scrollbar{display:none}
.pop-tapes button{flex:none;display:flex;align-items:center;gap:6px;height:30px;padding:0 11px;border-radius:999px;font-size:12px;color:var(--ink-2);background:var(--glass);border:1px solid var(--glass-edge)}
.pop-tapes button i{width:8px;height:8px;border-radius:2px;background:var(--c)}
.pop-tapes button.on{color:var(--ink);border-color:var(--ink-3)}
.fly{position:fixed;z-index:75;pointer-events:none;border-radius:6px;overflow:hidden;transform-origin:0 0}

/* ===== Reflect donut ===== */
.donut-card{padding:18px 18px 8px;display:flex;flex-direction:column;gap:14px}
.donut-top{display:flex;justify-content:space-between;align-items:center;gap:10px}
.donut-wrap{position:relative;width:min(66%,220px);aspect-ratio:1;margin:0 auto}
.donut-wrap svg{width:100%;height:100%;display:block;overflow:visible}
.donut-wrap circle.seg-arc{transition:stroke-width .2s,opacity .2s;cursor:pointer}
.donut-wrap.focus circle.seg-arc:not(.hot){opacity:.35}
.donut-wrap circle.seg-arc.hot{stroke-width:24}
.donut-mid{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;pointer-events:none}
.donut-mid b{font-family:var(--serif);font-size:30px;font-weight:500;color:var(--ink);line-height:1}
.donut-mid span{font-size:12px;color:var(--ink-2);margin-top:4px;max-width:110px}
.legend{display:flex;flex-direction:column}
.legend button{display:grid;grid-template-columns:12px 1fr auto 38px;gap:10px;align-items:center;padding:9px 2px;border-top:1px solid var(--line);font-size:14px;color:var(--ink);text-align:left}
.legend button i{width:10px;height:10px;border-radius:3px;background:var(--c)}
.legend button .v{color:var(--ink-2);font-variant-numeric:tabular-nums}
.legend button .pc{color:var(--ink-3);font-size:12px;text-align:right;font-variant-numeric:tabular-nums}
.legend button.hot{background:var(--glass)}
</style>''')

# ======================= Markup =======================
# setup: shelf instead of flower + duration chips
old_setup = s[s.index('  <!-- setup -->\n'):s.index('  <!-- running / watering / break -->')]
dur_chips = re.search(r'    <div class="chips" id="durChips">.*?</div>\n', old_setup, re.S).group(0)
custom_row = re.search(r'    <div class="custom-row" id="customRow">.*?</div>\n', old_setup, re.S).group(0)
s = s.replace(old_setup, '''  <!-- setup: the tape shelf -->
  <p class="small setup-only" id="focusToday"></p>
  <div class="shelf setup-only" id="shelf" role="list" aria-label="Choose what you're locking in for"></div>

''')
# mini album replaces the sound icon; the pop gets task + track controls
rep('''      <button class="icon-btn" id="soundBtn" aria-label="Background sound"><span id="soundIcon" data-icon="sound"></span></button>''',
    '''      <button class="mini-album" id="soundBtn" aria-label="Current tape, sound and music"></button>''')
rep('''        <div class="row"><span>Focus sound</span><select class="sel" id="popSound"><option value="instrumental">Soft instrumental</option><option value="rainforest">Rainforest</option><option value="rain">Rain</option></select></div>\n''',
    '')
rep('''        <div class="row"><span>Sound</span><button class="switch" id="popToggle" aria-label="Sound on or off"></button></div>''',
    '''        <div id="popDyn"></div>
        <div class="row"><span>Sound</span><button class="switch" id="popToggle" aria-label="Sound on or off"></button></div>''')

album = '''
  <!-- album: a pulled-out tape -->
  <div class="album" id="album" hidden role="dialog" aria-modal="true" aria-labelledby="albumName">
    <div class="album-in">
      <div class="album-top"><button class="icon-btn" id="albumClose" aria-label="Back to the shelf"><span data-icon="back"></span></button><span class="eyebrow" id="albumMeta"></span><span style="width:44px"></span></div>
      <div class="album-cover" id="albumCover"></div>
      <div class="album-head"><h2 class="title" id="albumName"></h2><p class="album-stats" id="albumStats"></p></div>
      <div class="album-sec"><p class="eyebrow">Tracks</p><div id="albumTracks"></div></div>
      <div class="album-sec"><p class="eyebrow">Focus time</p>
''' + dur_chips.replace('    ', '      ', 1) + custom_row.replace('    ', '      ', 1) + '''      </div>
      <div class="sound-rows glass">
        <div class="row"><span>Sound</span><button class="switch" id="albumSound" aria-label="Sound on or off"></button></div>
        <div class="row"><span>Volume</span><input type="range" min="0" max="1" step="0.01" id="albumVol" aria-label="Volume"></div>
      </div>
      <button class="btn btn-wide" id="startBtn">Lock in</button>
      <button class="btn btn-ghost" id="tapeRemove" hidden>Remove this tape</button>
    </div>
  </div>
'''
rep('  <!-- running / watering / break -->', album + '\n  <!-- running / watering / break -->')

rep('<div class="modal center" id="endModal"', '''<div class="modal center" id="tapeModal" role="dialog" aria-modal="true" aria-labelledby="tapeT">
  <div class="sheet glass">
    <h2 class="title-sm" id="tapeT">New tape</h2>
    <p class="body">Name what you're locking in for, then pick the music that fits it.</p>
    <input class="field" id="tapeName" maxlength="18" placeholder="e.g. Piano practice" aria-label="Tape name">
    <p class="eyebrow">Music</p>
    <div class="chips" id="tapeStyle" style="justify-content:flex-start"></div>
    <button class="btn btn-ink btn-wide" id="tapeSave">Add tape</button>
    <button class="btn btn-ghost" id="tapeCancel">Cancel</button>
  </div>
</div>
<div class="modal center" id="endModal"''')

rep('<div id="reflectToday" style="display:flex;flex-direction:column;gap:12px"></div>',
    '<div class="donut-card glass" id="donutCard"></div>\n  <div id="reflectToday" style="display:flex;flex-direction:column;gap:12px"></div>')

rep('Bloom Clock is a focus timer. Pick 15 to 60 minutes and a new bud opens as you focus. Show the time left only if you want to.',
    'Bloom Clock is a focus timer. Pull a tape for what you are doing (study, a workout, a drive) and pick a time. Its music plays while a new bud opens.')

# ======================= JS =======================
rep("const bloomUrl = sp => photoUrl(sp, bloomSrc(sp));", r'''const bloomUrl = sp => photoUrl(sp, bloomSrc(sp));

/* ---------- Task tapes: what you lock in for, and the music that fits it ---------- */
const STYLES = {
  lofi:    { label: 'Lo-fi', tracks: [{ t: 'Paper Lanterns', g: 'lofi', p: { bpm: 74, key: 0 } }, { t: 'Window Seat', g: 'lofi', p: { bpm: 80, key: -3 } }, { t: 'Late Library', g: 'lofi', p: { bpm: 68, key: 2 } }] },
  ambient: { label: 'Ambient', tracks: [{ t: 'Quiet Keys', g: 'instrumental' }, { t: 'Green Room', g: 'rainforest' }, { t: 'Low Tide Desk', g: 'lofi', p: { bpm: 62, key: -5, soft: 1 } }] },
  upbeat:  { label: 'Upbeat', tracks: [{ t: 'Heart Rate', g: 'pulse', p: { bpm: 126, key: 0 } }, { t: 'Second Wind', g: 'pulse', p: { bpm: 132, key: 2 } }, { t: 'Long Stride', g: 'pulse', p: { bpm: 120, key: -2 } }] },
  heavy:   { label: 'Heavy', tracks: [{ t: 'Iron Hours', g: 'heavy', p: { bpm: 90, key: 0 } }, { t: 'Last Rep', g: 'heavy', p: { bpm: 96, key: -2 } }, { t: 'Deadweight', g: 'heavy', p: { bpm: 84, key: -4 } }] },
  synth:   { label: 'Synth drive', tracks: [{ t: 'Night Lanes', g: 'drive', p: { bpm: 104, key: 0 } }, { t: 'Exit Nine', g: 'drive', p: { bpm: 110, key: 3 } }, { t: 'Tail Lights', g: 'drive', p: { bpm: 98, key: -2 } }] },
  calm:    { label: 'Calm', tracks: [{ t: 'Still Water', g: 'bowls' }, { t: 'Rain on Leaves', g: 'rain' }, { t: 'Slow Stream', g: 'stream' }] },
};
const TRACK = id => { const [st, i] = String(id).split(':'); return STYLES[st] && i != null ? STYLES[st].tracks[+i] || null : null; };
const DEFAULT_TAPES = [['study', 'Study', 'lofi'], ['work', 'Work', 'ambient'], ['cardio', 'Cardio', 'upbeat'], ['strength', 'Strength', 'heavy'],
  ['drive', 'Drive', 'synth'], ['commute', 'Commute', 'lofi'], ['meditate', 'Meditate', 'calm'], ['rest', 'Rest', 'ambient']]
  .map(([id, name, style], ci) => ({ id, name, style, ci, builtin: true }));
let tapes = LS.get('tapes', null) || DEFAULT_TAPES.map(t => ({ ...t }));
const saveTapes = () => LS.set('tapes', tapes);
const FALLBACK_TAPE = { id: 'focus', name: 'Focus', style: 'ambient', ci: -1 };
const tapeById = id => tapes.find(t => t.id === id) || FALLBACK_TAPE;
// eight colours per season: the five swatches, then three blends of them
function seasonSwatches() {
  const T = SEASON_THEMES[themeOf] || SEASON_THEMES[currentSeason()], w = T.sw;
  return w.concat([hexMix(w[0], w[3], .5), hexMix(w[1], w[4], .5), hexMix(w[2], w[0], .5)]);
}
const tapeColor = t => t.ci < 0 ? 'var(--ink-3)' : seasonSwatches()[t.ci % 8];
const tapeLight = t => t.ci < 0 ? '#E9E4DC' : hexMix(tapeColor(t), '#FFFFFF', .74);
const trackOf = (tape, i) => `${tape.style}:${i}`;
const coverArt = (t, sp = currentSpecies()) => `<span class="cover-art" style="background:${tapeLight(t)}"><span class="cv-name">${esc(t.name)}</span><span class="cv-style">${STYLES[t.style].label}</span><img src="${bloomUrl(sp)}" alt=""><span class="cv-band" style="background:${tapeColor(t)}"></span></span>`;
// time per task over the last n days (daylog.tasks), and finished sessions per task (garden)
function taskTotals(nDays) {
  const m = {}; let total = 0;
  for (let i = 0; i < nDays; i++) {
    const d = daylog[dayKey(new Date(Date.now() - i * 864e5))]; if (!d) continue;
    total += d.focusMs || 0; let tagged = 0;
    for (const id in (d.tasks || {})) { m[id] = (m[id] || 0) + d.tasks[id]; tagged += d.tasks[id]; }
    if ((d.focusMs || 0) - tagged > 30000) m.focus = (m.focus || 0) + d.focusMs - tagged;
  }
  return { total, rows: Object.entries(m).filter(([, v]) => v >= 30000).sort((a, b) => b[1] - a[1]) };
}
function logTasks(parts) {
  const k = dayKey(), d = daylog[k] || { focusMs: 0, breakMs: 0, sessions: 0 };
  d.tasks = d.tasks || {}; for (const id in parts) d.tasks[id] = (d.tasks[id] || 0) + parts[id];
  daylog[k] = d; LS.set('daylog', daylog);
}
const closeParts = (s, total) => { const p = { ...(s.parts || {}) }, id = s.tapeId || 'focus'; p[id] = (p[id] || 0) + Math.max(0, total - (s.segAt || 0)); return p; };''')

rep("  winter: { ink: '#E8FBFF',", "  winter: { sw: ['#9FE7E7', '#6ECBD3', '#289FB7', '#146B8C', '#E8FBFF'], ink: '#E8FBFF',")
rep("  autumn: { ink: '#F6DCC4',", "  autumn: { sw: ['#F2C299', '#E49C69', '#C56C39', '#8A4B2F', '#5C3B2E'], ink: '#F6DCC4',")
rep("  summer: { ink: '#F4EAD5',", "  summer: { sw: ['#F4C430', '#2E8B57', '#F4EAD5', '#1F6F50', '#FFB703'], ink: '#F4EAD5',")
rep("  spring: { ink: '#EDE0D6',", "  spring: { sw: ['#E6D2C5', '#E85A4F', '#8E9CA3', '#567C8D', '#C9B8A7'], ink: '#EDE0D6',")

# ---- Focus: shelf, album, session carries the tape ----
rep('''      if (!Focus.setupView || Focus.setupView.species !== sp) Focus.setupView = new SeasonalFlower(sp, { interactive: true }).mount($('#setupFlower'));
      Focus.setupView.set(0, 0, 0, true);
      Focus.pick(String(settings.defaultDuration));
      $('#focusEyebrow').textContent = 'Lock in'; $('#focusTitle').textContent = "Let's grow something";''',
    '''      Focus.pick(String(settings.defaultDuration));
      $('#focusEyebrow').textContent = 'Lock in'; $('#focusTitle').textContent = 'Pick a tape';
      Shelf.render();''')
rep("    if (s === 'running') { $('#focusEyebrow').textContent = `Focus · ${dur(session.durationMs)}`;",
    "    if (s === 'running') { $('#focusEyebrow').textContent = `${tapeById(session.tapeId).name} · ${dur(session.durationMs)}`;")
rep('''    session = { id: uid(), species: currentSpecies(), durationMs: Focus.minutes * 60000, accMs: 0, runSince: Date.now(),
      status: 'running', restMs: 0, breakStart: null, breakLenMs: settings.breakMin * 60000, startedAt: Date.now() };
    save(); Sound.on = settings.audio; Sound.play(settings.focusSound);
    applyTheme(session.species); Focus.enter();''',
    '''    const from = $('#albumCover').getBoundingClientRect(), tape = tapeById(Album.tape);
    session = { id: uid(), species: currentSpecies(), durationMs: Focus.minutes * 60000, accMs: 0, runSince: Date.now(),
      status: 'running', restMs: 0, breakStart: null, breakLenMs: settings.breakMin * 60000, startedAt: Date.now(),
      tapeId: tape.id, track: Album.track, parts: {}, segAt: 0 };
    settings.lastTape = tape.id; saveSettings();
    save(); Sound.on = settings.audio; Sound.kind = null; Sound.play(sessTrack());
    applyTheme(session.species); Focus.enter();
    Album.shrinkTo(from, $('#soundBtn'));''')
rep("  water() {", '''  switchTape(id) {
    if (!session || id === session.tapeId) return;
    const now = elapsed(); session.parts = closeParts(session, now); session.segAt = now;
    session.tapeId = id; session.track = 0; save();
    if (session.status === 'running') { Sound.kind = null; Sound.play(sessTrack()); Focus.state('running'); }
    Focus.syncSound();
  },
  setTrack(i) {
    if (!session) return; session.track = i; save();
    if (session.status === 'running') { Sound.on = true; if (!settings.audio) { settings.audio = true; saveSettings(); } Sound.kind = null; Sound.play(sessTrack()); }
    Focus.syncSound();
  },
  water() {''')
rep("    WateringAnimation.dryBeads(); Focus.state('running'); Sound.play(settings.focusSound); Focus.tick();",
    "    WateringAnimation.dryBeads(); Focus.state('running'); Sound.play(sessTrack()); Focus.syncSound(); Focus.tick();")
rep("    logDay({ focusMs: elapsed(s), breakMs: s.restMs + breakNow(s) });",
    "    logDay({ focusMs: elapsed(s), breakMs: s.restMs + breakNow(s) }); logTasks(closeParts(s, elapsed(s)));")
rep("    const entry = { id: s.id, species: s.species, completedAt: Date.now(),",
    "    const entry = { id: s.id, species: s.species, tapeId: s.tapeId || 'focus', completedAt: Date.now(),")
rep("    garden.push(entry); logDay({ focusMs: s.durationMs, breakMs: s.restMs, sessions: 1 });",
    "    garden.push(entry); logDay({ focusMs: s.durationMs, breakMs: s.restMs, sessions: 1 }); logTasks(closeParts(s, s.durationMs));")
rep('''    const on = Sound.on && settings.audio;
    $('#soundIcon').dataset.icon = on ? 'sound' : 'mute'; paintIcons($('#soundBtn'));
    $('#popToggle').classList.toggle('on', on); $('#popSound').value = settings.focusSound; $('#popVol').value = settings.volume;''',
    '''    const on = Sound.on && settings.audio;
    $('#popToggle').classList.toggle('on', on); $('#popVol').value = settings.volume;
    if (!session) return;
    const t = tapeById(session.tapeId), tr = STYLES[t.style].tracks;
    $('#soundBtn').innerHTML = coverArt(t, session.species) + '<span class="eq"><i></i><i></i><i></i></span>';
    $('#soundBtn').classList.toggle('muted', !on || session.status !== 'running');
    $('#popDyn').innerHTML = `<div class="pop-head"><span class="mini-album">${coverArt(t, session.species)}</span><div><b>${esc(t.name)}</b><span>${on ? 'Playing' : 'Paused'} · ${esc(tr[session.track || 0].t)}</span></div></div>
      <p class="eyebrow">Track</p><div class="pop-tracks">${tr.map((x, i) => `<button data-trk="${i}" class="${i === (session.track || 0) ? 'on' : ''}">${esc(x.t)}</button>`).join('')}</div>
      <p class="eyebrow">Task</p><div class="pop-tapes">${tapes.filter(x => !x.hidden).map(x => `<button data-tape="${x.id}" class="${x.id === t.id ? 'on' : ''}" style="--c:${tapeColor(x)}"><i></i>${esc(x.name)}</button>`).join('')}</div>`;''')
rep("$('#popSound').onchange = e => { settings.focusSound = e.target.value; saveSettings(); if (session && session.status === 'running') { Sound.kind = null; Sound.play(settings.focusSound); } };",
    '''$('#popDyn').onclick = e => {
  const a = e.target.closest('[data-trk]'), b = e.target.closest('[data-tape]');
  if (a) Focus.setTrack(+a.dataset.trk);
  if (b) Focus.switchTape(b.dataset.tape);
};
const sessTrack = () => session ? trackOf(tapeById(session.tapeId), session.track || 0) : null;

/* ---------- Shelf & Album ---------- */
const Shelf = {
  render() {
    const list = tapes.filter(t => !t.hidden);
    $('#shelf').classList.remove('dim');
    $('#shelf').innerHTML = list.map((t, i) => {
      const wk = taskTotals(7).rows.find(r => r[0] === t.id);
      return `<button class="tape" role="listitem" data-tape="${t.id}" style="--tc:${tapeColor(t)};--tl:${tapeLight(t)};z-index:${i + 1}" aria-label="${esc(t.name)}, ${STYLES[t.style].label} music">
        <span class="tape-body"><span class="tape-label"><b>${esc(t.name)}</b><span>${STYLES[t.style].label}${wk ? ' · ' + dur(wk[1]) + ' this week' : ''}</span></span>
        <span class="tape-win"><i class="reel"></i><span class="tape-band"></span><i class="reel"></i></span></span></button>`;
    }).join('') + `<button class="tape tape-new" id="newTape" style="z-index:${list.length + 1}"><span class="tape-body"><span class="tape-label"><b>+ New tape</b><span>Name your own task</span></span></span></button>`;
  }
};
$('#shelf').onclick = e => {
  if (e.target.closest('#newTape')) return TapeEditor.open();
  const el = e.target.closest('.tape[data-tape]'); if (el) Album.open(el.dataset.tape, el);
};
const Album = {
  tape: null, track: 0, preview: false,
  open(id, el) {
    Album.tape = id; Album.track = 0; Album.render();
    const go = () => {
      $('#album').hidden = false; $('#album').scrollTop = 0;
      const cv = $('#albumCover'), b = cv.getBoundingClientRect();
      if (el && !settings.reduceMotion) {
        const a = el.getBoundingClientRect();
        cv.animate([{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px) scale(${a.width / b.width},${a.height / b.height})`, borderRadius: '12px' }, { transform: 'none', borderRadius: '6px' }],
          { duration: 560, easing: 'cubic-bezier(.2,.8,.2,1)' });
        $$('.album-in > :not(.album-cover)').forEach((n, i) => n.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 180 + i * 40, easing: 'ease-out', fill: 'backwards' }));
      }
    };
    if (el && !settings.reduceMotion) { el.classList.add('pulling'); $('#shelf').classList.add('dim'); setTimeout(go, 300); } else go();
  },
  render() {
    const t = tapeById(Album.tape), tr = STYLES[t.style].tracks;
    $('#albumMeta').textContent = `${STYLES[t.style].label} · ${tr.length} tracks`;
    $('#albumCover').innerHTML = coverArt(t);
    $('#albumName').textContent = t.name;
    const wk = taskTotals(7).rows.find(r => r[0] === t.id), n = garden.filter(g => g.tapeId === t.id && Date.now() - g.completedAt < 7 * 864e5).length;
    $('#albumStats').textContent = wk || n ? `This week: ${n} bloom${n === 1 ? '' : 's'} · ${dur(wk ? wk[1] : 0)}` : 'Nothing on this tape yet this week.';
    $('#albumTracks').innerHTML = tr.map((x, i) => `<button class="trk${i === Album.track ? ' on' : ''}${Album.preview && i === Album.track ? ' playing' : ''}" data-i="${i}"><span class="n num">${i + 1}</span><span>${esc(x.t)}</span><span class="pp" aria-label="${Album.preview && i === Album.track ? 'Stop preview' : 'Preview'}">${Album.preview && i === Album.track ? '<svg width="12" height="12" viewBox="0 0 12 12"><rect x="2" y="2" width="3" height="8" rx="1" fill="currentColor"/><rect x="7" y="2" width="3" height="8" rx="1" fill="currentColor"/></svg>' : '<svg width="12" height="12" viewBox="0 0 12 12"><path d="M3 1.8v8.4L10.2 6z" fill="currentColor"/></svg>'}</span></button>`).join('');
    $('#albumSound').classList.toggle('on', settings.audio); $('#albumVol').value = settings.volume;
    $('#tapeRemove').hidden = !!t.builtin;
  },
  stopPreview() { if (Album.preview) { Album.preview = false; if (!session) Sound.stop(); } },
  close() {
    Album.stopPreview(); $('#album').hidden = true;
    $$('#shelf .tape.pulling').forEach(t => t.classList.remove('pulling')); $('#shelf').classList.remove('dim');
  },
  // the cover flies into the mini album in the top-right corner
  shrinkTo(from, target) {
    $('#album').hidden = true; Album.preview = false;
    $$('#shelf .tape.pulling').forEach(t => t.classList.remove('pulling'));
    if (settings.reduceMotion || !target) return;
    requestAnimationFrame(() => {
      const to = target.getBoundingClientRect(), dev = $('#device').getBoundingClientRect(), wide = innerWidth >= 521;
      const ox = wide ? dev.left + 10 : 0, oy = wide ? dev.top + 10 : 0;
      const f = document.createElement('div'); f.className = 'fly'; f.innerHTML = $('#albumCover').innerHTML;
      Object.assign(f.style, { left: (from.left - ox) + 'px', top: (from.top - oy) + 'px', width: from.width + 'px', height: from.height + 'px' });
      $('#device').appendChild(f); target.style.opacity = 0;
      f.animate([{ transform: 'none' }, { transform: `translate(${to.left - from.left}px,${to.top - from.top}px) scale(${to.width / from.width})` }], { duration: 620, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'forwards' })
        .onfinish = () => { f.remove(); target.style.opacity = ''; };
    });
  }
};
$('#albumClose').onclick = Album.close;
$('#albumTracks').onclick = e => {
  const b = e.target.closest('.trk'); if (!b) return;
  const i = +b.dataset.i, again = i === Album.track && Album.preview;
  Album.track = i;
  if (again) Album.stopPreview();
  else { Album.preview = true; Sound.on = true; if (!settings.audio) { settings.audio = true; saveSettings(); } Sound.kind = null; Sound.play(trackOf(tapeById(Album.tape), i)); }
  Album.render();
};
$('#albumSound').onclick = () => { settings.audio = !settings.audio; saveSettings(); Sound.on = settings.audio; if (!settings.audio) { Sound.stop(); Album.preview = false; } Album.render(); };
$('#albumVol').oninput = e => { settings.volume = +e.target.value; saveSettings(); Sound.setVolume(settings.volume); };
$('#tapeRemove').onclick = () => { const t = tapeById(Album.tape); if (t.builtin) return; t.hidden = true; saveTapes(); Album.close(); Shelf.render(); toast('Tape removed', 'Its past focus time still shows in your reflection.'); };
const TapeEditor = {
  style: 'lofi',
  open() {
    TapeEditor.style = 'lofi'; $('#tapeName').value = '';
    $('#tapeStyle').innerHTML = Object.entries(STYLES).map(([k, v]) => `<button class="chip${k === TapeEditor.style ? ' on' : ''}" data-s="${k}">${v.label}</button>`).join('');
    $('#tapeModal').classList.add('show'); setTimeout(() => $('#tapeName').focus(), 50);
  }
};
$('#tapeStyle').onclick = e => { const c = e.target.closest('.chip'); if (!c) return; TapeEditor.style = c.dataset.s; $$('#tapeStyle .chip').forEach(x => x.classList.toggle('on', x === c)); };
$('#tapeCancel').onclick = () => $('#tapeModal').classList.remove('show');
$('#tapeSave').onclick = () => {
  const name = $('#tapeName').value.trim(); if (!name) { $('#tapeName').focus(); return; }
  const t = { id: 't' + uid(), name, style: TapeEditor.style, ci: tapes.length };
  tapes.push(t); saveTapes(); $('#tapeModal').classList.remove('show'); Shelf.render();
  const el = $(`.tape[data-tape="${t.id}"]`); el && el.scrollIntoView({ block: 'center', behavior: 'smooth' });
};''')
rep("  on ? Sound.play(session && session.status === 'break' ? settings.restSound : settings.focusSound) : Sound.stop();",
    "  on ? Sound.play(session && session.status === 'break' ? settings.restSound : sessTrack()) : Sound.stop();")
rep("else if (session) Sound.play(session.status === 'break' ? settings.restSound : settings.focusSound); }",
    "else if (session) Sound.play(session.status === 'break' ? settings.restSound : sessTrack()); }")

# ---- Reflect donut ----
rep("const Reflect = {\n  enter() {", r'''const Donut = {
  range: 'today',
  draw() {
    const { total, rows } = taskTotals(Donut.range === 'today' ? 1 : 7), C = 2 * Math.PI * 80, gap = rows.length > 1 ? 3 : 0;
    const label = Donut.range === 'today' ? 'focused today' : 'focused this week';
    let at = 0;
    const arcs = rows.map(([id, ms]) => {
      const t = tapeById(id), len = Math.max(.5, ms / total * C - gap), a = `<circle class="seg-arc" data-id="${id}" cx="100" cy="100" r="80" fill="none" stroke="${tapeColor(t)}" stroke-width="18" stroke-dasharray="${len} ${C - len}" stroke-dashoffset="${-at}" transform="rotate(-90 100 100)"><title>${esc(t.name)}: ${dur(ms)}</title></circle>`;
      at += ms / total * C; return a;
    }).join('');
    $('#donutCard').innerHTML = `<div class="donut-top"><p class="eyebrow">What you locked in for</p>
      <div class="seg" id="donutRange"><button data-r="today" class="${Donut.range === 'today' ? 'on' : ''}">Today</button><button data-r="week" class="${Donut.range === 'week' ? 'on' : ''}">This week</button></div></div>
      <div class="donut-wrap" id="donutWrap"><svg viewBox="0 0 200 200" role="img" aria-label="Focus time by task, ${label}">
        <circle cx="100" cy="100" r="80" fill="none" stroke="var(--line)" stroke-width="18"/>${arcs}</svg>
        <div class="donut-mid"><b id="dmV">${dur(total)}</b><span id="dmL">${total ? label : 'Lock in to see your day here'}</span></div></div>
      <div class="legend">${rows.map(([id, ms]) => { const t = tapeById(id); return `<button data-id="${id}" style="--c:${tapeColor(t)}"><i></i><span>${esc(t.name)}</span><span class="v">${dur(ms)}</span><span class="pc">${Math.round(ms / total * 100)}%</span></button>`; }).join('')}</div>`;
  },
  hot(id) {
    const w = $('#donutWrap'); if (!w) return;
    w.classList.toggle('focus', !!id);
    $$('#donutCard [data-id]').forEach(n => n.classList.toggle('hot', n.dataset.id === id));
    const { total, rows } = taskTotals(Donut.range === 'today' ? 1 : 7), r = rows.find(x => x[0] === id);
    $('#dmV').textContent = r ? dur(r[1]) : dur(total);
    $('#dmL').textContent = r ? tapeById(id).name : total ? (Donut.range === 'today' ? 'focused today' : 'focused this week') : 'Lock in to see your day here';
  }
};
$('#donutCard').addEventListener('click', e => {
  const r = e.target.closest('[data-r]'); if (r) { Donut.range = r.dataset.r; Donut.draw(); return; }
  const h = e.target.closest('[data-id]'); if (h) Donut.hot(h.classList.contains('hot') ? null : h.dataset.id);
});
$('#donutCard').addEventListener('pointerover', e => { const h = e.target.closest('[data-id]'); if (h && e.pointerType === 'mouse') Donut.hot(h.dataset.id); });
$('#donutCard').addEventListener('pointerout', e => { if (e.pointerType === 'mouse' && !e.relatedTarget?.closest?.('[data-id]')) Donut.hot(null); });
const Reflect = {
  enter() {
    Donut.draw();''')

# Escape from album with back gestures / route changes
rep("  screen = name;\n", "  screen = name;\n  if (name !== 'focus' && typeof Album !== 'undefined' && !$('#album').hidden) Album.close();\n")
open(p, 'w').write(s)
print('ok')
