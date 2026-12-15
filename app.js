{
'use strict';
// ---------- config ----------
const SB_URL = 'https://okqbjriyuvdsdiwoexbw.supabase.co';
const SB_KEY = 'sb_publishable_Z3Afywf8fOe84Qzts7giYw_nRL9QuaY';
const EMAIL_DOMAIN = 'players.rangerroadfc.app';
const TZ = 'Africa/Johannesburg';
const SPONSORS = [
  { name: 'REI Consulting', logo: 'logo-rei.jpg' },
  { name: 'Coastal Kitchens', logo: 'logo-coastal.jpg' },
];
const DUTIES = { tv: 'TV', music: 'Music', fruit: 'Fruit', snacks: 'Snacks' };
const AWARDS = { potn: 'Player of the Night', gotn: 'Goal of the Night', gk: 'GK of the Night', dod: 'Dick of the Day' };
const REACTS = ['⚽', '😂', '🔥', '👍', '🍻'];

const sb = supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true, storageKey: 'rrfc-auth' } });
const $app = document.getElementById('app');
const $sheet = document.getElementById('sheet');
const $toast = document.getElementById('toast');
const $fx = document.getElementById('fx');
const qs = new URLSearchParams(location.search);

// ---------- tiny helpers ----------
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ls = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { } }, del(k) { try { localStorage.removeItem(k); } catch { } } };
const emailFor = id => `${id}@${EMAIL_DOMAIN}`;
const fmtDate = (d, o) => new Intl.DateTimeFormat('en-ZA', { timeZone: TZ, ...o }).format(new Date(d));
const dayLabel = d => fmtDate(d + 'T12:00:00Z', { weekday: 'long', day: 'numeric', month: 'long' });
const shortDay = d => fmtDate(d + 'T12:00:00Z', { day: '2-digit', month: 'short' });
const hm = t => fmtDate(t, { hour: '2-digit', minute: '2-digit', hour12: false });
const rand = n => Math.floor(Math.random() * n);
const R = v => 'R' + Number(v || 0).toLocaleString('en-ZA', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
let skew = 0; const now = () => Date.now() + skew;
function toast(msg) { $toast.textContent = msg; $toast.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => $toast.hidden = true, 2600); }
function sheet(html, mount) {
  $sheet.innerHTML = `<div class="panel" role="dialog" aria-modal="true"><button class="iconbtn close" data-x aria-label="Close">✕</button>${html}</div>`;
  $sheet.hidden = false;
  $sheet.onclick = e => { if (e.target === $sheet || e.target.closest('[data-x]')) closeSheet(); };
  mount && mount($sheet.querySelector('.panel'));
}
function closeSheet() { $sheet.hidden = true; $sheet.innerHTML = ''; }
async function run(p, ok) { const { data, error } = await p; if (error) { toast(error.message || 'Something went wrong'); throw error; } if (ok) toast(ok); return data; }
const wa = (text, phone) => `https://wa.me/${phone ? String(phone).replace(/\D/g, '').replace(/^0/, '27') : ''}?text=${encodeURIComponent(text)}`;
const origin = location.origin + location.pathname.replace(/index\.html$/, '');
async function fn(action, body = {}) {
  const { data: { session } } = await sb.auth.getSession();
  const r = await fetch(`${SB_URL}/functions/v1/auth-admin`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', apikey: SB_KEY, Authorization: 'Bearer ' + (session?.access_token || SB_KEY) },
    body: JSON.stringify({ action, ...body })
  });
  const j = await r.json().catch(() => ({ error: 'Network problem' }));
  if (!r.ok || j.error) throw new Error(j.error || 'Something went wrong');
  return j;
}
const crest = (s = 40) => `<img src="crest.png" width="${s}" height="${s}" alt="Ranger Road FC crest">`;
const name = m => m ? (m.nickname || m.first_name) : 'Unknown';
const fullName = m => m ? `${m.first_name} ${m.last_name || ''}`.trim() : '';
const initials = m => (name(m) || '?').split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase();
const avatar = (m, cls = '') => m?.photo_url ? `<span class="avatar ${cls}" style="background-image:url('${esc(m.photo_url)}')"></span>` : `<span class="avatar ${cls}">${esc(initials(m))}</span>`;
const icon = {
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
  match: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M9 2h6"/></svg>',
  stats: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/></svg>',
  chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>',
  more: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></svg>',
  bell: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10 21h4"/></svg>',
};

// ---------- state ----------
const S = {
  session: null, me: null, members: [], byId: {}, teams: [], teamById: {}, settings: {}, rsvpToken: ls.get('rrfc_token'),
  night: null, rsvps: [], nt: [], duties: [], matches: [], goals: [], mp: [], awards: [], dds: [], myDrinks: null,
  notices: [], reads: new Set(), tab: 'home', chat: [], reacts: [], polls: [], votes: [],
};
const isOwner = () => S.me?.role === 'owner';
const isTreasurer = () => S.me?.is_treasurer || isOwner();
const canRun = () => isOwner() || (S.night && S.me && (S.night.cappie_id === S.me.id || S.night.fines_master_id === S.me.id));
const myTeam = () => { const r = S.nt.find(x => x.member_id === S.me?.id); return r ? S.teamById[r.team_id] : null; };
const teamMembers = tid => S.nt.filter(x => x.team_id === tid).map(x => S.byId[x.member_id]).filter(Boolean).sort((a, b) => name(a).localeCompare(name(b)));
const nightTeams = () => [...new Set(S.nt.map(x => x.team_id))].map(id => S.teamById[id]).filter(Boolean).sort((a, b) => a.sort - b.sort);
const cutoffAt = () => S.night ? new Date(new Date(S.night.kickoff_at).getTime() - (S.settings.cutoff_minutes || 30) * 60000) : null;

// ---------- clock ----------
function elapsedMs(m) { if (!m) return 0; let e = Number(m.elapsed_ms || 0); if (m.status === 'live' && m.run_started_at) e += now() - new Date(m.run_started_at).getTime(); return Math.max(0, e); }
function remainMs(m) { return Math.max(0, m.duration_s * 1000 - elapsedMs(m)); }
const mmss = ms => { const s = Math.ceil(ms / 1000); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
const liveMatch = () => S.matches.find(m => m.status !== 'finished');
const scoreOf = (m, tid) => S.goals.filter(g => g.match_id === m.id && g.team_id === tid).length;

// ---------- boot ----------
async function boot() {
  if (qs.get('rsvp')) { S.rsvpToken = qs.get('rsvp'); ls.set('rrfc_token', S.rsvpToken); }
  if (qs.get('join')) { ls.set('rrfc_token', qs.get('join')); S.rsvpToken = S.rsvpToken || qs.get('join'); }
  try { const { data } = await sb.rpc('server_now'); if (data) skew = new Date(data).getTime() - Date.now(); } catch { }
  const { data: { session } } = await sb.auth.getSession();
  S.session = session;
  if (qs.get('reset')) return resetPage(qs.get('reset'));
  if (qs.get('join') && !session) return signupPage(qs.get('join'));
  if (qs.get('rsvp') && !session) return linkPage(qs.get('rsvp'));
  if (!session) return signinPage();
  await loadMe();
  if (!S.me) { await sb.auth.signOut(); return signinPage('Your account isn’t linked to a player. Ask Wayne or Dylano.'); }
  await loadCore();
  subscribe();
  if (qs.get('tv')) return tvPage();
  if (qs.get('rsvp') || qs.get('join')) history.replaceState(null, '', location.pathname + location.hash);
  S.tab = (location.hash || '#home').slice(1) || 'home';
  render();
  setInterval(tickClocks, 250);
}
window.addEventListener('hashchange', () => { S.tab = location.hash.slice(1) || 'home'; render(); window.scrollTo(0, 0); });

async function loadMe() {
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return;
  const { data } = await sb.from('members').select('*').eq('user_id', user.id).maybeSingle();
  S.me = data;
}
async function loadCore() {
  const [m, t, s, nid] = await Promise.all([
    sb.from('members').select('*').order('first_name'),
    sb.from('teams').select('*').order('sort'),
    sb.from('club_settings').select('id,club_name,kickoff_time,cutoff_minutes,match_minutes,subs_monthly,beer_price,sub_break_months,draw_mode,rsvp_token').eq('id', 1).maybeSingle(),
    sb.rpc('current_night'),
  ]);
  S.members = m.data || []; S.byId = Object.fromEntries(S.members.map(x => [x.id, x]));
  S.me = S.byId[S.me?.id] || S.me;
  S.teams = t.data || []; S.teamById = Object.fromEntries(S.teams.map(x => [x.id, x]));
  S.settings = s.data || {};
  if (S.settings.rsvp_token) { S.rsvpToken = S.settings.rsvp_token; ls.set('rrfc_token', S.rsvpToken); }
  await loadNight(S.pickNight || nid.data);
  loadNotices(); await loadAnnouncement();
}
async function loadNight(id) {
  if (!id) { const r = await sb.rpc('current_night'); id = r.data; }
  const { data: night } = await sb.from('nights').select('*').eq('id', id).maybeSingle();
  if (!night) { S.pickNight = null; return loadNight(null); }
  S.night = night;
  const [r, nt, d, ma, aw, dd, dr] = await Promise.all([
    sb.from('rsvps').select('*').eq('night_id', id),
    sb.from('night_teams').select('*').eq('night_id', id),
    sb.from('duties').select('*').eq('night_id', id),
    sb.from('matches').select('*').eq('night_id', id).order('seq'),
    sb.from('awards').select('*').eq('night_id', id),
    sb.from('down_downs').select('*').eq('night_id', id).order('created_at'),
    sb.from('drink_reports').select('*').eq('night_id', id).eq('member_id', S.me.id).maybeSingle(),
  ]);
  S.rsvps = r.data || []; S.nt = nt.data || []; S.duties = d.data || []; S.matches = ma.data || []; S.awards = aw.data || []; S.dds = dd.data || []; S.myDrinks = dr.data;
  const ids = S.matches.map(x => x.id);
  if (ids.length) {
    const [g, mp] = await Promise.all([sb.from('goals').select('*').in('match_id', ids).order('created_at'), sb.from('match_players').select('*').in('match_id', ids)]);
    S.goals = g.data || []; S.mp = mp.data || [];
  } else { S.goals = []; S.mp = []; }
}
async function loadNotices() {
  const [n, r] = await Promise.all([sb.from('notices').select('*').order('created_at', { ascending: false }).limit(60), sb.from('notice_reads').select('notice_id').eq('member_id', S.me.id)]);
  S.notices = n.data || []; S.reads = new Set((r.data || []).map(x => x.notice_id));
  const dot = document.querySelector('.bell .dot'); if (dot) dot.hidden = !S.notices.some(x => !S.reads.has(x.id));
}
let reloadT;
function subscribe() {
  const ch = sb.channel('rrfc');
  ['matches', 'goals', 'rsvps', 'night_teams', 'nights', 'duties'].forEach(tb => ch.on('postgres_changes', { event: '*', schema: 'public', table: tb }, () => {
    clearTimeout(reloadT); reloadT = setTimeout(async () => { await loadNight(S.night?.id); if (!$sheet.hidden && S.tab !== 'match') return; qs.get('tv') ? tvRender() : render(); }, 250);
  }));
  ['chat_messages', 'reactions', 'poll_votes'].forEach(tb => ch.on('postgres_changes', { event: '*', schema: 'public', table: tb }, () => { if (S.tab === 'chat') { clearTimeout(subscribe.c); subscribe.c = setTimeout(() => loadChat().then(render), 200); } }));
  ch.on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'notices' }, () => loadNotices());
  ch.subscribe();
}

// ---------- shell ----------
function render() {
  if (qs.get('tv')) return tvRender();
  const tabs = [['home', 'Home'], ['match', 'Match'], ['stats', 'Stats'], ['chat', 'Chat'], ['more', 'More']];
  const unread = S.notices.some(x => !S.reads.has(x.id));
  $app.innerHTML = `
  <header class="top"><a class="brand" href="#home" style="text-decoration:none;color:inherit">${crest(38)}<span>RANGER ROAD<small>FOOTBALL CLUB · 855</small></span></a>
    <button class="iconbtn bell" data-act="notices" aria-label="Notices">${icon.bell}<span class="dot" ${unread ? '' : 'hidden'}></span></button>
    <button class="iconbtn" data-act="profile" aria-label="Your profile" style="padding:0">${avatar(S.me)}</button></header>
  <main id="main"></main>
  <nav class="nav">${tabs.map(([k, l]) => `<a href="#${k}" class="${S.tab === k ? 'on' : ''}">${icon[k]}${l}</a>`).join('')}</nav>`;
  const main = document.getElementById('main');
  ({ home: homeTab, match: matchTab, stats: statsTab, chat: chatTab, more: moreTab }[S.tab] || homeTab)(main);
  $app.querySelector('[data-act=notices]').onclick = noticesSheet;
  $app.querySelector('[data-act=profile]').onclick = profileSheet;
}
function tickClocks() {
  document.querySelectorAll('[data-clock]').forEach(el => {
    const m = S.matches.find(x => x.id === el.dataset.clock); if (!m) return;
    const rem = remainMs(m); el.textContent = mmss(rem);
    if (qs.get('tv')) tvCues(m, rem);
  });
}

// ---------- HOME ----------
function homeTab(el) {
  const n = S.night; if (!n) { el.innerHTML = '<div class="card">No nights yet.</div>'; return; }
  const my = S.rsvps.find(r => r.member_id === S.me.id)?.status;
  const ins = S.rsvps.filter(r => r.status === 'in').length, outs = S.rsvps.filter(r => r.status === 'out').length;
  const active = S.members.filter(m => m.active && !m.is_guest);
  const noReply = active.filter(m => !S.rsvps.some(r => r.member_id === m.id)).length;
  const team = myTeam();
  const pinned = (S.chatPinned || null);
  let hero = '';
  if (n.status === 'cancelled') hero = `<section class="hero"><div class="eyebrow">${esc(dayLabel(n.night_date))}</div><h1 style="margin-top:6px">No football this week</h1><p>${esc(n.cancel_reason || 'This night is cancelled.')}</p></section>`;
  else if (n.status === 'bye') hero = `<section class="hero"><div class="eyebrow">${esc(dayLabel(n.night_date))}</div><h1 style="margin-top:6px">Bye week</h1><p>Rest those knees.</p></section>`;
  else if (n.status === 'open') hero = `<section class="hero">
      <div class="row between"><div class="eyebrow">NEXT FOOTBALL NIGHT</div><span class="pill" style="background:rgba(255,255,255,.15);color:#fff">${esc(shortDay(n.night_date))}</span></div>
      <h2 style="margin-top:8px;font-size:22px">${esc(dayLabel(n.night_date))}</h2>
      <div class="big" style="margin-top:6px">${hm(n.kickoff_at)}</div>
      <div class="btns"><button class="btn huge ${my === 'in' ? 'white' : 'line'}" data-rsvp="in">${my === 'in' ? '✓ I’m in' : 'I’m in'}</button>
      <button class="btn huge ${my === 'out' ? 'white' : 'line'}" data-rsvp="out">${my === 'out' ? '✕ I’m out' : 'I’m out'}</button></div>
      <div class="note">RSVPs close at ${hm(cutoffAt())} on the day. Teams are drawn automatically.</div></section>`;
  else if (team) hero = `<section class="bib" style="background:${esc(team.color)};color:${esc(team.text_color)}">
      <div class="eyebrow" style="color:inherit;opacity:.8">${esc(dayLabel(n.night_date))} · ${hm(n.kickoff_at)}</div>
      <div class="big" style="margin-top:6px">You’re in ${esc(team.name)}</div>
      ${team.nickname ? `<p style="opacity:.85;font-weight:700">${esc(team.nickname)}</p>` : ''}</section>`;
  else hero = `<section class="hero"><div class="eyebrow">${esc(dayLabel(n.night_date))}</div><h1 style="margin-top:6px">${n.status === 'complete' ? 'What a night.' : 'Teams are drawn'}</h1>
      <p>${n.status === 'complete' ? `${S.matches.filter(m => m.status === 'finished').length} matches played.` : 'You’re not on a team tonight. Ask the Cappie if you’re coming.'}</p></section>`;

  const drinksCard = (n.status === 'complete' && S.nt.some(x => x.member_id === S.me.id)) ? `
    <section class="card"><h2>${S.myDrinks ? 'Your drinks tonight' : 'How many drinks did you have tonight?'}</h2>
    <p class="mute small">R${S.settings.beer_price || 20} each goes on your tab. Down-downs are counted separately.</p>
    <div class="numpad">${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(i => `<button data-drinks="${i}" class="${S.myDrinks?.drinks === i ? 'on' : ''}">${i}${i === 10 ? '+' : ''}</button>`).join('')}</div></section>` : '';

  const teamsCard = S.nt.length ? `<section class="card"><div class="row between"><h2>Tonight’s teams</h2>${canRun() ? '<button class="link" data-act="manage">Adjust</button>' : ''}</div>
     <div class="teams" style="margin-top:12px">${nightTeams().map(t => `<div class="team" style="background:${esc(t.color)};color:${esc(t.text_color)}"><h3>${esc(t.name)}<span class="small">${teamMembers(t.id).length}</span></h3>
     <ul>${teamMembers(t.id).map(m => `<li class="${m.id === S.me.id ? 'me' : ''}">${S.nt.find(x => x.member_id === m.id)?.is_captain ? '© ' : ''}${esc(name(m))}${m.is_guest ? ' (guest)' : ''}</li>`).join('')}</ul></div>`).join('')}</div></section>` : '';

  const dutiesCard = S.duties.length ? `<section class="card"><div class="row between"><h2>This week’s duties</h2><span class="mute small">A fair share, all year</span></div>
     <div class="grid2" style="margin-top:12px">${S.duties.map(d => { const m = S.byId[d.member_id]; const mine = d.member_id === S.me.id; return `<div class="stat"><span>${DUTIES[d.duty]}</span><b style="font-size:18px">${esc(name(m))}</b>
       ${(mine || canRun()) ? `<button class="link small" data-duty="${d.duty}">${d.done ? '✓ Done' : 'Mark done'}</button>` : (d.done ? '<span class="small status-in">✓ Done</span>' : '')}</div>`; }).join('')}</div></section>` : '';

  const squad = `<section class="card"><div class="row between"><h2>The squad</h2>${canRun() ? '<button class="btn ghost" data-act="manage">Manage night</button>' : ''}</div>
    <div class="counts" style="margin:12px 0"><div><b class="status-in">${ins}</b><span>IN</span></div><div><b>${outs}</b><span>OUT</span></div><div><b>${noReply}</b><span>NOT REPLIED</span></div></div>
    <div class="list">${[...active, ...S.members.filter(m => m.is_guest && S.rsvps.some(r => r.member_id === m.id))].sort((a, b) => {
      const o = s => s === 'in' ? 0 : s === 'out' ? 2 : 1; return o(S.rsvps.find(r => r.member_id === a.id)?.status) - o(S.rsvps.find(r => r.member_id === b.id)?.status) || name(a).localeCompare(name(b)); })
      .map(m => { const st = S.rsvps.find(r => r.member_id === m.id)?.status; return `<div class="li">${avatar(m, 'sm')}<span class="grow">${esc(name(m))}${m.id === S.me.id ? ' <span class="mute small">· you</span>' : ''}${m.is_guest ? ' <span class="mute small">· guest</span>' : ''}</span>
       <b class="${st === 'in' ? 'status-in' : st === 'out' ? 'status-out' : 'mute'}">${st === 'in' ? 'In' : st === 'out' ? 'Out' : '—'}</b></div>`; }).join('')}</div>
    ${canRun() && n.status === 'open' && S.rsvpToken ? `<a class="btn ghost full" style="margin-top:12px" target="_blank" rel="noopener" href="${esc(wa(`⚽ Wednesday football, ${dayLabel(n.night_date)} at ${hm(n.kickoff_at)}. Are you in? Tap your name: ${origin}?rsvp=${S.rsvpToken}`))}">Share call-up to WhatsApp</a>` : ''}
    </section>`;

  const roles = (S.night.cappie_id || S.night.fines_master_id) ? `<div class="row wrap">${S.night.cappie_id ? `<span class="pill">Cappie: ${esc(name(S.byId[S.night.cappie_id]))}</span>` : ''}${S.night.fines_master_id ? `<span class="pill">Fines Master: ${esc(name(S.byId[S.night.fines_master_id]))}</span>` : ''}</div>` : '';
  const awardsCard = S.awards.length ? `<section class="card"><h2>The table has spoken</h2><div class="list" style="margin-top:8px">${Object.keys(AWARDS).map(k => { const a = S.awards.find(x => x.award === k); return a ? `<div class="li"><span class="grow mute">${AWARDS[k]}</span><b>${esc(name(S.byId[a.member_id]))}</b></div>` : ''; }).join('')}</div>
     ${S.dds.length ? `<p class="small mute" style="margin-top:8px">Down-downs: ${S.dds.map(d => esc(name(S.byId[d.member_id])) + (d.downed ? ' ✓' : '')).join(', ')}</p>` : ''}</section>` : '';
  const results = S.matches.filter(m => m.status === 'finished');
  const resultsCard = (n.status === 'complete' && results.length) ? `<section class="card"><div class="row between"><h2>Results</h2><button class="btn ghost" data-act="share-recap">Share recap</button></div>${nightTable()}</section>` : '';
  const finesBtn = (n.status === 'complete' && canRun() && !n.fines_done) ? `<button class="btn full huge" data-act="fines">Start the fines meeting</button>` : '';

  el.innerHTML = `<div class="row between" style="margin-top:6px"><div><div class="eyebrow">THE WEEKLY KICKABOUT</div><h1>${n.status === 'complete' ? 'What a night.' : 'See you Wednesday.'}</h1></div>
     <select class="i" style="width:auto;min-height:44px" id="nightpick" aria-label="Choose football night"></select></div>
     ${S.announcement ? `<div class="ann"><b>📣 ${esc(S.announcement.body)}</b></div>` : ''}
     ${hero}${roles}${finesBtn}${drinksCard}${awardsCard}${resultsCard}${teamsCard}${dutiesCard}${squad}${sponsorsHtml()}`;
  fillNightPicker(el.querySelector('#nightpick'));
  el.querySelectorAll('[data-rsvp]').forEach(b => b.onclick = () => setRsvp(S.me.id, b.dataset.rsvp));
  el.querySelectorAll('[data-act=manage]').forEach(b => b.onclick = manageSheet);
  el.querySelectorAll('[data-duty]').forEach(b => b.onclick = async () => { const d = S.duties.find(x => x.duty === b.dataset.duty); await run(sb.from('duties').update({ done: !d.done }).eq('night_id', n.id).eq('duty', d.duty)); await loadNight(n.id); render(); });
  el.querySelectorAll('[data-drinks]').forEach(b => b.onclick = async () => { await run(sb.from('drink_reports').upsert({ night_id: n.id, member_id: S.me.id, drinks: +b.dataset.drinks, updated_at: new Date().toISOString() }), `Thanks. ${b.dataset.drinks} on your tab.`); await loadNight(n.id); render(); });
  el.querySelector('[data-act=fines]')?.addEventListener('click', finesSheet);
  el.querySelector('[data-act=share-recap]')?.addEventListener('click', shareRecap);
}
async function fillNightPicker(sel) {
  const { data } = await sb.from('nights').select('id,night_date,status').order('night_date', { ascending: false }).limit(60);
  sel.innerHTML = (data || []).map(x => `<option value="${x.id}" ${x.id === S.night.id ? 'selected' : ''}>${esc(shortDay(x.night_date))}${x.status === 'cancelled' ? ' (off)' : ''}</option>`).join('');
  sel.onchange = async () => { S.pickNight = sel.value; await loadNight(sel.value); render(); };
}
async function setRsvp(mid, status) {
  if (status === null) await run(sb.from('rsvps').delete().eq('night_id', S.night.id).eq('member_id', mid));
  else await run(sb.from('rsvps').upsert({ night_id: S.night.id, member_id: mid, status, via: mid === S.me.id ? 'app' : 'admin', updated_at: new Date().toISOString() }));
  await loadNight(S.night.id); render();
  if (mid === S.me.id) toast(status === 'in' ? 'You’re in ⚽' : 'Got it, you’re out');
}
function sponsorsHtml() {
  return `<div class="sponsors">Proudly sponsored by<div class="logos">${SPONSORS.map(s => s.logo ? `<img src="${esc(s.logo)}" alt="${esc(s.name)}" height="34">` : `<span>${esc(s.name)}</span>`).join('')}</div></div>`;
}

// ---------- manage night (owners, Cappie, Fines Master) ----------
function manageSheet() {
  const n = S.night;
  const people = S.members.filter(m => m.active && (!m.is_guest || S.rsvps.some(r => r.member_id === m.id))).sort((a, b) => name(a).localeCompare(name(b)));
  sheet(`<h2>Manage ${esc(shortDay(n.night_date))}</h2><p class="mute small">Status: ${esc(n.status)}. Changes apply to upcoming matches; finished results stay saved.</p>
   <div class="form" style="margin-top:12px">
   ${isOwner() ? `<div class="grid2"><label class="f">Cappie<select class="i" id="cappie"><option value="">None</option>${people.filter(m => !m.is_guest).map(m => `<option value="${m.id}" ${n.cappie_id === m.id ? 'selected' : ''}>${esc(name(m))}</option>`).join('')}</select></label>
     <label class="f">Fines Master<select class="i" id="fm"><option value="">None</option>${people.filter(m => !m.is_guest).map(m => `<option value="${m.id}" ${n.fines_master_id === m.id ? 'selected' : ''}>${esc(name(m))}</option>`).join('')}</select></label></div>` : ''}
   <h3>Draw teams</h3>
   <div class="chips" id="tc">${['Auto', 2, 3, 4].map((x, i) => `<button class="chip ${i === 0 ? 'on' : ''}" data-v="${i ? x : ''}">${x}${i ? ' teams' : ''}</button>`).join('')}</div>
   <div class="chips" id="dm">${['random', 'balanced'].map(x => `<button class="chip ${S.settings.draw_mode === x ? 'on' : ''}" data-v="${x}">${x === 'random' ? 'Random' : 'Balanced (by stats)'}</button>`).join('')}</div>
   <button class="btn" id="draw">${S.nt.length ? 'Redraw teams' : 'Draw teams now'}</button>
   <h3>Players</h3><p class="mute small">Tap to set in or out. Once teams are drawn, adding someone puts them in the smallest team. Tap a team colour to move a player.</p>
   <div class="list">${people.map(m => { const st = S.rsvps.find(r => r.member_id === m.id)?.status; const tm = S.nt.find(x => x.member_id === m.id); return `<div class="li"><span class="grow">${esc(name(m))}${m.is_guest ? ' <span class="mute small">guest</span>' : ''}</span>
      ${tm ? `<span class="row" style="gap:4px">${nightTeams().map(t => `<button class="swatch" title="${esc(t.name)}" data-move="${m.id}" data-team="${t.id}" style="background:${esc(t.color)};${tm.team_id === t.id ? 'outline:3px solid var(--ink);outline-offset:1px' : ''}"></button>`).join('')}</span>` : ''}
      <button class="chip ${st === 'in' ? 'on' : ''}" data-in="${m.id}">In</button><button class="chip ${st === 'out' ? 'on' : ''}" data-out="${m.id}">Out</button></div>`; }).join('')}</div>
   <div class="row"><input class="i" id="guest" placeholder="Guest’s name"><button class="btn" id="addguest">Add guest</button></div>
   <h3>Night settings</h3>
   <label class="f">Match length (minutes)<input class="i" id="mins" type="number" step="0.5" min="1" value="${n.match_minutes || S.settings.match_minutes || 8}"></label>
   ${S.nt.length ? `<a class="btn ghost" target="_blank" rel="noopener" href="${esc(wa(teamsText()))}">Share teams to WhatsApp</a>` : ''}
   ${isOwner() ? `<div class="grid2"><button class="btn danger" id="cancel">${n.status === 'cancelled' ? 'Reopen night' : 'Cancel night'}</button><button class="btn ghost" id="bye">${n.status === 'bye' ? 'Undo bye' : 'Mark bye'}</button></div>` : ''}
   </div>`, p => {
    let tc = '', dm = S.settings.draw_mode || 'random';
    p.querySelectorAll('#tc .chip').forEach(b => b.onclick = () => { p.querySelectorAll('#tc .chip').forEach(x => x.classList.remove('on')); b.classList.add('on'); tc = b.dataset.v; });
    p.querySelectorAll('#dm .chip').forEach(b => b.onclick = () => { p.querySelectorAll('#dm .chip').forEach(x => x.classList.remove('on')); b.classList.add('on'); dm = b.dataset.v; });
    p.querySelector('#draw').onclick = async () => { await run(sb.rpc('draw_teams', { p_night: n.id, p_team_count: tc ? +tc : null, p_mode: dm }), 'Teams drawn'); await loadNight(n.id); closeSheet(); render(); };
    p.querySelectorAll('[data-in]').forEach(b => b.onclick = async () => { const id = b.dataset.in; if (S.nt.length) await run(sb.rpc('add_late_player', { p_night: n.id, p_member: id })); else await setRsvp(id, 'in'); await loadNight(n.id); manageSheet(); render(); });
    p.querySelectorAll('[data-out]').forEach(b => b.onclick = async () => { const id = b.dataset.out; await setRsvp(id, 'out'); await sb.from('night_teams').delete().eq('night_id', n.id).eq('member_id', id); await loadNight(n.id); manageSheet(); render(); });
    p.querySelectorAll('[data-move]').forEach(b => b.onclick = async () => { await run(sb.from('night_teams').update({ team_id: b.dataset.team }).eq('night_id', n.id).eq('member_id', b.dataset.move)); await loadNight(n.id); manageSheet(); render(); });
    p.querySelector('#addguest').onclick = async () => {
      const g = p.querySelector('#guest').value.trim(); if (!g) return;
      const [first, ...rest] = g.split(' ');
      const m = await run(sb.from('members').insert({ first_name: first, last_name: rest.join(' '), is_guest: true }).select().single());
      if (S.nt.length) await run(sb.rpc('add_late_player', { p_night: n.id, p_member: m.id })); else await run(sb.from('rsvps').insert({ night_id: n.id, member_id: m.id, status: 'in', via: 'admin' }));
      await loadCore(); manageSheet(); render(); toast(`${first} added`);
    };
    p.querySelector('#mins').onchange = e => run(sb.from('nights').update({ match_minutes: +e.target.value }).eq('id', n.id), 'Saved').then(() => loadNight(n.id));
    p.querySelector('#cappie')?.addEventListener('change', e => run(sb.from('nights').update({ cappie_id: e.target.value || null }).eq('id', n.id), 'Cappie set').then(() => loadNight(n.id)).then(render));
    p.querySelector('#fm')?.addEventListener('change', e => run(sb.from('nights').update({ fines_master_id: e.target.value || null }).eq('id', n.id), 'Fines Master set').then(() => loadNight(n.id)).then(render));
    p.querySelector('#cancel')?.addEventListener('click', async () => {
      if (n.status === 'cancelled') await run(sb.from('nights').update({ status: 'open', cancel_reason: null }).eq('id', n.id), 'Reopened');
      else { const reason = await ask('Why is it cancelled?', 'e.g. Not enough players'); if (reason === null) return; await run(sb.from('nights').update({ status: 'cancelled', cancel_reason: reason }).eq('id', n.id), 'Night cancelled'); await sb.from('chat_messages').insert({ member_id: S.me.id, kind: 'text', body: `❌ Football is cancelled this week. ${reason}` }); }
      await loadNight(n.id); closeSheet(); render();
    });
    p.querySelector('#bye')?.addEventListener('click', async () => { await run(sb.from('nights').update({ status: n.status === 'bye' ? 'open' : 'bye' }).eq('id', n.id)); await loadNight(n.id); closeSheet(); render(); });
  });
}
function teamsText() {
  return `⚽ Teams for ${dayLabel(S.night.night_date)}\n\n` + nightTeams().map(t => `*${t.name}*\n` + teamMembers(t.id).map(m => '- ' + name(m)).join('\n')).join('\n\n')
    + (S.duties.length ? '\n\n*Duties*\n' + S.duties.map(d => `${DUTIES[d.duty]}: ${name(S.byId[d.member_id])}`).join('\n') : '');
}
function ask(title, ph = '', val = '') {
  return new Promise(res => {
    sheet(`<h2>${esc(title)}</h2><div class="form" style="margin-top:12px"><input class="i" id="a" placeholder="${esc(ph)}" value="${esc(val)}"><button class="btn" id="ok">OK</button></div>`, p => {
      const i = p.querySelector('#a'); i.focus();
      p.querySelector('#ok').onclick = () => { const v = i.value.trim(); closeSheet(); res(v); };
      $sheet.onclick = e => { if (e.target === $sheet || e.target.closest('[data-x]')) { closeSheet(); res(null); } };
    });
  });
}

// ---------- MATCH (controller) ----------
function nightTable() {
  const rows = nightTeams().map(t => ({ t, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0 }));
  const by = Object.fromEntries(rows.map(r => [r.t.id, r]));
  S.matches.filter(m => m.status === 'finished').forEach(m => {
    const a = scoreOf(m, m.home_team_id), b = scoreOf(m, m.away_team_id), A = by[m.home_team_id], B = by[m.away_team_id];
    if (!A || !B) return; A.p++; B.p++; A.gf += a; A.ga += b; B.gf += b; B.ga += a;
    if (a > b) { A.w++; B.l++; } else if (b > a) { B.w++; A.l++; } else { A.d++; B.d++; }
  });
  rows.sort((x, y) => (y.w * 3 + y.d) - (x.w * 3 + x.d) || (y.gf - y.ga) - (x.gf - x.ga));
  return `<table class="t" style="margin-top:8px"><tr><th>Team</th><th class="n">P</th><th class="n">W</th><th class="n">D</th><th class="n">L</th><th class="n">GD</th><th class="n">Pts</th></tr>
   ${rows.map(r => `<tr><td><span class="row"><span class="swatch" style="background:${esc(r.t.color)}"></span>${esc(r.t.name)}</span></td><td class="n">${r.p}</td><td class="n">${r.w}</td><td class="n">${r.d}</td><td class="n">${r.l}</td><td class="n">${r.gf - r.ga > 0 ? '+' : ''}${r.gf - r.ga}</td><td class="n"><b>${r.w * 3 + r.d}</b></td></tr>`).join('')}</table>`;
}
function suggestPair() {
  const ts = nightTeams().map(t => t.id); if (ts.length < 2) return [ts[0], ts[1]];
  const fin = S.matches.filter(m => m.status === 'finished'); const last = fin[fin.length - 1];
  if (!last || ts.length === 2) return last ? [last.away_team_id, last.home_team_id] : [ts[0], ts[1]];
  const a = scoreOf(last, last.home_team_id), b = scoreOf(last, last.away_team_id);
  const sat = ts.filter(t => t !== last.home_team_id && t !== last.away_team_id);
  const played = t => fin.filter(m => m.home_team_id === t || m.away_team_id === t).length;
  const stay = a > b ? last.home_team_id : b > a ? last.away_team_id : (played(last.home_team_id) <= played(last.away_team_id) ? last.home_team_id : last.away_team_id);
  return [stay, sat.sort((x, y) => played(x) - played(y))[0]];
}
function matchTab(el) {
  const n = S.night, live = liveMatch(), runner = canRun();
  const ts = nightTeams();
  const tvLink = `${origin}?tv=1`;
  let body = '';
  if (!ts.length) body = `<div class="board" style="text-align:center"><div style="margin:auto">${crest(80)}</div><h2>Draw the teams to kick off</h2><p style="color:#94a3b8">Once the squad is set, your 8-minute matches run from here.</p>${runner ? '<button class="btn white" data-act="manage">Manage night</button>' : ''}</div>`;
  else if (live) {
    const H = S.teamById[live.home_team_id], A = S.teamById[live.away_team_id];
    const rem = remainMs(live), up = rem <= 0;
    const gl = S.goals.filter(g => g.match_id === live.id).sort((a, b) => b.clock_ms - a.clock_ms);
    body = `<div class="board">
      <div class="row between"><div class="eyebrow">${esc(shortDay(n.night_date))} · MATCH ${live.seq}</div><span class="pill" style="background:${up ? '#7f1d1d' : live.status === 'paused' ? '#334155' : '#14532d'};color:#fff">${up ? 'TIME’S UP' : live.status === 'paused' ? 'PAUSED' : 'LIVE'}</span></div>
      <div class="score"><div><div class="tname">${esc(H.name)}</div><div class="num">${scoreOf(live, H.id)}</div></div>
        <div><div class="clock" data-clock="${live.id}">${mmss(rem)}</div>${runner && !up ? `<button class="btn white" data-act="pause">${live.status === 'paused' ? '▶ Resume' : '❚❚ Pause'}</button>` : ''}</div>
        <div><div class="tname">${esc(A.name)}</div><div class="num">${scoreOf(live, A.id)}</div></div></div>
      ${runner ? `<div class="grid2"><button class="goalbtn" data-goal="${H.id}" style="background:${esc(H.color)};color:${esc(H.text_color)}">+ Goal</button><button class="goalbtn" data-goal="${A.id}" style="background:${esc(A.color)};color:${esc(A.text_color)}">+ Goal</button></div>
      <button class="btn full ${up ? '' : 'ghost'}" data-act="finish">Finish match</button>
      <div class="grid2"><button class="btn line" data-act="players">Players & subs</button><button class="btn line" data-act="endnight">End night</button></div>` : ''}
      <div class="tl">${gl.map(g => { const s = S.byId[g.scorer_id]; const t = S.teamById[g.team_id]; return `<div class="ev"><b>${mmss(Math.max(0, live.duration_s * 1000 - g.clock_ms))}</b><span class="swatch" style="background:${esc(t.color)}"></span><span class="grow">${g.own_goal ? 'Own goal · ' : ''}${s ? esc(name(s)) : '<i>Unknown scorer</i>'}</span>${runner ? `<button data-edit="${g.id}">Edit</button>` : ''}</div>`; }).join('') || '<p style="color:#94a3b8">Goals appear here as they go in.</p>'}</div>
    </div>`;
  } else {
    const [h, a] = suggestPair();
    body = `<div class="board"><div class="eyebrow">${esc(shortDay(n.night_date))} · MATCH ${S.matches.length + 1}</div>
      ${runner && n.status !== 'complete' ? `<h2>Who’s playing?</h2>
      <div class="grid2"><select class="i" id="home">${ts.map(t => `<option value="${t.id}" ${t.id === h ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}</select>
      <select class="i" id="away">${ts.map(t => `<option value="${t.id}" ${t.id === a ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}</select></div>
      <button class="btn white huge" data-act="start">▶ Start ${n.match_minutes || S.settings.match_minutes || 8}-minute match</button>
      <div class="grid2"><button class="btn line" data-act="manage">Adjust teams</button><button class="btn line" data-act="endnight">End night</button></div>` : `<h2>${n.status === 'complete' ? 'Night complete' : 'Waiting for kick-off'}</h2>`}
    </div>`;
  }
  const results = S.matches.filter(m => m.status === 'finished');
  el.innerHTML = `<div style="margin-top:6px"><div class="eyebrow">MATCH NIGHT</div><h1>The pitch is waiting.</h1></div>${body}
    ${results.length ? `<section class="card"><h2>Tonight’s results</h2>${nightTable()}<div class="list" style="margin-top:10px">${results.map(m => `<div class="li"><span class="mute small">M${m.seq}</span><span class="grow">${esc(S.teamById[m.home_team_id]?.name)} <b>${scoreOf(m, m.home_team_id)} – ${scoreOf(m, m.away_team_id)}</b> ${esc(S.teamById[m.away_team_id]?.name)}</span>${canRun() ? `<button class="link small" data-reopen="${m.id}">Edit</button>` : ''}</div>`).join('')}</div></section>` : ''}
    <section class="card"><h2>TV screen</h2><p class="mute small">Open this link on the TV browser, a laptop, or a mirrored phone or iPad. It shows a clean scoreboard and plays the sounds. Running it from the same phone? Tap a team’s side of the screen to score, tap the clock to pause, and ⋯ for Gussie mode and sound.</p>
      <div class="row wrap" style="margin-top:10px"><a class="btn" href="${esc(tvLink)}" target="_blank" rel="noopener">Open TV screen</a><button class="btn ghost" data-act="copytv">Copy link</button></div>
      <label class="switch" style="margin-top:10px">Gussie mode 🍻<input type="checkbox" id="gussie" ${n.gussie ? 'checked' : ''}></label>
      <details class="small mute" style="margin-top:6px"><summary>Apple TV steps</summary><ol><li>Join the same Wi-Fi as the Apple TV.</li><li>Open the TV screen link and turn your phone sideways.</li><li>Control Centre → Screen Mirroring → pick the Apple TV.</li><li>Tap a team’s side to score, the clock to pause or finish, ⋯ for Gussie mode.</li><li>Or run the match from a second phone, so the TV never shows the controls.</li></ol></details></section>`;
  el.querySelectorAll('[data-act=manage]').forEach(b => b.onclick = manageSheet);
  el.querySelector('[data-act=start]')?.addEventListener('click', () => startMatch());
  el.querySelector('[data-act=pause]')?.addEventListener('click', () => togglePause(live));
  el.querySelector('[data-act=finish]')?.addEventListener('click', () => finishMatch(live));
  el.querySelector('[data-act=players]')?.addEventListener('click', () => playersSheet(live));
  el.querySelectorAll('[data-act=endnight]').forEach(b => b.onclick = endNight);
  el.querySelectorAll('[data-goal]').forEach(b => b.onclick = () => addGoal(live, b.dataset.goal));
  el.querySelectorAll('[data-edit]').forEach(b => b.onclick = () => scorerSheet(S.goals.find(g => g.id === b.dataset.edit)));
  el.querySelectorAll('[data-reopen]').forEach(b => b.onclick = () => editResultSheet(S.matches.find(m => m.id === b.dataset.reopen)));
  el.querySelector('[data-act=copytv]').onclick = async () => { try { await navigator.clipboard.writeText(tvLink); toast('Link copied'); } catch { toast(tvLink); } };
  el.querySelector('#gussie').onchange = e => run(sb.rpc('set_gussie', { p_night: n.id, p_on: e.target.checked }), e.target.checked ? 'Gussie mode on 🍻' : 'Gussie mode off');
}
async function startMatch(h, a) {
  h = h || document.getElementById('home').value; a = a || document.getElementById('away').value;
  if (h === a) return toast('Pick two different teams');
  const n = S.night; const mins = +(n.match_minutes || S.settings.match_minutes || 8);
  const m = await run(sb.from('matches').insert({ night_id: n.id, seq: (Math.max(0, ...S.matches.map(x => x.seq)) + 1), home_team_id: h, away_team_id: a, duration_s: Math.round(mins * 60), status: 'live', run_started_at: new Date(now()).toISOString(), elapsed_ms: 0 }).select().single());
  const ps = S.nt.filter(x => x.team_id === h || x.team_id === a).map(x => ({ match_id: m.id, member_id: x.member_id, team_id: x.team_id }));
  if (ps.length) await sb.from('match_players').insert(ps);
  if (n.status !== 'live') await sb.from('nights').update({ status: 'live' }).eq('id', n.id);
  await loadNight(n.id); render(); toast('Kick-off! ⚽');
}
async function togglePause(m) {
  if (m.status === 'live') await run(sb.from('matches').update({ status: 'paused', elapsed_ms: Math.round(elapsedMs(m)), run_started_at: null }).eq('id', m.id));
  else await run(sb.from('matches').update({ status: 'live', run_started_at: new Date(now()).toISOString() }).eq('id', m.id));
  await loadNight(S.night.id); render();
}
async function finishMatch(m) {
  await run(sb.from('matches').update({ status: 'finished', elapsed_ms: Math.round(Math.min(elapsedMs(m), m.duration_s * 1000)), run_started_at: null, ended_at: new Date().toISOString() }).eq('id', m.id), 'Full time');
  await loadNight(S.night.id); render();
}
async function addGoal(m, teamId) {
  const g = await run(sb.from('goals').insert({ match_id: m.id, team_id: teamId, clock_ms: Math.round(Math.min(elapsedMs(m), m.duration_s * 1000)) }).select().single());
  S.goals.push(g); render(); scorerSheet(g);
}
function scorerSheet(g) {
  const m = S.matches.find(x => x.id === g.match_id); const t = S.teamById[g.team_id];
  const other = m.home_team_id === g.team_id ? m.away_team_id : m.home_team_id;
  const players = tid => { const ids = S.mp.filter(x => x.match_id === m.id && x.team_id === tid).map(x => x.member_id); return (ids.length ? ids : S.nt.filter(x => x.team_id === tid).map(x => x.member_id)).map(id => S.byId[id]).filter(Boolean); };
  sheet(`<h2>Goal for ${esc(t.name)}</h2><p class="mute small">Who scored? You can change this later.</p>
    <div class="namegrid" style="margin-top:12px">${players(g.team_id).map(p => `<button data-s="${p.id}" class="${g.scorer_id === p.id && !g.own_goal ? 'on' : ''}">${avatar(p, 'sm')}${esc(name(p))}</button>`).join('')}
    <button data-s="" class="${!g.scorer_id ? 'on' : ''}">❓ Unknown</button></div>
    <h3 style="margin-top:16px">Own goal by ${esc(S.teamById[other]?.name)}</h3>
    <div class="namegrid" style="margin-top:8px">${players(other).map(p => `<button data-og="${p.id}" class="${g.scorer_id === p.id && g.own_goal ? 'on' : ''}">${esc(name(p))}</button>`).join('')}</div>
    <button class="btn danger full" style="margin-top:16px" id="del">Remove this goal</button>`, p => {
    p.querySelectorAll('[data-s]').forEach(b => b.onclick = async () => { await run(sb.from('goals').update({ scorer_id: b.dataset.s || null, own_goal: false }).eq('id', g.id)); await loadNight(S.night.id); closeSheet(); render(); });
    p.querySelectorAll('[data-og]').forEach(b => b.onclick = async () => { await run(sb.from('goals').update({ scorer_id: b.dataset.og, own_goal: true }).eq('id', g.id)); if (S.night.gussie) await sb.from('down_downs').insert({ night_id: S.night.id, member_id: b.dataset.og, reason: 'Own goal', created_by: S.me.id }); await loadNight(S.night.id); closeSheet(); render(); });
    p.querySelector('#del').onclick = async () => { await run(sb.from('goals').delete().eq('id', g.id), 'Goal removed'); await loadNight(S.night.id); closeSheet(); render(); };
  });
}
function playersSheet(m) {
  const tids = [m.home_team_id, m.away_team_id];
  const everyone = S.nt.map(x => S.byId[x.member_id]).filter(Boolean);
  sheet(`<h2>Players & subs</h2><p class="mute small">Tick everyone who plays in this match. Untick anyone who sits out the whole match.</p>
   ${tids.map(tid => { const t = S.teamById[tid]; return `<h3 style="margin-top:14px;display:flex;gap:8px;align-items:center"><span class="swatch" style="background:${esc(t.color)}"></span>${esc(t.name)}</h3>
     <div class="list">${everyone.map(p => { const on = S.mp.some(x => x.match_id === m.id && x.member_id === p.id && x.team_id === tid); const home = S.nt.find(x => x.member_id === p.id)?.team_id === tid; return (home || on) ? `<label class="switch">${esc(name(p))}<input type="checkbox" data-p="${p.id}" data-t="${tid}" ${on ? 'checked' : ''}></label>` : ''; }).join('')}
     <select class="i" data-sub="${tid}"><option value="">+ Add a sub from another team</option>${everyone.filter(p => !S.mp.some(x => x.match_id === m.id && x.member_id === p.id)).map(p => `<option value="${p.id}">${esc(name(p))}</option>`).join('')}</select></div>`; }).join('')}
   <button class="btn full" data-x style="margin-top:14px">Done</button>`, p => {
    p.querySelectorAll('[data-p]').forEach(c => c.onchange = async () => {
      if (c.checked) await run(sb.from('match_players').upsert({ match_id: m.id, member_id: c.dataset.p, team_id: c.dataset.t }));
      else await run(sb.from('match_players').delete().eq('match_id', m.id).eq('member_id', c.dataset.p));
      await loadNight(S.night.id);
    });
    p.querySelectorAll('[data-sub]').forEach(s => s.onchange = async () => { if (!s.value) return; await run(sb.from('match_players').upsert({ match_id: m.id, member_id: s.value, team_id: s.dataset.sub }), 'Sub added'); await loadNight(S.night.id); playersSheet(m); });
  });
}
function editResultSheet(m) {
  const gl = S.goals.filter(g => g.match_id === m.id);
  sheet(`<h2>Match ${m.seq}</h2><p class="mute small">${esc(S.teamById[m.home_team_id]?.name)} ${scoreOf(m, m.home_team_id)} – ${scoreOf(m, m.away_team_id)} ${esc(S.teamById[m.away_team_id]?.name)}</p>
    <div class="list" style="margin-top:10px">${gl.map(g => `<div class="li"><span class="swatch" style="background:${esc(S.teamById[g.team_id]?.color)}"></span><span class="grow">${g.own_goal ? 'OG · ' : ''}${esc(g.scorer_id ? name(S.byId[g.scorer_id]) : 'Unknown')}</span><button class="link" data-g="${g.id}">Edit</button></div>`).join('') || '<p class="mute">No goals.</p>'}</div>
    <div class="grid2" style="margin-top:12px"><button class="btn ghost" data-add="${m.home_team_id}">+ ${esc(S.teamById[m.home_team_id]?.name)} goal</button><button class="btn ghost" data-add="${m.away_team_id}">+ ${esc(S.teamById[m.away_team_id]?.name)} goal</button></div>
    <button class="btn danger full" style="margin-top:12px" id="delm">Delete this match</button>`, p => {
    p.querySelectorAll('[data-g]').forEach(b => b.onclick = () => scorerSheet(S.goals.find(g => g.id === b.dataset.g)));
    p.querySelectorAll('[data-add]').forEach(b => b.onclick = async () => { const g = await run(sb.from('goals').insert({ match_id: m.id, team_id: b.dataset.add, clock_ms: m.duration_s * 1000 }).select().single()); await loadNight(S.night.id); scorerSheet(g); });
    p.querySelector('#delm').onclick = async () => { const ok = await ask('Type DELETE to remove this match and its goals'); if (ok !== 'DELETE') return; await run(sb.from('matches').delete().eq('id', m.id), 'Match deleted'); await loadNight(S.night.id); render(); };
  });
}
async function endNight() {
  const ok = await ask('End the night? Type END to confirm', 'END'); if (ok?.toUpperCase() !== 'END') return;
  for (const m of S.matches.filter(x => x.status !== 'finished')) await sb.from('matches').update({ status: 'finished', elapsed_ms: Math.round(Math.min(elapsedMs(m), m.duration_s * 1000)), run_started_at: null, ended_at: new Date().toISOString() }).eq('id', m.id);
  await run(sb.from('nights').update({ status: 'complete' }).eq('id', S.night.id), 'Night complete 🍻');
  await loadNight(S.night.id); location.hash = '#home'; render(); finesSheet();
}

// ---------- fines meeting ----------
function finesSheet() {
  const n = S.night; const played = [...new Set(S.nt.map(x => x.member_id))].map(id => S.byId[id]).filter(Boolean).sort((a, b) => name(a).localeCompare(name(b)));
  const absent = S.members.filter(m => m.active && !m.is_guest && !played.includes(m));
  const goals = S.goals.filter(g => !g.own_goal && g.scorer_id);
  const sel = (k) => { const a = S.awards.find(x => x.award === k); return `<label class="f">${AWARDS[k]}
    ${k === 'gotn' ? `<select class="i" data-award="gotn"><option value="">Pick a goal</option>${goals.map(g => { const m = S.matches.find(x => x.id === g.match_id); return `<option value="${g.id}" ${a?.goal_id === g.id ? 'selected' : ''}>${esc(name(S.byId[g.scorer_id]))} · Match ${m?.seq} · ${mmss(g.clock_ms)}</option>`; }).join('')}</select>`
    : `<select class="i" data-award="${k}"><option value="">Pick a player</option><optgroup label="Played">${played.map(p => `<option value="${p.id}" ${a?.member_id === p.id ? 'selected' : ''}>${esc(name(p))}</option>`).join('')}</optgroup>${k === 'dod' ? `<optgroup label="In absentia">${absent.map(p => `<option value="${p.id}" ${a?.member_id === p.id ? 'selected' : ''}>${esc(name(p))}</option>`).join('')}</optgroup>` : ''}</select>`}</label>`; };
  sheet(`<div class="row" style="gap:12px">${crest(48)}<div><div class="eyebrow">${esc(dayLabel(n.night_date))}</div><h2>The fines meeting</h2></div></div>
    <p class="mute small">Take the vote around the table. The table has the final say.</p>
    <div class="form" style="margin-top:12px">${Object.keys(AWARDS).map(sel).join('')}
    <h3>Down-downs 🍺</h3><p class="mute small">Each one is a beer to down, and R${S.settings.beer_price || 20} on the player’s tab.</p>
    <div class="list" id="ddl">${S.dds.map(d => `<div class="li"><span class="grow"><b>${esc(name(S.byId[d.member_id]))}</b> <span class="mute small">${esc(d.reason || '')}</span></span>
      <label class="switch" style="min-height:0;gap:6px;font-size:13px">Downed<input type="checkbox" data-downed="${d.id}" ${d.downed ? 'checked' : ''}></label><button class="link" data-deldd="${d.id}">✕</button></div>`).join('') || '<p class="mute small">None yet.</p>'}</div>
    <div class="grid2"><select class="i" id="ddp"><option value="">Who?</option>${[...played, ...absent].map(p => `<option value="${p.id}">${esc(name(p))}</option>`).join('')}</select><input class="i" id="ddr" placeholder="Reason (late, shinpads…)"></div>
    <button class="btn ghost" id="adddd">+ Add down-down</button>
    <button class="btn huge" id="done">Done for the night ✓</button></div>`, p => {
    p.querySelectorAll('[data-award]').forEach(s => s.onchange = async () => {
      const k = s.dataset.award; if (!s.value) { await sb.from('awards').delete().eq('night_id', n.id).eq('award', k); return; }
      const row = k === 'gotn' ? { night_id: n.id, award: k, goal_id: s.value, member_id: S.goals.find(g => g.id === s.value)?.scorer_id } : { night_id: n.id, award: k, member_id: s.value };
      await run(sb.from('awards').upsert(row), 'Saved'); await loadNight(n.id);
    });
    p.querySelector('#adddd').onclick = async () => { const mid = p.querySelector('#ddp').value; if (!mid) return toast('Pick a player'); await run(sb.from('down_downs').insert({ night_id: n.id, member_id: mid, reason: p.querySelector('#ddr').value.trim() || null, created_by: S.me.id }), 'Down-down! 🍺'); await loadNight(n.id); finesSheet(); };
    p.querySelectorAll('[data-downed]').forEach(c => c.onchange = () => run(sb.from('down_downs').update({ downed: c.checked }).eq('id', c.dataset.downed)));
    p.querySelectorAll('[data-deldd]').forEach(b => b.onclick = async () => { await run(sb.from('down_downs').delete().eq('id', b.dataset.deldd)); await loadNight(n.id); finesSheet(); });
    p.querySelector('#done').onclick = async () => {
      await run(sb.from('nights').update({ fines_done: true }).eq('id', n.id));
      const potn = S.awards.find(a => a.award === 'potn');
      if (potn && isOwner()) { const next = (await sb.rpc('current_night')).data; if (next && next !== n.id) await sb.from('nights').update({ cappie_id: potn.member_id }).eq('id', next).is('cappie_id', null); }
      await loadNight(n.id); closeSheet(); render(); toast('Done. Drinks prompt is on everyone’s Home.');
    };
  });
}
function shareRecap() {
  const fin = S.matches.filter(m => m.status === 'finished');
  const scorers = {}; S.goals.filter(g => fin.some(m => m.id === g.match_id) && g.scorer_id && !g.own_goal).forEach(g => scorers[g.scorer_id] = (scorers[g.scorer_id] || 0) + 1);
  const top = Object.entries(scorers).sort((a, b) => b[1] - a[1])[0];
  const txt = `⚽ Ranger Road FC · ${dayLabel(S.night.night_date)}\n\n` + fin.map(m => `${S.teamById[m.home_team_id]?.name} ${scoreOf(m, m.home_team_id)}–${scoreOf(m, m.away_team_id)} ${S.teamById[m.away_team_id]?.name}`).join('\n')
    + (top ? `\n\n🥇 Top scorer: ${name(S.byId[top[0]])} (${top[1]})` : '')
    + (S.awards.length ? '\n\n' + Object.keys(AWARDS).map(k => { const a = S.awards.find(x => x.award === k); return a ? `${AWARDS[k]}: ${name(S.byId[a.member_id])}` : ''; }).filter(Boolean).join('\n') : '')
    + (S.dds.length ? `\n\n🍺 Down-downs: ${S.dds.map(d => name(S.byId[d.member_id])).join(', ')}` : '') + `\n\n${origin}`;
  window.open(wa(txt), '_blank');
}

// ---------- STATS ----------
async function loadStats() {
  if (S.stats && Date.now() - S.stats.t < 60000) return S.stats;
  const [pm, aw, dd, nights, mp] = await Promise.all([
    sb.from('player_matches').select('*'), sb.from('awards').select('*'), sb.from('down_downs').select('member_id,downed,night_id'),
    sb.from('nights').select('id,night_date,status').order('night_date'), sb.from('match_players').select('match_id,member_id,team_id'),
  ]);
  S.stats = { t: Date.now(), pm: pm.data || [], aw: aw.data || [], dd: dd.data || [], nights: nights.data || [], mp: mp.data || [] };
  return S.stats;
}
function aggregate(st, filter) {
  const rows = {};
  const pm = st.pm.filter(filter);
  pm.forEach(r => {
    const a = rows[r.member_id] ||= { id: r.member_id, p: 0, w: 0, d: 0, l: 0, g: 0, og: 0, gf: 0, ga: 0, nights: new Set(), matches: [] };
    a.p++; a.g += r.goals; a.og += r.own_goals; a.gf += r.gf; a.ga += r.ga; a.nights.add(r.night_id); a.matches.push(r);
    if (r.gf > r.ga) a.w++; else if (r.gf === r.ga) a.d++; else a.l++;
  });
  return Object.values(rows).map(a => ({ ...a, n: a.nights.size, wr: a.p ? a.w / a.p : 0, gpm: a.p ? a.g / a.p : 0, gd: a.gf - a.ga }));
}
async function statsTab(el) {
  el.innerHTML = `<div style="margin-top:6px"><div class="eyebrow">THE BRAGGING RIGHTS</div><h1>Let the numbers talk.</h1></div><div class="card">Loading stats…</div>`;
  const st = await loadStats();
  const period = S.statPeriod || 'year', sort = S.statSort || 'w';
  const y = new Date().getFullYear(), mth = new Date().toISOString().slice(0, 7);
  const filter = period === 'all' ? () => true : period === 'year' ? r => r.night_date.startsWith(String(y)) : period === 'month' ? r => r.night_date.startsWith(mth) : r => r.night_id === period;
  const rows = aggregate(st, filter).filter(r => S.byId[r.id]);
  const key = { w: r => r.w, g: r => r.g, gd: r => r.gd, wr: r => r.p >= 3 ? r.wr : -1, gpm: r => r.p >= 3 ? r.gpm : -1, n: r => r.n }[sort];
  rows.sort((a, b) => key(b) - key(a) || b.w - a.w);
  const nightIds = new Set(st.pm.filter(filter).map(r => r.night_id));
  const aw = st.aw.filter(a => period === 'all' || nightIds.has(a.night_id) || (period !== 'year' && period !== 'month' && a.night_id === period));
  const awardCount = k => { const c = {}; aw.filter(a => a.award === k && a.member_id).forEach(a => c[a.member_id] = (c[a.member_id] || 0) + 1); return Object.entries(c).sort((a, b) => b[1] - a[1])[0]; };
  const topG = [...rows].sort((a, b) => b.g - a.g)[0], topW = [...rows].sort((a, b) => b.w - a.w)[0];
  const playedNights = st.nights.filter(n => st.pm.some(r => r.night_id === n.id)).reverse();
  el.innerHTML = `<div class="row between" style="margin-top:6px"><div><div class="eyebrow">THE BRAGGING RIGHTS</div><h1>Let the numbers talk.</h1></div></div>
   <div class="row"><select class="i" id="per"><option value="year">This year</option><option value="month">This month</option><option value="all">All time</option>${playedNights.map(n => `<option value="${n.id}">${esc(shortDay(n.night_date))}</option>`).join('')}</select></div>
   <div class="grid2">${[['GOLDEN BOOT', topG, topG?.g], ['MOST WINS', topW, topW?.w]].map(([l, r, v]) => `<div class="card"><div class="eyebrow">${l}</div><div class="big" style="font-size:44px">${v ?? 0}</div><div class="row">${r ? avatar(S.byId[r.id], 'sm') + esc(name(S.byId[r.id])) : '—'}</div></div>`).join('')}</div>
   <section class="card"><div class="row between"><h2>Player standings</h2><select class="i" style="width:auto" id="sort">${[['w', 'Most wins'], ['g', 'Most goals'], ['gd', 'Goal difference'], ['wr', 'Win %'], ['gpm', 'Goals per match'], ['n', 'Nights attended']].map(([k, l]) => `<option value="${k}" ${sort === k ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
   <div class="scroll"><table class="t"><tr><th>#</th><th>Player</th><th class="n">P</th><th class="n">W</th><th class="n">G</th><th class="n">GD</th><th class="n">Win%</th></tr>
   ${rows.map((r, i) => `<tr data-p="${r.id}" style="cursor:pointer"><td>${i + 1}</td><td><span class="row" style="gap:8px">${avatar(S.byId[r.id], 'sm')}${esc(name(S.byId[r.id]))}${r.id === S.me.id ? ' <span class="pill" style="padding:0 6px">You</span>' : ''}</span></td><td class="n">${r.p}</td><td class="n">${r.w}</td><td class="n">${r.g}</td><td class="n">${r.gd > 0 ? '+' : ''}${r.gd}</td><td class="n">${Math.round(r.wr * 100)}%</td></tr>`).join('') || '<tr><td colspan="7" class="mute">No completed matches in this period.</td></tr>'}</table></div>
   <p class="small mute">Only completed matches count. Tap a player for their full record.</p></section>
   <section class="card"><h2>The honours board</h2><div class="list" style="margin-top:8px">${Object.keys(AWARDS).map(k => { const t = awardCount(k); return `<div class="li"><span class="grow mute">${AWARDS[k]}</span><b>${t ? esc(name(S.byId[t[0]])) + ' · ' + t[1] : '—'}</b></div>`; }).join('')}
   <div class="li"><span class="grow mute">Most down-downs</span><b>${(() => { const c = {}; st.dd.forEach(d => c[d.member_id] = (c[d.member_id] || 0) + 1); const t = Object.entries(c).sort((a, b) => b[1] - a[1])[0]; return t ? esc(name(S.byId[t[0]])) + ' · ' + t[1] : '—'; })()}</b></div></div></section>`;
  const per = el.querySelector('#per'); per.value = period;
  per.onchange = () => { S.statPeriod = per.value; statsTab(el); };
  el.querySelector('#sort').onchange = e => { S.statSort = e.target.value; statsTab(el); };
  el.querySelectorAll('[data-p]').forEach(r => r.onclick = () => playerSheet(r.dataset.p));
}
function badgesFor(id, st) {
  const mine = st.pm.filter(r => r.member_id === id).sort((a, b) => a.night_date.localeCompare(b.night_date));
  const b = [];
  if (mine.some(r => r.goals > 0)) b.push('First Goal');
  if (mine.some(r => r.goals >= 3)) b.push('Hat-trick Hero');
  if (mine.some(r => r.ga === 0 && r.gf > 0)) b.push('Brick Wall');
  let run = 0, best = 0; mine.forEach(r => { run = r.gf > r.ga ? run + 1 : 0; best = Math.max(best, run); }); if (best >= 3) b.push('On Fire');
  const played = st.nights.filter(n => st.pm.some(r => r.night_id === n.id)); let s = 0, bs = 0; played.forEach(n => { s = mine.some(r => r.night_id === n.id) ? s + 1 : 0; bs = Math.max(bs, s); }); if (bs >= 10) b.push('Iron Man');
  if (st.dd.filter(d => d.member_id === id).length >= 5) b.push('Beer Legend');
  if (st.aw.filter(a => a.member_id === id && a.award === 'dod').length >= 3) b.push('DOD Regular');
  return { list: b, streak: run };
}
async function playerSheet(id) {
  const st = await loadStats(); const m = S.byId[id];
  const all = aggregate(st, r => r.member_id === id)[0] || { p: 0, w: 0, d: 0, l: 0, g: 0, og: 0, gf: 0, ga: 0, n: 0, wr: 0, gpm: 0, gd: 0, matches: [] };
  const totalNights = st.nights.filter(n => st.pm.some(r => r.night_id === n.id)).length || 1;
  const fin = Math.min(99, Math.round(40 + all.gpm * 30)), win = Math.round(40 + all.wr * 59), att = Math.round(40 + (all.n / totalNights) * 59), def = Math.min(99, Math.round(99 - (all.p ? all.ga / all.p : 3) * 12));
  const ovr = all.p ? Math.round((fin + win + att + def) / 4) : '–';
  // teammates
  const mates = {}, foes = {};
  const myMatches = st.mp.filter(x => x.member_id === id);
  myMatches.forEach(x => { const res = st.pm.find(r => r.match_id === x.match_id && r.member_id === id); if (!res) return;
    st.mp.filter(y => y.match_id === x.match_id && y.member_id !== id).forEach(y => {
      if (y.team_id === x.team_id) { const t = mates[y.member_id] ||= { p: 0, w: 0 }; t.p++; if (res.gf > res.ga) t.w++; }
      else { const t = foes[y.member_id] ||= { p: 0, l: 0 }; t.p++; if (res.gf < res.ga) t.l++; } }); });
  const best = Object.entries(mates).filter(([, v]) => v.p >= 3).sort((a, b) => b[1].w / b[1].p - a[1].w / a[1].p)[0];
  const nem = Object.entries(foes).filter(([, v]) => v.p >= 3).sort((a, b) => b[1].l / b[1].p - a[1].l / a[1].p)[0];
  const byNight = {}; all.matches.forEach(r => { const x = byNight[r.night_id] ||= { d: r.night_date, p: 0, w: 0, dr: 0, l: 0, g: 0 }; x.p++; x.g += r.goals; if (r.gf > r.ga) x.w++; else if (r.gf === r.ga) x.dr++; else x.l++; });
  const nightsList = Object.values(byNight).sort((a, b) => b.d.localeCompare(a.d));
  const form = nightsList.slice(0, 5).reverse();
  const awards = Object.keys(AWARDS).map(k => [AWARDS[k], st.aw.filter(a => a.member_id === id && a.award === k).length]);
  const dds = st.dd.filter(d => d.member_id === id); const bd = badgesFor(id, st);
  sheet(`<div class="pcard" style="margin-top:8px">${m.photo_url ? avatar(m, 'lg') : `<div><div class="ovr">${ovr}</div><div style="font-weight:900">OVR</div></div>`}
     <div><h2 style="color:#fff">${esc(name(m))}${bd.streak >= 2 ? ' 🔥' : ''}</h2>${m.photo_url ? `<div style="font-weight:900;font-size:22px">${ovr} OVR</div>` : ''}
     <div class="attrs"><span>${fin} FIN</span><span>${win} WIN</span><span>${att} ATT</span><span>${def} DEF</span></div></div></div>
     ${bd.list.length ? `<div class="badges" style="margin-top:12px">${bd.list.map(x => `<span class="badge">${esc(x)}</span>`).join('')}</div>` : ''}
     <div class="statgrid" style="margin-top:12px">${[['Played', all.p], ['Wins', all.w], ['Draws', all.d], ['Losses', all.l], ['Win %', Math.round(all.wr * 100) + '%'], ['Goals', all.g], ['Goals/match', all.gpm.toFixed(2)], ['Own goals', all.og], ['Goal diff', (all.gd > 0 ? '+' : '') + all.gd], ['Nights', all.n], ['Down-downs', dds.length], ['Downed', dds.filter(d => d.downed).length]].map(([l, v]) => `<div class="stat"><b>${v}</b><span>${l}</span></div>`).join('')}</div>
     <h3 style="margin-top:16px">Form (last 5 nights)</h3><div class="form5" style="margin-top:6px">${form.map(x => { const c = x.w > x.l ? ['W', '#16a34a'] : x.l > x.w ? ['L', '#dc2626'] : ['D', '#64748b']; return `<span style="background:${c[1]}" title="${esc(shortDay(x.d))}">${c[0]}</span>`; }).join('') || '<span class="mute small" style="width:auto;color:var(--mute)">No nights yet</span>'}</div>
     <div class="list" style="margin-top:12px">
     <div class="li"><span class="grow mute">Best teammate</span><b>${best ? `${esc(name(S.byId[best[0]]))} (${Math.round(best[1].w / best[1].p * 100)}% wins)` : '—'}</b></div>
     <div class="li"><span class="grow mute">Nemesis</span><b>${nem ? `${esc(name(S.byId[nem[0]]))} (${Math.round(nem[1].l / nem[1].p * 100)}% losses)` : '—'}</b></div>
     ${awards.map(([l, c]) => `<div class="li"><span class="grow mute">${l}</span><b>${c}</b></div>`).join('')}</div>
     <h3 style="margin-top:16px">Night by night</h3>
     <div class="list">${nightsList.map(x => `<div class="li"><span class="grow">${esc(shortDay(x.d))}</span><span class="small mute">${x.p}P ${x.w}W ${x.dr}D ${x.l}L</span><b>${x.g} ⚽</b></div>`).join('') || '<p class="mute">No completed matches yet.</p>'}</div>`);
}

// ---------- CHAT ----------
async function loadChat() {
  const { data } = await sb.from('chat_messages').select('*').order('created_at', { ascending: false }).limit(150);
  S.chat = (data || []).reverse();
  const ids = S.chat.map(m => m.id);
  const [r, p] = await Promise.all([sb.from('reactions').select('*').in('message_id', ids.length ? ids : ['00000000-0000-0000-0000-000000000000']), sb.from('polls').select('*').in('message_id', ids.length ? ids : ['00000000-0000-0000-0000-000000000000'])]);
  S.reacts = r.data || []; S.polls = p.data || [];
  const pids = S.polls.map(x => x.id);
  S.votes = pids.length ? ((await sb.from('poll_votes').select('*').in('poll_id', pids)).data || []) : [];
}
async function chatTab(el) {
  if (!S.chatLoaded) { el.innerHTML = '<div class="card">Loading chat…</div>'; await loadChat(); S.chatLoaded = true; }
  const t = d => fmtDate(d, { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false });
  const pinned = S.chat.filter(m => m.pinned);
  el.innerHTML = `<div style="margin-top:6px"><div class="eyebrow">THE GROUP CHAT</div><h1>The usual suspects.</h1></div>
    ${pinned.map(m => `<div class="ann">📌 <b>${esc(m.body)}</b></div>`).join('')}
    <div class="msgs">${S.chat.map(m => {
      if (m.kind === 'system') return `<div class="sys">${esc(m.body)}</div>`;
      const who = S.byId[m.member_id]; const reply = m.reply_to && S.chat.find(x => x.id === m.reply_to);
      const rs = REACTS.map(e => [e, S.reacts.filter(r => r.message_id === m.id && r.emoji === e)]).filter(([, a]) => a.length);
      const poll = m.kind === 'poll' && S.polls.find(p => p.message_id === m.id);
      let pollHtml = '';
      if (poll) { const vs = S.votes.filter(v => v.poll_id === poll.id); const mine = vs.find(v => v.member_id === S.me.id);
        pollHtml = `<div class="poll">${poll.options.map((o, i) => { const c = vs.filter(v => v.option_idx === i).length; const pc = vs.length ? c / vs.length * 100 : 0; return `<button class="opt" data-vote="${poll.id}" data-i="${i}"><i style="width:${pc}%"></i><span>${mine?.option_idx === i ? '✓ ' : ''}${esc(o)} · ${c}</span></button>`; }).join('')}<p class="small mute">${vs.length} vote${vs.length === 1 ? '' : 's'}</p></div>`; }
      return `<div class="msg">${avatar(who, 'sm')}<div class="${m.kind === 'announcement' ? 'ann' : 'bubble'}" data-msg="${m.id}"><div class="who">${esc(name(who))}<time>${t(m.created_at)}</time>${m.kind === 'announcement' ? '<span class="pill">Announcement</span>' : ''}</div>
        ${reply ? `<blockquote><b>${esc(name(S.byId[reply.member_id]))}</b> ${esc(reply.body.slice(0, 120))}</blockquote>` : ''}<div style="white-space:pre-wrap">${esc(m.body)}</div>${pollHtml}
        ${rs.length ? `<div class="react">${rs.map(([e, a]) => `<button data-react="${m.id}" data-e="${e}">${e} ${a.length}</button>`).join('')}</div>` : ''}</div></div>`; }).join('') || '<p class="mute">No messages yet.</p>'}</div>
    <div class="composer">${isOwner() ? '<button class="iconbtn" data-act="ownerpost" aria-label="Poll or announcement">+</button>' : ''}<input class="i" id="say" placeholder="${S.replyTo ? 'Reply…' : 'Message the crew…'}"><button class="btn" id="send">Send</button></div>`;
  const say = el.querySelector('#say');
  const send = async () => { const body = say.value.trim(); if (!body) return; say.value = ''; await run(sb.from('chat_messages').insert({ member_id: S.me.id, body, reply_to: S.replyTo || null })); S.replyTo = null; await loadChat(); render(); };
  el.querySelector('#send').onclick = send; say.onkeydown = e => { if (e.key === 'Enter') send(); };
  el.querySelectorAll('[data-msg]').forEach(b => b.onclick = e => { if (e.target.closest('button')) return; msgSheet(S.chat.find(m => m.id === b.dataset.msg)); });
  el.querySelectorAll('[data-react]').forEach(b => b.onclick = () => toggleReact(b.dataset.react, b.dataset.e));
  el.querySelectorAll('[data-vote]').forEach(b => b.onclick = async () => { await run(sb.from('poll_votes').upsert({ poll_id: b.dataset.vote, member_id: S.me.id, option_idx: +b.dataset.i })); await loadChat(); render(); });
  el.querySelector('[data-act=ownerpost]')?.addEventListener('click', ownerPostSheet);
  window.scrollTo(0, document.body.scrollHeight);
}
async function toggleReact(mid, e) {
  const has = S.reacts.some(r => r.message_id === mid && r.member_id === S.me.id && r.emoji === e);
  if (has) await sb.from('reactions').delete().match({ message_id: mid, member_id: S.me.id, emoji: e }); else await sb.from('reactions').insert({ message_id: mid, member_id: S.me.id, emoji: e });
  await loadChat(); render();
}
function msgSheet(m) {
  const mine = m.member_id === S.me.id;
  sheet(`<h2>Message</h2><p class="mute small">${esc(m.body.slice(0, 140))}</p><div class="chips" style="margin:14px 0">${REACTS.map(e => `<button class="chip" style="font-size:22px" data-e="${e}">${e}</button>`).join('')}</div>
   <div class="form"><button class="btn ghost" id="reply">Reply</button>${isOwner() ? `<button class="btn ghost" id="pin">${m.pinned ? 'Unpin' : 'Pin to top'}</button>` : ''}${mine || isOwner() ? '<button class="btn danger" id="del">Delete</button>' : ''}</div>`, p => {
    p.querySelectorAll('[data-e]').forEach(b => b.onclick = () => { closeSheet(); toggleReact(m.id, b.dataset.e); });
    p.querySelector('#reply').onclick = () => { S.replyTo = m.id; closeSheet(); render(); document.getElementById('say')?.focus(); };
    p.querySelector('#pin')?.addEventListener('click', async () => { await run(sb.from('chat_messages').update({ pinned: !m.pinned }).eq('id', m.id)); closeSheet(); await loadChat(); render(); });
    p.querySelector('#del')?.addEventListener('click', async () => { await run(sb.from('chat_messages').delete().eq('id', m.id)); closeSheet(); await loadChat(); render(); });
  });
}
function ownerPostSheet() {
  sheet(`<h2>Post to the squad</h2><div class="form" style="margin-top:12px">
   <h3>Announcement</h3><textarea class="i" id="ann" rows="3" placeholder="Pinned to the top of Home and sent to everyone"></textarea><button class="btn" id="postann">Post announcement</button>
   <h3>Poll</h3><input class="i" id="q" placeholder="Question"><textarea class="i" id="opts" rows="4" placeholder="One option per line"></textarea><button class="btn" id="postpoll">Post poll</button></div>`, p => {
    p.querySelector('#postann').onclick = async () => { const body = p.querySelector('#ann').value.trim(); if (!body) return;
      await sb.from('chat_messages').update({ pinned: false }).eq('kind', 'announcement').eq('pinned', true);
      await run(sb.from('chat_messages').insert({ member_id: S.me.id, kind: 'announcement', body, pinned: true }));
      await sb.from('notices').insert({ kind: 'announcement', title: 'Announcement from ' + name(S.me), body });
      closeSheet(); await loadChat(); await loadAnnouncement(); render(); toast('Announcement posted'); };
    p.querySelector('#postpoll').onclick = async () => { const q = p.querySelector('#q').value.trim(); const opts = p.querySelector('#opts').value.split('\n').map(s => s.trim()).filter(Boolean); if (!q || opts.length < 2) return toast('Add a question and at least two options');
      const msg = await run(sb.from('chat_messages').insert({ member_id: S.me.id, kind: 'poll', body: q }).select().single()); await run(sb.from('polls').insert({ message_id: msg.id, question: q, options: opts }));
      closeSheet(); await loadChat(); render(); toast('Poll posted'); };
  });
}
async function loadAnnouncement() { const { data } = await sb.from('chat_messages').select('*').eq('kind', 'announcement').eq('pinned', true).order('created_at', { ascending: false }).limit(1).maybeSingle(); S.announcement = data; }

// ---------- MORE ----------
async function moreTab(el) {
  const { data: bal } = await sb.from('balances').select('*').eq('member_id', S.me.id).maybeSingle();
  el.innerHTML = `<div style="margin-top:6px"><div class="eyebrow">CLUB HOUSE</div><h1>More</h1></div>
   <section class="card"><div class="row between"><div><div class="eyebrow">YOUR TAB</div><div class="big" style="font-size:40px;color:${(bal?.balance || 0) > 0 ? 'var(--bad)' : 'var(--good)'}">${R(Math.abs(bal?.balance || 0))}</div><p class="mute small">${(bal?.balance || 0) > 0 ? 'owed' : (bal?.balance || 0) < 0 ? 'in credit' : 'all square'}${bal?.pending ? ` · ${R(bal.pending)} waiting for Gus to confirm` : ''}</p></div><button class="btn" data-act="pay">Log a payment</button></div>
    <button class="link" data-act="ledger">See my statement</button></section>
   <section class="card"><div class="list">
    <button class="li" data-act="profile" style="width:100%;text-align:left">${avatar(S.me, 'sm')}<span class="grow"><b>My profile</b><br><span class="small mute">Name, nickname, photo, birthday</span></span>›</button>
    <button class="li" data-act="mystats" style="width:100%;text-align:left"><span class="grow"><b>My stats & player card</b></span>›</button>
    ${isTreasurer() ? '<button class="li" data-act="treasury" style="width:100%;text-align:left"><span class="grow"><b>Club money</b><br><span class="small mute">Confirm payments, balances, levies, nudges</span></span>›</button>' : ''}
    ${isOwner() ? '<button class="li" data-act="members" style="width:100%;text-align:left"><span class="grow"><b>Members</b><br><span class="small mute">Names, roles, reset links, invite</span></span>›</button><button class="li" data-act="settings" style="width:100%;text-align:left"><span class="grow"><b>Club settings & teams</b><br><span class="small mute">Kick-off, cutoff, match length, subs, bib colours</span></span>›</button><button class="li" data-act="sounds" style="width:100%;text-align:left"><span class="grow"><b>Club sounds 🔊</b><br><span class="small mute">Crowd cheer, LADUMA shouts, whistle</span></span>›</button><button class="li" data-act="gussie" style="width:100%;text-align:left"><span class="grow"><b>Gussie gallery 🍻</b><br><span class="small mute">Photos and clips for Gussie-mode goals</span></span>›</button>' : ''}
    <button class="li" data-act="install" style="width:100%;text-align:left"><span class="grow"><b>Put the app on your home screen</b></span>›</button>
    <button class="li" data-act="signout" style="width:100%;text-align:left"><span class="grow"><b>Sign out</b></span></button></div></section>
   ${sponsorsHtml()}`;
  const act = { pay: paySheet, ledger: ledgerSheet, profile: profileSheet, mystats: () => playerSheet(S.me.id), treasury: treasurySheet, members: membersSheet, settings: settingsSheet, gussie: gussieSheet, sounds: soundsSheet, install: installSheet, signout: async () => { await sb.auth.signOut(); location.href = origin; } };
  el.querySelectorAll('[data-act]').forEach(b => b.onclick = () => act[b.dataset.act]());
}
function paySheet() {
  sheet(`<h2>Log a payment</h2><p class="mute small">Pay by EFT as usual, then log it here so Gus can match it to you.</p><div class="form" style="margin-top:12px">
    <label class="f">Amount (R)<input class="i" id="amt" type="number" inputmode="decimal" value="${S.settings.subs_monthly || 150}"></label>
    <label class="f">Paid on<input class="i" id="dt" type="date" value="${new Date().toLocaleDateString('en-CA', { timeZone: TZ })}"></label>
    <label class="f">For<input class="i" id="note" placeholder="e.g. December subs and bar"></label>
    <label class="f">Proof of payment (optional)<input class="i" id="pop" type="file" accept="image/*,application/pdf"></label>
    <button class="btn huge" id="go">Log payment</button></div>`, p => {
    p.querySelector('#go').onclick = async () => {
      const amt = +p.querySelector('#amt').value; if (!(amt > 0)) return toast('Enter an amount');
      let path = null; const f = p.querySelector('#pop').files[0];
      if (f) { path = `${S.session.user.id}/${Date.now()}-${f.name.replace(/[^\w.]/g, '')}`; await run(sb.storage.from('proofs').upload(path, f)); }
      await run(sb.from('ledger').insert({ member_id: S.me.id, kind: 'payment', amount: -amt, status: 'pending', description: `Payment ${p.querySelector('#dt').value}${p.querySelector('#note').value ? ' · ' + p.querySelector('#note').value : ''}`, proof_path: path, created_by: S.me.id }), 'Logged. Gus will confirm it.');
      closeSheet(); render();
    };
  });
}
async function ledgerSheet(mid = S.me.id) {
  const { data } = await sb.from('ledger').select('*').eq('member_id', mid).order('created_at', { ascending: false }).limit(200);
  const m = S.byId[mid];
  sheet(`<h2>${mid === S.me.id ? 'My statement' : esc(name(m)) + '’s statement'}</h2><div class="list" style="margin-top:10px">${(data || []).map(l => `<div class="li"><span class="grow">${esc(l.description || l.kind)}<br><span class="small mute">${fmtDate(l.created_at, { day: '2-digit', month: 'short', year: 'numeric' })}${l.status !== 'confirmed' ? ' · ' + l.status : ''}</span></span><b class="${l.amount < 0 ? 'status-in' : ''}">${l.amount < 0 ? '−' : ''}${R(Math.abs(l.amount))}</b></div>`).join('') || '<p class="mute">Nothing yet.</p>'}</div>`);
}
async function treasurySheet() {
  const [{ data: bals }, { data: pend }] = await Promise.all([sb.from('balances').select('*'), sb.from('ledger').select('*').eq('status', 'pending').order('created_at')]);
  const rows = (bals || []).map(b => ({ ...b, m: S.byId[b.member_id] })).filter(b => b.m && b.m.active && !b.m.is_guest).sort((a, b) => b.balance - a.balance);
  const owed = rows.reduce((s, r) => s + Math.max(0, r.balance), 0);
  sheet(`<h2>Club money</h2><div class="statgrid" style="margin-top:10px"><div class="stat"><b>${R(owed)}</b><span>Owed to the club</span></div><div class="stat"><b>${rows.filter(r => r.balance <= 0).length}/${rows.length}</b><span>Up to date</span></div><div class="stat"><b>${(pend || []).length}</b><span>To confirm</span></div></div>
   <h3 style="margin-top:16px">Waiting for confirmation</h3><div class="list">${(pend || []).map(l => `<div class="li"><span class="grow"><b>${esc(name(S.byId[l.member_id]))}</b> ${R(-l.amount)}<br><span class="small mute">${esc(l.description || '')}</span>${l.proof_path ? ` <button class="link small" data-proof="${esc(l.proof_path)}">View proof</button>` : ''}</span><button class="chip on" data-ok="${l.id}">Confirm</button><button class="chip" data-no="${l.id}">Reject</button></div>`).join('') || '<p class="mute small">All caught up.</p>'}</div>
   <h3 style="margin-top:16px">Balances</h3><div class="list">${rows.map(r => `<div class="li"><span class="grow" data-led="${r.member_id}" style="cursor:pointer">${esc(name(r.m))}</span><b class="${r.balance > 0 ? 'status-out' : 'status-in'}">${r.balance > 0 ? R(r.balance) + ' owed' : r.balance < 0 ? R(-r.balance) + ' credit' : 'Square'}</b>
     ${r.balance > 0 ? `<a class="chip" target="_blank" rel="noopener" href="${esc(wa(`Howzit ${name(r.m)}, friendly nudge from Ranger Road FC: your tab is ${R(r.balance)} (subs and bar). Log it in the app once you’ve paid. Shot! ${origin}`, r.m.phone))}">Nudge</a>` : ''}</div>`).join('')}</div>
   <h3 style="margin-top:16px">Add a charge</h3><div class="form"><div class="grid2"><input class="i" id="lamt" type="number" placeholder="Amount (R)"><input class="i" id="ldesc" placeholder="e.g. Ball levy"></div>
   <select class="i" id="lwho"><option value="all">Everyone (active members)</option>${rows.map(r => `<option value="${r.member_id}">${esc(name(r.m))}</option>`).join('')}</select>
   <div class="grid2"><button class="btn" id="charge">Add charge</button><button class="btn ghost" id="credit">Add as payment</button></div>
   <button class="btn ghost" id="subsnow">Charge this month’s subs now</button></div>`, p => {
    p.querySelectorAll('[data-ok]').forEach(b => b.onclick = async () => { await run(sb.from('ledger').update({ status: 'confirmed', confirmed_by: S.me.id }).eq('id', b.dataset.ok), 'Confirmed'); treasurySheet(); });
    p.querySelectorAll('[data-no]').forEach(b => b.onclick = async () => { await run(sb.from('ledger').update({ status: 'rejected', confirmed_by: S.me.id }).eq('id', b.dataset.no), 'Rejected'); treasurySheet(); });
    p.querySelectorAll('[data-led]').forEach(b => b.onclick = () => ledgerSheet(b.dataset.led));
    p.querySelectorAll('[data-proof]').forEach(b => b.onclick = async () => { const { data } = await sb.storage.from('proofs').createSignedUrl(b.dataset.proof, 300); if (data) window.open(data.signedUrl, '_blank'); });
    const add = async (sign) => { const a = +p.querySelector('#lamt').value; const d = p.querySelector('#ldesc').value.trim(); if (!(a > 0) || !d) return toast('Amount and description please');
      const who = p.querySelector('#lwho').value; const ids = who === 'all' ? rows.map(r => r.member_id) : [who];
      await run(sb.from('ledger').insert(ids.map(id => ({ member_id: id, kind: sign > 0 ? 'levy' : 'payment', amount: sign * a, description: d, status: 'confirmed', created_by: S.me.id, confirmed_by: S.me.id }))), 'Added'); treasurySheet(); };
    p.querySelector('#charge').onclick = () => add(1); p.querySelector('#credit').onclick = () => add(-1);
    p.querySelector('#subsnow').onclick = async () => { await run(sb.rpc('charge_subs_now'), 'Subs charged (anyone already charged this month is skipped)'); treasurySheet(); };
  });
}
function profileSheet() {
  const m = S.me;
  sheet(`<h2>Your club profile</h2><p class="mute small">Your details and preferences.</p><div class="form" style="margin-top:12px">
   <div class="row">${avatar(m, 'lg')}<label class="btn ghost">Change photo<input type="file" accept="image/*" id="photo" hidden></label></div>
   <div class="grid2"><label class="f">First name<input class="i" id="fn" value="${esc(m.first_name)}"></label><label class="f">Surname<input class="i" id="ln" value="${esc(m.last_name)}"></label></div>
   <label class="f">Nickname <span class="mute small">What the lads call you</span><input class="i" id="nick" value="${esc(m.nickname || '')}"></label>
   <div class="grid2"><label class="f">Birthday<select class="i" id="bd"><option value="">Day</option>${Array.from({ length: 31 }, (_, i) => `<option ${m.birthday_day === i + 1 ? 'selected' : ''}>${i + 1}</option>`).join('')}</select></label>
   <label class="f">&nbsp;<select class="i" id="bm"><option value="">Month</option>${['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].map((x, i) => `<option value="${i + 1}" ${m.birthday_month === i + 1 ? 'selected' : ''}>${x}</option>`).join('')}</select></label></div>
   <label class="switch">Birthday shout-out to the club<input type="checkbox" id="hb" ${m.hide_birthday ? '' : 'checked'}></label>
   <label class="f">Phone <span class="mute small">Optional, for WhatsApp reminders</span><input class="i" id="ph" type="tel" value="${esc(m.phone || '')}"></label>
   <label class="switch">Mute group chat alerts<input type="checkbox" id="mute" ${m.mute_chat ? 'checked' : ''}></label>
   <button class="btn huge" id="save">✓ Save profile</button></div>`, p => {
    p.querySelector('#photo').onchange = async e => { const f = e.target.files[0]; if (!f) return; const path = `${S.session.user.id}/avatar-${Date.now()}.${(f.name.split('.').pop() || 'jpg').toLowerCase()}`;
      await run(sb.storage.from('photos').upload(path, f, { upsert: true })); const url = sb.storage.from('photos').getPublicUrl(path).data.publicUrl;
      await run(sb.from('members').update({ photo_url: url }).eq('id', m.id), 'Photo updated'); await loadCore(); profileSheet(); render(); };
    p.querySelector('#save').onclick = async () => {
      await run(sb.from('members').update({ first_name: p.querySelector('#fn').value.trim() || m.first_name, last_name: p.querySelector('#ln').value.trim(), nickname: p.querySelector('#nick').value.trim() || null,
        birthday_day: +p.querySelector('#bd').value || null, birthday_month: +p.querySelector('#bm').value || null, hide_birthday: !p.querySelector('#hb').checked, phone: p.querySelector('#ph').value.trim() || null, mute_chat: p.querySelector('#mute').checked }).eq('id', m.id), 'Profile saved');
      await loadCore(); closeSheet(); render(); };
  });
}
function membersSheet() {
  const list = [...S.members].sort((a, b) => (a.is_guest - b.is_guest) || name(a).localeCompare(name(b)));
  sheet(`<h2>Members</h2><p class="mute small">Tap a player to edit. Players without an account can claim their profile from the invite link.</p>
   <div class="form" style="margin-top:10px"><button class="btn" id="invite">Share invite link to WhatsApp</button>
   <div class="row"><input class="i" id="newm" placeholder="New player’s full name"><button class="btn ghost" id="addm">Add</button></div></div>
   <div class="list" style="margin-top:10px">${list.map(m => `<button class="li" data-m="${m.id}" style="width:100%;text-align:left">${avatar(m, 'sm')}<span class="grow"><b>${esc(fullName(m))}</b>${m.nickname ? ` <span class="mute">“${esc(m.nickname)}”</span>` : ''}<br><span class="small mute">${[m.role === 'owner' && 'Owner', m.is_treasurer && 'Treasurer', m.is_guest && 'Guest', !m.active && 'Inactive', m.user_id ? 'Has account' : 'No account yet'].filter(Boolean).join(' · ')}</span></span>›</button>`).join('')}</div>`, p => {
    p.querySelector('#invite').onclick = async () => { try { const t = await fn('settings_tokens'); window.open(wa(`Join the Ranger Road FC app ⚽ Tap your name, set a password, done: ${origin}?join=${t.invite_code}`), '_blank'); } catch (e) { toast(e.message); } };
    p.querySelector('#addm').onclick = async () => { const v = p.querySelector('#newm').value.trim(); if (!v) return; const [f, ...r] = v.split(' '); await run(sb.from('members').insert({ first_name: f, last_name: r.join(' ') }), 'Added'); await loadCore(); membersSheet(); };
    p.querySelectorAll('[data-m]').forEach(b => b.onclick = () => memberEdit(S.byId[b.dataset.m]));
  });
}
function memberEdit(m) {
  sheet(`<h2>${esc(fullName(m))}</h2><div class="form" style="margin-top:12px">
   <div class="grid2"><label class="f">First name<input class="i" id="fn" value="${esc(m.first_name)}"></label><label class="f">Surname<input class="i" id="ln" value="${esc(m.last_name)}"></label></div>
   <label class="f">Nickname<input class="i" id="nick" value="${esc(m.nickname || '')}"></label>
   <label class="f">Phone<input class="i" id="ph" value="${esc(m.phone || '')}"></label>
   <label class="switch">Owner (full admin)<input type="checkbox" id="own" ${m.role === 'owner' ? 'checked' : ''}></label>
   <label class="switch">Treasurer<input type="checkbox" id="tr" ${m.is_treasurer ? 'checked' : ''}></label>
   <label class="switch">Guest<input type="checkbox" id="gu" ${m.is_guest ? 'checked' : ''}></label>
   <label class="switch">Active member<input type="checkbox" id="ac" ${m.active ? 'checked' : ''}></label>
   <button class="btn" id="save">Save</button>
   <button class="btn ghost" id="reset">${m.user_id ? 'Send password reset link' : 'Send set-up link'}</button>
   <button class="btn ghost" id="led">See statement</button></div>`, p => {
    p.querySelector('#save').onclick = async () => { await run(sb.from('members').update({ first_name: p.querySelector('#fn').value.trim(), last_name: p.querySelector('#ln').value.trim(), nickname: p.querySelector('#nick').value.trim() || null, phone: p.querySelector('#ph').value.trim() || null,
      role: p.querySelector('#own').checked ? 'owner' : 'member', is_treasurer: p.querySelector('#tr').checked, is_guest: p.querySelector('#gu').checked, active: p.querySelector('#ac').checked }).eq('id', m.id), 'Saved'); await loadCore(); membersSheet(); };
    p.querySelector('#reset').onclick = async () => { try { const r = await fn('reset_create', { member_id: m.id }); window.open(wa(`Howzit ${name(m)}, here’s your Ranger Road FC link to set your password: ${origin}?reset=${r.token}`, m.phone), '_blank'); } catch (e) { toast(e.message); } };
    p.querySelector('#led').onclick = () => ledgerSheet(m.id);
  });
}
function settingsSheet() {
  const s = S.settings;
  sheet(`<h2>Club settings</h2><div class="form" style="margin-top:12px">
   <div class="grid2"><label class="f">Kick-off<input class="i" id="ko" type="time" value="${esc((s.kickoff_time || '17:30').slice(0, 5))}"></label><label class="f">RSVPs close (min before)<input class="i" id="co" type="number" value="${s.cutoff_minutes}"></label></div>
   <div class="grid2"><label class="f">Match length (min)<input class="i" id="ml" type="number" step="0.5" value="${s.match_minutes}"></label><label class="f">Draw style<select class="i" id="dm"><option value="random" ${s.draw_mode === 'random' ? 'selected' : ''}>Random</option><option value="balanced" ${s.draw_mode === 'balanced' ? 'selected' : ''}>Balanced</option></select></label></div>
   <div class="grid2"><label class="f">Subs per month (R)<input class="i" id="sm" type="number" value="${s.subs_monthly}"></label><label class="f">Beer price (R)<input class="i" id="bp" type="number" value="${s.beer_price}"></label></div>
   <label class="f">No subs charged in<div class="chips" id="brk">${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((x, i) => `<button type="button" class="chip ${(s.sub_break_months || []).includes(i + 1) ? 'on' : ''}" data-v="${i + 1}">${x}</button>`).join('')}</div></label>
   <button class="btn" id="save">Save settings</button>
   <h2 style="margin-top:8px">Teams & bibs</h2><div id="teams" class="list">${S.teams.map(t => `<div class="li"><input type="color" value="${esc(t.color)}" data-c="${t.id}" style="width:44px;height:44px;border:0;background:none"><input class="i" value="${esc(t.name)}" data-n="${t.id}"><input class="i" placeholder="Nickname" value="${esc(t.nickname || '')}" data-k="${t.id}"><label class="switch" style="min-height:0"><input type="checkbox" data-a="${t.id}" ${t.active ? 'checked' : ''}></label></div>`).join('')}</div>
   <div class="grid2"><button class="btn ghost" id="addteam">+ Add team</button><button class="btn" id="saveteams">Save teams</button></div></div>`, p => {
    p.querySelectorAll('#brk .chip').forEach(b => b.onclick = () => b.classList.toggle('on'));
    p.querySelector('#save').onclick = async () => { await run(sb.from('club_settings').update({ kickoff_time: p.querySelector('#ko').value, cutoff_minutes: +p.querySelector('#co').value, match_minutes: +p.querySelector('#ml').value, draw_mode: p.querySelector('#dm').value, subs_monthly: +p.querySelector('#sm').value, beer_price: +p.querySelector('#bp').value, sub_break_months: [...p.querySelectorAll('#brk .chip.on')].map(b => +b.dataset.v), updated_at: new Date().toISOString() }).eq('id', 1), 'Settings saved'); await loadCore(); };
    p.querySelector('#addteam').onclick = async () => { await run(sb.from('teams').insert({ name: 'New team', color: '#16a34a', sort: S.teams.length + 1 })); await loadCore(); settingsSheet(); };
    p.querySelector('#saveteams').onclick = async () => { for (const t of S.teams) { const c = p.querySelector(`[data-c="${t.id}"]`).value; const hex = c.replace('#', ''); const lum = (parseInt(hex.slice(0, 2), 16) * 299 + parseInt(hex.slice(2, 4), 16) * 587 + parseInt(hex.slice(4, 6), 16) * 114) / 1000;
      await sb.from('teams').update({ color: c, text_color: lum > 150 ? '#1a1a1a' : '#ffffff', name: p.querySelector(`[data-n="${t.id}"]`).value.trim() || t.name, nickname: p.querySelector(`[data-k="${t.id}"]`).value.trim() || null, active: p.querySelector(`[data-a="${t.id}"]`).checked }).eq('id', t.id); }
      toast('Teams saved'); await loadCore(); render(); };
  });
}
function installSheet() {
  sheet(`<h2>Put it on your home screen</h2><p class="mute">No app store needed. It opens like a normal app.</p>
   <h3 style="margin-top:14px">iPhone (Safari)</h3><ol><li>Tap the Share button (square with an arrow).</li><li>Scroll down and tap <b>Add to Home Screen</b>.</li><li>Tap <b>Add</b>.</li></ol>
   <h3>Android (Chrome)</h3><ol><li>Tap the three dots at the top right.</li><li>Tap <b>Add to Home screen</b> or <b>Install app</b>.</li></ol>
   <p class="mute small">Don’t want to install? The WhatsApp link works on its own.</p>`);
}
async function noticesSheet() {
  await loadNotices();
  sheet(`<h2>Club notices</h2><p class="mute small">Your Wednesday updates, birthdays and messages.</p><div class="list" style="margin-top:10px">${S.notices.map(n => `<div class="li" style="${S.reads.has(n.id) ? '' : 'background:#f3f6fd;border-radius:12px;padding:10px'}"><span class="grow"><b>${esc(n.title)}</b><br><span class="small">${esc(n.body || '')}</span><br><span class="small mute">${fmtDate(n.created_at, { day: '2-digit', month: 'short' })}</span></span></div>`).join('') || '<p class="mute">Nothing yet.</p>'}</div>
   <button class="btn ghost full" id="mark" style="margin-top:12px">Mark all as read</button>`, p => {
    p.querySelector('#mark').onclick = async () => { const rows = S.notices.filter(n => !S.reads.has(n.id)).map(n => ({ notice_id: n.id, member_id: S.me.id })); if (rows.length) await sb.from('notice_reads').upsert(rows); await loadNotices(); closeSheet(); render(); };
  });
}

// ---------- AUTH PAGES ----------
async function clubList(token) {
  const { data, error } = await sb.rpc('link_night', { p_token: token });
  if (error) throw new Error('This link isn’t working any more. Ask for the latest one in the WhatsApp group.');
  return data;
}
async function signinPage(msg) {
  const token = S.rsvpToken;
  $app.innerHTML = `<div class="auth">${crest(96)}<h1>Your club. Your Wednesday.</h1>${msg ? `<p class="status-out">${esc(msg)}</p>` : ''}<div id="box"><p class="mute">Loading…</p></div>${sponsorsHtml()}</div>`;
  const box = document.getElementById('box');
  if (!token) {
    box.innerHTML = `<div class="form">
      <input class="i" id="nm" placeholder="Your name or nickname" autocomplete="username" autocapitalize="words" value="${esc(ls.get('rrfc_name') || '')}">
      <input class="i" id="p" type="password" placeholder="Password" autocomplete="current-password">
      <button class="btn huge" id="go">Sign in</button></div>
      <p class="small mute" style="margin-top:10px">Forgot your password? Ask Wayne or Dylano for a reset link.</p>
      <div class="card" style="margin-top:18px;text-align:left"><b>First time?</b><p class="small mute" style="margin-top:4px">Open the <b>join link</b> from the Ranger Road WhatsApp group. Tap your name and choose a password. Takes 20 seconds.</p>
      <button class="link small" id="paste" style="margin-top:6px">Have the link? Paste it here</button><div id="pl" class="form" style="margin-top:8px;display:none"><input class="i" id="lnk" placeholder="Paste the link"><button class="btn" id="lgo">Continue</button></div></div>`;
    const go = async () => {
      const nm = box.querySelector('#nm').value.trim(), pw = box.querySelector('#p').value;
      if (!nm) return toast('Type your name'); if (!pw) return toast('Type your password');
      const btn = box.querySelector('#go'); btn.disabled = true; btn.textContent = 'Signing in…';
      try {
        const r = await fn('signin_lookup', { name: nm });
        const { error } = await sb.auth.signInWithPassword({ email: r.email, password: pw });
        if (error) throw new Error('Wrong password. Try again, or ask for a reset link.');
        ls.set('rrfc_me', r.member_id); ls.set('rrfc_name', nm);
        location.replace(qs.get('tv') ? origin + '?tv=1' : origin + location.hash);
      } catch (e) { toast(e.message || 'Couldn’t sign in'); btn.disabled = false; btn.textContent = 'Sign in'; }
    };
    box.querySelector('#go').onclick = go;
    box.querySelector('#p').onkeydown = e => { if (e.key === 'Enter') go(); };
    box.querySelector('#paste').onclick = () => { box.querySelector("#pl").style.display = ""; box.querySelector('#lnk').focus(); };
    box.querySelector('#lgo').onclick = () => { try { const u = new URL(box.querySelector('#lnk').value.trim()); const j = u.searchParams.get('join'); if (j) { location.href = origin + '?join=' + encodeURIComponent(j); return; } const t = u.searchParams.get('rsvp'); if (t) { ls.set('rrfc_token', t); S.rsvpToken = t; signinPage(); } else toast('That doesn’t look like the club link'); } catch { toast('That doesn’t look like the club link'); } };
    return;
  }
  let d; try { d = await clubList(token); } catch (e) { ls.del('rrfc_token'); S.rsvpToken = null; return signinPage(e.message); }
  let picked = ls.get('rrfc_me');
  const draw = () => {
    box.innerHTML = `<p class="mute">Tap your name</p><div class="namegrid">${d.members.map(m => `<button data-id="${m.id}" class="${picked === m.id ? 'on' : ''}">${esc(m.name)}${m.has_account ? '' : '<small>Set up</small>'}</button>`).join('')}</div>
      <div class="form" style="margin-top:14px" ${picked ? '' : 'hidden'} id="pw"></div>`;
    box.querySelectorAll('[data-id]').forEach(b => b.onclick = () => { picked = b.dataset.id; draw(); });
    if (!picked) return;
    const m = d.members.find(x => x.id === picked);
    const pw = box.querySelector('#pw');
    if (!m) return;
    if (!m.has_account) { pw.innerHTML = `<p>First time? Set up your account in 20 seconds.</p><a class="btn huge" href="?join=${encodeURIComponent(token)}&me=${m.id}">Set up ${esc(m.name)}</a>`; return; }
    pw.innerHTML = `<input class="i" id="p" type="password" placeholder="Your password" autocomplete="current-password"><button class="btn huge" id="go">Sign in</button><p class="small mute">Forgot it? Ask Wayne or Dylano for a reset link.</p>`;
    pw.querySelector('#p').focus();
    const go = async () => { const { error } = await sb.auth.signInWithPassword({ email: emailFor(m.id), password: pw.querySelector('#p').value }); if (error) return toast('Wrong password. Try again or ask for a reset link.'); ls.set('rrfc_me', m.id); location.replace(qs.get('tv') ? origin + '?tv=1' : origin + location.hash); };
    pw.querySelector('#go').onclick = go; pw.querySelector('#p').onkeydown = e => { if (e.key === 'Enter') go(); };
  };
  draw();
}
async function signupPage(code) {
  $app.innerHTML = `<div class="auth">${crest(96)}<h1>Join Ranger Road FC</h1><div id="box"><p class="mute">Loading…</p></div></div>`;
  const box = document.getElementById('box');
  let d; try { d = await clubList(code); } catch (e) { box.innerHTML = `<p class="status-out">${esc(e.message)}</p>`; return; }
  let claim = qs.get('me') || '';
  const draw = () => {
    const open = d.members.filter(m => !m.has_account);
    box.innerHTML = `<div class="form" style="text-align:left">
      <p><b>Are you already on the squad list?</b> Tap your name. New here? Tap “I’m new”.</p>
      <div class="namegrid">${open.map(m => `<button data-c="${m.id}" class="${claim === m.id ? 'on' : ''}">${esc(m.full || m.name)}</button>`).join('')}<button data-c="new" class="${claim === 'new' ? 'on' : ''}">I’m new</button></div>
      ${claim ? `${claim === 'new' ? '<div class="grid2"><label class="f">First name<input class="i" id="fn" autocomplete="given-name"></label><label class="f">Surname<input class="i" id="ln" autocomplete="family-name"></label></div>' : ''}
      <label class="f">Birthday <span class="mute small">So the club can wish you</span><div class="grid2"><select class="i" id="bd"><option value="">Day</option>${Array.from({ length: 31 }, (_, i) => `<option>${i + 1}</option>`).join('')}</select><select class="i" id="bm"><option value="">Month</option>${['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].map((x, i) => `<option value="${i + 1}">${x}</option>`).join('')}</select></div></label>
      <label class="f">Choose a password <span class="mute small">At least 6 characters</span><input class="i" id="p" type="password" autocomplete="new-password"></label>
      <button class="btn huge" id="go">Join the club</button>` : ''}</div>`;
    box.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { claim = b.dataset.c; draw(); });
    box.querySelector('#go')?.addEventListener('click', async e => {
      e.target.disabled = true;
      try {
        const r = await fn('signup', { code, claim_member_id: claim === 'new' ? null : claim, first_name: box.querySelector('#fn')?.value, last_name: box.querySelector('#ln')?.value, birthday_day: +box.querySelector('#bd').value || null, birthday_month: +box.querySelector('#bm').value || null, password: box.querySelector('#p').value });
        const { error } = await sb.auth.signInWithPassword({ email: r.email, password: box.querySelector('#p').value }); if (error) throw error;
        ls.set('rrfc_me', r.member_id); ls.set('rrfc_token', code); location.replace(origin);
      } catch (err) { toast(err.message); e.target.disabled = false; }
    });
  };
  draw();
}
async function resetPage(token) {
  $app.innerHTML = `<div class="auth">${crest(96)}<h1>Set your password</h1><div id="box"><p class="mute">Checking your link…</p></div></div>`;
  const box = document.getElementById('box');
  let r; try { r = await fn('reset_check', { token }); } catch (e) { box.innerHTML = `<p class="status-out">${esc(e.message)}</p>`; return; }
  box.innerHTML = `<p>Howzit <b>${esc(r.name)}</b>. Choose a new password.</p><div class="form"><input class="i" id="p" type="password" placeholder="New password (6+ characters)" autocomplete="new-password"><button class="btn huge" id="go">Save and sign in</button></div>`;
  box.querySelector('#go').onclick = async () => { try { const pw = box.querySelector('#p').value; const x = await fn('reset_redeem', { token, password: pw }); await sb.auth.signInWithPassword({ email: x.email, password: pw }); ls.set('rrfc_me', x.member_id); location.replace(origin); } catch (e) { toast(e.message); } };
}

// ---------- no-login RSVP link page ----------
async function linkPage(token) {
  $app.innerHTML = `<div class="auth">${crest(84)}<div id="box"><p class="mute">Loading…</p></div>${sponsorsHtml()}</div>`;
  const box = document.getElementById('box');
  let d; try { d = await clubList(token); } catch (e) { box.innerHTML = `<p class="status-out">${esc(e.message)}</p>`; return; }
  let me = ls.get('rrfc_me'); const n = d.night;
  const draw = () => {
    const m = d.members.find(x => x.id === me);
    const open = n.status === 'open';
    if (!m) {
      box.innerHTML = `<div class="eyebrow">${esc(dayLabel(n.date))} · ${hm(n.kickoff_at)}</div><h1 style="margin:6px 0 14px">Are you in?</h1><p class="mute">Tap your name</p>
        <div class="namegrid">${d.members.map(x => `<button data-id="${x.id}">${esc(x.name)}</button>`).join('')}</div>`;
      box.querySelectorAll('[data-id]').forEach(b => b.onclick = () => { me = b.dataset.id; ls.set('rrfc_me', me); draw(); });
      return;
    }
    const ins = d.members.filter(x => x.status === 'in');
    box.innerHTML = `<section class="hero" style="text-align:left"><div class="eyebrow">${esc(dayLabel(n.date))}</div><div class="big" style="margin-top:6px">${hm(n.kickoff_at)}</div>
       <p style="margin-top:8px">Howzit <b>${esc(m.name)}</b>${m.status ? `, you’re <b>${m.status === 'in' ? 'IN' : 'OUT'}</b>` : ''}.</p>
       ${open ? `<div class="btns"><button class="btn huge ${m.status === 'in' ? 'white' : 'line'}" data-s="in">I’m in</button><button class="btn huge ${m.status === 'out' ? 'white' : 'line'}" data-s="out">I’m out</button></div>
       <div class="note">Closes at ${hm(n.cutoff_at)}. You can change your answer until then.</div>` : `<p>RSVPs are closed. ${m.team ? '' : 'Message the Cappie if you’re coming.'}</p>`}</section>
       ${m.team ? `<section class="bib" style="background:${esc(m.team.color)};color:${esc(m.team.text)}"><div class="big">You’re in ${esc(m.team.name)}</div></section>` : ''}
       <section class="card" style="text-align:left"><h3>${ins.length} in so far</h3><p class="mute">${ins.map(x => esc(x.name)).join(', ') || 'Nobody yet. Be the first!'}</p></section>
       <div class="row" style="justify-content:center;gap:16px"><button class="link" id="notme">Not ${esc(m.name)}?</button><a class="link" href="${origin}">Open the full app</a></div>`;
    box.querySelectorAll('[data-s]').forEach(b => b.onclick = async () => {
      const { data, error } = await sb.rpc('rsvp_by_link', { p_token: token, p_member: me, p_status: b.dataset.s });
      if (error) return toast(error.message); if (data === 'closed') toast('RSVPs have closed');
      else toast(b.dataset.s === 'in' ? 'You’re in ⚽' : 'Got it, you’re out');
      d = await clubList(token); draw();
    });
    box.querySelector('#notme').onclick = () => { ls.del('rrfc_me'); me = null; draw(); };
  };
  draw();
}

// ---------- TV ----------
const tvState = { cues: {}, lastGoals: null, started: false, muted: false };
function tvPage() {
  document.body.classList.add('tv'); document.body.style.paddingBottom = '0';
  $app.innerHTML = `<div class="tvwrap" style="place-content:center;text-align:center;display:grid;gap:3vh">${crest(160)}<h1 style="font-size:4vw">Ranger Road FC</h1><button class="btn white huge" id="go" style="margin:auto">Start TV screen 🔊</button><p style="color:#94a3b8">Tap to start. You should hear a whistle.<br>No sound? Turn the volume up, and on older iPhones flip the silent switch off.${canRun() ? '<br>Tap a team’s side to score, then tap who scored. Tap the clock to pause. ⋯ to edit goals.' : ''}</p></div>`;
  loadSounds();
  document.getElementById('go').onclick = () => { tvState.started = true; audio(); unlockSounds(); setTimeout(() => whistle(1), 150); document.addEventListener('pointerdown', audio, { passive: true }); tvControls(); try { document.documentElement.requestFullscreen?.(); } catch { } tvRender(); setInterval(tickClocks, 250); setInterval(tvRender, 15000); };
}
function tvRender() {
  if (!tvState.started) return;
  const n = S.night, live = liveMatch(), ts = nightTeams();
  // goal detection for effects
  const ids = new Set(S.goals.map(g => g.id));
  if (tvState.lastGoals) { const fresh = S.goals.filter(g => !tvState.lastGoals.has(g.id) && live && g.match_id === live.id); if (fresh.length) goalFx(fresh[fresh.length - 1]); else S.goals.filter(g => tvState.lastGoals.has(g.id)).forEach(g => { const prev = tvState.scorers?.[g.id]; if (prev !== undefined && prev !== g.scorer_id && g.scorer_id && !$fx.hidden) goalFx(g, true); }); }
  tvState.lastGoals = ids; tvState.scorers = Object.fromEntries(S.goals.map(g => [g.id, g.scorer_id]));
  if (n.gussie) loadGussie();
  const runner = canRun();
  crowdBed(!!live && live.status === 'live' && remainMs(live) > 0);
  if (live || (ts.length >= 2 && n.status !== 'complete')) {
    let html;
    if (live) {
      const H = S.teamById[live.home_team_id], A = S.teamById[live.away_team_id];
      const rem = remainMs(live), up = rem <= 0;
      const scorers = tid => S.goals.filter(g => g.match_id === live.id && g.team_id === tid).sort((x, y) => x.clock_ms - y.clock_ms).map(g => g.scorer_id ? name(S.byId[g.scorer_id]) + (g.own_goal ? ' (OG)' : '') : '⚽').join(' · ');
      const side = T => `<div class="side" data-side="${T.id}" style="background:${esc(T.color)};color:${esc(T.text_color)}"><div class="tn2">${esc(T.name)}</div><div class="n2">${scoreOf(live, T.id)}</div><div class="sc2">${esc(scorers(T.id))}</div></div>`;
      html = `${side(H)}${side(A)}<div class="mid2" data-clocktap><div class="clock2" data-clock="${live.id}">${mmss(rem)}</div><div class="st2">${up ? (runner ? 'TAP TO FINISH' : 'FULL TIME') : live.status === 'paused' ? 'PAUSED' : 'MATCH ' + live.seq}${n.gussie ? ' · 🍻' : ''}</div></div>`;
    } else {
      if (!tvState.next || !ts.some(t => t.id === tvState.next[0]) || !ts.some(t => t.id === tvState.next[1]) || tvState.nextFor !== S.matches.length) { tvState.next = suggestPair(); tvState.nextFor = S.matches.length; }
      const [h, a] = tvState.next.map(id => S.teamById[id]);
      const side = (T, k) => `<div class="side" data-pick="${k}" style="background:${esc(T.color)};color:${esc(T.text_color)}"><div class="tn2">${esc(T.name)}</div><div class="names2">${teamMembers(T.id).map(m => esc(name(m))).join('<br>')}</div>${runner && ts.length > 2 ? '<div class="hint2">tap to change</div>' : ''}</div>`;
      html = `${side(h, 0)}${side(a, 1)}<div class="mid2"><div class="st2">${S.matches.length ? 'NEXT UP · MATCH ' + (S.matches.length + 1) : 'KICK-OFF ' + hm(n.kickoff_at)}${n.gussie ? ' · 🍻' : ''}</div>${runner ? '<button class="ko2" data-ko>▶ KICK OFF</button>' : '<div class="clock2" style="font-size:4vw">v</div>'}</div>`;
    }
    $app.innerHTML = `<div class="tv2">${html}</div>${runner ? '<button class="tvmenu" id="tvmenu" aria-label="Menu">⋯</button>' : ''}`;
    if (runner) tvWire(live);
    return;
  }
  let mid;
  if (live) {
    const H = S.teamById[live.home_team_id], A = S.teamById[live.away_team_id];
    const last = S.goals.filter(g => g.match_id === live.id).sort((a, b) => b.clock_ms - a.clock_ms)[0];
    mid = `<div style="display:grid;gap:3vh;align-content:center"><div class="tvscore">
      <div><div class="tn" style="background:${esc(H.color)};color:${esc(H.text_color)}">${esc(H.name)}</div><div class="n">${scoreOf(live, H.id)}</div></div>
      <div><div class="tvclock" data-clock="${live.id}">${mmss(remainMs(live))}</div><div style="font-size:2vw;color:#94a3b8;font-weight:800">${live.status === 'paused' ? 'PAUSED' : remainMs(live) <= 0 ? 'FULL TIME' : 'MATCH ' + live.seq}</div></div>
      <div><div class="tn" style="background:${esc(A.color)};color:${esc(A.text_color)}">${esc(A.name)}</div><div class="n">${scoreOf(live, A.id)}</div></div></div>
      ${last ? `<div style="text-align:center;font-size:2.6vw;font-weight:800;color:#cbd5e1">⚽ ${last.own_goal ? 'Own goal, ' : ''}${esc(last.scorer_id ? name(S.byId[last.scorer_id]) : 'Goal')}</div>` : ''}</div>`;
  } else if (ts.length && !S.matches.length) {
    mid = `<div style="display:grid;gap:2vh;align-content:center"><div style="text-align:center;font-size:3vw;font-weight:900">Tonight’s line-ups</div>
      <div style="display:grid;grid-template-columns:repeat(${ts.length},1fr);gap:2vw">${ts.map(t => `<div style="background:${esc(t.color)};color:${esc(t.text_color)};border-radius:2vw;padding:2vh 2vw"><div style="font-size:3.4vw;font-weight:900">${esc(t.name)}</div>${teamMembers(t.id).map(m => `<div style="font-size:2.4vw;font-weight:700">${esc(name(m))}</div>`).join('')}</div>`).join('')}</div>
      <div style="text-align:center;font-size:2.4vw;color:#94a3b8">Kick-off ${hm(n.kickoff_at)}</div></div>`;
  } else {
    const sc = {}; S.goals.filter(g => g.scorer_id && !g.own_goal).forEach(g => sc[g.scorer_id] = (sc[g.scorer_id] || 0) + 1);
    const boot = Object.entries(sc).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const rows = ts.map(t => { let p = 0, w = 0, d = 0, gd = 0; S.matches.filter(m => m.status === 'finished' && (m.home_team_id === t.id || m.away_team_id === t.id)).forEach(m => { const o = m.home_team_id === t.id ? m.away_team_id : m.home_team_id; const a = scoreOf(m, t.id), b = scoreOf(m, o); p++; gd += a - b; if (a > b) w++; else if (a === b) d++; }); return { t, p, w, d, gd, pts: w * 3 + d }; }).sort((a, b) => b.pts - a.pts || b.gd - a.gd);
    mid = `<div style="display:grid;grid-template-columns:3fr 2fr;gap:3vw;align-content:center"><div class="tvtable"><div class="r" style="background:none;color:#94a3b8;font-size:2vw"><span>Tonight</span><span>P</span><span>W</span><span>GD</span><span>Pts</span></div>
      ${rows.map(r => `<div class="r"><span style="display:flex;align-items:center;gap:1vw"><span class="swatch" style="width:2.4vw;height:2.4vw;background:${esc(r.t.color)}"></span>${esc(r.t.name)}</span><span>${r.p}</span><span>${r.w}</span><span>${r.gd > 0 ? '+' : ''}${r.gd}</span><span>${r.pts}</span></div>`).join('')}</div>
      <div><div style="font-size:2.6vw;font-weight:900;margin-bottom:1vh">🥇 Golden Boot</div>${boot.map(([id, c]) => `<div style="display:flex;justify-content:space-between;font-size:2.6vw;font-weight:800;padding:.6vh 0"><span>${esc(name(S.byId[id]))}</span><span>${c}</span></div>`).join('') || '<p style="color:#94a3b8;font-size:2vw">No goals yet</p>'}</div></div>`;
  }
  $app.innerHTML = `<div class="tvwrap"><div class="tvtop">${crest(70)}<span>RANGER ROAD FC<br><span style="font-size:1.4vw;color:#94a3b8">${esc(dayLabel(n.night_date))}</span></span><span style="flex:1"></span>${n.gussie ? '<span class="pill" style="font-size:1.6vw">🍻 GUSSIE MODE</span>' : ''}<button class="btn line" id="mute">${tvState.muted ? '🔇' : '🔊'}</button></div>${mid}
    <div class="tvfoot"><span>Proudly sponsored by ${SPONSORS.map(s => `<img src="${esc(s.logo)}" alt="${esc(s.name)}" style="height:4vh;border-radius:.6vh;vertical-align:middle;margin-left:1vw">`).join('')}</span><span>rangerroadfc</span></div></div>`;
  document.getElementById('mute').onclick = () => { tvState.muted = !tvState.muted; tvRender(); };
  if (runner) { const mb = document.createElement('button'); mb.className = 'tvmenu'; mb.id = 'tvmenu'; mb.textContent = '⋯'; document.body.querySelector('.tvwrap').appendChild(mb); tvWire(null); }
}
let actx;
let keepAlive, speechReady = false, bed = null;
// Unlock sound. Must run inside a tap. Uses the "playback" audio session so the iPhone silent switch doesn't mute it.
function audio() {
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { }
  try {
    if (!keepAlive) {
      const sr = 8000, n = sr / 2, b = new ArrayBuffer(44 + n * 2), v = new DataView(b), w = (o, t) => [...t].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
      w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
      keepAlive = new Audio(URL.createObjectURL(new Blob([b], { type: 'audio/wav' }))); keepAlive.loop = true; keepAlive.setAttribute('playsinline', '');
    }
    keepAlive.play().catch(() => { });
  } catch { }
  try { actx ||= new (window.AudioContext || window.webkitAudioContext)(); if (actx.state !== 'running') actx.resume(); } catch { }
  if (!speechReady && window.speechSynthesis) { try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); speechReady = true; } catch { } }
}
function noiseBuf(sec) { const len = Math.floor(actx.sampleRate * sec), buf = actx.createBuffer(1, len, actx.sampleRate), d = buf.getChannelData(0); let b0 = 0, b1 = 0, b2 = 0; for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; b0 = .99765 * b0 + w * .099; b1 = .963 * b1 + w * .2965; b2 = .57 * b2 + w * 1.0527; d[i] = (b0 + b1 + b2 + w * .1848) * .2; } return buf; }
// ---------- Club sounds: real recordings uploaded by owners ----------
const snd = { list: {}, loaded: false };
async function loadSounds() {
  try {
    const { data } = await sb.from('gussie_media').select('*').eq('kind', 'sound');
    const L = {};
    if (data?.length) {
      const { data: su } = await sb.storage.from('gussie').createSignedUrls(data.map(x => x.path), 43200);
      data.forEach(x => { const url = (su || []).find(s => s.path === x.path)?.signedUrl; if (!url || !x.slot) return; const a = new Audio(url); if (x.slot === 'player') { if (x.member_id) (L['p:' + x.member_id] ||= []).push(a), a.preload = 'auto'; return; } a.preload = 'auto'; a.setAttribute('playsinline', ''); if (x.slot === 'ambience') a.loop = true; (L[x.slot] ||= []).push(a); });
    }
    snd.list = L; snd.loaded = true;
    const { data: pv } = await sb.from('gussie_media').select('*').eq('slot', 'player').in('kind', ['image', 'video']);
    const V = {};
    if (pv?.length) { const { data: su2 } = await sb.storage.from('gussie').createSignedUrls(pv.map(x => x.path), 43200); pv.forEach(x => { const url = (su2 || []).find(s => s.path === x.path)?.signedUrl; if (url && x.member_id) { V[x.member_id] = { url, kind: x.kind }; if (x.kind === 'image') { const i = new Image(); i.src = url; } } }); }
    snd.vis = V;
  } catch { }
}
// iPhones only let a page play a sound file after a tap has "touched" it once
function unlockSounds() { Object.values(snd.list).flat().forEach(a => { a.muted = true; const p = a.play(); if (p) p.then(() => { a.pause(); a.currentTime = 0; a.muted = false; }).catch(() => { a.muted = false; }); else a.muted = false; }); }
function playSlot(slot, vol = 1) {
  if (tvState.muted) return false; const L = snd.list[slot]; if (!L?.length) return false;
  const a = L[rand(L.length)]; try { a.pause(); a.currentTime = 0; a.volume = vol; a.play().catch(() => { }); } catch { } return true;
}
function crowdBed(on) {
  const a = snd.list.ambience?.[0]; if (!a) return;
  if (on && !tvState.muted) { if (a.paused) { a.volume = 0.35; a.play().catch(() => { }); } }
  else if (!a.paused) a.pause();
}
function whistle(times = 1) {
  if (tvState.muted) return; if (playSlot('whistle')) return; if (!actx) return; audio();
  for (let k = 0; k < times; k++) {
    const t0 = actx.currentTime + k * 0.55, len = times === 3 && k === 2 ? 1.1 : 0.4;
    const o = actx.createOscillator(), g = actx.createGain(), lfo = actx.createOscillator(), lg = actx.createGain();
    o.type = 'sine'; o.frequency.value = 2900; lfo.frequency.value = 38; lg.gain.value = 260; lfo.connect(lg); lg.connect(o.frequency);
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(0.35, t0 + 0.02); g.gain.setValueAtTime(0.35, t0 + len - 0.05); g.gain.linearRampToValueAtTime(0, t0 + len);
    o.connect(g); g.connect(actx.destination); o.start(t0); lfo.start(t0); o.stop(t0 + len); lfo.stop(t0 + len);
  }
}
function crowd(sec = 3.5) {
  if (tvState.muted || !actx) return; audio();
  const t0 = actx.currentTime, s = actx.createBufferSource(); s.buffer = noiseBuf(sec);
  const f1 = actx.createBiquadFilter(); f1.type = 'bandpass'; f1.frequency.value = 900; f1.Q.value = 0.4;
  const f2 = actx.createBiquadFilter(); f2.type = 'peaking'; f2.frequency.value = 2400; f2.gain.value = 8;
  const g = actx.createGain(); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(1.4, t0 + 0.35); g.gain.setValueAtTime(1.4, t0 + sec * 0.45); g.gain.linearRampToValueAtTime(0, t0 + sec);
  s.connect(f1); f1.connect(f2); f2.connect(g); g.connect(actx.destination); s.start(t0);
}
function say(text, rate = 1, pitch = 1) { if (tvState.muted || !window.speechSynthesis) return;  const u = new SpeechSynthesisUtterance(text); u.rate = rate; u.pitch = pitch; u.lang = 'en-ZA'; speechSynthesis.speak(u); }
function tvCues(m, rem) {
  const c = tvState.cues[m.id] ||= {}; const dur = m.duration_s * 1000;
  if (!c.kick && m.status === 'live' && dur - rem < 4000) { c.kick = 1; whistle(1); }
  if (!c.kick) c.kick = 1;
  if (!c.half && rem <= dur / 2 && rem > dur / 2 - 3000 && m.status === 'live') { c.half = 1; say('Halfway'); }
  if (!c.one && rem <= 60000 && rem > 57000 && m.status === 'live') { c.one = 1; say('One minute left'); }
  if (!c.end && rem <= 0 && m.status !== 'finished') { c.end = 1; whistle(3); crowdBed(false); }
}
function goalFx(g, update) {
  const p = S.byId[g.scorer_id]; const n = S.night;
  const t = S.teamById[g.team_id];
  const who = p ? name(p) : '';
  const capHtml = () => (n.gussie && g.own_goal) ? `<div class="goal" style="font-size:9vw">YOU OWE A BEER 🍺</div><div class="who">${esc(who)}</div>`
    : `<div class="goal" style="color:${esc(t.color)}">${['GOAL!', 'LADUMA!', 'GOOOAL!'][rand(3)]}</div><div class="who">${esc(who || t.name)}</div>`;
  if (update && $fx.classList.contains('media') && !$fx.hidden) {
    const c = $fx.querySelector('.cap'); if (c) c.innerHTML = capHtml();
    clearTimeout(goalFx.t); goalFx.t = setTimeout(() => { $fx.hidden = true; $fx.innerHTML = ''; }, 7000); return;
  }
  const med = (n.gussie && !update) ? pickGussie() : null;
  let html;
  const pv = (!g.own_goal && g.scorer_id && snd.vis) ? snd.vis[g.scorer_id] : null;
  const stick = pv ? (pv.kind === 'video' ? `<video class="pstick" src="${esc(pv.url)}" muted autoplay loop playsinline></video>` : `<img class="pstick" src="${esc(pv.url)}" alt="">`) : '';
  if (med) {
    const anim = ['run', 'kb', 'rise'][rand(3)];
    html = (med.kind === 'video' ? `<video class="bgm" src="${esc(med.url)}" muted autoplay loop playsinline></video>`
      : `<img class="bgblur" src="${esc(med.url)}" alt=""><img class="bgm ${anim}" src="${esc(med.url)}" alt="">`) + `<div class="cap">${stick}${capHtml()}</div>`;
  } else if (n.gussie && g.own_goal) html = `<div><div class="emoji">🍺</div><div class="goal" style="font-size:9vw">YOU OWE A BEER</div><div class="who">${esc(who)}</div></div>`;
  else if (n.gussie && stick) html = `<div class="pwrap"><div class="goal" style="color:${esc(t.color)};font-size:8vw">GOAL!</div>${stick}<div class="who">${esc(who)}</div></div>`;
  else if (n.gussie) { const v = ['⚽👙⚽', '🥥🥥', '😉 boing boing']; html = `<div><div class="emoji">${v[rand(v.length)]}</div><div class="goal" style="color:${esc(t.color)}">GOAL!</div><div class="who">${esc(who)}</div></div>`; }
  else if (stick) html = `<div class="pwrap"><div class="goal" style="color:${esc(t.color)};font-size:8vw">${['GOAL!', 'LADUMA!', 'GOOOAL!'][rand(3)]}</div>${stick}<div class="who">${esc(who)} · ${S.goals.filter(x => x.scorer_id === g.scorer_id && !x.own_goal).length} tonight</div></div>`;
  else html = `<div><div class="goal" style="color:${esc(t.color)}">${['GOAL!', 'LADUMA!', 'GOOOAL!'][rand(3)]}</div><div class="who">${p ? `${esc(name(p))} · ${S.goals.filter(x => x.scorer_id === g.scorer_id && !x.own_goal).length} tonight` : esc(t.name)}</div></div>`;
  if (!update) {
    if (n.gussie && g.own_goal) say('Oh dear. You owe a beer.', 0.9, 0.8);
    else {
      if (!playSlot('cheer', n.gussie ? 0.6 : 1)) crowd();
      const own = g.scorer_id && snd.list['p:' + g.scorer_id]?.length;
      setTimeout(() => { if (own && playSlot('p:' + g.scorer_id)) return; if (n.gussie && playSlot('gussie')) return; if (!playSlot('shout')) say(n.gussie ? ['Ah yeah!', 'Oooh yeah baby', 'Boing boing'][rand(3)] : ['Goal!', 'Laduma!', 'Gooooal!'][rand(3)], 0.85, 1.1); }, own ? 600 : 250);
    }
    const hat = p && !g.own_goal && S.goals.filter(x => x.scorer_id === g.scorer_id && x.match_id === g.match_id && !x.own_goal).length === 3;
    if (hat && !med) html += `<div class="who" style="margin-top:2vh">🎩 HAT-TRICK!</div>`;
  }
  $fx.classList.toggle('media', !!med);
  $fx.innerHTML = html; $fx.hidden = false; clearTimeout(goalFx.t); goalFx.t = setTimeout(() => { $fx.hidden = true; $fx.innerHTML = ''; }, med ? 7000 : 5000);
}

// ---------- Gussie gallery ----------
const gussie = { list: [], t: 0, last: -1, busy: false };
async function loadGussie(force) {
  if (gussie.busy || (!force && gussie.t && Date.now() - gussie.t < 30 * 60000)) return;
  gussie.busy = true;
  try {
    const { data } = await sb.from('gussie_media').select('*').in('kind', ['image', 'video']).is('slot', null);
    if (!data?.length) { gussie.list = []; gussie.t = Date.now(); return; }
    const { data: su } = await sb.storage.from('gussie').createSignedUrls(data.map(x => x.path), 43200);
    gussie.list = data.map(x => ({ kind: x.kind, url: (su || []).find(s => s.path === x.path)?.signedUrl })).filter(x => x.url);
    gussie.list.forEach(x => { if (x.kind === 'image') { const i = new Image(); i.src = x.url; } });
    gussie.t = Date.now();
  } finally { gussie.busy = false; }
}
function pickGussie() {
  const L = gussie.list; if (!L.length) return null;
  let i = rand(L.length); if (L.length > 1 && i === gussie.last) i = (i + 1) % L.length;
  gussie.last = i; return L[i];
}
async function gussieSheet() {
  const { data } = await sb.from('gussie_media').select('*').in('kind', ['image', 'video']).is('slot', null).order('created_at', { ascending: false });
  const list = data || []; const urls = {};
  if (list.length) { const { data: su } = await sb.storage.from('gussie').createSignedUrls(list.map(x => x.path), 3600); (su || []).forEach(x => urls[x.path] = x.signedUrl); }
  sheet(`<h2>Gussie gallery 🍻</h2><p class="mute small">Photos, GIFs and short clips that fill the TV when someone scores in Gussie mode. A different one each goal. Only owners can add or remove them. Keep it cheeky, not explicit, and only use pictures you’re allowed to share. Up to 50 MB each.</p>
    <label class="btn full" style="margin-top:12px">+ Add photos or clips<input type="file" id="gf" accept="image/*,video/mp4,video/webm,video/quicktime" multiple hidden></label>
    <div class="ggrid" style="margin-top:12px">${list.map(x => `<div class="gi">${x.kind === 'video' ? `<video src="${esc(urls[x.path] || '')}" muted playsinline loop autoplay></video>` : `<img src="${esc(urls[x.path] || '')}" alt="">`}<button data-del="${x.id}" data-path="${esc(x.path)}" aria-label="Remove">✕</button></div>`).join('') || '<p class="mute">Nothing yet. Add a few!</p>'}</div>`, p => {
    p.querySelector('#gf').onchange = async e => {
      const files = [...e.target.files]; if (!files.length) return; toast(`Uploading ${files.length}…`); let ok = 0;
      for (const f of files) {
        if (f.size > 50 * 1024 * 1024) { toast(`${f.name} is over 50 MB`); continue; }
        const path = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}-${f.name.replace(/[^\w.]/g, '').slice(-40)}`;
        const { error } = await sb.storage.from('gussie').upload(path, f, { contentType: f.type || undefined });
        if (error) { toast(error.message); continue; }
        await sb.from('gussie_media').insert({ path, kind: (f.type || '').startsWith('video') ? 'video' : 'image', added_by: S.me.id }); ok++;
      }
      if (ok) toast(`${ok} added 🍻`); gussieSheet();
    };
    p.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => { await sb.storage.from('gussie').remove([b.dataset.path]); await run(sb.from('gussie_media').delete().eq('id', b.dataset.del), 'Removed'); gussieSheet(); });
  });
}

// ---------- Club sounds sheet (owners) ----------
const SLOTS = [
  ['cheer', 'Crowd cheer', 'Plays on every goal. A big stadium roar works best.'],
  ['shout', 'Goal shouts', 'Someone screaming “LADUMAAA!” or “GOOOAL!”. Record a few of the guys. A random one plays each goal.'],
  ['whistle', 'Referee whistle', 'Kick-off and full time.'],
  ['ambience', 'Crowd in the background', 'Optional. Loops quietly while the clock runs.'],
  ['gussie', 'Gussie mode sounds 🍻', 'Play instead of the goal shouts when Gussie mode is on. “Ahhh yeah…”'],
];
const audioType = f => { const t = (f.type || '').split(';')[0]; if (t) return t; const e = (f.name || '').split('.').pop().toLowerCase(); return { mp3: 'audio/mpeg', m4a: 'audio/x-m4a', aac: 'audio/aac', wav: 'audio/wav', ogg: 'audio/ogg', opus: 'audio/ogg', webm: 'audio/webm', caf: 'audio/x-caf' }[e] || 'audio/mpeg'; };
async function saveSound(slot, blob, filename, member) {
  const type = audioType(blob); const ext = (filename || '').includes('.') ? filename.split('.').pop().replace(/\W/g, '') : (type.includes('mp4') ? 'm4a' : type.split('/')[1]);
  const path = `sound-${slot}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}.${ext}`;
  const { error } = await sb.storage.from('gussie').upload(path, blob, { contentType: type });
  if (error) throw error;
  await run(sb.from('gussie_media').insert({ path, kind: 'sound', slot, member_id: member || null, added_by: S.me.id }));
}
async function soundsSheet() {
  const { data } = await sb.from('gussie_media').select('*').eq('kind', 'sound').order('created_at');
  const rows = data || []; const urls = {};
  if (rows.length) { const { data: su } = await sb.storage.from('gussie').createSignedUrls(rows.map(x => x.path), 3600); (su || []).forEach(x => urls[x.path] = x.signedUrl); }
  sheet(`<h2>Club sounds 🔊</h2><p class="mute small">Real sounds for the TV screen. Upload audio files (MP3, M4A, WAV) or record straight from your phone. Until something’s added here, the app uses its own basic beeps.</p>
    ${SLOTS.map(([k, t, d]) => { const mine = rows.filter(r => r.slot === k); return `<div class="card" style="margin-top:12px"><b>${t}</b><p class="small mute" style="margin-top:2px">${d}</p>
      ${mine.map((r, i) => `<div class="row" style="gap:8px;margin-top:8px;align-items:center"><button class="btn soft" data-play="${esc(urls[r.path] || '')}" style="padding:6px 12px">▶</button><span class="grow small">${t} ${mine.length > 1 ? i + 1 : ''}</span><button class="link" data-del="${r.id}" data-path="${esc(r.path)}">Remove</button></div>`).join('') || '<p class="small mute" style="margin-top:6px">Nothing yet</p>'}
      <div class="row" style="gap:8px;margin-top:10px"><label class="btn" style="flex:1">⬆ Upload<input type="file" accept="audio/*,.m4a,.mp3,.wav" data-up="${k}" hidden></label><button class="btn soft" style="flex:1" data-rec="${k}">🎙 Record</button></div></div>`; }).join('')}
    <div class="card" style="margin-top:12px"><b>Player goal moments ⭐</b><p class="small mute" style="margin-top:2px">A player’s own sound and picture when <i>they</i> score, like “THE BADGER!” and his sticker for Trevor. The sound plays after the cheer, instead of the normal shout.</p>
      ${rows.filter(r => r.slot === 'player').map(r => `<div class="row" style="gap:8px;margin-top:8px;align-items:center">${r.kind === 'sound' ? `<button class="btn soft" data-play="${esc(urls[r.path] || '')}" style="padding:6px 12px">▶</button>` : `<img src="${esc(urls[r.path] || '')}" style="width:44px;height:44px;object-fit:contain;border-radius:8px;background:#0f172a" alt="">`}<span class="grow small"><b>${esc(S.byId[r.member_id] ? name(S.byId[r.member_id]) : 'Player')}</b> · ${r.kind === 'sound' ? 'sound' : 'picture'}</span><button class="link" data-del="${r.id}" data-path="${esc(r.path)}">Remove</button></div>`).join('') || '<p class="small mute" style="margin-top:6px">Nothing yet</p>'}
      <select class="i" id="pp" style="margin-top:10px"><option value="">Choose a player…</option>${S.members.filter(m => m.active).sort((a, b) => name(a).localeCompare(name(b))).map(m => `<option value="${m.id}">${esc(name(m))}</option>`).join('')}</select>
      <div class="row" style="gap:8px;margin-top:8px"><label class="btn" style="flex:1">⬆ Upload<input type="file" accept="audio/*,.m4a,.mp3,.wav" data-up="player" hidden></label><button class="btn soft" style="flex:1" data-rec="player">🎙 Record</button></div>
      <label class="btn soft full" style="margin-top:8px">🖼 Add a picture or sticker<input type="file" accept="image/*,video/mp4,.webp,.gif" id="ppic" hidden></label>
      <p class="small mute" style="margin-top:6px">The picture pops up big on the TV when they score. Animated stickers (WebP or GIF) work. One per player: a new one replaces the old.</p></div>`, p => {
    const who = () => p.querySelector('#pp').value;
    p.querySelectorAll('[data-play]').forEach(b => b.onclick = () => { const a = new Audio(b.dataset.play); a.play().catch(() => toast('Couldn’t play that one')); });
    p.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => { await sb.storage.from('gussie').remove([b.dataset.path]); await run(sb.from('gussie_media').delete().eq('id', b.dataset.del), 'Removed'); soundsSheet(); });
    p.querySelectorAll('[data-up]').forEach(inp => inp.onchange = async () => {
      const f = inp.files[0]; if (!f) return; if (f.size > 20 * 1024 * 1024) return toast('Keep sounds under 20 MB');
      if (inp.dataset.up === 'player' && !who()) { inp.value = ''; return toast('Choose the player first'); }
      toast('Uploading…'); try { await saveSound(inp.dataset.up, f, f.name, inp.dataset.up === 'player' ? who() : null); toast('Added 🔊'); } catch (e) { toast(e.message || 'Upload failed'); } soundsSheet();
    });
    p.querySelector('#ppic').onchange = async e => {
      const f = e.target.files[0]; if (!f) return; const m = who(); if (!m) { e.target.value = ''; return toast('Choose the player first'); }
      if (f.size > 20 * 1024 * 1024) return toast('Keep it under 20 MB');
      toast('Uploading…');
      try {
        const old = rows.filter(r => r.slot === 'player' && r.member_id === m && r.kind !== 'sound');
        if (old.length) { await sb.storage.from('gussie').remove(old.map(r => r.path)); await sb.from('gussie_media').delete().in('id', old.map(r => r.id)); }
        const ext = (f.name.split('.').pop() || 'webp').replace(/\W/g, ''); const path = `player-pic-${m}-${Date.now()}.${ext}`;
        const type = f.type || ({ webp: 'image/webp', gif: 'image/gif', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', mp4: 'video/mp4' }[ext.toLowerCase()] || 'image/webp');
        const { error } = await sb.storage.from('gussie').upload(path, f, { contentType: type }); if (error) throw error;
        await run(sb.from('gussie_media').insert({ path, kind: type.startsWith('video') ? 'video' : 'image', slot: 'player', member_id: m, added_by: S.me.id }));
        toast('Added 🖼');
      } catch (err) { toast(err.message || 'Upload failed'); }
      soundsSheet();
    };
    p.querySelectorAll('[data-rec]').forEach(b => b.onclick = async () => {
      if (b.rec) { b.rec.stop(); return; }
      if (b.dataset.rec === 'player' && !who()) return toast('Choose the player first');
      const forWho = b.dataset.rec === 'player' ? who() : null;
      if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) return toast('This phone can’t record here. Upload a file instead.');
      let stream; try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch { return toast('Allow the microphone to record'); }
      const rec = new MediaRecorder(stream); const chunks = []; b.rec = rec;
      rec.ondataavailable = e => e.data.size && chunks.push(e.data);
      rec.onstop = async () => {
        stream.getTracks().forEach(t => t.stop()); clearTimeout(b.tm); b.rec = null;
        const blob = new Blob(chunks, { type: (rec.mimeType || 'audio/mp4').split(';')[0] });
        if (blob.size < 2000) { toast('Too short, try again'); return soundsSheet(); }
        toast('Saving…'); try { await saveSound(b.dataset.rec, blob, '', forWho); toast('Recorded 🔊'); } catch (e) { toast(e.message || 'Save failed'); } soundsSheet();
      };
      rec.start(); b.textContent = '■ Stop'; b.classList.add('danger'); b.tm = setTimeout(() => rec.state === 'recording' && rec.stop(), 8000);
    });
  });
}

// ---------- TV controls: tap the screen itself ----------
function tvControls() { }
function tvWire(live) {
  $app.querySelectorAll('[data-side]').forEach(el => el.onclick = () => tvPending(el.dataset.side));
  const ct = $app.querySelector('[data-clocktap]');
  if (ct) ct.onclick = async () => { const lv = liveMatch(); if (!lv) return; if (remainMs(lv) <= 0) { await finishMatch(lv); } else await togglePause(lv); };
  $app.querySelectorAll('[data-pick]').forEach(el => el.onclick = () => {
    const ts = nightTeams().map(t => t.id); if (ts.length < 3) return;
    const k = +el.dataset.pick, other = tvState.next[1 - k];
    let i = ts.indexOf(tvState.next[k]); do { i = (i + 1) % ts.length; } while (ts[i] === other);
    tvState.next[k] = ts[i]; tvRender();
  });
  const ko = $app.querySelector('[data-ko]'); if (ko) ko.onclick = async e => { e.stopPropagation(); await startMatch(tvState.next[0], tvState.next[1]); };
  const mb = document.getElementById('tvmenu'); if (mb) mb.onclick = tvMenu;
}
function tvMenu() {
  let el = document.getElementById('tvpick');
  if (!el) { el = document.createElement('div'); el.id = 'tvpick'; el.className = 'tvpick'; document.body.appendChild(el); }
  const lv = liveMatch();
  el.innerHTML = `<div class="strip"><button data-m="gus">${S.night.gussie ? '🍻 Gussie mode: ON' : '🍻 Gussie mode: off'}</button><button data-m="snd">${tvState.muted ? '🔇 Sound: off' : '🔊 Sound: on'}</button><button data-m="test">🔔 Test sound</button>${tvGoalsMatch() ? '<button data-m="edit">✏️ Edit goals</button>' : ''}${lv ? '<button data-m="fin">Finish match now</button>' : ''}<button data-m="x" class="ghost">Close</button></div>`;
  el.hidden = false; clearTimeout(tvStrip.t); tvStrip.t = setTimeout(() => el.hidden = true, 10000);
  el.onclick = async e => {
    const b = e.target.closest('button'); if (!b) return; el.hidden = true; const m = b.dataset.m;
    if (m === 'gus') { await run(sb.rpc('set_gussie', { p_night: S.night.id, p_on: !S.night.gussie }), S.night.gussie ? 'Gussie mode off' : 'Gussie mode on 🍻'); await loadNight(S.night.id); if (S.night.gussie) loadGussie(true); tvRender(); }
    else if (m === 'snd') { tvState.muted = !tvState.muted; audio(); tvRender(); }
    else if (m === 'test') { audio(); whistle(1); setTimeout(() => { if (!playSlot('cheer')) crowd(2.5); }, 900); setTimeout(() => { if (!playSlot('shout')) say('Laduma!', 0.85, 1.1); }, 1300); }
    else if (m === 'fin' && liveMatch()) await finishMatch(liveMatch());
    else if (m === 'edit') tvEditGoals();
  };
}
// Strip along the bottom of the TV for picking scorers and fixing goals
function tvStrip(html, ms = 15000, onTimeout) {
  let el = document.getElementById('tvpick');
  if (!el) { el = document.createElement('div'); el.id = 'tvpick'; el.className = 'tvpick'; document.body.appendChild(el); }
  el.innerHTML = `<div class="strip">${html}</div>`; el.hidden = false;
  clearTimeout(tvStrip.t); tvStrip.t = setTimeout(() => { el.hidden = true; onTimeout && onTimeout(); }, ms);
  return el;
}
function tvStripClose() { const el = document.getElementById('tvpick'); if (el) el.hidden = true; clearTimeout(tvStrip.t); }
function tvPlayers(m, tid) { const ids = S.mp.filter(x => x.match_id === m.id && x.team_id === tid).map(x => x.member_id); return (ids.length ? ids : S.nt.filter(x => x.team_id === tid).map(x => x.member_id)).map(id => S.byId[id]).filter(Boolean); }
const chipLbl = (t, txt) => `<span class="lbl" style="background:${esc(t.color)};color:${esc(t.text_color)}">${txt}</span>`;
// Tapping a side only *proposes* a goal. Nothing is saved until a scorer (or Unknown) is tapped.
function tvPending(tid) {
  const lv = liveMatch(); if (!lv || remainMs(lv) <= 0) return;
  const t = S.teamById[tid], other = lv.home_team_id === tid ? lv.away_team_id : lv.home_team_id;
  const clock = Math.round(Math.min(elapsedMs(lv), lv.duration_s * 1000));
  const main = () => `<button class="no" data-cancel>✕ Cancel</button>${chipLbl(t, `Who scored?`)}${tvPlayers(lv, tid).map(p => `<button data-s="${p.id}">${esc(name(p))}</button>`).join('')}<button data-s="">Unknown</button><button class="ghost" data-og>Own goal</button>`;
  const el = tvStrip(main(), 15000, () => toast('No scorer picked, so no goal added'));
  el.onclick = async e => {
    const b = e.target.closest('button'); if (!b) return;
    if ('cancel' in b.dataset) { tvStripClose(); return toast('Cancelled. No goal.'); }
    if ('og' in b.dataset) { tvStrip(`<button class="no" data-cancel>✕ Cancel</button><span class="lbl">Own goal by</span>${tvPlayers(lv, other).map(p => `<button data-ogp="${p.id}">${esc(name(p))}</button>`).join('')}<button class="ghost" data-back>Back</button>`, 15000, () => toast('No goal added')); return; }
    if ('back' in b.dataset) { tvStrip(main(), 15000, () => toast('No scorer picked, so no goal added')); return; }
    tvStripClose();
    const og = !!b.dataset.ogp, who = b.dataset.ogp || b.dataset.s || null;
    await run(sb.from('goals').insert({ match_id: lv.id, team_id: tid, scorer_id: who, own_goal: og, clock_ms: clock }));
    if (og && S.night.gussie) await sb.from('down_downs').insert({ night_id: S.night.id, member_id: who, reason: 'Own goal', created_by: S.me.id });
    await loadNight(S.night.id); tvRender();
  };
}
// Which match the "Edit goals" menu works on: the live one, else the last one played
function tvGoalsMatch() {
  const m = liveMatch() || [...S.matches].filter(x => x.status === 'finished').sort((a, b) => b.seq - a.seq)[0];
  return m && S.goals.some(g => g.match_id === m.id) ? m : null;
}
function tvEditGoals() {
  const m = tvGoalsMatch(); if (!m) return toast('No goals to edit');
  const gs = S.goals.filter(g => g.match_id === m.id).sort((a, b) => a.clock_ms - b.clock_ms);
  const el = tvStrip(`<span class="lbl">Match ${m.seq} · tap a goal</span>${gs.map(g => { const t = S.teamById[g.team_id]; return `<button data-g="${g.id}" style="background:${esc(t.color)};color:${esc(t.text_color)}">${esc(g.scorer_id ? name(S.byId[g.scorer_id]) : 'Unknown')}${g.own_goal ? ' (OG)' : ''} · ${Math.floor(g.clock_ms / 60000) + 1}′</button>`; }).join('')}<button class="ghost" data-x>Done</button>`, 20000);
  el.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if ('x' in b.dataset) return tvStripClose();
    const g = S.goals.find(x => x.id === b.dataset.g); if (!g) return;
    const t = S.teamById[g.team_id], other = m.home_team_id === g.team_id ? m.away_team_id : m.home_team_id;
    const who = `${esc(g.scorer_id ? name(S.byId[g.scorer_id]) : 'Unknown')}${g.own_goal ? ' (OG)' : ''}`;
    const el2 = tvStrip(`${chipLbl(t, `${esc(t.name)} goal · ${who}`)}<button class="no" data-del>🗑 Remove goal</button><button data-chg>Change scorer</button><button class="ghost" data-back>Back</button>`, 20000);
    el2.onclick = async e2 => {
      const c = e2.target.closest('button'); if (!c) return;
      if ('back' in c.dataset) return tvEditGoals();
      if ('del' in c.dataset) {
        tvStrip(`<span class="lbl">Remove ${who}’s goal for ${esc(t.name)}?</span><button class="no" data-yes>Yes, remove it</button><button class="ghost" data-back>Keep it</button>`, 15000).onclick = async e3 => {
          const d = e3.target.closest('button'); if (!d) return;
          if ('back' in d.dataset) return tvEditGoals();
          tvStripClose(); await run(sb.from('goals').delete().eq('id', g.id), 'Goal removed'); $fx.hidden = true; await loadNight(S.night.id); tvRender();
        };
        return;
      }
      if ('chg' in c.dataset) {
        tvStrip(`${chipLbl(t, `${esc(t.name)} goal by`)}${tvPlayers(m, g.team_id).map(p => `<button data-s="${p.id}">${esc(name(p))}</button>`).join('')}<button data-s="">Unknown</button><span class="lbl">Own goal:</span>${tvPlayers(m, other).map(p => `<button class="ghost" data-ogp="${p.id}">${esc(name(p))}</button>`).join('')}<button class="ghost" data-back>Back</button>`, 20000).onclick = async e3 => {
          const d = e3.target.closest('button'); if (!d) return;
          if ('back' in d.dataset) return tvEditGoals();
          tvStripClose();
          await run(sb.from('goals').update({ scorer_id: d.dataset.ogp || d.dataset.s || null, own_goal: !!d.dataset.ogp }).eq('id', g.id), 'Goal updated');
          await loadNight(S.night.id); tvRender();
        };
      }
    };
  };
}

boot().catch(e => { console.error(e); $app.innerHTML = `<div class="auth">${crest(80)}<h2>Something went wrong</h2><p class="mute">${esc(e.message)}</p><a class="btn" href="${origin}">Try again</a></div>`; });
}
