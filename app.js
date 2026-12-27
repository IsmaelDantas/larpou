import {
  DECKS,
  CARDS,
  PLOT_TWISTS,
  TABLE_QUESTIONS,
  POSER_DECKS,
  POSER_DEBATE_QUESTIONS,
  POSER_TOPICS,
  PATO_CARDS,
  PATO_CATEGORIES,
  LARPER_MANUAL,
  loadCustomCards,
  saveCustomCard,
  deleteCustomCard
} from './data.js?v=6';
import { soundEngine } from './sound.js?v=6';
import { RoomClient } from './mqtt-room.js?v=6';
import { renderQrSvg } from './qrcode.js?v=6';

const PLAYER_EMOJIS = ['🎭', '🕵️', '🦊', '😎', '🤡', '🦅', '🐸', '🦁', '🐙', '🦄', '🐼', '⚡'];
const DEFAULT_DECKS = ['pop', 'shitpost', 'nichos', 'faria_lima', 'cult', 'ostentacao', 'caos', 'boteco'];
const DEFAULT_POSER_DECKS = Object.keys(POSER_DECKS);
const PLAYERS_STORAGE_KEY = 'larpou_players';
const PROFILE_STORAGE_KEY = 'larpou_profile';
const THEME_STORAGE_KEY = 'larpou_theme';
const ROOM_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

const appEl = document.getElementById('app');
const shellEl = document.getElementById('app-shell');
const modalBackdrop = document.getElementById('modal-backdrop');
const modalSheet = document.getElementById('modal-sheet');
const stampOverlay = document.getElementById('stamp-overlay');
const stampBadge = document.getElementById('stamp-overlay-badge');
const soundBtn = document.getElementById('btn-sound');
const themeBtn = document.getElementById('btn-theme');
const metaTheme = document.getElementById('meta-theme-color');

const roomClient = new RoomClient();

let deferredInstallPrompt = null;
let timerInterval = null;
let stampTimeout = null;
let onlineUiTimer = null;
let twistCooldownInterval = null;
let hostHeartbeatTimer = null;
let guestJoinRetryTimer = null;

// ===== Theme Management =====
function getCurrentTheme() {
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
}

function applyTheme(theme) {
  const t = theme === 'dark' ? 'dark' : 'light';
  document.documentElement.dataset.theme = t;
  try { localStorage.setItem(THEME_STORAGE_KEY, t); } catch {}
  if (metaTheme) metaTheme.content = t === 'dark' ? '#16161A' : '#F6F1E7';
  if (themeBtn) {
    themeBtn.textContent = t === 'dark' ? '☀️' : '🌙';
    themeBtn.title = t === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro';
  }
}

function toggleTheme() {
  soundEngine.playTap();
  applyTheme(getCurrentTheme() === 'dark' ? 'light' : 'dark');
}

// ===== Helpers =====
function generateRoomCode() {
  let code = '';
  for (let i = 0; i < 4; i++) code += ROOM_CHARS[Math.floor(Math.random() * ROOM_CHARS.length)];
  return code;
}

function getSessionPlayerId() {
  try {
    let sid = sessionStorage.getItem('larpou_session_player_id');
    if (!sid) {
      sid = `u_${Math.random().toString(36).slice(2, 10)}`;
      sessionStorage.setItem('larpou_session_player_id', sid);
    }
    return sid;
  } catch {
    return `u_${Math.random().toString(36).slice(2, 10)}`;
  }
}

function loadProfile() {
  const id = getSessionPlayerId();
  try {
    const raw = JSON.parse(localStorage.getItem(PROFILE_STORAGE_KEY) || 'null');
    if (raw) {
      return { id, name: String(raw.name || '').slice(0, 18), emoji: raw.emoji || '🎭' };
    }
  } catch {}
  const profile = { id, name: '', emoji: PLAYER_EMOJIS[Math.floor(Math.random() * PLAYER_EMOJIS.length)] };
  saveProfile(profile);
  return profile;
}

function saveProfile(profile) {
  try {
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify({ name: profile.name, emoji: profile.emoji }));
  } catch {}
}

function loadInitialPlayers() {
  try {
    const raw = localStorage.getItem(PLAYERS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length >= 2) {
        return parsed.map((p, i) => ({
          id: p.id || `p_${i}`,
          name: String(p.name || `Jogador ${i + 1}`).slice(0, 18),
          emoji: p.emoji || PLAYER_EMOJIS[i % PLAYER_EMOJIS.length],
          score: 0, missions: 0, guesses: 0, breaks: 0, larpWins: 0
        }));
      }
    }
  } catch {}
  return [
    { id: 'p1', name: 'Lucas', emoji: '🎭', score: 0, missions: 0, guesses: 0, breaks: 0, larpWins: 0 },
    { id: 'p2', name: 'Ana', emoji: '🕵️', score: 0, missions: 0, guesses: 0, breaks: 0, larpWins: 0 },
    { id: 'p3', name: 'Pedro', emoji: '😎', score: 0, missions: 0, guesses: 0, breaks: 0, larpWins: 0 }
  ];
}

function persistPlayers() {
  try {
    localStorage.setItem(PLAYERS_STORAGE_KEY, JSON.stringify(state.players.map((p) => ({ id: p.id, name: p.name, emoji: p.emoji }))));
  } catch {}
}

const urlParams = new URLSearchParams(window.location.search);
const initialRoomParam = (urlParams.get('sala') || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);

const state = {
  playStyle: 'online', // online | local
  screen: 'home',
  mode: 'discover', // discover | poser | blitz | pato
  profile: loadProfile(),
  joinCodeInput: initialRoomParam,

  selectedDecks: [...DEFAULT_DECKS],
  selectedPoserDecks: [...DEFAULT_POSER_DECKS],
  selectedPatoCats: [...PATO_CATEGORIES],
  poserLarperCount: 1,
  roundDuration: 90,
  customCards: loadCustomCards(),

  // Local 1-phone state
  players: loadInitialPlayers(),
  roundNumber: 0,
  turnIndex: 0,
  usedCardIds: [],
  usedTwistIndices: [],
  usedQuestionIndices: [],
  usedPoserIds: [],
  usedPatoIds: [],
  currentCard: null,
  currentLarperIndex: 0,
  secretLockedOpen: false,
  usedJargons: [],
  usedPoserJargons: [],
  timerLeft: 90,
  timerRunning: false,
  currentQuestion: '',
  currentTwist: null,
  twistFired: false,
  selectedGuessers: [],
  missionDone: false,
  brokeCharacter: false,
  larperBonusAwarded: true,
  m2Topic: null,
  m2LarperIndex: 0,
  m2LarperIndices: [],
  m2PeekIndex: 0,
  m2VotedIndex: null,
  m2Question: '',
  // Local Mode 4 (Nem a Pato)
  patoCard: null,
  patoCurrentBid: 0,
  patoLastBidderIdx: null,
  patoTurnIdx: 0,
  patoHistory: [], // [{ playerIdx, name, emoji, bid, doubled }]
  patoChallengerIdx: null,
  patoDraft: '',

  // Online Room state
  inRoom: false,
  isHost: false,
  roomCode: '',
  connStatus: 'idle',
  lastRenderedKey: '',
  localTimerEndsAt: 0,
  hasReceivedHostState: false,

  online: {
    sessionId: '',
    rev: 0,
    phase: 'lobby', // lobby | playing | reveal | m2_playing | m2_reveal | m3_prep | m3_playing | m3_result | pato_playing | pato_reveal | podium
    mode: 'discover',
    selectedDecks: [...DEFAULT_DECKS],
    selectedPoserDecks: [...DEFAULT_POSER_DECKS],
    selectedPatoCats: [...PATO_CATEGORIES],
    poserLarperCount: 1,
    roundDuration: 90,
    roundNumber: 0,
    turnIndex: 0,
    players: [],
    larperId: null,
    topic: '',
    question: '',
    timerRemainingMs: 0,
    twistsCount: 0,
    guessAuthors: [],
    revealedCard: null,
    revealedGuesses: [],
    revealedTwists: [],
    selectedGuessers: [],
    larperBonusAwarded: true,
    missionDone: false,
    brokeCharacter: false,
    m2Category: '',
    m2Question: '',
    m2Votes: {},
    m2RevealedTopic: '',
    m2LarperIds: [],
    m2Caught: false,
    m2AccusedName: '',
    m2VoteBreakdown: [],
    m3PublicCard: null,
    m3Survived: false,
    m3BustedBy: '',
    // Mode 4 online (answer/fact NEVER sent during pato_playing!)
    patoCategory: '',
    patoQuestion: '',
    patoUnit: '',
    patoBluffHint: '',
    patoCurrentBid: 0,
    patoLastBidderId: null,
    patoTurnId: null,
    patoHistory: [], // [{ playerId, name, emoji, bid, doubled }]
    patoReveal: null // { answer, fact, unit, challengerName, bidderName, bid, outcome: 'larp'|'true'|'exact' }
  },

  privateCard: null,
  privateRole: null,
  privateTwists: [],
  myGuessText: '',
  myGuessSent: false,
  myPatoBidDraft: '',
  twistCooldownUntil: 0,

  // Host-only secret buffers
  hostAllGuesses: [],
  hostActiveCard: null,
  hostTwistHistory: [],
  hostM2LarperId: null,
  hostM2LarperIds: [],
  hostM2Topic: null,
  hostM2Roles: {},
  hostPatoCard: null,
  hostTimerEndsAt: 0,
  hostAutoTwistFired: false,
  hostAutoTimerDone: false
};

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatTime(sec) {
  const s = Math.max(0, Math.floor(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function stopTimer() {
  if (timerInterval) { clearInterval(timerInterval); timerInterval = null; }
  state.timerRunning = false;
}

function stopOnlineTimers() {
  if (onlineUiTimer) { clearInterval(onlineUiTimer); onlineUiTimer = null; }
  if (twistCooldownInterval) { clearInterval(twistCooldownInterval); twistCooldownInterval = null; }
}

function stopSyncLoops() {
  if (hostHeartbeatTimer) { clearInterval(hostHeartbeatTimer); hostHeartbeatTimer = null; }
  if (guestJoinRetryTimer) { clearInterval(guestJoinRetryTimer); guestJoinRetryTimer = null; }
}

function triggerShake() {
  shellEl.classList.remove('shake');
  void shellEl.offsetWidth;
  shellEl.classList.add('shake');
}

function flashStamp(text, color = 'crimson', durationMs = 1300) {
  stampBadge.textContent = text;
  stampBadge.style.color = color === 'mint' ? '#047857' : color === 'dark' ? '#18181B' : '#E11D48';
  stampBadge.style.borderColor = color === 'mint' ? '#10B981' : color === 'dark' ? '#18181B' : '#E11D48';
  stampBadge.style.background = color === 'yellow' ? '#FEF08A' : 'rgba(255,253,249,0.96)';
  stampOverlay.classList.remove('hidden');
  clearTimeout(stampTimeout);
  stampTimeout = setTimeout(() => stampOverlay.classList.add('hidden'), durationMs);
}

function updateSoundButton() {
  soundBtn.textContent = soundEngine.muted ? '🔇' : '🔊';
  soundBtn.classList.toggle('muted', soundEngine.muted);
}

function getAllCards() { return [...CARDS, ...state.customCards]; }
function getAvailableCards(deckList = state.selectedDecks) {
  const f = getAllCards().filter((c) => deckList.includes(c.deck));
  return f.length > 0 ? f : CARDS;
}
function pickNextCard(deckList = state.selectedDecks) {
  const pool = getAvailableCards(deckList);
  let rem = pool.filter((c) => !state.usedCardIds.includes(c.id));
  if (!rem.length) { state.usedCardIds = []; rem = pool; }
  const c = rem[Math.floor(Math.random() * rem.length)];
  state.usedCardIds.push(c.id);
  return c;
}
function pickRandomQuestion() {
  let idxs = TABLE_QUESTIONS.map((_, i) => i).filter((i) => !state.usedQuestionIndices.includes(i));
  if (!idxs.length) { state.usedQuestionIndices = []; idxs = TABLE_QUESTIONS.map((_, i) => i); }
  const idx = idxs[Math.floor(Math.random() * idxs.length)];
  state.usedQuestionIndices.push(idx);
  return TABLE_QUESTIONS[idx];
}
function pickRandomTwist() {
  let idxs = PLOT_TWISTS.map((_, i) => i).filter((i) => !state.usedTwistIndices.includes(i));
  if (!idxs.length) { state.usedTwistIndices = []; idxs = PLOT_TWISTS.map((_, i) => i); }
  const idx = idxs[Math.floor(Math.random() * idxs.length)];
  state.usedTwistIndices.push(idx);
  return PLOT_TWISTS[idx];
}
function getAvailablePoserTopics(deckList = state.selectedPoserDecks) {
  const f = POSER_TOPICS.filter((t) => deckList.includes(t.deck));
  return f.length > 0 ? f : POSER_TOPICS;
}
function pickNextPoserTopic(deckList = state.selectedPoserDecks) {
  const pool = getAvailablePoserTopics(deckList);
  let rem = pool.filter((t) => !state.usedPoserIds.includes(t.id));
  if (!rem.length) { state.usedPoserIds = []; rem = pool; }
  const t = rem[Math.floor(Math.random() * rem.length)];
  state.usedPoserIds.push(t.id);
  return t;
}
function pickPoserQuestion(topic, currentQ = '') {
  const combined = [...(topic?.debateQuestions || []), ...POSER_DEBATE_QUESTIONS];
  const filtered = combined.filter((q) => q !== currentQ);
  const src = filtered.length ? filtered : combined;
  return src[Math.floor(Math.random() * src.length)];
}
function getAvailablePatoCards(catList = state.selectedPatoCats) {
  const f = PATO_CARDS.filter((c) => catList.includes(c.category));
  return f.length > 0 ? f : PATO_CARDS;
}
function pickNextPatoCard(catList = state.selectedPatoCats) {
  const pool = getAvailablePatoCards(catList);
  let rem = pool.filter((c) => !state.usedPatoIds.includes(c.id));
  if (!rem.length) { state.usedPatoIds = []; rem = pool; }
  const c = rem[Math.floor(Math.random() * rem.length)];
  state.usedPatoIds.push(c.id);
  return c;
}
function renderPoserDeckGrid(selectedPoserDecks) {
  const counts = {};
  Object.keys(POSER_DECKS).forEach((id) => (counts[id] = 0));
  POSER_TOPICS.forEach((t) => { counts[t.deck] = (counts[t.deck] || 0) + 1; });
  return `
    <div class="preset-row">
      <button type="button" class="btn btn-sm" data-ppreset="all">Todos (${POSER_TOPICS.length})</button>
      <button type="button" class="btn btn-sm btn-yellow" data-ppreset="viral">🍿💀 Pop & Shitpost</button>
    </div>
    <div class="deck-grid">
      ${Object.values(POSER_DECKS).map((d) => {
        const sel = selectedPoserDecks.includes(d.id);
        return `
          <button type="button" class="deck-pill ${sel ? 'selected' : ''}" data-pdeck="${d.id}">
            <div class="deck-pill-top">
              <span>${d.emoji} ${escapeHtml(d.shortName)}</span>
              <span class="deck-count">${sel ? '✓ ' : ''}${counts[d.id] || 0}</span>
            </div>
            <div style="font-size:0.71rem; color:var(--muted);">${escapeHtml(d.description)}</div>
          </button>
        `;
      }).join('')}
    </div>
  `;
}
function renderPatoCatGrid(selectedCats) {
  const counts = {};
  PATO_CATEGORIES.forEach((cat) => (counts[cat] = 0));
  PATO_CARDS.forEach((c) => { counts[c.category] = (counts[c.category] || 0) + 1; });
  return `
    <div class="chips-wrap">
      ${PATO_CATEGORIES.map((cat) => {
        const sel = selectedCats.includes(cat);
        return `<button type="button" class="jargon-chip ${sel ? 'used' : ''}" style="${sel ? 'text-decoration:none;' : ''}" data-patocat="${escapeHtml(cat)}">${sel ? '✓ ' : ''}${escapeHtml(cat)} (${counts[cat] || 0})</button>`;
      }).join('')}
    </div>
  `;
}

function getSiteShareUrl() {
  if (window.location.protocol !== 'http:' && window.location.protocol !== 'https:') {
    return 'https://ismaeldantas.github.io/larpou/';
  }
  const url = new URL(window.location.href);
  url.search = '';
  url.hash = '';
  return url.toString();
}

function getRoomShareUrl(code) {
  const base = (window.location.protocol !== 'http:' && window.location.protocol !== 'https:')
    ? 'https://ismaeldantas.github.io/larpou/'
    : window.location.href;
  const url = new URL(base);
  url.search = `?sala=${encodeURIComponent(code)}`;
  url.hash = '';
  return url.toString();
}

function updateUrlRoomParam(code) {
  try {
    const url = new URL(window.location.href);
    if (code) url.searchParams.set('sala', code);
    else url.searchParams.delete('sala');
    window.history.replaceState({}, '', url.toString());
  } catch {}
}

function getConnLabel() {
  if (state.connStatus === 'online') return 'Online';
  if (state.connStatus === 'connecting') return 'Conectando...';
  if (state.connStatus === 'reconnecting') return 'Reconectando...';
  if (state.connStatus === 'local-only') return 'Modo Abas';
  return 'Offline';
}

function modeLabel(m) {
  if (m === 'discover') return '🎯 Descubra o LARP';
  if (m === 'poser') return '🕵️ Acha o Poser';
  if (m === 'blitz') return '⚡ Relâmpago 30s';
  return '🦆 Nem a Pato!';
}

function playSfxByName(sfx) {
  if (sfx === 'siren') soundEngine.playSiren();
  else if (sfx === 'badumtss') soundEngine.playBadumtss();
  else if (sfx === 'cricket') soundEngine.playCricket();
  else if (sfx === 'trombone') soundEngine.playTrombone();
  else if (sfx === 'clap') soundEngine.playClap();
}

function renderSoundboard() {
  return `
    <div class="soundboard" aria-label="Efeitos sonoros">
      <button type="button" class="sfx-btn" data-sfx="siren">🚨<span>Alerta</span></button>
      <button type="button" class="sfx-btn" data-sfx="badumtss">🥁<span>Tumdum</span></button>
      <button type="button" class="sfx-btn" data-sfx="cricket">🦗<span>Grilo</span></button>
      <button type="button" class="sfx-btn" data-sfx="trombone">🎺<span>Fail</span></button>
      <button type="button" class="sfx-btn" data-sfx="clap">👏<span>Palmas</span></button>
    </div>
  `;
}

function bindSoundboard(broadcastOnline = false) {
  appEl.querySelectorAll('[data-sfx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const sfx = btn.dataset.sfx;
      playSfxByName(sfx);
      if (broadcastOnline && state.inRoom) roomClient.publishAction({ type: 'SFX', sfx });
    });
  });
}

function renderDossierTipsMarkup(card, showCheckableJargons = true) {
  const jargonHtml = card.tips.jargons
    .map((j, idx) => {
      const used = showCheckableJargons && state.usedJargons.includes(idx);
      return `<button type="button" class="jargon-chip ${used ? 'used' : ''}" data-jargon="${idx}">${used ? '✓ ' : ''}${escapeHtml(j)}</button>`;
    })
    .join('');

  return `
    <div class="tips-box">
      <div class="tips-box-title">💡 DICAS PRO LARPER</div>
      <div class="tip-row"><strong>Postura & Atuação:</strong> ${escapeHtml(card.tips.posture)}</div>
      <div class="tip-row">
        <strong>Jargões pra soltar${showCheckableJargons ? ' (toque pra riscar)' : ''}:</strong>
        <div class="chips-wrap mt-1">${jargonHtml}</div>
      </div>
      <div class="avoid-box">
        <strong>⚠️ NÃO faça isso:</strong> ${escapeHtml(card.tips.avoid)}
      </div>
    </div>
  `;
}

function bindJargonChips(root = document, activeCard = null) {
  root.querySelectorAll('[data-jargon]').forEach((chip) => {
    chip.addEventListener('click', (e) => {
      e.stopPropagation();
      soundEngine.playTap();
      const idx = Number(chip.dataset.jargon);
      state.usedJargons = state.usedJargons.includes(idx)
        ? state.usedJargons.filter((i) => i !== idx)
        : [...state.usedJargons, idx];
      chip.classList.toggle('used');
      const cardRef = activeCard || state.privateCard || state.currentCard;
      const rawText = cardRef?.tips.jargons[idx] || '';
      chip.textContent = chip.classList.contains('used') ? `✓ ${rawText}` : rawText;
    });
  });
}

function renderSecretDossierInner(card) {
  const deckMeta = DECKS[card.deck] || DECKS.caos;
  return `
    <div class="row-between">
      <span class="badge badge-dark">${deckMeta.emoji} ${escapeHtml(deckMeta.shortName)}</span>
      <span class="badge ${card.difficulty === 'Caos' ? 'badge-crimson' : card.difficulty === 'Médio' ? 'badge-yellow' : 'badge-mint'}">${escapeHtml(card.difficulty)}</span>
    </div>
    <div class="section-label mt-2">🎭 VOCÊ ESTÁ LARPANDO DE:</div>
    <div class="persona-title">${escapeHtml(card.title)}</div>
    <div class="dossier-block">
      <div class="section-label">💬 TEMA DA CONVERSA NA MESA</div>
      <div style="font-weight:700; margin-top:2px;">"${escapeHtml(card.topic)}"</div>
    </div>
    <div class="dossier-block">
      <div class="section-label">🎯 MISSÃO BÔNUS (+1 PT)</div>
      <div class="mission-text">${escapeHtml(card.mission)}</div>
    </div>
    ${renderDossierTipsMarkup(card, true)}
  `;
}

function renderDeckGrid(selectedDecks, allowPresets = true) {
  const cardCounts = {};
  Object.keys(DECKS).forEach((id) => (cardCounts[id] = 0));
  getAllCards().forEach((c) => { cardCounts[c.deck] = (cardCounts[c.deck] || 0) + 1; });

  const presetsHtml = allowPresets
    ? `<div class="preset-row">
        <button type="button" class="btn btn-sm" data-preset="all">Todos (${getAllCards().length})</button>
        <button type="button" class="btn btn-sm btn-yellow" data-preset="viral">🍿💀 Pop & Shitpost</button>
        <button type="button" class="btn btn-sm" data-preset="chaos">🎯🌀 Nichos & Caos</button>
      </div>`
    : '';

  const decksHtml = Object.values(DECKS)
    .map((deck) => {
      const count = cardCounts[deck.id] || 0;
      const isSelected = selectedDecks.includes(deck.id);
      const isDisabled = deck.id === 'custom' && count === 0;
      return `
        <button type="button" class="deck-pill ${isSelected ? 'selected' : ''}" data-deck="${deck.id}" ${isDisabled ? 'disabled' : ''}>
          <div class="deck-pill-top">
            <span>${deck.emoji} ${escapeHtml(deck.shortName)}</span>
            <span class="deck-count">${isSelected ? '✓ ' : ''}${count}</span>
          </div>
          <div style="font-size:0.71rem; color:var(--muted);">${escapeHtml(deck.id === 'custom' && count === 0 ? 'Crie no botão acima' : deck.description)}</div>
        </button>
      `;
    })
    .join('');

  return `${presetsHtml}<div class="deck-grid">${decksHtml}</div>`;
}

function applyDeckPreset(preset) {
  if (preset === 'all') {
    const base = [...DEFAULT_DECKS];
    if (state.customCards.length > 0) base.push('custom');
    return base;
  }
  if (preset === 'viral') return ['pop', 'shitpost'];
  if (preset === 'chaos') return ['nichos', 'caos'];
  return [...DEFAULT_DECKS];
}

// =======================
// MODALS (including QR!)
// =======================
function openModal(html) {
  modalSheet.innerHTML = html;
  modalBackdrop.classList.remove('hidden');
}

function closeModal() {
  modalBackdrop.classList.add('hidden');
  modalSheet.innerHTML = '';
}

function openQrModal(title, url, subtitle) {
  soundEngine.playTap();
  let svgHtml = '';
  try {
    svgHtml = renderQrSvg(url, { size: 220, label: title });
  } catch (e) {
    svgHtml = `<div class="text-muted">Erro ao gerar QR: ${escapeHtml(e.message)}</div>`;
  }
  openModal(`
    <div class="modal-title-row">
      <h2>${escapeHtml(title)}</h2>
      <button type="button" class="icon-btn" id="modal-close" aria-label="Fechar">✕</button>
    </div>
    <div class="qr-wrap">
      <div class="qr-frame" style="cursor:default;">${svgHtml}</div>
      <div style="font-size:0.86rem; font-weight:700; text-align:center;">${escapeHtml(subtitle)}</div>
      <div style="font-family:var(--font-mono); font-size:0.72rem; color:var(--muted); word-break:break-all; text-align:center;">${escapeHtml(url)}</div>
    </div>
    <button type="button" class="btn btn-primary btn-full" id="qr-copy">📋 Copiar Link</button>
    <button type="button" class="btn btn-dark btn-full" id="modal-ok">Fechar</button>
  `);
  document.getElementById('modal-close').addEventListener('click', closeModal);
  document.getElementById('modal-ok').addEventListener('click', closeModal);
  document.getElementById('qr-copy').addEventListener('click', () => {
    soundEngine.playTap();
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url).then(() => flashStamp('LINK COPIADO!', 'mint', 950)).catch(() => {});
    } else {
      flashStamp('COPIE ACIMA!', 'dark', 950);
    }
  });
}

function openManualModal() {
  soundEngine.playTap();
  const rulesHtml = LARPER_MANUAL.rules
    .map((r) => `
      <div class="rule-item">
        <div class="rule-num">${r.num}</div>
        <div>
          <div style="font-family:var(--font-display); font-weight:800; font-size:0.95rem;">${escapeHtml(r.title)}</div>
          <div style="font-size:0.84rem; color:var(--muted); margin-top:2px;">${escapeHtml(r.text)}</div>
        </div>
      </div>
    `).join('');

  openModal(`
    <div class="modal-title-row">
      <h2>📖 Manual do Larper</h2>
      <button type="button" class="icon-btn" id="modal-close" aria-label="Fechar">✕</button>
    </div>
    <div class="panel panel-yellow" style="box-shadow:var(--shadow-sm);">
      <div class="section-label">${escapeHtml(LARPER_MANUAL.slangTitle)}</div>
      <p style="margin:6px 0 0; font-size:0.88rem; font-weight:600;">${escapeHtml(LARPER_MANUAL.slangBody)}</p>
    </div>
    <div class="rule-item">
      <div class="rule-num">🦆</div>
      <div>
        <div style="font-family:var(--font-display); font-weight:800; font-size:0.95rem;">Novo modo: Nem a Pato! (LARPOU?)</div>
        <div style="font-size:0.84rem; color:var(--muted); margin-top:2px;">Chute números de fatos reais (cada um sobe o palpite). Achou que o amigo exagerou? Aperte <strong>LARPOU!</strong> Se era larp, você ganha <strong>+1 pt</strong>. Se era verdade, você perde <strong>-1 pt</strong>!</div>
      </div>
    </div>
    <div class="stack-sm">${rulesHtml}</div>
    <button type="button" class="btn btn-dark btn-full" id="modal-ok">Entendi! Vou farmar aura</button>
  `);
  document.getElementById('modal-close').addEventListener('click', closeModal);
  document.getElementById('modal-ok').addEventListener('click', () => { soundEngine.playTap(); closeModal(); });
}

function openCustomDeckModal() {
  soundEngine.playTap();
  const renderModal = () => {
    const listHtml = state.customCards.length === 0
      ? `<div class="text-muted text-center" style="padding:12px;">Nenhuma carta criada ainda. Crie uma piada interna!</div>`
      : state.customCards.map((c) => `
          <div class="custom-card-item">
            <div>
              <div style="font-weight:800; font-size:0.9rem;">${escapeHtml(c.title)}</div>
              <div class="text-muted" style="font-size:0.78rem;">Tema: ${escapeHtml(c.topic)}</div>
            </div>
            <button type="button" class="icon-btn" data-del-card="${c.id}" aria-label="Apagar carta">🗑️</button>
          </div>
        `).join('');

    openModal(`
      <div class="modal-title-row">
        <h2>✍️ Deck da Galera</h2>
        <button type="button" class="icon-btn" id="modal-close" aria-label="Fechar">✕</button>
      </div>
      <form id="custom-card-form" class="stack-sm">
        <div class="form-field"><label for="cc-title">Persona *</label><input id="cc-title" class="text-input" maxlength="80" placeholder="Ex: Especialista em airfryer" required /></div>
        <div class="form-field"><label for="cc-topic">Tema da conversa</label><input id="cc-topic" class="text-input" maxlength="90" placeholder="Ex: Qual o segredo do jantar perfeito?" /></div>
        <div class="form-field"><label for="cc-mission">Missão bônus (+1 pt)</label><input id="cc-mission" class="text-input" maxlength="100" placeholder="Ex: Diga que forno é coisa do passado" /></div>
        <div class="form-field"><label for="cc-posture">Dica de atuação</label><input id="cc-posture" class="text-input" maxlength="120" placeholder="Ex: Fale como se tivesse inventado o aparelho" /></div>
        <div class="form-field"><label for="cc-jargons">Jargões (vírgula)</label><input id="cc-jargons" class="text-input" maxlength="120" placeholder="Ex: crocante, 200 graus, sem óleo" /></div>
        <button type="submit" class="btn btn-primary btn-full">+ Salvar Carta</button>
      </form>
      <div class="section-label mt-2">SUAS CARTAS (${state.customCards.length})</div>
      <div class="stack-sm">${listHtml}</div>
    `);
    document.getElementById('modal-close').addEventListener('click', closeModal);
    document.getElementById('custom-card-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const title = document.getElementById('cc-title').value.trim();
      if (!title) return;
      saveCustomCard({ title, topic: document.getElementById('cc-topic').value, mission: document.getElementById('cc-mission').value, posture: document.getElementById('cc-posture').value, jargons: document.getElementById('cc-jargons').value, avoid: '' });
      state.customCards = loadCustomCards();
      if (!state.selectedDecks.includes('custom')) state.selectedDecks.push('custom');
      if (state.isHost && !state.online.selectedDecks.includes('custom')) { state.online.selectedDecks.push('custom'); broadcastOnlineState(); }
      soundEngine.playBadumtss();
      renderModal();
      if (state.screen === 'home') renderHome();
    });
    modalSheet.querySelectorAll('[data-del-card]').forEach((btn) => {
      btn.addEventListener('click', () => {
        soundEngine.playTap();
        state.customCards = deleteCustomCard(btn.dataset.delCard);
        if (!state.customCards.length) {
          state.selectedDecks = state.selectedDecks.filter((d) => d !== 'custom');
          state.online.selectedDecks = state.online.selectedDecks.filter((d) => d !== 'custom');
        }
        renderModal();
        if (state.screen === 'home') renderHome();
      });
    });
  };
  renderModal();
}

function openInstallGuide() {
  soundEngine.playTap();
  if (deferredInstallPrompt) {
    deferredInstallPrompt.prompt();
    deferredInstallPrompt.userChoice.finally(() => { deferredInstallPrompt = null; });
    return;
  }
  openModal(`
    <div class="modal-title-row"><h2>📲 Instalar no Celular</h2><button type="button" class="icon-btn" id="modal-close">✕</button></div>
    <p style="margin:0; font-size:0.9rem;">Instale o <strong>LARPOU!</strong> na tela inicial pra abrir em tela cheia e jogar até sem internet!</p>
    <div class="rule-item"><div class="rule-num">🍎</div><div><strong>iPhone (Safari):</strong> Compartilhar → <em>"Adicionar à Tela de Início"</em>.</div></div>
    <div class="rule-item"><div class="rule-num">🤖</div><div><strong>Android (Chrome):</strong> Menu (⋮) → <em>"Instalar app"</em>.</div></div>
    <button type="button" class="btn btn-dark btn-full" id="modal-ok">Fechou!</button>
  `);
  document.getElementById('modal-close').addEventListener('click', closeModal);
  document.getElementById('modal-ok').addEventListener('click', closeModal);
}

function openPeekModal(title, bodyHtml, cardRef = null) {
  soundEngine.playReveal();
  openModal(`
    <div class="modal-title-row"><h2>${title}</h2><button type="button" class="icon-btn" id="modal-close">✕</button></div>
    <div class="secret-dossier">${bodyHtml}</div>
    <button type="button" class="btn btn-dark btn-full" id="modal-ok">Esconder e voltar</button>
  `);
  bindJargonChips(modalSheet, cardRef);
  document.getElementById('modal-close').addEventListener('click', closeModal);
  document.getElementById('modal-ok').addEventListener('click', () => { soundEngine.playTap(); closeModal(); });
}

// =======================
// ONLINE MULTIPLAYER ENGINE (HARDENED v3)
// =======================
function startHostHeartbeat() {
  if (hostHeartbeatTimer) clearInterval(hostHeartbeatTimer);
  hostHeartbeatTimer = setInterval(() => {
    if (!state.inRoom || !state.isHost) return;
    if (['playing', 'm2_playing', 'm3_playing', 'pato_playing'].includes(state.online.phase)) {
      broadcastOnlineState(false);
    }
  }, 4000);
}

function startGuestJoinRetry() {
  if (guestJoinRetryTimer) clearInterval(guestJoinRetryTimer);
  guestJoinRetryTimer = setInterval(() => {
    if (!state.inRoom || state.isHost) {
      clearInterval(guestJoinRetryTimer);
      guestJoinRetryTimer = null;
      return;
    }
    if (!state.hasReceivedHostState) {
      sendJoinPing();
    }
  }, 1800);
}

function leaveRoom(goHome = true) {
  stopOnlineTimers();
  stopSyncLoops();
  if (state.inRoom && !state.isHost) {
    try { roomClient.publishAction({ type: 'LEAVE', playerId: state.profile.id }); } catch {}
  }
  roomClient.disconnect();
  state.inRoom = false;
  state.isHost = false;
  state.roomCode = '';
  state.lastRenderedKey = '';
  state.hasReceivedHostState = false;
  state.privateCard = null;
  state.privateRole = null;
  state.privateTwists = [];
  updateUrlRoomParam('');
  if (goHome) renderHome();
}

function broadcastOnlineState(bumpRev = true) {
  if (!state.isHost || !state.inRoom) return;
  if (bumpRev) state.online.rev += 1;
  if (['playing', 'm2_playing', 'm3_playing'].includes(state.online.phase) && state.hostTimerEndsAt > 0) {
    state.online.timerRemainingMs = Math.max(0, state.hostTimerEndsAt - Date.now());
  }
  roomClient.publishPublic({ type: 'STATE', online: state.online });
}

function sendJoinPing() {
  if (!state.inRoom || state.isHost) return;
  roomClient.publishAction({
    type: 'JOIN',
    player: { id: state.profile.id, name: state.profile.name, emoji: state.profile.emoji }
  });
  roomClient.publishAction({ type: 'SYNC_REQ', playerId: state.profile.id });
}

function requestManualSync() {
  soundEngine.playTap();
  if (state.isHost) {
    broadcastOnlineState(false);
    flashStamp('SALA SINCRONIZADA!', 'mint', 800);
  } else {
    roomClient.ensureAllConnected(false);
    sendJoinPing();
    flashStamp('SINCRONIZANDO...', 'dark', 800);
  }
}

function createOnlineRoom() {
  const name = state.profile.name.trim();
  if (!name) { flashStamp('COLOQUE SEU APELIDO!', 'crimson', 1200); return; }
  soundEngine.playTap();
  state.roomCode = generateRoomCode();
  state.isHost = true;
  state.inRoom = true;
  state.lastRenderedKey = '';
  state.hasReceivedHostState = true;
  state.usedCardIds = [];
  state.usedPoserIds = [];
  state.usedQuestionIndices = [];
  state.usedTwistIndices = [];
  state.usedPatoIds = [];
  state.online = {
    sessionId: `s_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    rev: 1,
    phase: 'lobby',
    mode: state.mode,
    selectedDecks: [...state.selectedDecks],
    selectedPoserDecks: [...state.selectedPoserDecks],
    selectedPatoCats: [...state.selectedPatoCats],
    poserLarperCount: 1,
    roundDuration: state.roundDuration,
    roundNumber: 0,
    turnIndex: 0,
    players: [{ id: state.profile.id, name, emoji: state.profile.emoji, isHost: true, score: 0, missions: 0, guesses: 0, breaks: 0, larpWins: 0 }],
    larperId: null, topic: '', question: '', timerRemainingMs: 0,
    twistsCount: 0, guessAuthors: [], revealedCard: null, revealedGuesses: [], revealedTwists: [],
    selectedGuessers: [], larperBonusAwarded: true, missionDone: false, brokeCharacter: false,
    m2Category: '', m2Question: '', m2Votes: {}, m2RevealedTopic: '', m2LarperIds: [], m2Caught: false, m2AccusedName: '', m2VoteBreakdown: [],
    m3PublicCard: null, m3Survived: false, m3BustedBy: '',
    patoCategory: '', patoQuestion: '', patoUnit: '', patoBluffHint: '', patoCurrentBid: 0,
    patoLastBidderId: null, patoTurnId: null, patoHistory: [], patoReveal: null
  };
  updateUrlRoomParam(state.roomCode);
  roomClient.connect(state.roomCode, state.profile.id);
  startHostHeartbeat();
  renderOnlineScreen(true);
}

function joinOnlineRoom(codeRaw) {
  const name = state.profile.name.trim();
  const code = String(codeRaw || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (!name) { flashStamp('COLOQUE SEU APELIDO!', 'crimson', 1200); return; }
  if (code.length < 3) { flashStamp('CÓDIGO INVÁLIDO!', 'crimson', 1200); return; }
  soundEngine.playTap();
  state.roomCode = code;
  state.isHost = false;
  state.inRoom = true;
  state.lastRenderedKey = '';
  state.hasReceivedHostState = false;
  state.privateCard = null;
  state.privateRole = null;
  state.privateTwists = [];
  state.online = {
    ...state.online,
    sessionId: '',
    rev: 0,
    phase: 'lobby',
    players: [{ id: state.profile.id, name, emoji: state.profile.emoji, isHost: false, score: 0, missions: 0, guesses: 0, breaks: 0, larpWins: 0 }]
  };
  updateUrlRoomParam(code);
  roomClient.connect(code, state.profile.id);
  sendJoinPing();
  startGuestJoinRetry();
  renderOnlineScreen(true);
}

function sendPrivateStateForPlayer(playerId) {
  const o = state.online;
  if (o.phase === 'playing' && playerId === o.larperId && state.hostActiveCard) {
    roomClient.publishPrivate(playerId, { type: 'SECRET_CARD', card: state.hostActiveCard });
    if (state.hostTwistHistory.length > 0) {
      roomClient.publishPrivate(playerId, { type: 'SECRET_TWIST_SYNC', twists: state.hostTwistHistory });
    }
  } else if (o.phase === 'm2_playing' && state.hostM2Roles[playerId]) {
    roomClient.publishPrivate(playerId, { type: 'SECRET_ROLE', role: state.hostM2Roles[playerId] });
  }
}

// Connection listeners
roomClient.onStatus((status) => {
  state.connStatus = status;
  const pill = document.getElementById('conn-pill');
  if (pill) {
    pill.className = `conn-pill ${status}`;
    pill.innerHTML = `<span class="conn-dot"></span>${getConnLabel()}`;
  }
});

roomClient.onReady(() => {
  if (!state.inRoom) return;
  if (state.isHost) {
    broadcastOnlineState(false);
  } else {
    sendJoinPing();
  }
});

roomClient.onMessage(({ channel, data }) => {
  if (!data || !state.inRoom) return;

  // === HOST handles actions ===
  if (state.isHost && channel === 'act') {
    const o = state.online;
    if (data.type === 'JOIN' && data.player && data.player.id) {
      const existing = o.players.find((p) => p.id === data.player.id);
      if (!existing && o.players.length < 12) {
        o.players.push({
          id: data.player.id,
          name: String(data.player.name || 'Amigo').slice(0, 18),
          emoji: data.player.emoji || '🎭',
          isHost: false, score: 0, missions: 0, guesses: 0, breaks: 0, larpWins: 0
        });
        soundEngine.playTap();
      } else if (existing) {
        existing.name = String(data.player.name || existing.name).slice(0, 18);
        existing.emoji = data.player.emoji || existing.emoji;
      }
      broadcastOnlineState(true);
      sendPrivateStateForPlayer(data.player.id);
      renderOnlineScreen(false);
      return;
    }

    if (data.type === 'SYNC_REQ' && data.playerId) {
      broadcastOnlineState(false);
      sendPrivateStateForPlayer(data.playerId);
      return;
    }

    if (data.type === 'LEAVE' && data.playerId) {
      o.players = o.players.filter((p) => p.id !== data.playerId);
      broadcastOnlineState(true);
      renderOnlineScreen(false);
      return;
    }

    if (data.type === 'NEXT_QUESTION') {
      o.question = pickRandomQuestion();
      broadcastOnlineState(true);
      renderOnlineScreen(false);
      return;
    }

    if (data.type === 'SUBMIT_GUESS' && o.phase === 'playing') {
      const text = String(data.text || '').trim().slice(0, 120);
      if (!text) return;
      const author = o.players.find((p) => p.id === data.playerId);
      if (!author) return;
      state.hostAllGuesses = state.hostAllGuesses.filter((g) => g.playerId !== data.playerId);
      state.hostAllGuesses.push({ playerId: author.id, name: author.name, emoji: author.emoji, text });
      o.guessAuthors = state.hostAllGuesses.map((g) => g.playerId);
      soundEngine.playTap();
      broadcastOnlineState(true);
      renderOnlineScreen(false);
      return;
    }

    if (data.type === 'SEND_TWIST' && o.phase === 'playing') {
      hostTriggerTwist(data.fromName || 'A mesa');
      return;
    }

    if (data.type === 'M2_NEXT_Q' && o.phase === 'm2_playing') {
      o.m2Question = pickPoserQuestion(state.hostM2Topic, o.m2Question);
      broadcastOnlineState(true);
      patchOnlineM2Play();
      return;
    }

    if (data.type === 'M2_VOTE' && o.phase === 'm2_playing') {
      o.m2Votes[data.voterId] = data.targetId;
      broadcastOnlineState(true);
      if (Object.keys(o.m2Votes).length >= o.players.length) hostRevealM2();
      else renderOnlineScreen(false);
      return;
    }

    if (data.type === 'M3_BUST' && o.phase === 'm3_playing') {
      hostFinishM3(false, data.fromName || 'A mesa');
      return;
    }

    if (data.type === 'PATO_BID' && o.phase === 'pato_playing') {
      hostHandlePatoBid(data.playerId, Number(data.bid));
      return;
    }

    if (data.type === 'PATO_CALL' && o.phase === 'pato_playing') {
      hostHandlePatoCall(data.playerId);
      return;
    }

    if (data.type === 'SFX' && data.sfx) {
      playSfxByName(data.sfx);
      roomClient.publishPublic({ type: 'SFX', sfx: data.sfx });
      return;
    }
  }

  // === ALL CLIENTS handle public messages ===
  if (channel === 'pub') {
    if (data.type === 'STATE' && !state.isHost && data.online) {
      const inc = data.online;
      // Ignore stale / out-of-order packets from the same host session!
      if (state.online.sessionId && inc.sessionId === state.online.sessionId && inc.rev < state.online.rev) {
        return;
      }
      const prevPhase = state.online.phase;
      const prevRound = state.online.roundNumber;
      const isNewSession = inc.sessionId !== state.online.sessionId;
      state.hasReceivedHostState = true;
      state.online = inc;

      // Sync clock-skew-immune timer
      if (inc.timerRemainingMs > 0) {
        state.localTimerEndsAt = Date.now() + inc.timerRemainingMs;
      } else {
        state.localTimerEndsAt = 0;
      }

      if (isNewSession || inc.roundNumber !== prevRound || (inc.phase === 'playing' && prevPhase !== 'playing')) {
        state.myGuessSent = false;
        state.myGuessText = '';
        state.myPatoBidDraft = '';
        state.usedJargons = [];
        state.usedPoserJargons = [];
        state.privateTwists = [];
        if (inc.larperId !== state.profile.id) state.privateCard = null;
        if (state.privateRole && state.privateRole.roundNumber !== inc.roundNumber) state.privateRole = null;
      }

      if (inc.phase === 'reveal' && prevPhase !== 'reveal') {
        soundEngine.playSiren(); triggerShake(); flashStamp('LARP REVELADO!', 'crimson', 1000);
      } else if (inc.phase === 'm2_reveal' && prevPhase !== 'm2_reveal') {
        soundEngine.playSiren(); triggerShake(); flashStamp(inc.m2Caught ? 'POSER PEGO!' : 'ESCAPOU!', inc.m2Caught ? 'mint' : 'crimson', 1100);
      } else if (inc.phase === 'm3_result' && prevPhase !== 'm3_result') {
        if (inc.m3Survived) { soundEngine.playWin(); flashStamp('SOBREVIVEU!', 'mint', 1100); }
        else { soundEngine.playTrombone(); triggerShake(); flashStamp('DESMASCARADO!', 'crimson', 1100); }
      } else if (inc.phase === 'pato_reveal' && prevPhase !== 'pato_reveal' && inc.patoReveal) {
        if (inc.patoReveal.outcome === 'larp') { soundEngine.playSiren(); triggerShake(); flashStamp('🦆 ERA LARP! +1 PT', 'mint', 1200); }
        else if (inc.patoReveal.outcome === 'exact') { soundEngine.playWin(); flashStamp('🎯 NA MOSCA!', 'yellow', 1200); }
        else { soundEngine.playTrombone(); triggerShake(); flashStamp('❌ ERA VERDADE! -1 PT', 'crimson', 1200); }
      } else if (inc.phase === 'podium' && prevPhase !== 'podium') {
        soundEngine.playWin();
      }
      renderOnlineScreen(false);
      return;
    }

    if (data.type === 'SFX' && data.sfx) { playSfxByName(data.sfx); return; }
    if (data.type === 'TWIST_PING') {
      flashStamp('⚡ PLOT TWIST ENVIADO!', 'yellow', 1000);
      if (state.online.larperId !== state.profile.id) soundEngine.playTap();
    }
  }

  // === PRIVATE MESSAGES ===
  if (channel === 'priv') {
    if (data.type === 'SECRET_CARD' && data.card) {
      state.privateCard = data.card;
      state.usedJargons = [];
      soundEngine.playReveal();
      renderOnlineScreen(true);
      return;
    }
    if (data.type === 'SECRET_TWIST' && data.text) {
      state.privateTwists.unshift({ text: data.text, fromName: data.fromName || 'A mesa' });
      soundEngine.playTwist();
      triggerShake();
      flashStamp('⚡ PLOT TWIST!', 'yellow', 1200);
      patchOrRenderOnlineTwists();
      return;
    }
    if (data.type === 'SECRET_TWIST_SYNC' && Array.isArray(data.twists)) {
      state.privateTwists = data.twists.map((t) => ({ text: t, fromName: 'Sync' })).reverse();
      patchOrRenderOnlineTwists();
      return;
    }
    if (data.type === 'SECRET_ROLE' && data.role) {
      if (!state.privateRole || state.privateRole.roundNumber !== data.role.roundNumber) {
        state.usedPoserJargons = [];
      }
      state.privateRole = data.role;
      soundEngine.playReveal();
      renderOnlineScreen(true);
    }
  }
});

// === HOST GAME LOGIC ===
function hostStartMatch() {
  if (!state.isHost) return;
  const o = state.online;
  if (o.mode === 'poser' && o.players.length < 3) {
    flashStamp('MÍNIMO 3 JOGADORES!', 'crimson', 1300); soundEngine.playTrombone(); return;
  }
  if (o.players.length < 2) {
    flashStamp('AGUARDANDO 2+ JOGADORES!', 'crimson', 1300); return;
  }
  o.players.forEach((p) => { p.score = 0; p.missions = 0; p.guesses = 0; p.breaks = 0; p.larpWins = 0; });
  o.roundNumber = 0; o.turnIndex = 0;
  state.usedCardIds = []; state.usedPoserIds = []; state.usedPatoIds = [];
  if (o.mode === 'discover') hostStartM1Round();
  else if (o.mode === 'poser') hostStartM2Round();
  else if (o.mode === 'blitz') hostStartM3Round();
  else hostStartPatoRound();
}

function hostStartM1Round() {
  const o = state.online;
  o.roundNumber += 1;
  const larper = o.players[o.turnIndex % o.players.length];
  o.turnIndex += 1;
  const card = pickNextCard(o.selectedDecks);

  state.hostActiveCard = card;
  state.hostAllGuesses = [];
  state.hostTwistHistory = [];
  state.hostAutoTwistFired = false;
  state.hostAutoTimerDone = false;
  state.hostTimerEndsAt = Date.now() + o.roundDuration * 1000;
  state.localTimerEndsAt = state.hostTimerEndsAt;
  state.myGuessSent = false;
  state.myGuessText = '';
  state.privateTwists = [];
  state.usedJargons = [];

  o.phase = 'playing';
  o.larperId = larper.id;
  o.topic = card.topic;
  o.question = pickRandomQuestion();
  o.timerRemainingMs = o.roundDuration * 1000;
  o.twistsCount = 0;
  o.guessAuthors = [];
  o.revealedCard = null;
  o.revealedGuesses = [];
  o.revealedTwists = [];
  o.selectedGuessers = [];
  o.larperBonusAwarded = true;
  o.missionDone = false;
  o.brokeCharacter = false;

  broadcastOnlineState(true);
  if (larper.id === state.profile.id) { state.privateCard = card; soundEngine.playReveal(); }
  else { state.privateCard = null; roomClient.publishPrivate(larper.id, { type: 'SECRET_CARD', card }); }
  renderOnlineScreen(true);
}

function hostTriggerTwist(fromName = 'Sistema') {
  const o = state.online;
  if (o.phase !== 'playing' || !o.larperId) return;
  const text = pickRandomTwist();
  state.hostTwistHistory.push(text);
  o.twistsCount += 1;
  broadcastOnlineState(true);
  if (o.larperId === state.profile.id) {
    state.privateTwists.unshift({ text, fromName });
    soundEngine.playTwist(); triggerShake(); flashStamp('⚡ PLOT TWIST!', 'yellow', 1200);
    patchOrRenderOnlineTwists();
  } else {
    roomClient.publishPrivate(o.larperId, { type: 'SECRET_TWIST', text, fromName });
    roomClient.publishPublic({ type: 'TWIST_PING' });
    flashStamp('⚡ PLOT TWIST ENVIADO!', 'yellow', 1000);
  }
}

function hostRevealM1() {
  const o = state.online;
  o.phase = 'reveal';
  o.revealedCard = state.hostActiveCard;
  o.revealedGuesses = [...state.hostAllGuesses];
  o.revealedTwists = [...state.hostTwistHistory];
  state.hostTimerEndsAt = 0;
  soundEngine.playSiren(); triggerShake(); flashStamp('LARP REVELADO!', 'crimson', 1000);
  broadcastOnlineState(true);
  renderOnlineScreen(true);
}

function hostCommitM1Scores(goPodium = false) {
  const o = state.online;
  const larper = o.players.find((p) => p.id === o.larperId);
  o.selectedGuessers.forEach((pid) => {
    const p = o.players.find((x) => x.id === pid);
    if (p) { p.score += 2; p.guesses += 1; }
  });
  if (larper) {
    if (o.larperBonusAwarded) { larper.score += 2; larper.larpWins += 1; }
    if (o.missionDone) { larper.score += 1; larper.missions += 1; }
    if (o.brokeCharacter) { larper.score -= 1; larper.breaks += 1; }
  }
  if (goPodium) { o.phase = 'podium'; soundEngine.playWin(); broadcastOnlineState(true); renderOnlineScreen(true); }
  else { soundEngine.playBadumtss(); hostStartM1Round(); }
}

function hostStartM2Round() {
  const o = state.online;
  o.roundNumber += 1;
  const topic = pickNextPoserTopic(o.selectedPoserDecks);
  const larperCount = o.players.length >= 5 && o.poserLarperCount === 2 ? 2 : 1;
  const shuffledIds = [...o.players].sort(() => Math.random() - 0.5).map((p) => p.id);
  const larperIds = shuffledIds.slice(0, larperCount);

  state.hostM2Topic = topic;
  state.hostM2LarperId = larperIds[0];
  state.hostM2LarperIds = larperIds;
  state.hostM2Roles = {};
  state.usedPoserJargons = [];
  state.hostAutoTimerDone = false;
  state.hostTimerEndsAt = Date.now() + 90000;
  state.localTimerEndsAt = state.hostTimerEndsAt;

  o.phase = 'm2_playing';
  o.larperId = null;
  o.m2Category = topic.category;
  o.m2Question = pickPoserQuestion(topic);
  o.timerRemainingMs = 90000;
  o.m2Votes = {};
  o.m2RevealedTopic = '';
  o.m2LarperIds = [];
  o.m2Caught = false;
  o.m2AccusedName = '';
  o.m2VoteBreakdown = [];

  broadcastOnlineState(true);
  o.players.forEach((p) => {
    const isLarper = larperIds.includes(p.id);
    const role = isLarper
      ? {
          roundNumber: o.roundNumber,
          isLarper: true,
          category: topic.category,
          tips: topic.larperSurvivalTips,
          jargons: topic.larperJargons || ['equilíbrio', 'depende', 'ritual'],
          larperCount
        }
      : {
          roundNumber: o.roundNumber,
          isLarper: false,
          topic: topic.topic,
          category: topic.category,
          tips: topic.expertTips,
          larperCount
        };
    state.hostM2Roles[p.id] = role;
    if (p.id === state.profile.id) { state.privateRole = role; soundEngine.playReveal(); }
    else roomClient.publishPrivate(p.id, { type: 'SECRET_ROLE', role });
  });
  renderOnlineScreen(true);
}

function hostRevealM2() {
  const o = state.online;
  const larperIds = state.hostM2LarperIds?.length ? state.hostM2LarperIds : [state.hostM2LarperId];
  const counts = {};
  Object.values(o.m2Votes).forEach((tid) => { counts[tid] = (counts[tid] || 0) + 1; });
  let accusedId = o.players[0]?.id, maxVotes = -1;
  for (const [tid, cnt] of Object.entries(counts)) { if (cnt > maxVotes) { maxVotes = cnt; accusedId = tid; } }
  const caught = larperIds.includes(accusedId);
  const accused = o.players.find((p) => p.id === accusedId);

  const breakdown = Object.entries(o.m2Votes).map(([voterId, targetId]) => {
    const v = o.players.find((p) => p.id === voterId);
    const t = o.players.find((p) => p.id === targetId);
    return {
      voter: v ? `${v.emoji} ${v.name}` : '?',
      target: t ? `${t.emoji} ${t.name}` : '?',
      hit: larperIds.includes(targetId)
    };
  });

  if (caught) {
    o.players.forEach((p) => {
      if (!larperIds.includes(p.id)) { p.score += 1; p.guesses += 1; }
      else p.breaks += 1;
    });
  } else {
    larperIds.forEach((lid) => {
      const lp = o.players.find((p) => p.id === lid);
      if (lp) { lp.score += 3; lp.larpWins += 1; }
    });
  }

  state.hostTimerEndsAt = 0;
  o.phase = 'm2_reveal';
  o.larperId = larperIds[0];
  o.m2LarperIds = larperIds;
  o.m2RevealedTopic = state.hostM2Topic.topic;
  o.m2Caught = caught;
  o.m2AccusedName = accused ? accused.name : 'alguém';
  o.m2VoteBreakdown = breakdown;
  soundEngine.playSiren(); triggerShake(); flashStamp(caught ? 'POSER PEGO!' : 'ESCAPOU!', caught ? 'mint' : 'crimson', 1100);
  broadcastOnlineState(true);
  renderOnlineScreen(true);
}

function hostStartM3Round() {
  const o = state.online;
  o.roundNumber += 1;
  const larper = o.players[o.turnIndex % o.players.length];
  o.turnIndex += 1;
  o.phase = 'm3_prep';
  o.larperId = larper.id;
  o.m3PublicCard = pickNextCard(o.selectedDecks);
  o.question = pickRandomQuestion();
  o.m3Survived = false;
  o.m3BustedBy = '';
  state.hostAutoTimerDone = false;
  broadcastOnlineState(true);
  renderOnlineScreen(true);
}

function hostGoM3Play() {
  const o = state.online;
  o.phase = 'm3_playing';
  state.hostTimerEndsAt = Date.now() + 30000;
  state.localTimerEndsAt = state.hostTimerEndsAt;
  o.timerRemainingMs = 30000;
  soundEngine.playReveal();
  broadcastOnlineState(true);
  renderOnlineScreen(true);
}

function hostFinishM3(survived, bustedBy = '') {
  const o = state.online;
  if (o.phase !== 'm3_playing') return;
  const larper = o.players.find((p) => p.id === o.larperId);
  o.phase = 'm3_result';
  o.m3Survived = survived;
  o.m3BustedBy = bustedBy;
  state.hostTimerEndsAt = 0;
  if (larper) { if (survived) { larper.score += 2; larper.larpWins += 1; } else larper.breaks += 1; }
  if (survived) { soundEngine.playWin(); flashStamp('SOBREVIVEU!', 'mint', 1100); }
  else { soundEngine.playTrombone(); triggerShake(); flashStamp('DESMASCARADO!', 'crimson', 1100); }
  broadcastOnlineState(true);
  renderOnlineScreen(true);
}

// === MODE 4: NEM A PATO! (LARPOU?) HOST LOGIC ===
function hostStartPatoRound() {
  const o = state.online;
  o.roundNumber += 1;
  const card = pickNextPatoCard(o.selectedPatoCats);
  const starter = o.players[o.turnIndex % o.players.length];
  o.turnIndex += 1;
  state.hostPatoCard = card;
  state.myPatoBidDraft = '';

  o.phase = 'pato_playing';
  o.patoCategory = card.category;
  o.patoQuestion = card.question;
  o.patoUnit = card.unit;
  o.patoBluffHint = card.bluffHint;
  o.patoCurrentBid = 0;
  o.patoLastBidderId = null;
  o.patoTurnId = starter.id;
  o.patoHistory = [];
  o.patoReveal = null;

  broadcastOnlineState(true);
  renderOnlineScreen(true);
}

function hostHandlePatoBid(playerId, rawBid) {
  const o = state.online;
  if (o.phase !== 'pato_playing') return;
  const bid = Math.floor(Number(rawBid));
  if (!Number.isFinite(bid) || bid <= o.patoCurrentBid) return;
  const player = o.players.find((p) => p.id === playerId);
  if (!player) return;
  const doubled = o.patoCurrentBid > 0 && bid >= o.patoCurrentBid * 2;
  o.patoHistory.push({ playerId: player.id, name: player.name, emoji: player.emoji, bid, doubled });
  o.patoCurrentBid = bid;
  o.patoLastBidderId = player.id;
  const idx = o.players.findIndex((p) => p.id === player.id);
  const nextPlayer = o.players[(idx + 1) % o.players.length];
  o.patoTurnId = nextPlayer.id;
  soundEngine.playTap();
  broadcastOnlineState(true);
  renderOnlineScreen(false);
}

function hostHandlePatoCall(challengerId) {
  const o = state.online;
  if (o.phase !== 'pato_playing' || o.patoCurrentBid <= 0 || !state.hostPatoCard) return;
  if (challengerId === o.patoLastBidderId) return;
  const challenger = o.players.find((p) => p.id === challengerId);
  const bidder = o.players.find((p) => p.id === o.patoLastBidderId);
  const ans = state.hostPatoCard.answer;
  const bid = o.patoCurrentBid;

  let outcome = 'true';
  if (bid > ans) {
    outcome = 'larp';
    if (challenger) { challenger.score += 1; challenger.guesses += 1; }
    if (bidder) { bidder.breaks += 1; }
  } else if (bid === ans) {
    outcome = 'exact';
    if (challenger) { challenger.score -= 1; challenger.breaks += 1; }
    if (bidder) { bidder.score += 2; bidder.larpWins += 1; }
  } else {
    outcome = 'true';
    if (challenger) { challenger.score -= 1; challenger.breaks += 1; }
    if (bidder) { bidder.score += 1; bidder.larpWins += 1; }
  }

  o.phase = 'pato_reveal';
  o.patoReveal = {
    answer: ans,
    unit: state.hostPatoCard.unit,
    fact: state.hostPatoCard.fact,
    bid,
    challengerName: challenger ? `${challenger.emoji} ${challenger.name}` : 'Desafiante',
    bidderName: bidder ? `${bidder.emoji} ${bidder.name}` : 'Autor',
    outcome
  };

  if (outcome === 'larp') { soundEngine.playSiren(); triggerShake(); flashStamp('🦆 ERA LARP! +1 PT', 'mint', 1200); }
  else if (outcome === 'exact') { soundEngine.playWin(); flashStamp('🎯 NA MOSCA!', 'yellow', 1200); }
  else { soundEngine.playTrombone(); triggerShake(); flashStamp('❌ ERA VERDADE! -1 PT', 'crimson', 1200); }
  broadcastOnlineState(true);
  renderOnlineScreen(true);
}

// =======================
// RENDER: HOME SCREEN
// =======================
function renderHome() {
  stopTimer();
  stopOnlineTimers();
  state.lastRenderedKey = 'home';
  state.screen = 'home';

  const canStartLocal = state.mode === 'poser' ? state.players.length >= 3 : state.players.length >= 2;

  appEl.innerHTML = `
    <div class="screen">
      <section class="hero">
        <div class="hero-top">
          <h1>LARPOU!</h1>
          <span class="stamp">BR 2026</span>
        </div>
        <p class="hero-sub"><strong>222 cartas</strong>: Pop, Shitpost BR, 64 temas no <strong>🕵️ Acha o Poser</strong> e 72 fatos no <strong>🦆 Nem a Pato!</strong> — ao vivo ou num celular só.</p>
        <div class="quick-row">
          <button type="button" class="btn btn-sm btn-yellow" id="btn-home-qr">📱 QR Code</button>
          <button type="button" class="btn btn-sm" id="btn-open-manual">📖 Manual</button>
          <button type="button" class="btn btn-sm" id="btn-open-custom">✍️ Cartas (${state.customCards.length})</button>
          <button type="button" class="btn btn-sm" id="btn-install">📲 App</button>
        </div>
      </section>

      <div class="playstyle-tabs" role="tablist">
        <button type="button" class="playstyle-tab ${state.playStyle === 'online' ? 'active' : ''}" data-ps="online">
          🌐 Sala Online
          <span>Cada um no seu celular</span>
        </button>
        <button type="button" class="playstyle-tab ${state.playStyle === 'local' ? 'active' : ''}" data-ps="local">
          📱 1 Celular
          <span>Passa-o-celular offline</span>
        </button>
      </div>

      ${state.playStyle === 'online' ? renderOnlineEntryMarkup() : renderLocalSetupMarkup(canStartLocal)}
    </div>
  `;

  document.getElementById('btn-home-qr').addEventListener('click', () => {
    openQrModal('📱 QR Code do Site', getSiteShareUrl(), 'Aponte a câmera do celular dos amigos para abrir o LARPOU!');
  });
  document.getElementById('btn-open-manual').addEventListener('click', openManualModal);
  document.getElementById('btn-open-custom').addEventListener('click', openCustomDeckModal);
  document.getElementById('btn-install').addEventListener('click', openInstallGuide);

  appEl.querySelectorAll('[data-ps]').forEach((btn) => {
    btn.addEventListener('click', () => { soundEngine.playTap(); state.playStyle = btn.dataset.ps; renderHome(); });
  });

  if (state.playStyle === 'online') bindOnlineEntry();
  else bindLocalSetup();
}

function renderOnlineEntryMarkup() {
  const avatarChoices = PLAYER_EMOJIS.map(
    (em) => `<button type="button" class="avatar-opt ${state.profile.emoji === em ? 'selected' : ''}" data-avatar="${em}">${em}</button>`
  ).join('');

  return `
    <section class="panel stack-sm">
      <div class="section-label">1. SEU PERFIL NA SALA</div>
      <div class="form-field">
        <label for="profile-name">Seu apelido</label>
        <input id="profile-name" class="text-input" maxlength="18" placeholder="Ex: Gabriel, Bia, Rafa..." value="${escapeHtml(state.profile.name)}" />
      </div>
      <div class="avatar-picker">${avatarChoices}</div>
    </section>

    <section class="panel panel-yellow stack-sm">
      <div class="section-label">2. ENTRAR OU CRIAR SALA</div>
      <button type="button" id="btn-create-room" class="btn btn-primary btn-full btn-lg">🚀 CRIAR SALA ONLINE</button>
      <div style="text-align:center; font-family:var(--font-mono); font-size:0.72rem; font-weight:700;">— OU ENTRE COM CÓDIGO —</div>
      <form id="join-room-form" class="row">
        <input id="join-code-input" class="text-input code-input" maxlength="6" placeholder="ABCD" value="${escapeHtml(state.joinCodeInput)}" style="flex:1;" />
        <button type="submit" class="btn btn-dark" style="min-height:44px; padding:0 18px;">Entrar →</button>
      </form>
      <div style="font-size:0.78rem; font-weight:600; opacity:0.85;">Sem login! A sala gera um <strong>QR Code</strong> instantâneo pros amigos escanearem.</div>
    </section>
  `;
}

function bindOnlineEntry() {
  const nameInput = document.getElementById('profile-name');
  nameInput.addEventListener('input', () => { state.profile.name = nameInput.value.slice(0, 18); saveProfile(state.profile); });

  appEl.querySelectorAll('[data-avatar]').forEach((btn) => {
    btn.addEventListener('click', () => {
      soundEngine.playTap();
      state.profile.emoji = btn.dataset.avatar;
      saveProfile(state.profile);
      appEl.querySelectorAll('[data-avatar]').forEach((b) => b.classList.toggle('selected', b.dataset.avatar === state.profile.emoji));
    });
  });

  document.getElementById('btn-create-room').addEventListener('click', () => {
    state.profile.name = nameInput.value.trim(); saveProfile(state.profile); createOnlineRoom();
  });

  const codeInput = document.getElementById('join-code-input');
  codeInput.addEventListener('input', () => {
    state.joinCodeInput = codeInput.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
    codeInput.value = state.joinCodeInput;
  });

  document.getElementById('join-room-form').addEventListener('submit', (e) => {
    e.preventDefault();
    state.profile.name = nameInput.value.trim(); saveProfile(state.profile); joinOnlineRoom(codeInput.value);
  });
}

function renderLocalSetupMarkup(canStartLocal) {
  const playersHtml = state.players
    .map((p) => `
      <span class="player-chip">
        <span>${p.emoji}</span>
        <span>${escapeHtml(p.name)}</span>
        ${state.players.length > 2 ? `<button type="button" class="chip-remove" data-remove-player="${p.id}" aria-label="Remover ${escapeHtml(p.name)}">×</button>` : ''}
      </span>
    `).join('');

  return `
    <section class="panel">
      <div class="panel-header">
        <span class="section-label">1. Escolha o Modo</span>
        <span class="badge badge-dark">4 modos</span>
      </div>
      <div class="mode-list">
        <button type="button" class="mode-card ${state.mode === 'discover' ? 'active' : ''}" data-mode="discover">
          <div class="mode-emoji">🎯</div>
          <div class="mode-info">
            <div class="mode-title"><span>Descubra o LARP</span><span class="mode-meta">2+ JOG.</span></div>
            <div class="mode-desc">1 atua com persona secreta + dicas. A mesa interroga!</div>
          </div>
        </button>
        <button type="button" class="mode-card ${state.mode === 'pato' ? 'active' : ''}" data-mode="pato">
          <div class="mode-emoji">🦆</div>
          <div class="mode-info">
            <div class="mode-title"><span>Nem a Pato! (LARPOU?)</span><span class="mode-meta">2+ JOG.</span></div>
            <div class="mode-desc">Chute números de fatos reais! Grite LARPOU! se exagerarem (+1 / -1 pt).</div>
          </div>
        </button>
        <button type="button" class="mode-card ${state.mode === 'poser' ? 'active' : ''}" data-mode="poser">
          <div class="mode-emoji">🕵️</div>
          <div class="mode-info">
            <div class="mode-title"><span>Acha o Poser</span><span class="mode-meta">3+ JOG.</span></div>
            <div class="mode-desc">Todos sabem o tema menos 1 Larper que blefa como especialista!</div>
          </div>
        </button>
        <button type="button" class="mode-card ${state.mode === 'blitz' ? 'active' : ''}" data-mode="blitz">
          <div class="mode-emoji">⚡</div>
          <div class="mode-info">
            <div class="mode-title"><span>Relâmpago 30s</span><span class="mode-meta">2+ JOG.</span></div>
            <div class="mode-desc">Todo mundo vê o LARP! Sobreviva 30s de perguntas sem rir.</div>
          </div>
        </button>
      </div>
    </section>

    <section class="panel">
      <div class="panel-header"><span class="section-label">2. Quem vai jogar? (${state.players.length})</span></div>
      <form id="add-player-form" class="player-input-row">
        <input id="player-name-input" class="text-input" type="text" maxlength="18" placeholder="Nome do amigo..." />
        <button type="submit" class="btn btn-dark" style="min-height:44px; padding:0 16px;">+ Add</button>
      </form>
      <div class="chips-wrap">${playersHtml}</div>
      ${state.mode === 'poser' && state.players.length < 3 ? `<div class="mt-2" style="font-size:0.8rem; color:var(--crimson); font-weight:700;">⚠️ Adicione pelo menos 3 jogadores pro modo Acha o Poser.</div>` : ''}
    </section>

    ${['discover', 'blitz'].includes(state.mode) ? `
    <section class="panel">
      <div class="panel-header"><span class="section-label">3. Baralhos (8 temas BR)</span><span class="badge">${getAvailableCards(state.selectedDecks).length} cartas</span></div>
      ${renderDeckGrid(state.selectedDecks, true)}
    </section>` : ''}

    ${state.mode === 'poser' ? `
    <section class="panel stack-sm">
      <div class="panel-header"><span class="section-label">3. Temas do Acha o Poser</span><span class="badge">${getAvailablePoserTopics(state.selectedPoserDecks).length} temas</span></div>
      ${renderPoserDeckGrid(state.selectedPoserDecks)}
      ${state.players.length >= 5 ? `
      <div class="dossier-block">
        <div class="section-label" style="margin-bottom:6px;">QUANTOS LARPERS?</div>
        <div class="seg-group">
          <button type="button" class="seg-btn ${state.poserLarperCount === 1 ? 'active' : ''}" data-lcnt="1">1 Larper</button>
          <button type="button" class="seg-btn ${state.poserLarperCount === 2 ? 'active' : ''}" data-lcnt="2">2 Larpers (Caos!)</button>
        </div>
      </div>` : ''}
    </section>` : ''}

    ${state.mode === 'pato' ? `
    <section class="panel panel-yellow stack-sm">
      <div class="panel-header"><span class="section-label">🦆 Categorias Nem a Pato!</span><span class="badge badge-dark">${getAvailablePatoCards(state.selectedPatoCats).length} fatos</span></div>
      ${renderPatoCatGrid(state.selectedPatoCats)}
      <div style="font-size:0.8rem; font-weight:600;">Cada chute precisa ser maior até alguém gritar <strong>LARPOU!</strong> (+1 / -1 pt).</div>
    </section>` : ''}

    ${state.mode === 'discover' ? `
    <section class="panel">
      <div class="panel-header"><span class="section-label">4. Tempo da Rodada</span></div>
      <div class="seg-group">${[60, 90, 120].map((s) => `<button type="button" class="seg-btn ${state.roundDuration === s ? 'active' : ''}" data-dur="${s}">${s}s</button>`).join('')}</div>
    </section>` : ''}

    <button type="button" id="btn-start" class="btn btn-primary btn-full btn-lg" ${canStartLocal ? '' : 'disabled'}>🚀 COMEÇAR A ZOEIRA!</button>
  `;
}

function bindLocalSetup() {
  appEl.querySelectorAll('[data-mode]').forEach((btn) => { btn.addEventListener('click', () => { soundEngine.playTap(); state.mode = btn.dataset.mode; renderHome(); }); });
  document.getElementById('add-player-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('player-name-input');
    const name = input.value.trim();
    if (!name || state.players.length >= 12) return;
    state.players.push({ id: `p_${Date.now()}`, name, emoji: PLAYER_EMOJIS[state.players.length % PLAYER_EMOJIS.length], score: 0, missions: 0, guesses: 0, breaks: 0, larpWins: 0 });
    persistPlayers(); soundEngine.playTap(); renderHome();
  });
  appEl.querySelectorAll('[data-remove-player]').forEach((btn) => { btn.addEventListener('click', () => { soundEngine.playTap(); state.players = state.players.filter((p) => p.id !== btn.dataset.removePlayer); persistPlayers(); renderHome(); }); });
  appEl.querySelectorAll('[data-preset]').forEach((btn) => { btn.addEventListener('click', () => { soundEngine.playTap(); state.selectedDecks = applyDeckPreset(btn.dataset.preset); renderHome(); }); });
  appEl.querySelectorAll('[data-deck]').forEach((btn) => {
    btn.addEventListener('click', () => {
      soundEngine.playTap();
      const id = btn.dataset.deck;
      if (state.selectedDecks.includes(id)) { if (state.selectedDecks.length === 1) return; state.selectedDecks = state.selectedDecks.filter((d) => d !== id); }
      else state.selectedDecks.push(id);
      renderHome();
    });
  });
  appEl.querySelectorAll('[data-ppreset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      soundEngine.playTap();
      state.selectedPoserDecks = btn.dataset.ppreset === 'viral' ? ['pop_net', 'cult_trend'] : [...DEFAULT_POSER_DECKS];
      renderHome();
    });
  });
  appEl.querySelectorAll('[data-pdeck]').forEach((btn) => {
    btn.addEventListener('click', () => {
      soundEngine.playTap();
      const id = btn.dataset.pdeck;
      if (state.selectedPoserDecks.includes(id)) { if (state.selectedPoserDecks.length === 1) return; state.selectedPoserDecks = state.selectedPoserDecks.filter((d) => d !== id); }
      else state.selectedPoserDecks.push(id);
      renderHome();
    });
  });
  appEl.querySelectorAll('[data-lcnt]').forEach((btn) => {
    btn.addEventListener('click', () => { soundEngine.playTap(); state.poserLarperCount = Number(btn.dataset.lcnt); renderHome(); });
  });
  appEl.querySelectorAll('[data-patocat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      soundEngine.playTap();
      const cat = btn.dataset.patocat;
      if (state.selectedPatoCats.includes(cat)) { if (state.selectedPatoCats.length === 1) return; state.selectedPatoCats = state.selectedPatoCats.filter((c) => c !== cat); }
      else state.selectedPatoCats.push(cat);
      renderHome();
    });
  });
  appEl.querySelectorAll('[data-dur]').forEach((btn) => { btn.addEventListener('click', () => { soundEngine.playTap(); state.roundDuration = Number(btn.dataset.dur); renderHome(); }); });
  document.getElementById('btn-start').addEventListener('click', startLocalMatch);
}

// =======================
// ONLINE RENDER WITH NON-DESTRUCTIVE PATCHING!
// =======================
function renderOnlineHeader() {
  return `
    <div class="case-header">
      <span class="badge badge-dark">SALA ${escapeHtml(state.roomCode)}</span>
      <div class="row" style="gap:6px;">
        <span id="conn-pill" class="conn-pill ${state.connStatus}"><span class="conn-dot"></span>${getConnLabel()}</span>
        <button type="button" id="btn-manual-sync" class="icon-btn" style="min-width:32px; min-height:30px; padding:0 6px; font-size:0.8rem;" title="Sincronizar sala" aria-label="Sincronizar sala">↻</button>
      </div>
    </div>
  `;
}

function bindHeaderSync() {
  const b = document.getElementById('btn-manual-sync');
  if (b) b.addEventListener('click', requestManualSync);
}

function computeOnlineRenderKey() {
  const o = state.online;
  const roleTag = o.larperId === state.profile.id ? 'L' : 'D';
  const hasPriv = state.privateCard ? '1' : state.privateRole ? '1' : '0';
  return `on_${o.phase}_r${o.roundNumber}_${roleTag}_${state.isHost ? 'H' : 'G'}_${hasPriv}`;
}

function patchOrRenderOnlineTwists() {
  const slot = document.getElementById('o-twist-list');
  if (!slot) {
    renderOnlineScreen(true);
    return;
  }
  slot.innerHTML = state.privateTwists.map((tw) => `
    <div class="twist-banner">
      <div>
        <div style="font-family:var(--font-display); font-weight:800; font-size:0.9rem;">⚡ PLOT TWIST DE ${escapeHtml(tw.fromName.toUpperCase())}!</div>
        <div style="font-weight:700; font-size:0.9rem; margin-top:2px;">${escapeHtml(tw.text)}</div>
      </div>
    </div>
  `).join('');
}

function renderOnlineScreen(force = false) {
  state.screen = 'online';
  const o = state.online;
  const key = computeOnlineRenderKey();

  // NON-DESTRUCTIVE PATCH when staying on the same phase/round/role (prevents input wiping!)
  if (!force && state.lastRenderedKey === key) {
    if (o.phase === 'lobby') { patchOnlineLobby(); return; }
    if (o.phase === 'playing') { patchOnlineM1Play(); return; }
    if (o.phase === 'm2_playing') { patchOnlineM2Play(); return; }
    if (o.phase === 'pato_playing') { patchOnlinePatoPlay(); return; }
  }

  stopOnlineTimers();
  state.lastRenderedKey = key;

  if (o.phase === 'lobby') return renderOnlineLobby();
  if (o.phase === 'playing') return renderOnlineM1Play();
  if (o.phase === 'reveal') return renderOnlineM1Reveal();
  if (o.phase === 'm2_playing') return renderOnlineM2Play();
  if (o.phase === 'm2_reveal') return renderOnlineM2Reveal();
  if (o.phase === 'm3_prep') return renderOnlineM3Prep();
  if (o.phase === 'm3_playing') return renderOnlineM3Play();
  if (o.phase === 'm3_result') return renderOnlineM3Result();
  if (o.phase === 'pato_playing') return renderOnlinePatoPlay();
  if (o.phase === 'pato_reveal') return renderOnlinePatoReveal();
  if (o.phase === 'podium') return renderOnlinePodium();
}

function buildOnlineLobbyPlayersHtml() {
  return state.online.players.map((p) => `
    <div class="room-player-row ${p.id === state.profile.id ? 'me' : ''}">
      <span>${p.emoji} ${escapeHtml(p.name)} ${p.id === state.profile.id ? '<span class="badge badge-yellow">Você</span>' : ''}</span>
      <span>${p.isHost ? '👑 Host' : '🟢'}</span>
    </div>
  `).join('');
}

function patchOnlineLobby() {
  const o = state.online;
  if (state.isHost && o.mode === 'poser') {
    const hasToggle = Boolean(document.querySelector('[data-olcnt]'));
    const shouldHaveToggle = o.players.length >= 5;
    if (hasToggle !== shouldHaveToggle) {
      renderOnlineLobby();
      return;
    }
  }
  const cnt = document.getElementById('lobby-player-count');
  const list = document.getElementById('lobby-player-list');
  if (cnt) cnt.textContent = `JOGADORES NA SALA (${o.players.length})`;
  if (list) list.innerHTML = buildOnlineLobbyPlayersHtml();

  if (state.isHost) {
    const startBtn = document.getElementById('btn-online-start');
    if (startBtn) {
      const canStart = o.mode === 'poser' ? o.players.length >= 3 : o.players.length >= 2;
      startBtn.disabled = !canStart;
      startBtn.textContent = canStart ? '🚀 COMEÇAR PARTIDA!' : `Aguardando ${o.mode === 'poser' ? '3+' : '2+'} jogadores...`;
    }
  } else {
    const gm = document.getElementById('guest-mode-label');
    if (gm) gm.innerHTML = `Modo: <strong>${modeLabel(o.mode)}</strong>`;
  }
}

function renderOnlineLobby() {
  const o = state.online;
  const shareUrl = getRoomShareUrl(state.roomCode);
  const waText = encodeURIComponent(`🎭 Entra na minha sala do LARPOU! Código: ${state.roomCode}\n${shareUrl}`);
  const canStart = o.mode === 'poser' ? o.players.length >= 3 : o.players.length >= 2;
  let roomQrSvg = '';
  try { roomQrSvg = renderQrSvg(shareUrl, { size: 152, label: `QR Code da sala ${state.roomCode}` }); } catch {}

  appEl.innerHTML = `
    <div class="screen">
      ${renderOnlineHeader()}

      <section class="room-code-box">
        <div class="section-label">CÓDIGO DA SALA</div>
        <div class="room-code-value">${escapeHtml(state.roomCode)}</div>
        ${roomQrSvg ? `
        <div class="qr-wrap">
          <div id="lobby-qr-btn" class="qr-frame" role="button" tabindex="0" title="Toque pra ampliar o QR Code">${roomQrSvg}</div>
          <div class="qr-caption">Escaneie pra entrar direto! (toque p/ ampliar)</div>
        </div>` : ''}
        <div class="row" style="justify-content:center; flex-wrap:wrap;">
          <button type="button" id="btn-copy-link" class="btn btn-sm btn-dark">📋 Copiar Link</button>
          <a href="https://wa.me/?text=${waText}" target="_blank" rel="noopener" class="btn btn-sm btn-whatsapp" style="text-decoration:none;">💬 WhatsApp</a>
        </div>
      </section>

      <section class="panel stack-sm">
        <div class="row-between">
          <span id="lobby-player-count" class="section-label">JOGADORES NA SALA (${o.players.length})</span>
        </div>
        <div id="lobby-player-list" class="stack-sm">${buildOnlineLobbyPlayersHtml()}</div>
      </section>

      ${state.isHost ? `
      <section class="panel stack-sm">
        <div class="section-label">MODO DE JOGO (HOST)</div>
        <div class="mode-grid-2x2">
          <button type="button" class="seg-btn ${o.mode === 'discover' ? 'active' : ''}" data-omode="discover">🎯 LARP</button>
          <button type="button" class="seg-btn ${o.mode === 'pato' ? 'active' : ''}" data-omode="pato">🦆 Nem a Pato</button>
          <button type="button" class="seg-btn ${o.mode === 'poser' ? 'active' : ''}" data-omode="poser">🕵️ Poser</button>
          <button type="button" class="seg-btn ${o.mode === 'blitz' ? 'active' : ''}" data-omode="blitz">⚡ 30s</button>
        </div>
      </section>

      ${['discover', 'blitz'].includes(o.mode) ? `
      <section class="panel">
        <div class="panel-header"><span class="section-label">BARALHOS DA SALA</span><span class="badge">${getAvailableCards(o.selectedDecks).length} cartas</span></div>
        ${renderDeckGrid(o.selectedDecks, true)}
      </section>` : ''}

      ${o.mode === 'poser' ? `
      <section class="panel stack-sm">
        <div class="panel-header"><span class="section-label">TEMAS DO ACHA O POSER</span><span class="badge">${getAvailablePoserTopics(o.selectedPoserDecks).length} temas</span></div>
        ${renderPoserDeckGrid(o.selectedPoserDecks)}
        ${o.players.length >= 5 ? `
        <div class="dossier-block">
          <div class="section-label" style="margin-bottom:6px;">QUANTOS LARPERS?</div>
          <div class="seg-group">
            <button type="button" class="seg-btn ${o.poserLarperCount === 1 ? 'active' : ''}" data-olcnt="1">1 Larper</button>
            <button type="button" class="seg-btn ${o.poserLarperCount === 2 ? 'active' : ''}" data-olcnt="2">2 Larpers (Caos!)</button>
          </div>
        </div>` : ''}
      </section>` : ''}

      ${o.mode === 'pato' ? `
      <section class="panel panel-yellow stack-sm">
        <div class="panel-header"><span class="section-label">🦆 CATEGORIAS NEM A PATO!</span><span class="badge badge-dark">${getAvailablePatoCards(o.selectedPatoCats).length} fatos</span></div>
        ${renderPatoCatGrid(o.selectedPatoCats)}
        <div style="font-size:0.8rem; font-weight:600;">Cada jogador sobe o palpite até alguém gritar <strong>LARPOU!</strong> (+1 / -1 pt).</div>
      </section>` : ''}

      ${o.mode === 'discover' ? `
      <section class="panel">
        <div class="section-label" style="margin-bottom:8px;">TEMPO DA RODADA</div>
        <div class="seg-group">${[60, 90, 120].map((s) => `<button type="button" class="seg-btn ${o.roundDuration === s ? 'active' : ''}" data-odur="${s}">${s}s</button>`).join('')}</div>
      </section>` : ''}

      <button type="button" id="btn-online-start" class="btn btn-primary btn-full btn-lg" ${canStart ? '' : 'disabled'}>
        ${canStart ? '🚀 COMEÇAR PARTIDA!' : `Aguardando ${o.mode === 'poser' ? '3+' : '2+'} jogadores...`}
      </button>
      ` : `
      <section class="panel panel-yellow text-center">
        <div style="font-size:1.8rem;">⏳</div>
        <div style="font-family:var(--font-display); font-weight:800;">Aguardando o Host iniciar...</div>
        <div id="guest-mode-label" style="font-size:0.86rem; margin-top:4px;">Modo: <strong>${modeLabel(o.mode)}</strong></div>
      </section>
      `}

      <button type="button" id="btn-leave-room" class="btn btn-ghost btn-full">← Sair da Sala</button>
    </div>
  `;

  bindHeaderSync();
  const qrBtn = document.getElementById('lobby-qr-btn');
  if (qrBtn) {
    qrBtn.addEventListener('click', () => openQrModal(`Sala ${state.roomCode}`, shareUrl, 'Escaneie com a câmera para entrar na sala!'));
  }

  document.getElementById('btn-copy-link').addEventListener('click', () => {
    soundEngine.playTap();
    if (navigator.share) navigator.share({ title: 'LARPOU!', text: `Entra na sala ${state.roomCode} do LARPOU!`, url: shareUrl }).catch(() => {});
    else if (navigator.clipboard) navigator.clipboard.writeText(shareUrl).then(() => flashStamp('LINK COPIADO!', 'mint', 1000)).catch(() => {});
    else flashStamp(shareUrl, 'dark', 1500);
  });

  document.getElementById('btn-leave-room').addEventListener('click', () => { soundEngine.playTap(); leaveRoom(true); });

  if (state.isHost) {
    appEl.querySelectorAll('[data-omode]').forEach((btn) => {
      btn.addEventListener('click', () => { soundEngine.playTap(); state.online.mode = btn.dataset.omode; broadcastOnlineState(true); renderOnlineScreen(true); });
    });
    appEl.querySelectorAll('[data-preset]').forEach((btn) => {
      btn.addEventListener('click', () => { soundEngine.playTap(); state.online.selectedDecks = applyDeckPreset(btn.dataset.preset); broadcastOnlineState(true); renderOnlineScreen(true); });
    });
    appEl.querySelectorAll('[data-deck]').forEach((btn) => {
      btn.addEventListener('click', () => {
        soundEngine.playTap();
        const id = btn.dataset.deck;
        const cur = state.online.selectedDecks;
        if (cur.includes(id)) { if (cur.length === 1) return; state.online.selectedDecks = cur.filter((d) => d !== id); }
        else state.online.selectedDecks.push(id);
        broadcastOnlineState(true);
        renderOnlineScreen(true);
      });
    });
    appEl.querySelectorAll('[data-ppreset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        soundEngine.playTap();
        state.online.selectedPoserDecks = btn.dataset.ppreset === 'viral' ? ['pop_net', 'cult_trend'] : [...DEFAULT_POSER_DECKS];
        broadcastOnlineState(true);
        renderOnlineScreen(true);
      });
    });
    appEl.querySelectorAll('[data-pdeck]').forEach((btn) => {
      btn.addEventListener('click', () => {
        soundEngine.playTap();
        const id = btn.dataset.pdeck;
        const cur = state.online.selectedPoserDecks;
        if (cur.includes(id)) { if (cur.length === 1) return; state.online.selectedPoserDecks = cur.filter((d) => d !== id); }
        else state.online.selectedPoserDecks.push(id);
        broadcastOnlineState(true);
        renderOnlineScreen(true);
      });
    });
    appEl.querySelectorAll('[data-olcnt]').forEach((btn) => {
      btn.addEventListener('click', () => { soundEngine.playTap(); state.online.poserLarperCount = Number(btn.dataset.olcnt); broadcastOnlineState(true); renderOnlineScreen(true); });
    });
    appEl.querySelectorAll('[data-patocat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        soundEngine.playTap();
        const cat = btn.dataset.patocat;
        const cur = state.online.selectedPatoCats;
        if (cur.includes(cat)) { if (cur.length === 1) return; state.online.selectedPatoCats = cur.filter((c) => c !== cat); }
        else state.online.selectedPatoCats.push(cat);
        broadcastOnlineState(true);
        renderOnlineScreen(true);
      });
    });
    appEl.querySelectorAll('[data-odur]').forEach((btn) => {
      btn.addEventListener('click', () => { soundEngine.playTap(); state.online.roundDuration = Number(btn.dataset.odur); broadcastOnlineState(true); renderOnlineScreen(true); });
    });
    document.getElementById('btn-online-start').addEventListener('click', hostStartMatch);
  }
}

// Non-destructive patch for Mode 1 active screen (KEEPS #o-guess-input FOCUS & TEXT!)
function patchOnlineM1Play() {
  const o = state.online;
  const gBadge = document.getElementById('o-guess-count');
  if (gBadge) {
    gBadge.textContent = `🕵️ ${o.guessAuthors.length} chute(s)`;
    gBadge.className = `badge ${o.guessAuthors.length > 0 ? 'badge-mint' : ''}`;
  }
  const qEl = document.getElementById('o-q-text');
  if (qEl) qEl.textContent = `"${o.question}"`;
}

function renderOnlineM1Play() {
  const o = state.online;
  const larper = o.players.find((p) => p.id === o.larperId) || { name: '?', emoji: '🎭' };
  const amLarper = state.profile.id === o.larperId;
  const remSec = Math.max(0, Math.ceil((state.localTimerEndsAt - Date.now()) / 1000));
  const pct = Math.max(0, Math.min(100, (remSec / o.roundDuration) * 100));
  const cooldownLeft = Math.max(0, Math.ceil((state.twistCooldownUntil - Date.now()) / 1000));

  appEl.innerHTML = `
    <div class="screen">
      ${renderOnlineHeader()}
      <div class="row-between">
        <span class="badge badge-dark">${larper.emoji} LARPER: ${escapeHtml(larper.name)}</span>
        <span class="badge">CASO #${String(o.roundNumber).padStart(3, '0')}</span>
      </div>

      <section class="panel">
        <div class="timer-card">
          <div>
            <div class="section-label">INTERROGATÓRIO AO VIVO</div>
            <div id="otimer" class="timer-value ${remSec <= 10 ? 'urgent' : ''}">${formatTime(remSec)}</div>
          </div>
          <div id="o-guess-count" class="badge ${o.guessAuthors.length > 0 ? 'badge-mint' : ''}">🕵️ ${o.guessAuthors.length} chute(s)</div>
        </div>
        <div class="timer-bar-track"><div id="obar" class="timer-bar-fill ${pct < 20 ? 'danger' : pct < 45 ? 'warn' : ''}" style="width:${pct}%"></div></div>
      </section>

      ${amLarper ? `
        <div id="o-twist-list" class="twist-toast-list"></div>
        <section class="panel secret-dossier">
          ${state.privateCard ? renderSecretDossierInner(state.privateCard) : `<div class="text-center text-muted">Recebendo sua carta secreta...</div>`}
        </section>
      ` : `
        <section class="panel panel-yellow">
          <div class="section-label">💬 TEMA DA CONVERSA</div>
          <div style="font-family:var(--font-display); font-weight:800; font-size:1.2rem; margin-top:4px;">"${escapeHtml(o.topic)}"</div>
          <div class="dossier-block">
            <div class="row-between">
              <span class="section-label">🔎 PERGUNTA SUGERIDA</span>
              <button type="button" id="o-next-q" class="btn btn-sm" style="min-height:28px; padding:2px 8px; font-size:0.74rem;">🎲 Outra</button>
            </div>
            <div id="o-q-text" style="font-weight:700; font-size:0.92rem; margin-top:4px;">"${escapeHtml(o.question)}"</div>
          </div>
        </section>

        <section class="panel stack-sm">
          <div class="section-label">🕵️ TÁ LARPANDO DE QUÊ? (SEU CHUTE)</div>
          <form id="o-guess-form" class="player-input-row" style="margin-bottom:0;">
            <input id="o-guess-input" class="text-input" maxlength="120" placeholder="Ex: Coach que acorda às 11h..." value="${escapeHtml(state.myGuessText)}" />
            <button id="o-guess-submit" type="submit" class="btn btn-mint" style="min-height:44px; padding:0 14px;">${state.myGuessSent ? '✓' : 'Enviar'}</button>
          </form>
          <div id="o-guess-status" style="font-size:0.78rem; color:var(--mint-dark); font-weight:700;">${state.myGuessSent ? '✓ Chute registrado! Pode editar antes de revelarem.' : ''}</div>
        </section>

        <button type="button" id="o-send-twist" class="btn btn-yellow btn-full" ${cooldownLeft > 0 ? 'disabled' : ''}>
          ${cooldownLeft > 0 ? `⚡ Plot Twist em recarga (${cooldownLeft}s)` : `⚡ Mandar Plot Twist secreto pro ${escapeHtml(larper.name)}!`}
        </button>
      `}

      ${renderSoundboard()}

      ${state.isHost ? `<button type="button" id="o-reveal-btn" class="btn btn-primary btn-full btn-lg">🚨 DESMASCARAR / REVELAR!</button>`
        : `<div class="text-center text-muted" style="font-size:0.8rem;">O Host revela quando a mesa acabar os chutes.</div>`}
    </div>
  `;

  bindHeaderSync();
  bindSoundboard(true);
  if (amLarper) {
    patchOrRenderOnlineTwists();
    if (state.privateCard) bindJargonChips(appEl, state.privateCard);
  }

  onlineUiTimer = setInterval(() => {
    const cur = state.online;
    const left = Math.max(0, Math.ceil((state.localTimerEndsAt - Date.now()) / 1000));
    const tv = document.getElementById('otimer');
    const tb = document.getElementById('obar');
    if (tv) { tv.textContent = formatTime(left); tv.classList.toggle('urgent', left <= 10 && left > 0); }
    if (tb) {
      const p = Math.max(0, Math.min(100, (left / cur.roundDuration) * 100));
      tb.style.width = `${p}%`;
      tb.classList.remove('warn', 'danger');
      if (p < 20) tb.classList.add('danger'); else if (p < 45) tb.classList.add('warn');
    }
    if (state.isHost && cur.phase === 'playing') {
      if (!state.hostAutoTwistFired && left <= Math.floor(cur.roundDuration / 2) && left > 0) {
        state.hostAutoTwistFired = true; hostTriggerTwist('Sistema');
      }
      if (!state.hostAutoTimerDone && left === 0) {
        state.hostAutoTimerDone = true;
        soundEngine.playSiren();
        roomClient.publishPublic({ type: 'SFX', sfx: 'siren' });
        flashStamp('TEMPO ESGOTADO!', 'crimson', 1400);
      }
    }
  }, 500);

  if (!amLarper) {
    document.getElementById('o-next-q').addEventListener('click', () => {
      soundEngine.playTap();
      if (state.isHost) { state.online.question = pickRandomQuestion(); broadcastOnlineState(true); patchOnlineM1Play(); }
      else roomClient.publishAction({ type: 'NEXT_QUESTION' });
    });

    const gInput = document.getElementById('o-guess-input');
    gInput.addEventListener('input', () => { state.myGuessText = gInput.value; });

    document.getElementById('o-guess-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const text = gInput.value.trim();
      if (!text) return;
      state.myGuessText = text;
      state.myGuessSent = true;
      soundEngine.playTap();
      if (state.isHost) {
        state.hostAllGuesses = state.hostAllGuesses.filter((g) => g.playerId !== state.profile.id);
        state.hostAllGuesses.push({ playerId: state.profile.id, name: state.profile.name, emoji: state.profile.emoji, text });
        state.online.guessAuthors = state.hostAllGuesses.map((g) => g.playerId);
        broadcastOnlineState(true);
      } else {
        roomClient.publishAction({ type: 'SUBMIT_GUESS', playerId: state.profile.id, text });
      }
      const sBtn = document.getElementById('o-guess-submit');
      const stEl = document.getElementById('o-guess-status');
      if (sBtn) sBtn.textContent = '✓';
      if (stEl) stEl.textContent = '✓ Chute registrado! Pode editar antes de revelarem.';
      patchOnlineM1Play();
      flashStamp('CHUTE ENVIADO!', 'mint', 850);
    });

    const twBtn = document.getElementById('o-send-twist');
    const startCooldownTicker = () => {
      if (twistCooldownInterval) clearInterval(twistCooldownInterval);
      twistCooldownInterval = setInterval(() => {
        const rem = Math.max(0, Math.ceil((state.twistCooldownUntil - Date.now()) / 1000));
        const btn = document.getElementById('o-send-twist');
        if (!btn) return;
        if (rem <= 0) {
          const curLarper = state.online.players.find((p) => p.id === state.online.larperId);
          btn.disabled = false;
          btn.textContent = `⚡ Mandar Plot Twist secreto pro ${curLarper?.name || larper.name}!`;
          clearInterval(twistCooldownInterval); twistCooldownInterval = null;
        } else {
          btn.disabled = true;
          btn.textContent = `⚡ Plot Twist em recarga (${rem}s)`;
        }
      }, 500);
    };
    twBtn.addEventListener('click', () => {
      if (Date.now() < state.twistCooldownUntil) return;
      state.twistCooldownUntil = Date.now() + 15000;
      twBtn.disabled = true;
      twBtn.textContent = '⚡ Plot Twist em recarga (15s)';
      startCooldownTicker();
      if (state.isHost) hostTriggerTwist(state.profile.name);
      else { roomClient.publishAction({ type: 'SEND_TWIST', fromName: state.profile.name }); flashStamp('⚡ ENVIADO!', 'yellow', 900); }
    });
    if (cooldownLeft > 0) startCooldownTicker();
  }

  if (state.isHost) document.getElementById('o-reveal-btn').addEventListener('click', hostRevealM1);
}

function renderOnlineM1Reveal() {
  const o = state.online;
  const larper = o.players.find((p) => p.id === o.larperId) || { name: '?', emoji: '🎭' };
  const card = o.revealedCard;
  const guessesHtml = o.revealedGuesses.length === 0
    ? `<div class="text-muted" style="font-size:0.84rem;">Ninguém mandou chute digitado nessa rodada.</div>`
    : o.revealedGuesses.map((g) => `<div class="guess-card"><div class="guess-card-author">${g.emoji} ${escapeHtml(g.name)} chutou:</div><div class="guess-card-text">"${escapeHtml(g.text)}"</div></div>`).join('');
  const others = o.players.filter((p) => p.id !== o.larperId);

  appEl.innerHTML = `
    <div class="screen">
      ${renderOnlineHeader()}
      <div class="text-center"><span class="stamp stamp-big">LARP REVELADO!</span></div>
      <section class="panel panel-yellow">
        <div class="section-label">${larper.emoji} ${escapeHtml(larper.name)} ESTAVA LARPANDO DE:</div>
        <div class="persona-title" style="color:var(--ink);">${escapeHtml(card?.title || '')}</div>
        <div class="dossier-block"><div class="section-label">🎯 MISSÃO BÔNUS:</div><div style="font-weight:700; font-size:0.9rem;">${escapeHtml(card?.mission || '')}</div></div>
      </section>
      <section class="panel stack-sm"><div class="section-label">CHUTES DA GALERA</div>${guessesHtml}</section>
      ${state.isHost ? `
      <section class="panel stack-sm">
        <div class="section-label">PONTUAR RODADA (HOST)</div>
        <div class="vote-grid">${others.map((p) => `<button type="button" class="vote-btn ${o.selectedGuessers.includes(p.id) ? 'selected' : ''}" data-og="${p.id}">${p.emoji} ${escapeHtml(p.name)} ${o.selectedGuessers.includes(p.id) ? '✓' : ''}</button>`).join('')}</div>
        <button type="button" id="o-tog-lp" class="toggle-row ${o.larperBonusAwarded ? 'checked' : ''}"><span>${larper.emoji} Boa atuação</span><span class="badge badge-dark">${o.larperBonusAwarded ? '+2 pts' : '0'}</span></button>
        <button type="button" id="o-tog-ms" class="toggle-row ${o.missionDone ? 'checked' : ''}"><span>🎯 Cumpriu Missão?</span><span class="badge ${o.missionDone ? 'badge-mint' : ''}">${o.missionDone ? '+1 pt' : 'Não'}</span></button>
        <button type="button" id="o-tog-br" class="toggle-row penalty ${o.brokeCharacter ? 'checked' : ''}"><span>🤣 Quebrou personagem!</span><span class="badge ${o.brokeCharacter ? 'badge-crimson' : ''}">${o.brokeCharacter ? '-1 pt' : 'Intacto'}</span></button>
      </section>
      <button type="button" id="o-next-r" class="btn btn-primary btn-full btn-lg">Salvar & Próxima Rodada →</button>
      <button type="button" id="o-end-g" class="btn btn-dark btn-full">🏆 Encerrar e Ver Prêmios</button>
      ` : `<div class="panel text-center text-muted">Host marcando a pontuação...</div>`}
    </div>
  `;
  bindHeaderSync();
  if (state.isHost) {
    appEl.querySelectorAll('[data-og]').forEach((btn) => {
      btn.addEventListener('click', () => { soundEngine.playTap(); const cur = state.online; const pid = btn.dataset.og; cur.selectedGuessers = cur.selectedGuessers.includes(pid) ? cur.selectedGuessers.filter((x) => x !== pid) : [...cur.selectedGuessers, pid]; broadcastOnlineState(true); renderOnlineScreen(true); });
    });
    document.getElementById('o-tog-lp').addEventListener('click', () => { soundEngine.playTap(); state.online.larperBonusAwarded = !state.online.larperBonusAwarded; broadcastOnlineState(true); renderOnlineScreen(true); });
    document.getElementById('o-tog-ms').addEventListener('click', () => { state.online.missionDone = !state.online.missionDone; if (state.online.missionDone) soundEngine.playClap(); broadcastOnlineState(true); renderOnlineScreen(true); });
    document.getElementById('o-tog-br').addEventListener('click', () => { state.online.brokeCharacter = !state.online.brokeCharacter; if (state.online.brokeCharacter) soundEngine.playTrombone(); broadcastOnlineState(true); renderOnlineScreen(true); });
    document.getElementById('o-next-r').addEventListener('click', () => hostCommitM1Scores(false));
    document.getElementById('o-end-g').addEventListener('click', () => hostCommitM1Scores(true));
  }
}

function patchOnlineM2Play() {
  const o = state.online;
  const cnt = document.getElementById('m2-votes-count');
  if (cnt) cnt.textContent = `${Object.keys(o.m2Votes).length}/${o.players.length} votos`;
  const qEl = document.getElementById('m2-q-text');
  if (qEl && o.m2Question) qEl.textContent = `"${o.m2Question}"`;
  const myVote = o.m2Votes[state.profile.id];
  appEl.querySelectorAll('[data-ov]').forEach((b) => b.classList.toggle('selected', b.dataset.ov === myVote));
}

function renderOnlineM2Play() {
  const o = state.online;
  const r = state.privateRole;
  const myVote = o.m2Votes[state.profile.id];
  const totalSec = 90;
  const remSec = state.localTimerEndsAt > 0 ? Math.max(0, Math.ceil((state.localTimerEndsAt - Date.now()) / 1000)) : totalSec;
  const pct = Math.max(0, Math.min(100, (remSec / totalSec) * 100));
  const jargons = r?.jargons || [];
  const jargonsHtml = jargons.map((j, idx) => {
    const used = state.usedPoserJargons.includes(idx);
    return `<button type="button" class="jargon-chip ${used ? 'used' : ''}" data-opjargon="${idx}">${used ? '✓ ' : ''}${escapeHtml(j)}</button>`;
  }).join('');

  appEl.innerHTML = `
    <div class="screen">
      ${renderOnlineHeader()}
      <section class="panel">
        <div class="timer-card">
          <div>
            <div class="section-label">DEBATE DOS SUSPEITOS</div>
            <div id="m2-timer" class="timer-value ${remSec <= 10 ? 'urgent' : ''}">${formatTime(remSec)}</div>
          </div>
          <span class="badge ${r?.larperCount === 2 ? 'badge-crimson' : 'badge-dark'}">${r?.larperCount === 2 ? '2 Larpers!' : '1 Larper'}</span>
        </div>
        <div class="timer-bar-track"><div id="m2-bar" class="timer-bar-fill ${pct < 20 ? 'danger' : pct < 45 ? 'warn' : ''}" style="width:${pct}%"></div></div>
      </section>

      <section class="panel ${r?.isLarper ? 'panel-crimson' : 'panel-mint'}">
        ${r ? (r.isLarper ? `
          <div class="row-between">
            <span class="badge badge-crimson">🎭 VOCÊ É ${r.larperCount === 2 ? 'UM DOS LARPERS!' : 'O LARPER!'}</span>
            ${r.larperCount === 2 ? `<span class="badge badge-dark">2 Posers na mesa</span>` : ''}
          </div>
          <div class="persona-title" style="margin-top:6px;">Finja ser especialista!</div>
          <div style="font-size:0.88rem;">Categoria: <strong>${escapeHtml(r.category)}</strong></div>
          <div class="tips-box">
            <div class="tips-box-title">💡 Dicas pra não rodar</div>
            ${r.tips.map((t) => `<div class="tip-row">• ${escapeHtml(t)}</div>`).join('')}
            ${jargons.length ? `
            <div class="tip-row">
              <strong>Jargões camuflagem (toque pra riscar):</strong>
              <div class="chips-wrap mt-1">${jargonsHtml}</div>
            </div>` : ''}
          </div>
        ` : `
          <div class="row-between">
            <span class="badge badge-mint">✅ VOCÊ É ESPECIALISTA</span>
            ${r.larperCount === 2 ? `<span class="badge badge-crimson">2 Posers escondidos!</span>` : ''}
          </div>
          <div class="persona-title" style="color:var(--ink);">${escapeHtml(r.topic)}</div>
          <div class="tips-box"><div class="tips-box-title">🎯 Como testar os outros</div>${r.tips.map((t) => `<div class="tip-row">• ${escapeHtml(t)}</div>`).join('')}</div>
        `) : `<div class="text-muted text-center">Recebendo seu papel secreto...</div>`}
      </section>

      ${o.m2Question ? `
      <section class="panel panel-yellow">
        <div class="row-between">
          <span class="section-label">🔎 PERGUNTA PRA APERTAR OS SUSPEITOS</span>
          <button type="button" id="m2-next-q" class="btn btn-sm" style="min-height:28px; padding:2px 8px; font-size:0.74rem;">🎲 Outra</button>
        </div>
        <div id="m2-q-text" style="font-weight:800; font-size:0.98rem; margin-top:4px;">"${escapeHtml(o.m2Question)}"</div>
      </section>` : ''}

      ${renderSoundboard()}
      <section class="panel stack-sm">
        <div class="row-between"><span class="section-label">VOTE NO LARPER</span><span id="m2-votes-count" class="badge">${Object.keys(o.m2Votes).length}/${o.players.length} votos</span></div>
        <div class="vote-grid">${o.players.map((p) => `<button type="button" class="vote-btn danger ${myVote === p.id ? 'selected' : ''}" data-ov="${p.id}">${p.emoji} ${escapeHtml(p.name)}</button>`).join('')}</div>
      </section>
      ${state.isHost ? `<button type="button" id="m2-host-rev" class="btn btn-primary btn-full btn-lg">🚨 ENCERRAR E REVELAR</button>` : ''}
    </div>
  `;
  bindHeaderSync();
  bindSoundboard(true);

  appEl.querySelectorAll('[data-opjargon]').forEach((chip) => {
    chip.addEventListener('click', () => {
      soundEngine.playTap();
      const idx = Number(chip.dataset.opjargon);
      state.usedPoserJargons = state.usedPoserJargons.includes(idx)
        ? state.usedPoserJargons.filter((i) => i !== idx)
        : [...state.usedPoserJargons, idx];
      chip.classList.toggle('used');
      const raw = state.privateRole?.jargons?.[idx] || '';
      chip.textContent = chip.classList.contains('used') ? `✓ ${raw}` : raw;
    });
  });

  const nextQBtn = document.getElementById('m2-next-q');
  if (nextQBtn) {
    nextQBtn.addEventListener('click', () => {
      soundEngine.playTap();
      const cur = state.online;
      if (state.isHost) {
        cur.m2Question = pickPoserQuestion(state.hostM2Topic, cur.m2Question);
        broadcastOnlineState(true);
        patchOnlineM2Play();
      } else {
        roomClient.publishAction({ type: 'M2_NEXT_Q' });
      }
    });
  }

  onlineUiTimer = setInterval(() => {
    const left = state.localTimerEndsAt > 0 ? Math.max(0, Math.ceil((state.localTimerEndsAt - Date.now()) / 1000)) : 0;
    const tv = document.getElementById('m2-timer');
    const tb = document.getElementById('m2-bar');
    if (tv) { tv.textContent = formatTime(left); tv.classList.toggle('urgent', left <= 10 && left > 0); }
    if (tb) {
      const p = Math.max(0, Math.min(100, (left / totalSec) * 100));
      tb.style.width = `${p}%`;
      tb.classList.remove('warn', 'danger');
      if (p < 20) tb.classList.add('danger');
      else if (p < 45) tb.classList.add('warn');
    }
    if (state.isHost && state.online.phase === 'm2_playing' && state.localTimerEndsAt > 0 && !state.hostAutoTimerDone && left === 0) {
      state.hostAutoTimerDone = true;
      soundEngine.playSiren();
      roomClient.publishPublic({ type: 'SFX', sfx: 'siren' });
      flashStamp('HORA DO VOTO!', 'crimson', 1400);
    }
  }, 500);

  appEl.querySelectorAll('[data-ov]').forEach((btn) => {
    btn.addEventListener('click', () => {
      soundEngine.playTap();
      const cur = state.online;
      const targetId = btn.dataset.ov;
      cur.m2Votes[state.profile.id] = targetId;
      if (state.isHost) {
        broadcastOnlineState(true);
        if (Object.keys(cur.m2Votes).length >= cur.players.length) hostRevealM2();
        else patchOnlineM2Play();
      } else {
        roomClient.publishAction({ type: 'M2_VOTE', voterId: state.profile.id, targetId });
        patchOnlineM2Play();
      }
    });
  });
  if (state.isHost) document.getElementById('m2-host-rev').addEventListener('click', hostRevealM2);
}

function renderOnlineM2Reveal() {
  const o = state.online;
  const larperIds = o.m2LarperIds?.length ? o.m2LarperIds : (o.larperId ? [o.larperId] : []);
  const larperPlayers = larperIds.map((id) => o.players.find((p) => p.id === id)).filter(Boolean);
  const larperEmojis = larperPlayers.length ? larperPlayers.map((p) => p.emoji).join(' ') : '🎭';
  const larperNames = larperPlayers.length ? larperPlayers.map((p) => escapeHtml(p.name)).join(' & ') : '?';
  const breakdown = Array.isArray(o.m2VoteBreakdown) ? o.m2VoteBreakdown : [];
  const votesHtml = breakdown.length
    ? breakdown.map((b) => `
      <div class="pato-history-item">
        <span>${escapeHtml(b.voter)} → <strong>${escapeHtml(b.target)}</strong></span>
        <span class="badge ${b.hit ? 'badge-mint' : 'badge-crimson'}">${b.hit ? '✓ Acertou' : '✗ Errou'}</span>
      </div>`).join('')
    : `<div class="text-muted text-center" style="font-size:0.82rem;">Nenhum voto registrado.</div>`;

  appEl.innerHTML = `
    <div class="screen">
      ${renderOnlineHeader()}
      <div class="text-center"><span class="stamp stamp-big ${o.m2Caught ? 'stamp-green' : ''}">${o.m2Caught ? 'DESMASCARADO!' : 'ENGANOU GERAL!'}</span></div>
      <section class="panel ${o.m2Caught ? 'panel-mint' : 'panel-crimson'} text-center">
        <div style="font-size:2.6rem;">${larperEmojis}</div>
        <h2>${larperNames} ${larperPlayers.length > 1 ? 'eram os LARPERS!' : 'era o LARPER!'}</h2>
        <p style="margin:6px 0 0; font-weight:600;">${o.m2Caught ? 'A mesa pegou o poser! (+1 pt cada especialista)' : `Acusaram ${escapeHtml(o.m2AccusedName)}! ${larperPlayers.length > 1 ? 'Os Larpers levaram' : `${larperNames} levou`} +3 pts!`}</p>
      </section>
      <section class="panel panel-yellow"><div class="section-label">O TEMA REAL ERA:</div><div class="persona-title" style="color:var(--ink);">${escapeHtml(o.m2RevealedTopic)}</div></section>
      <section class="panel stack-sm">
        <div class="section-label">🗳️ QUEM VOTOU EM QUEM</div>
        <div class="pato-history">${votesHtml}</div>
      </section>
      ${state.isHost ? `<button type="button" id="om2-next" class="btn btn-primary btn-full btn-lg">Próxima Rodada →</button><button type="button" id="om2-end" class="btn btn-dark btn-full">🏆 Ver Prêmios</button>` : `<div class="panel text-center text-muted">Aguardando Host...</div>`}
    </div>
  `;
  bindHeaderSync();
  if (state.isHost) {
    document.getElementById('om2-next').addEventListener('click', hostStartM2Round);
    document.getElementById('om2-end').addEventListener('click', () => { state.online.phase = 'podium'; broadcastOnlineState(true); renderOnlineScreen(true); });
  }
}

function renderOnlineM3Prep() {
  const o = state.online;
  const larper = o.players.find((p) => p.id === o.larperId) || { name: '?', emoji: '🎭' };
  appEl.innerHTML = `
    <div class="screen">
      ${renderOnlineHeader()}
      <section class="panel panel-yellow">
        <div class="section-label">⚡ RELÂMPAGO 30s • ${larper.emoji} ${escapeHtml(larper.name)}</div>
        <div class="persona-title" style="color:var(--ink);">${escapeHtml(o.m3PublicCard?.title || '')}</div>
        ${o.m3PublicCard ? renderDossierTipsMarkup(o.m3PublicCard, false) : ''}
      </section>
      ${state.isHost ? `<button type="button" id="om3-go" class="btn btn-primary btn-full btn-lg">⏱ VALENDO! INICIAR 30s</button>` : `<div class="panel text-center text-muted">Host vai disparar o cronômetro!</div>`}
    </div>
  `;
  bindHeaderSync();
  if (state.isHost) document.getElementById('om3-go').addEventListener('click', hostGoM3Play);
}

function renderOnlineM3Play() {
  const o = state.online;
  const larper = o.players.find((p) => p.id === o.larperId) || { name: '?', emoji: '🎭' };
  const amLarper = state.profile.id === o.larperId;
  const rem = Math.max(0, Math.ceil((state.localTimerEndsAt - Date.now()) / 1000));
  appEl.innerHTML = `
    <div class="screen">
      ${renderOnlineHeader()}
      <section class="panel text-center">
        <div class="section-label">${larper.emoji} ${escapeHtml(larper.name)} — NÃO RIA!</div>
        <div id="om3-t" class="timer-value" style="font-size:3.6rem; margin:6px 0;">${rem}</div>
        <div class="timer-bar-track"><div id="om3-b" class="timer-bar-fill" style="width:${(rem / 30) * 100}%;"></div></div>
      </section>
      <section class="panel panel-yellow"><div class="section-label">LARPANDO DE: ${escapeHtml(o.m3PublicCard?.title || '')}</div><div class="dossier-block" style="font-weight:800;">"${escapeHtml(o.question)}"</div></section>
      ${!amLarper ? `<button type="button" id="om3-bust" class="btn btn-primary btn-full btn-lg" style="min-height:76px;">🚨 RIU / GAGUEJOU / DESMASCARADO!</button>` : `<div class="panel text-center"><strong>Sustenta! Faltam poucos segundos!</strong></div>`}
      ${renderSoundboard()}
    </div>
  `;
  bindHeaderSync();
  bindSoundboard(true);
  onlineUiTimer = setInterval(() => {
    const left = Math.max(0, Math.ceil((state.localTimerEndsAt - Date.now()) / 1000));
    const tv = document.getElementById('om3-t'), tb = document.getElementById('om3-b');
    if (tv) { tv.textContent = String(left); tv.classList.toggle('urgent', left <= 10); }
    if (tb) { tb.style.width = `${(left / 30) * 100}%`; if (left <= 10) tb.classList.add('danger'); }
    if (state.isHost && state.online.phase === 'm3_playing' && left <= 0) hostFinishM3(true, '');
  }, 400);
  const bust = document.getElementById('om3-bust');
  if (bust) bust.addEventListener('click', () => {
    if (state.isHost) hostFinishM3(false, state.profile.name);
    else roomClient.publishAction({ type: 'M3_BUST', fromName: state.profile.name });
  });
}

function renderOnlineM3Result() {
  const o = state.online;
  const larper = o.players.find((p) => p.id === o.larperId) || { name: '?', emoji: '🎭' };
  appEl.innerHTML = `
    <div class="screen">
      ${renderOnlineHeader()}
      <div class="text-center"><span class="stamp stamp-big ${o.m3Survived ? 'stamp-green' : ''}">${o.m3Survived ? 'SOBREVIVEU! +2 PTS' : 'QUEBROU O PAPEL!'}</span></div>
      <section class="panel ${o.m3Survived ? 'panel-mint' : 'panel-crimson'} text-center"><div style="font-size:3rem;">${larper.emoji}</div><h2>${escapeHtml(larper.name)}</h2><p style="font-weight:600;">${o.m3Survived ? 'Cara de pau histórica!' : `Desmascarado por ${escapeHtml(o.m3BustedBy || 'a mesa')}!`}</p></section>
      ${state.isHost ? `<button type="button" id="om3-next" class="btn btn-primary btn-full btn-lg">Próximo Larper →</button><button type="button" id="om3-end" class="btn btn-dark btn-full">🏆 Ver Prêmios</button>` : `<div class="panel text-center text-muted">Aguardando Host...</div>`}
    </div>
  `;
  bindHeaderSync();
  if (state.isHost) {
    document.getElementById('om3-next').addEventListener('click', hostStartM3Round);
    document.getElementById('om3-end').addEventListener('click', () => { state.online.phase = 'podium'; broadcastOnlineState(true); renderOnlineScreen(true); });
  }
}

// === MODE 4: NEM A PATO! (LARPOU?) ONLINE UI (NON-DESTRUCTIVE!) ===
function buildPatoHistoryHtml(history, unit) {
  if (!history || history.length === 0) {
    return `<div class="text-muted text-center" style="font-size:0.82rem; padding:6px;">Nenhum palpite ainda — abra a rodada!</div>`;
  }
  return [...history].reverse().map((h) => `
    <div class="pato-history-item">
      <span>${h.emoji} ${escapeHtml(h.name)}</span>
      <span class="row" style="gap:6px;">
        ${h.doubled ? `<span class="dobrei-badge">DOBREI!</span>` : ''}
        <span style="font-family:var(--font-mono); font-weight:800;">${h.bid} ${escapeHtml(unit)}</span>
      </span>
    </div>
  `).join('');
}

function patchOnlinePatoPlay() {
  const o = state.online;
  const bidEl = document.getElementById('pato-cur-bid');
  const histEl = document.getElementById('pato-hist');
  const whoEl = document.getElementById('pato-last-by');
  const turnEl = document.getElementById('pato-turn-badge');
  const callBtn = document.getElementById('pato-call-btn');
  const bidder = o.players.find((p) => p.id === o.patoLastBidderId);
  const turnPlayer = o.players.find((p) => p.id === o.patoTurnId);
  const canCall = o.patoCurrentBid > 0 && state.profile.id !== o.patoLastBidderId;

  if (bidEl) bidEl.textContent = `${o.patoCurrentBid}`;
  if (whoEl) whoEl.textContent = bidder ? `último palpite por ${bidder.emoji} ${bidder.name}` : 'seja o primeiro a chutar!';
  if (turnEl && turnPlayer) turnEl.textContent = turnPlayer.id === state.profile.id ? '🔥 SUA VEZ!' : `Vez de ${turnPlayer.emoji} ${turnPlayer.name}`;
  if (histEl) histEl.innerHTML = buildPatoHistoryHtml(o.patoHistory, o.patoUnit);
  if (callBtn) {
    callBtn.disabled = !canCall;
    callBtn.textContent = canCall ? `🦆 LARPOU! (${bidder ? bidder.name : ''} passou de ${o.patoCurrentBid}?)` : (o.patoCurrentBid === 0 ? 'Aguardando 1º palpite...' : 'Você fez o último palpite');
  }
  const input = document.getElementById('pato-bid-input');
  if (input && document.activeElement !== input) {
    input.min = String(o.patoCurrentBid + 1);
    input.placeholder = `> ${o.patoCurrentBid}`;
  }
}

function renderOnlinePatoPlay() {
  const o = state.online;
  const bidder = o.players.find((p) => p.id === o.patoLastBidderId);
  const turnPlayer = o.players.find((p) => p.id === o.patoTurnId);
  const canCall = o.patoCurrentBid > 0 && state.profile.id !== o.patoLastBidderId;

  appEl.innerHTML = `
    <div class="screen">
      ${renderOnlineHeader()}
      <div class="row-between">
        <span class="badge badge-yellow">🦆 Nem a Pato! • ${escapeHtml(o.patoCategory)}</span>
        <span id="pato-turn-badge" class="badge badge-dark">${turnPlayer?.id === state.profile.id ? '🔥 SUA VEZ!' : `Vez de ${turnPlayer?.emoji || ''} ${escapeHtml(turnPlayer?.name || '')}`}</span>
      </div>

      <section class="panel panel-yellow">
        <div class="section-label">PERGUNTA REAL DA RODADA</div>
        <div style="font-family:var(--font-display); font-weight:800; font-size:1.18rem; margin-top:4px;">${escapeHtml(o.patoQuestion)}</div>
        <div class="dossier-block" style="font-size:0.82rem; font-weight:600;">💡 <strong>Dica pra larpar o número:</strong> ${escapeHtml(o.patoBluffHint)}</div>
      </section>

      <section class="pato-bid-display">
        <div class="section-label">PALPITE ATUAL (${escapeHtml(o.patoUnit)})</div>
        <div id="pato-cur-bid" class="pato-number-big">${o.patoCurrentBid}</div>
        <div id="pato-last-by" class="text-muted" style="font-size:0.8rem;">${bidder ? `último palpite por ${bidder.emoji} ${escapeHtml(bidder.name)}` : 'seja o primeiro a chutar!'}</div>
      </section>

      <section class="panel stack-sm">
        <div class="section-label">📈 SUBIR PALPITE (MAIOR QUE O ATUAL)</div>
        <form id="pato-bid-form" class="player-input-row" style="margin-bottom:0;">
          <input id="pato-bid-input" class="text-input" type="number" inputmode="numeric" min="${o.patoCurrentBid + 1}" placeholder="> ${o.patoCurrentBid}" value="${escapeHtml(state.myPatoBidDraft)}" />
          <button type="submit" class="btn btn-mint" style="min-height:44px; padding:0 16px;">Chutar</button>
        </form>
        <div class="pato-quick-row">
          <button type="button" class="btn btn-sm" data-padd="1">+1</button>
          <button type="button" class="btn btn-sm" data-padd="10">+10</button>
          <button type="button" class="btn btn-sm btn-yellow" data-padd="x2">2× Dobrei!</button>
        </div>
      </section>

      <button type="button" id="pato-call-btn" class="btn btn-pato-call btn-full btn-lg" ${canCall ? '' : 'disabled'}>
        ${canCall ? `🦆 LARPOU! (${escapeHtml(bidder ? bidder.name : '')} passou de ${o.patoCurrentBid}?)` : (o.patoCurrentBid === 0 ? 'Aguardando 1º palpite...' : 'Você fez o último palpite')}
      </button>

      <section class="panel stack-sm">
        <div class="section-label">HISTÓRICO DA RODADA</div>
        <div id="pato-hist" class="pato-history">${buildPatoHistoryHtml(o.patoHistory, o.patoUnit)}</div>
      </section>

      ${renderSoundboard()}
    </div>
  `;

  bindHeaderSync();
  bindSoundboard(true);

  const bInput = document.getElementById('pato-bid-input');
  bInput.addEventListener('input', () => { state.myPatoBidDraft = bInput.value; });

  appEl.querySelectorAll('[data-padd]').forEach((btn) => {
    btn.addEventListener('click', () => {
      soundEngine.playTap();
      const cur = state.online;
      const base = Math.max(cur.patoCurrentBid, Number(bInput.value) || 0);
      const val = btn.dataset.padd === 'x2' ? Math.max(2, (cur.patoCurrentBid || 1) * 2) : base + Number(btn.dataset.padd);
      bInput.value = String(val);
      state.myPatoBidDraft = bInput.value;
    });
  });

  document.getElementById('pato-bid-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const cur = state.online;
    const val = Math.floor(Number(bInput.value));
    if (!Number.isFinite(val) || val <= cur.patoCurrentBid) {
      flashStamp(`MAIOR QUE ${cur.patoCurrentBid}!`, 'crimson', 900);
      soundEngine.playTrombone();
      return;
    }
    state.myPatoBidDraft = '';
    bInput.value = '';
    if (state.isHost) hostHandlePatoBid(state.profile.id, val);
    else roomClient.publishAction({ type: 'PATO_BID', playerId: state.profile.id, bid: val });
  });

  document.getElementById('pato-call-btn').addEventListener('click', () => {
    const cur = state.online;
    if (cur.patoCurrentBid <= 0 || state.profile.id === cur.patoLastBidderId) return;
    if (state.isHost) hostHandlePatoCall(state.profile.id);
    else roomClient.publishAction({ type: 'PATO_CALL', playerId: state.profile.id });
  });
}

function renderOnlinePatoReveal() {
  const o = state.online;
  const r = o.patoReveal;
  if (!r) return;
  const stampText = r.outcome === 'larp' ? '🦆 ERA LARP! +1 PT' : r.outcome === 'exact' ? '🎯 NA MOSCA!' : '❌ ERA VERDADE! -1 PT';
  const panelCls = r.outcome === 'larp' ? 'panel-mint' : r.outcome === 'exact' ? 'panel-yellow' : 'panel-crimson';
  const verdict = r.outcome === 'larp'
    ? `${r.challengerName} acertou o larp! ${r.bidderName} chutou ${r.bid} e passou da verdade (${r.answer}). <strong>+1 pt pra ${r.challengerName}!</strong>`
    : r.outcome === 'exact'
      ? `INSANO! ${r.bidderName} cravou exatamente ${r.answer}! <strong>+2 pts pra ${r.bidderName} e -1 pt pra ${r.challengerName}!</strong>`
      : `${r.challengerName} errou feio! ${r.bid} era menor ou igual à verdade (${r.answer}). <strong>-1 pt pra ${r.challengerName} e +1 pt pra ${r.bidderName}!</strong>`;

  appEl.innerHTML = `
    <div class="screen">
      ${renderOnlineHeader()}
      <div class="text-center"><span class="stamp stamp-big ${r.outcome === 'larp' ? 'stamp-green' : r.outcome === 'exact' ? 'stamp-dark' : ''}">${stampText}</span></div>
      <section class="panel ${panelCls} text-center">
        <div class="section-label">RESPOSTA REAL</div>
        <div class="pato-number-big" style="color:var(--ink);">${r.answer} <span style="font-size:1.1rem;">${escapeHtml(r.unit)}</span></div>
        <p style="margin:8px 0 0; font-size:0.9rem; font-weight:600;">${verdict}</p>
      </section>
      <section class="panel">
        <div class="section-label">🤓 CURIOSIDADE</div>
        <p style="margin:4px 0 0; font-size:0.9rem; font-weight:600;">${escapeHtml(r.fact)}</p>
      </section>
      ${state.isHost ? `
        <button type="button" id="opato-next" class="btn btn-primary btn-full btn-lg">Próxima Pergunta →</button>
        <button type="button" id="opato-end" class="btn btn-dark btn-full">🏆 Encerrar e Ver Prêmios</button>
      ` : `<div class="panel text-center text-muted">Aguardando Host...</div>`}
    </div>
  `;
  bindHeaderSync();
  if (state.isHost) {
    document.getElementById('opato-next').addEventListener('click', hostStartPatoRound);
    document.getElementById('opato-end').addEventListener('click', () => { state.online.phase = 'podium'; broadcastOnlineState(true); renderOnlineScreen(true); });
  }
}

function renderOnlinePodium() {
  appEl.innerHTML = buildPodiumMarkup(state.online.players, state.isHost, true);
  bindHeaderSync();
  if (state.isHost) {
    document.getElementById('btn-replay').addEventListener('click', hostStartMatch);
    document.getElementById('btn-back-lobby').addEventListener('click', () => { state.online.phase = 'lobby'; broadcastOnlineState(true); renderOnlineScreen(true); });
  }
  document.getElementById('btn-leave-end').addEventListener('click', () => leaveRoom(true));
}

function buildPodiumMarkup(playerList, canControl, isOnline) {
  const sorted = [...playerList].sort((a, b) => b.score - a.score);
  const byLarp = [...playerList].sort((a, b) => b.larpWins - a.larpWins)[0];
  const byGuess = [...playerList].sort((a, b) => b.guesses - a.guesses)[0];
  const byBreak = [...playerList].sort((a, b) => b.breaks - a.breaks)[0];
  const byMission = [...playerList].sort((a, b) => b.missions - a.missions)[0];

  const awards = [];
  if (byLarp?.larpWins > 0) awards.push({ emoji: '🏆', title: 'Oscar de Maior Cara de Pau', name: `${byLarp.emoji} ${byLarp.name}`, sub: `${byLarp.larpWins} atuação(ões) lendária(s)` });
  if (byGuess?.guesses > 0) awards.push({ emoji: '🔍', title: 'Fiscal de Autenticidade', name: `${byGuess.emoji} ${byGuess.name}`, sub: `${byGuess.guesses} acerto(s) na mosca` });
  if (byMission?.missions > 0) awards.push({ emoji: '🎯', title: 'Mestre da Missão Secreta', name: `${byMission.emoji} ${byMission.name}`, sub: `${byMission.missions} missão(ões) cumprida(s)` });
  if (byBreak?.breaks > 0) awards.push({ emoji: '🤡', title: 'Poser Desmascarado', name: `${byBreak.emoji} ${byBreak.name}`, sub: `${byBreak.breaks} escorregão(ões)` });

  return `
    <div class="screen">
      ${isOnline ? renderOnlineHeader() : ''}
      <div class="text-center"><span class="stamp stamp-big stamp-dark">FIM DE JOGO!</span></div>
      <section class="panel stack-sm">
        <div class="section-label">PLACAR FINAL</div>
        ${sorted.map((p, i) => `
          <div class="rank-row ${i === 0 ? 'first' : ''}">
            <div class="rank-left"><span class="rank-pos">${i === 0 ? '👑' : `${i + 1}º`}</span><span style="font-weight:800;">${p.emoji} ${escapeHtml(p.name)}</span></div>
            <span class="rank-pts">${p.score} pts</span>
          </div>
        `).join('')}
      </section>
      ${awards.length ? `
      <section class="panel panel-yellow stack-sm">
        <div class="section-label">PRÊMIOS DA ZOEIRA</div>
        ${awards.map((a) => `
          <div class="award-card"><div style="font-size:1.5rem;">${a.emoji}</div><div><div style="font-family:var(--font-display); font-weight:800; font-size:0.92rem;">${a.title}</div><div style="font-weight:700; font-size:0.86rem;">${escapeHtml(a.name)}</div><div class="text-muted" style="font-size:0.78rem;">${escapeHtml(a.sub)}</div></div></div>
        `).join('')}
      </section>` : ''}
      ${canControl ? `<button type="button" id="btn-replay" class="btn btn-primary btn-full btn-lg">🔁 Jogar de Novo!</button>
        ${isOnline ? `<button type="button" id="btn-back-lobby" class="btn btn-full">← Voltar ao Lobby</button>` : `<button type="button" id="btn-back-home" class="btn btn-full">← Mudar Modo / Baralhos</button>`}`
        : `<div class="panel text-center text-muted">Aguardando Host reiniciar...</div>`}
      ${isOnline ? `<button type="button" id="btn-leave-end" class="btn btn-ghost btn-full">Sair da Sala</button>` : ''}
    </div>
  `;
}

// =======================
// LOCAL 1-CELULAR MODES
// =======================
function startLocalMatch() {
  soundEngine.playTap();
  if (state.mode === 'poser' && state.players.length < 3) { flashStamp('MÍNIMO 3 JOGADORES!', 'crimson', 1400); soundEngine.playTrombone(); return; }
  state.players.forEach((p) => { p.score = 0; p.missions = 0; p.guesses = 0; p.breaks = 0; p.larpWins = 0; });
  state.roundNumber = 0; state.turnIndex = 0;
  state.usedCardIds = []; state.usedTwistIndices = []; state.usedQuestionIndices = []; state.usedPoserIds = []; state.usedPatoIds = [];
  if (state.mode === 'discover') startDiscoverRound();
  else if (state.mode === 'poser') startPoserRound();
  else if (state.mode === 'blitz') startBlitzRound();
  else startLocalPatoRound();
}

function startDiscoverRound() {
  stopTimer();
  state.roundNumber += 1;
  state.currentLarperIndex = state.turnIndex % state.players.length;
  state.turnIndex += 1;
  state.currentCard = pickNextCard();
  state.secretLockedOpen = false;
  state.usedJargons = [];
  state.timerLeft = state.roundDuration;
  state.currentQuestion = pickRandomQuestion();
  state.currentTwist = null;
  state.twistFired = false;
  state.selectedGuessers = [];
  state.missionDone = false;
  state.brokeCharacter = false;
  state.larperBonusAwarded = true;
  renderM1Pass();
}

function renderM1Pass() {
  state.screen = 'm1_pass';
  const larper = state.players[state.currentLarperIndex];
  const card = state.currentCard;
  appEl.innerHTML = `
    <div class="screen">
      <div class="case-header"><span class="badge badge-dark">CASO #${String(state.roundNumber).padStart(3, '0')}</span><span class="badge badge-yellow">🎯 Descubra o LARP</span></div>
      <section class="panel player-spotlight"><div class="section-label">PASSE O CELULAR PARA</div><div class="big-emoji">${larper.emoji}</div><div class="big-name">${escapeHtml(larper.name)}</div><p class="text-muted mt-1" style="margin-bottom:0;">Olho fechado galera! Só ${escapeHtml(larper.name)} pode ver.</p></section>
      <div id="hold-zone" class="hold-zone" role="button" tabindex="0"><div style="font-size:2.3rem;">👀</div><div class="hold-zone-title">SEGURE PRA REVELAR</div><div class="hold-zone-sub">Solte o dedo pra esconder na hora</div></div>
      <div id="dossier-preview" class="panel secret-dossier hidden">${renderSecretDossierInner(card)}</div>
      <button type="button" id="btn-toggle-lock" class="btn btn-sm btn-ghost btn-full">🔓 Preferir deixar aberto</button>
      <button type="button" id="btn-start-interrogation" class="btn btn-primary btn-full btn-lg">DECOREI! VIRAR PRA MESA →</button>
    </div>
  `;
  const hold = document.getElementById('hold-zone'), sec = document.getElementById('dossier-preview'), lockBtn = document.getElementById('btn-toggle-lock');
  const show = () => { soundEngine.playReveal(); hold.classList.add('hidden'); sec.classList.remove('hidden'); };
  const hide = () => { if (!state.secretLockedOpen) { hold.classList.remove('hidden'); sec.classList.add('hidden'); } };
  hold.addEventListener('pointerdown', (e) => { e.preventDefault(); show(); });
  hold.addEventListener('contextmenu', (e) => e.preventDefault());
  hold.addEventListener('pointerup', hide); hold.addEventListener('pointercancel', hide); hold.addEventListener('pointerleave', hide); sec.addEventListener('pointerup', hide);
  lockBtn.addEventListener('click', () => { soundEngine.playTap(); state.secretLockedOpen = !state.secretLockedOpen; if (state.secretLockedOpen) { show(); lockBtn.textContent = '🔒 Esconder carta'; } else { hold.classList.remove('hidden'); sec.classList.add('hidden'); lockBtn.textContent = '🔓 Preferir deixar aberto'; } });
  bindJargonChips(sec, card);
  document.getElementById('btn-start-interrogation').addEventListener('click', () => { soundEngine.playTap(); renderM1Play(); });
}

function renderM1Play() {
  state.screen = 'm1_play';
  const larper = state.players[state.currentLarperIndex];
  const card = state.currentCard;
  const pct = Math.max(0, Math.min(100, (state.timerLeft / state.roundDuration) * 100));
  appEl.innerHTML = `
    <div class="screen">
      <div class="case-header"><span class="badge badge-dark">${larper.emoji} LARPER: ${escapeHtml(larper.name)}</span><span class="badge">CASO #${String(state.roundNumber).padStart(3, '0')}</span></div>
      <section class="panel"><div class="timer-card"><div><div class="section-label">INTERROGATÓRIO</div><div id="timer-display" class="timer-value ${state.timerLeft <= 10 ? 'urgent' : ''}">${formatTime(state.timerLeft)}</div></div><div class="row"><button type="button" id="btn-timer-toggle" class="btn btn-sm">⏸ Pausar</button><button type="button" id="btn-timer-plus" class="btn btn-sm">+30s</button></div></div><div class="timer-bar-track"><div id="timer-bar" class="timer-bar-fill ${pct < 20 ? 'danger' : pct < 45 ? 'warn' : ''}" style="width:${pct}%"></div></div></section>
      <div id="twist-slot"></div>
      <section class="panel panel-yellow"><div class="section-label">💬 TEMA DA CONVERSA</div><div style="font-family:var(--font-display); font-weight:800; font-size:1.22rem; margin-top:4px;">"${escapeHtml(card.topic)}"</div><div class="dossier-block"><div class="row-between"><span class="section-label">🔎 PERGUNTA SUGERIDA</span><button type="button" id="btn-next-q" class="btn btn-sm" style="min-height:30px; padding:2px 8px; font-size:0.74rem;">🎲 Outra</button></div><div id="table-q-text" style="font-weight:700; font-size:0.92rem; margin-top:4px;">"${escapeHtml(state.currentQuestion)}"</div></div></section>
      <div class="row"><button type="button" id="btn-peek-tips" class="btn btn-yellow" style="flex:1;">🆘 Espiar Dicas</button><button type="button" id="btn-force-twist" class="btn" style="flex:1;">⚡ Plot Twist</button></div>
      ${renderSoundboard()}
      <button type="button" id="btn-reveal" class="btn btn-primary btn-full btn-lg">🚨 DESMASCARAR / CHUTAR!</button>
    </div>
  `;
  bindSoundboard(false);
  const updateUI = () => {
    const tEl = document.getElementById('timer-display'), bEl = document.getElementById('timer-bar');
    if (!tEl || !bEl) return;
    tEl.textContent = formatTime(state.timerLeft);
    tEl.classList.toggle('urgent', state.timerLeft <= 10 && state.timerLeft > 0);
    const p = Math.max(0, Math.min(100, (state.timerLeft / state.roundDuration) * 100));
    bEl.style.width = `${p}%`; bEl.classList.remove('warn', 'danger');
    if (p < 20) bEl.classList.add('danger'); else if (p < 45) bEl.classList.add('warn');
  };
  const fireTwist = () => {
    state.currentTwist = pickRandomTwist(); state.twistFired = true; soundEngine.playTwist();
    const slot = document.getElementById('twist-slot');
    if (slot) {
      slot.innerHTML = `<div class="twist-banner"><div><div style="font-family:var(--font-display); font-weight:800; font-size:0.95rem;">⚡ PLOT TWIST PRO LARPER!</div><div style="font-size:0.78rem; font-weight:600;">Só ${escapeHtml(larper.name)} pode ver!</div></div><button type="button" id="btn-view-twist" class="btn btn-sm btn-dark">Ver</button></div>`;
      document.getElementById('btn-view-twist').addEventListener('click', () => openPeekModal('⚡ Plot Twist Secreto!', `<div class="panel panel-yellow" style="box-shadow:none;"><div style="font-family:var(--font-display); font-weight:800; font-size:1.22rem;">${escapeHtml(state.currentTwist)}</div></div>`));
    }
  };
  const startCountdown = () => {
    stopTimer(); state.timerRunning = true;
    const tog = document.getElementById('btn-timer-toggle'); if (tog) tog.textContent = '⏸ Pausar';
    timerInterval = setInterval(() => {
      if (state.timerLeft > 0) {
        state.timerLeft -= 1; updateUI();
        if (state.timerLeft <= 10 && state.timerLeft > 0) soundEngine.playTick();
        if (!state.twistFired && state.timerLeft <= Math.floor(state.roundDuration / 2)) fireTwist();
        if (state.timerLeft === 0) { stopTimer(); soundEngine.playSiren(); triggerShake(); flashStamp('TEMPO ESGOTADO!', 'crimson', 1400); if (tog) tog.textContent = '▶ Rodar'; }
      }
    }, 1000);
  };
  startCountdown();
  document.getElementById('btn-timer-toggle').addEventListener('click', () => { soundEngine.playTap(); if (state.timerRunning) { stopTimer(); document.getElementById('btn-timer-toggle').textContent = '▶ Rodar'; } else if (state.timerLeft > 0) startCountdown(); });
  document.getElementById('btn-timer-plus').addEventListener('click', () => { soundEngine.playTap(); state.timerLeft += 30; updateUI(); });
  document.getElementById('btn-next-q').addEventListener('click', () => { soundEngine.playTap(); state.currentQuestion = pickRandomQuestion(); document.getElementById('table-q-text').textContent = `"${state.currentQuestion}"`; });
  document.getElementById('btn-peek-tips').addEventListener('click', () => openPeekModal('🆘 Cola Secreta', renderSecretDossierInner(card), card));
  document.getElementById('btn-force-twist').addEventListener('click', fireTwist);
  document.getElementById('btn-reveal').addEventListener('click', () => { stopTimer(); soundEngine.playSiren(); triggerShake(); flashStamp('LARP REVELADO!', 'crimson', 1000); setTimeout(renderM1Reveal, 250); });
}

function renderM1Reveal() {
  state.screen = 'm1_reveal';
  const larper = state.players[state.currentLarperIndex];
  const card = state.currentCard;
  const others = state.players.map((p, idx) => ({ p, idx })).filter(({ idx }) => idx !== state.currentLarperIndex);
  appEl.innerHTML = `
    <div class="screen">
      <div class="text-center"><span class="stamp stamp-big">LARP REVELADO!</span></div>
      <section class="panel panel-yellow"><div class="section-label">${larper.emoji} ${escapeHtml(larper.name)} ESTAVA LARPANDO DE:</div><div class="persona-title" style="color:var(--ink);">${escapeHtml(card.title)}</div><div class="dossier-block"><div class="section-label">🎯 MISSÃO BÔNUS:</div><div style="font-weight:700; font-size:0.9rem;">${escapeHtml(card.mission)}</div></div></section>
      <section class="panel stack-sm">
        <div class="section-label">QUEM ACERTOU? (+2 PTS CADA)</div>
        <div class="vote-grid">${others.map(({ p, idx }) => `<button type="button" class="vote-btn ${state.selectedGuessers.includes(idx) ? 'selected' : ''}" data-guesser="${idx}">${p.emoji} ${escapeHtml(p.name)} ${state.selectedGuessers.includes(idx) ? '✓' : ''}</button>`).join('')}</div>
        <button type="button" id="toggle-larper-pts" class="toggle-row ${state.larperBonusAwarded ? 'checked' : ''}"><span>${larper.emoji} Boa atuação</span><span class="badge badge-dark">${state.larperBonusAwarded ? '+2 pts' : '0'}</span></button>
        <button type="button" id="toggle-mission" class="toggle-row ${state.missionDone ? 'checked' : ''}"><span>🎯 Cumpriu Missão?</span><span class="badge ${state.missionDone ? 'badge-mint' : ''}">${state.missionDone ? '+1 pt' : 'Não'}</span></button>
        <button type="button" id="toggle-broke" class="toggle-row penalty ${state.brokeCharacter ? 'checked' : ''}"><span>🤣 Quebrou personagem!</span><span class="badge ${state.brokeCharacter ? 'badge-crimson' : ''}">${state.brokeCharacter ? '-1 pt' : 'Intacto'}</span></button>
      </section>
      <button type="button" id="btn-next-round" class="btn btn-primary btn-full btn-lg">Salvar & Próxima Rodada →</button>
      <button type="button" id="btn-finish-game" class="btn btn-dark btn-full">🏆 Encerrar e Ver Prêmios</button>
    </div>
  `;
  appEl.querySelectorAll('[data-guesser]').forEach((btn) => { btn.addEventListener('click', () => { soundEngine.playTap(); const i = Number(btn.dataset.guesser); state.selectedGuessers = state.selectedGuessers.includes(i) ? state.selectedGuessers.filter((x) => x !== i) : [...state.selectedGuessers, i]; renderM1Reveal(); }); });
  document.getElementById('toggle-larper-pts').addEventListener('click', () => { soundEngine.playTap(); state.larperBonusAwarded = !state.larperBonusAwarded; renderM1Reveal(); });
  document.getElementById('toggle-mission').addEventListener('click', () => { state.missionDone = !state.missionDone; if (state.missionDone) soundEngine.playClap(); renderM1Reveal(); });
  document.getElementById('toggle-broke').addEventListener('click', () => { state.brokeCharacter = !state.brokeCharacter; if (state.brokeCharacter) { soundEngine.playTrombone(); triggerShake(); flashStamp('POSER! -1 PT', 'crimson', 1000); } renderM1Reveal(); });
  const commit = () => {
    state.selectedGuessers.forEach((i) => { state.players[i].score += 2; state.players[i].guesses += 1; });
    if (state.larperBonusAwarded) { larper.score += 2; larper.larpWins += 1; }
    if (state.missionDone) { larper.score += 1; larper.missions += 1; }
    if (state.brokeCharacter) { larper.score -= 1; larper.breaks += 1; }
  };
  document.getElementById('btn-next-round').addEventListener('click', () => { commit(); soundEngine.playBadumtss(); startDiscoverRound(); });
  document.getElementById('btn-finish-game').addEventListener('click', () => { commit(); soundEngine.playWin(); renderLocalPodium(); });
}

function startPoserRound() {
  stopTimer();
  state.roundNumber += 1;
  state.m2Topic = pickNextPoserTopic(state.selectedPoserDecks);
  const larperCount = state.players.length >= 5 && state.poserLarperCount === 2 ? 2 : 1;
  const indices = state.players.map((_, i) => i).sort(() => Math.random() - 0.5);
  state.m2LarperIndices = indices.slice(0, larperCount);
  state.m2LarperIndex = state.m2LarperIndices[0];
  state.m2PeekIndex = 0;
  state.m2VotedIndex = null;
  state.usedPoserJargons = [];
  state.m2Question = pickPoserQuestion(state.m2Topic);
  state.timerLeft = 90;
  renderM2Pass();
}

function renderM2Pass() {
  const player = state.players[state.m2PeekIndex];
  const larperIndices = state.m2LarperIndices?.length ? state.m2LarperIndices : [state.m2LarperIndex];
  const isLarper = larperIndices.includes(state.m2PeekIndex);
  const topic = state.m2Topic;
  const isLast = state.m2PeekIndex === state.players.length - 1;
  const larperCount = larperIndices.length;
  const jargons = topic.larperJargons || ['equilíbrio', 'depende', 'ritual'];
  const jargonsHtml = jargons
    .map((j, idx) => `<button type="button" class="jargon-chip" data-pjargon="${idx}">${escapeHtml(j)}</button>`)
    .join('');

  appEl.innerHTML = `
    <div class="screen">
      <div class="case-header">
        <span class="badge badge-dark">RODADA #${state.roundNumber}</span>
        <span class="badge badge-yellow">🕵️ ${state.m2PeekIndex + 1}/${state.players.length}${larperCount === 2 ? ' • 2 Larpers' : ''}</span>
      </div>
      <section class="panel player-spotlight">
        <div class="section-label">PASSE O CELULAR PARA</div>
        <div class="big-emoji">${player.emoji}</div>
        <div class="big-name">${escapeHtml(player.name)}</div>
        <p class="text-muted mt-1" style="margin-bottom:0;">Olho fechado galera! Só ${escapeHtml(player.name)} pode ver.</p>
      </section>
      <div id="m2-hold" class="hold-zone" role="button" tabindex="0">
        <div style="font-size:2.2rem;">🤫</div>
        <div class="hold-zone-title">SEGURE PRA VER SEU PAPEL</div>
        <div class="hold-zone-sub">Solte o dedo pra esconder na hora</div>
      </div>
      <div id="m2-secret" class="panel secret-dossier hidden">
        ${isLarper ? `
          <div class="row-between">
            <span class="badge badge-crimson">🎭 VOCÊ É ${larperCount === 2 ? 'UM DOS LARPERS!' : 'O LARPER!'}</span>
            ${larperCount === 2 ? `<span class="badge badge-dark">2 Posers na mesa</span>` : ''}
          </div>
          <div class="persona-title" style="margin-top:8px;">Finja que é especialista!</div>
          <div class="dossier-block">
            <div class="section-label">CATEGORIA</div>
            <div style="font-weight:800; font-size:1.25rem;">${escapeHtml(topic.category)}</div>
          </div>
          <div class="tips-box">
            <div class="tips-box-title">💡 DICAS PRA NÃO RODAR</div>
            ${topic.larperSurvivalTips.map((t) => `<div class="tip-row">• ${escapeHtml(t)}</div>`).join('')}
            <div class="tip-row">
              <strong>Jargões camuflagem:</strong>
              <div class="chips-wrap mt-1">${jargonsHtml}</div>
            </div>
          </div>
        ` : `
          <div class="row-between">
            <span class="badge badge-mint">✅ ESPECIALISTA</span>
            ${larperCount === 2 ? `<span class="badge badge-crimson">2 Posers escondidos!</span>` : ''}
          </div>
          <div class="persona-title" style="color:var(--ink);">${escapeHtml(topic.topic)}</div>
          <div class="tips-box">
            <div class="tips-box-title">🎯 COMO TESTAR OS OUTROS</div>
            ${topic.expertTips.map((t) => `<div class="tip-row">• ${escapeHtml(t)}</div>`).join('')}
          </div>
        `}
      </div>
      <button type="button" id="m2-lock" class="btn btn-sm btn-ghost btn-full">🔓 Travar/destravar</button>
      <button type="button" id="m2-next" class="btn btn-primary btn-full btn-lg">${isLast ? 'COMEÇAR DEBATE →' : 'PASSAR PRO PRÓXIMO →'}</button>
    </div>
  `;
  let locked = false;
  const h = document.getElementById('m2-hold'), s = document.getElementById('m2-secret');
  const show = () => { soundEngine.playReveal(); h.classList.add('hidden'); s.classList.remove('hidden'); };
  const hide = () => { if (!locked) { h.classList.remove('hidden'); s.classList.add('hidden'); } };
  h.addEventListener('pointerdown', (e) => { e.preventDefault(); show(); });
  h.addEventListener('contextmenu', (e) => e.preventDefault());
  h.addEventListener('pointerup', hide); h.addEventListener('pointercancel', hide); h.addEventListener('pointerleave', hide); s.addEventListener('pointerup', hide);
  document.getElementById('m2-lock').addEventListener('click', () => { soundEngine.playTap(); locked = !locked; if (locked) show(); else { h.classList.remove('hidden'); s.classList.add('hidden'); } });
  s.querySelectorAll('[data-pjargon]').forEach((chip) => {
    chip.addEventListener('click', (e) => {
      e.stopPropagation();
      soundEngine.playTap();
      const idx = Number(chip.dataset.pjargon);
      chip.classList.toggle('used');
      const raw = jargons[idx] || '';
      chip.textContent = chip.classList.contains('used') ? `✓ ${raw}` : raw;
    });
  });
  document.getElementById('m2-next').addEventListener('click', () => { soundEngine.playTap(); if (isLast) renderM2Debate(); else { state.m2PeekIndex += 1; renderM2Pass(); } });
}

function renderM2Debate() {
  stopTimer();
  const larperIndices = state.m2LarperIndices?.length ? state.m2LarperIndices : [state.m2LarperIndex];
  const larperCount = larperIndices.length;
  const totalSec = 90;
  const pct = Math.max(0, Math.min(100, (state.timerLeft / totalSec) * 100));

  appEl.innerHTML = `
    <div class="screen">
      <div class="case-header">
        <span class="badge badge-yellow">🕵️ ${escapeHtml(state.m2Topic.category)}</span>
        <span class="badge badge-dark">${larperCount === 2 ? '2 Larpers!' : '1 Larper'}</span>
      </div>

      <section class="panel">
        <div class="timer-card">
          <div>
            <div class="section-label">DEBATE DOS SUSPEITOS</div>
            <div id="m2-local-timer" class="timer-value ${state.timerLeft <= 10 ? 'urgent' : ''}">${formatTime(state.timerLeft)}</div>
          </div>
          <div class="row">
            <button type="button" id="m2-local-tog" class="btn btn-sm">⏸ Pausar</button>
            <button type="button" id="m2-local-plus" class="btn btn-sm">+30s</button>
          </div>
        </div>
        <div class="timer-bar-track"><div id="m2-local-bar" class="timer-bar-fill ${pct < 20 ? 'danger' : pct < 45 ? 'warn' : ''}" style="width:${pct}%"></div></div>
      </section>

      <section class="panel panel-yellow">
        <div class="row-between">
          <span class="section-label">🔎 PERGUNTA PRA APERTAR OS SUSPEITOS</span>
          <button type="button" id="m2-local-nextq" class="btn btn-sm" style="min-height:28px; padding:2px 8px; font-size:0.74rem;">🎲 Outra</button>
        </div>
        <div id="m2-local-q" style="font-family:var(--font-display); font-weight:800; font-size:1.08rem; margin-top:6px;">"${escapeHtml(state.m2Question)}"</div>
      </section>

      ${renderSoundboard()}

      <section class="panel stack-sm">
        <div class="section-label">QUEM A MESA ACUSA?</div>
        <div class="vote-grid">${state.players.map((p, idx) => `<button type="button" class="vote-btn danger ${state.m2VotedIndex === idx ? 'selected' : ''}" data-vote="${idx}">${p.emoji} ${escapeHtml(p.name)}</button>`).join('')}</div>
      </section>

      <button type="button" id="m2-accuse" class="btn btn-primary btn-full btn-lg" ${state.m2VotedIndex === null ? 'disabled' : ''}>🚨 ACUSAR E REVELAR!</button>
    </div>
  `;
  bindSoundboard(false);

  const updateM2TimerUI = () => {
    const tEl = document.getElementById('m2-local-timer');
    const bEl = document.getElementById('m2-local-bar');
    if (tEl) {
      tEl.textContent = formatTime(state.timerLeft);
      tEl.classList.toggle('urgent', state.timerLeft <= 10 && state.timerLeft > 0);
    }
    if (bEl) {
      const p = Math.max(0, Math.min(100, (state.timerLeft / totalSec) * 100));
      bEl.style.width = `${p}%`;
      bEl.classList.remove('warn', 'danger');
      if (p < 20) bEl.classList.add('danger');
      else if (p < 45) bEl.classList.add('warn');
    }
  };

  const startM2Countdown = () => {
    stopTimer();
    state.timerRunning = true;
    const tog = document.getElementById('m2-local-tog');
    if (tog) tog.textContent = '⏸ Pausar';
    timerInterval = setInterval(() => {
      if (state.timerLeft > 0) {
        state.timerLeft -= 1;
        updateM2TimerUI();
        if (state.timerLeft <= 10 && state.timerLeft > 0) soundEngine.playTick();
        if (state.timerLeft === 0) {
          stopTimer();
          soundEngine.playSiren();
          triggerShake();
          flashStamp('HORA DO VOTO!', 'crimson', 1300);
          if (tog) tog.textContent = '▶ Rodar';
        }
      }
    }, 1000);
  };
  startM2Countdown();

  document.getElementById('m2-local-tog').addEventListener('click', () => {
    soundEngine.playTap();
    if (state.timerRunning) { stopTimer(); document.getElementById('m2-local-tog').textContent = '▶ Rodar'; }
    else if (state.timerLeft > 0) startM2Countdown();
  });
  document.getElementById('m2-local-plus').addEventListener('click', () => { soundEngine.playTap(); state.timerLeft += 30; updateM2TimerUI(); });
  document.getElementById('m2-local-nextq').addEventListener('click', () => {
    soundEngine.playTap();
    state.m2Question = pickPoserQuestion(state.m2Topic, state.m2Question);
    const qEl = document.getElementById('m2-local-q');
    if (qEl) qEl.textContent = `"${state.m2Question}"`;
  });

  appEl.querySelectorAll('[data-vote]').forEach((btn) => {
    btn.addEventListener('click', () => {
      soundEngine.playTap();
      state.m2VotedIndex = Number(btn.dataset.vote);
      appEl.querySelectorAll('[data-vote]').forEach((b) => b.classList.toggle('selected', Number(b.dataset.vote) === state.m2VotedIndex));
      const acc = document.getElementById('m2-accuse');
      if (acc) acc.disabled = false;
    });
  });

  document.getElementById('m2-accuse').addEventListener('click', () => {
    if (state.m2VotedIndex === null) return;
    stopTimer();
    const caught = larperIndices.includes(state.m2VotedIndex);
    const accused = state.players[state.m2VotedIndex];
    const larperPlayers = larperIndices.map((i) => state.players[i]).filter(Boolean);
    const larperNames = larperPlayers.map((p) => `${p.emoji} ${escapeHtml(p.name)}`).join(' & ');
    soundEngine.playSiren();
    triggerShake();
    flashStamp(caught ? 'POSER PEGO!' : 'ESCAPOU!', caught ? 'mint' : 'crimson', 1200);
    setTimeout(() => {
      if (caught) {
        state.players.forEach((p, i) => {
          if (!larperIndices.includes(i)) { p.score += 1; p.guesses += 1; }
          else p.breaks += 1;
        });
      } else {
        larperPlayers.forEach((lp) => { lp.score += 3; lp.larpWins += 1; });
      }
      appEl.innerHTML = `
        <div class="screen">
          <div class="text-center"><span class="stamp stamp-big ${caught ? 'stamp-green' : ''}">${caught ? 'DESMASCARADO!' : 'ENGANOU GERAL!'}</span></div>
          <section class="panel ${caught ? 'panel-mint' : 'panel-crimson'} text-center">
            <div style="font-size:2.6rem;">${larperPlayers.map((p) => p.emoji).join(' ')}</div>
            <h2>${larperNames} ${larperPlayers.length > 1 ? 'eram os LARPERS!' : 'era o LARPER!'}</h2>
            <p style="margin:6px 0 0; font-weight:600;">${caught ? 'A mesa pegou o poser! (+1 pt cada especialista)' : `Acusaram ${escapeHtml(accused?.name || 'alguém')}! ${larperPlayers.length > 1 ? 'Os Larpers levaram' : 'O Larper levou'} +3 pts cada!`}</p>
          </section>
          <section class="panel panel-yellow">
            <div class="section-label">O TEMA REAL ERA:</div>
            <div class="persona-title" style="color:var(--ink);">${escapeHtml(state.m2Topic.topic)}</div>
          </section>
          <button type="button" id="m2-again" class="btn btn-primary btn-full btn-lg">Próxima Rodada →</button>
          <button type="button" id="m2-end" class="btn btn-dark btn-full">🏆 Ver Prêmios</button>
        </div>
      `;
      document.getElementById('m2-again').addEventListener('click', () => { soundEngine.playBadumtss(); startPoserRound(); });
      document.getElementById('m2-end').addEventListener('click', () => { soundEngine.playWin(); renderLocalPodium(); });
    }, 260);
  });
}

function startBlitzRound() {
  stopTimer(); state.roundNumber += 1; state.currentLarperIndex = state.turnIndex % state.players.length; state.turnIndex += 1;
  state.currentCard = pickNextCard(); state.currentQuestion = pickRandomQuestion(); state.timerLeft = 30;
  const larper = state.players[state.currentLarperIndex], card = state.currentCard;
  appEl.innerHTML = `<div class="screen"><div class="case-header"><span class="badge badge-crimson">⚡ RELÂMPAGO 30s</span><span class="badge badge-dark">${larper.emoji} ${escapeHtml(larper.name)}</span></div><section class="panel panel-yellow"><div class="section-label">TODO MUNDO VÊ! ${escapeHtml(larper.name)} VAI LARPAR DE:</div><div class="persona-title" style="color:var(--ink);">${escapeHtml(card.title)}</div>${renderDossierTipsMarkup(card, false)}</section><button type="button" id="m3-go" class="btn btn-primary btn-full btn-lg">⏱ VALENDO! INICIAR 30s</button></div>`;
  document.getElementById('m3-go').addEventListener('click', () => { soundEngine.playReveal(); renderM3Play(); });
}

function renderM3Play() {
  const larper = state.players[state.currentLarperIndex];
  appEl.innerHTML = `<div class="screen"><section class="panel text-center"><div class="section-label">${larper.emoji} ${escapeHtml(larper.name)} — NÃO RIA!</div><div id="m3-timer" class="timer-value" style="font-size:3.6rem; margin:6px 0;">30</div><div class="timer-bar-track"><div id="m3-bar" class="timer-bar-fill" style="width:100%;"></div></div></section><section class="panel panel-yellow"><div class="section-label">LARPANDO DE: ${escapeHtml(state.currentCard.title)}</div><div class="dossier-block"><div class="row-between"><span class="section-label">💣 PERGUNTA RÁPIDA</span><button type="button" id="m3-next-q" class="btn btn-sm" style="min-height:28px; padding:2px 8px;">🎲</button></div><div id="m3-q" style="font-weight:800; margin-top:4px;">"${escapeHtml(state.currentQuestion)}"</div></div></section><button type="button" id="m3-bust" class="btn btn-primary btn-full btn-lg" style="min-height:76px;">🚨 RIU / GAGUEJOU / DESMASCARADO!</button>${renderSoundboard()}</div>`;
  bindSoundboard(false);
  const done = (ok) => {
    stopTimer();
    if (ok) { larper.score += 2; larper.larpWins += 1; soundEngine.playWin(); flashStamp('SOBREVIVEU!', 'mint', 1100); }
    else { larper.breaks += 1; soundEngine.playTrombone(); triggerShake(); flashStamp('DESMASCARADO!', 'crimson', 1100); }
    setTimeout(() => {
      appEl.innerHTML = `<div class="screen"><div class="text-center"><span class="stamp stamp-big ${ok ? 'stamp-green' : ''}">${ok ? 'SOBREVIVEU! +2 PTS' : 'QUEBROU O PAPEL!'}</span></div><section class="panel ${ok ? 'panel-mint' : 'panel-crimson'} text-center"><div style="font-size:3rem;">${larper.emoji}</div><h2>${escapeHtml(larper.name)}</h2></section><button type="button" id="m3-again" class="btn btn-primary btn-full btn-lg">Próximo Larper →</button><button type="button" id="m3-end" class="btn btn-dark btn-full">🏆 Ver Prêmios</button></div>`;
      document.getElementById('m3-again').addEventListener('click', startBlitzRound);
      document.getElementById('m3-end').addEventListener('click', () => { soundEngine.playWin(); renderLocalPodium(); });
    }, 260);
  };
  timerInterval = setInterval(() => {
    state.timerLeft -= 1;
    const tEl = document.getElementById('m3-timer'), bEl = document.getElementById('m3-bar');
    if (tEl) { tEl.textContent = String(state.timerLeft); tEl.classList.toggle('urgent', state.timerLeft <= 10); }
    if (bEl) { const p = (state.timerLeft / 30) * 100; bEl.style.width = `${p}%`; if (p < 35) bEl.classList.add('danger'); }
    if (state.timerLeft <= 10 && state.timerLeft > 0) soundEngine.playTick();
    if (state.timerLeft <= 0) done(true);
  }, 1000);
  document.getElementById('m3-next-q').addEventListener('click', () => { soundEngine.playTap(); state.currentQuestion = pickRandomQuestion(); document.getElementById('m3-q').textContent = `"${state.currentQuestion}"`; });
  document.getElementById('m3-bust').addEventListener('click', () => done(false));
}

// === LOCAL MODE 4: NEM A PATO! ===
function startLocalPatoRound() {
  stopTimer();
  state.roundNumber += 1;
  state.patoCard = pickNextPatoCard(state.selectedPatoCats);
  state.patoCurrentBid = 0;
  state.patoLastBidderIdx = null;
  state.patoTurnIdx = state.turnIndex % state.players.length;
  state.turnIndex += 1;
  state.patoHistory = [];
  state.patoDraft = '';
  renderLocalPatoPlay();
}

function renderLocalPatoPlay() {
  const c = state.patoCard;
  const turnPlayer = state.players[state.patoTurnIdx];
  const lastBidder = state.patoLastBidderIdx !== null ? state.players[state.patoLastBidderIdx] : null;
  const canCall = state.patoCurrentBid > 0;

  appEl.innerHTML = `
    <div class="screen">
      <div class="case-header"><span class="badge badge-yellow">🦆 Nem a Pato! • ${escapeHtml(c.category)}</span><span class="badge badge-dark">Vez: ${turnPlayer.emoji} ${escapeHtml(turnPlayer.name)}</span></div>
      <section class="panel panel-yellow">
        <div class="section-label">PERGUNTA REAL</div>
        <div style="font-family:var(--font-display); font-weight:800; font-size:1.18rem; margin-top:4px;">${escapeHtml(c.question)}</div>
        <div class="dossier-block" style="font-size:0.82rem; font-weight:600;">💡 <strong>Dica pra larpar:</strong> ${escapeHtml(c.bluffHint)}</div>
      </section>
      <section class="pato-bid-display">
        <div class="section-label">PALPITE ATUAL (${escapeHtml(c.unit)})</div>
        <div class="pato-number-big">${state.patoCurrentBid}</div>
        <div class="text-muted" style="font-size:0.8rem;">${lastBidder ? `feito por ${lastBidder.emoji} ${escapeHtml(lastBidder.name)}` : 'abra a rodada!'}</div>
      </section>
      <section class="panel stack-sm">
        <div class="section-label">📈 ${escapeHtml(turnPlayer.name.toUpperCase())}: SUBA O PALPITE</div>
        <form id="lpato-form" class="player-input-row" style="margin-bottom:0;">
          <input id="lpato-input" class="text-input" type="number" inputmode="numeric" min="${state.patoCurrentBid + 1}" placeholder="> ${state.patoCurrentBid}" value="${escapeHtml(state.patoDraft)}" />
          <button type="submit" class="btn btn-mint" style="min-height:44px; padding:0 16px;">Chutar</button>
        </form>
        <div class="pato-quick-row">
          <button type="button" class="btn btn-sm" data-lpadd="1">+1</button>
          <button type="button" class="btn btn-sm" data-lpadd="10">+10</button>
          <button type="button" class="btn btn-sm btn-yellow" data-lpadd="x2">2× Dobrei!</button>
        </div>
      </section>
      <button type="button" id="lpato-call" class="btn btn-pato-call btn-full btn-lg" ${canCall ? '' : 'disabled'}>
        ${canCall ? `🦆 ${escapeHtml(turnPlayer.name)} GRITA: LARPOU! (${lastBidder.name} passou?)` : 'Faça o 1º palpite!'}
      </button>
      <section class="panel stack-sm"><div class="section-label">HISTÓRICO</div><div class="pato-history">${buildPatoHistoryHtml(state.patoHistory, c.unit)}</div></section>
      ${renderSoundboard()}
    </div>
  `;
  bindSoundboard(false);
  const inp = document.getElementById('lpato-input');
  inp.addEventListener('input', () => { state.patoDraft = inp.value; });
  appEl.querySelectorAll('[data-lpadd]').forEach((b) => {
    b.addEventListener('click', () => {
      soundEngine.playTap();
      const base = Math.max(state.patoCurrentBid, Number(inp.value) || 0);
      inp.value = String(b.dataset.lpadd === 'x2' ? Math.max(2, (state.patoCurrentBid || 1) * 2) : base + Number(b.dataset.lpadd));
      state.patoDraft = inp.value;
    });
  });
  document.getElementById('lpato-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const val = Math.floor(Number(inp.value));
    if (!Number.isFinite(val) || val <= state.patoCurrentBid) { flashStamp(`MAIOR QUE ${state.patoCurrentBid}!`, 'crimson', 900); soundEngine.playTrombone(); return; }
    const doubled = state.patoCurrentBid > 0 && val >= state.patoCurrentBid * 2;
    state.patoHistory.push({ name: turnPlayer.name, emoji: turnPlayer.emoji, bid: val, doubled });
    state.patoCurrentBid = val;
    state.patoLastBidderIdx = state.patoTurnIdx;
    state.patoTurnIdx = (state.patoTurnIdx + 1) % state.players.length;
    state.patoDraft = '';
    soundEngine.playTap();
    renderLocalPatoPlay();
  });
  document.getElementById('lpato-call').addEventListener('click', () => {
    if (!canCall) return;
    const bidder = state.players[state.patoLastBidderIdx];
    const chal = state.players[state.patoTurnIdx];
    const bid = state.patoCurrentBid, ans = c.answer;
    let outcome = 'true';
    if (bid > ans) { outcome = 'larp'; chal.score += 1; chal.guesses += 1; bidder.breaks += 1; soundEngine.playSiren(); triggerShake(); flashStamp('🦆 ERA LARP! +1 PT', 'mint', 1200); }
    else if (bid === ans) { outcome = 'exact'; chal.score -= 1; chal.breaks += 1; bidder.score += 2; bidder.larpWins += 1; soundEngine.playWin(); flashStamp('🎯 NA MOSCA!', 'yellow', 1200); }
    else { outcome = 'true'; chal.score -= 1; chal.breaks += 1; bidder.score += 1; bidder.larpWins += 1; soundEngine.playTrombone(); triggerShake(); flashStamp('❌ ERA VERDADE! -1 PT', 'crimson', 1200); }
    setTimeout(() => {
      const verdict = outcome === 'larp'
        ? `${chal.emoji} ${escapeHtml(chal.name)} acertou o larp! <strong>+1 pt!</strong>`
        : outcome === 'exact'
          ? `${bidder.emoji} ${escapeHtml(bidder.name)} CRAVOU! <strong>+2 pts</strong> pro autor e <strong>-1 pt</strong> pra ${escapeHtml(chal.name)}!`
          : `Era verdade! ${bid} ≤ ${ans}. <strong>-1 pt</strong> pra ${escapeHtml(chal.name)} e <strong>+1 pt</strong> pra ${escapeHtml(bidder.name)}!`;
      appEl.innerHTML = `<div class="screen"><div class="text-center"><span class="stamp stamp-big ${outcome === 'larp' ? 'stamp-green' : outcome === 'exact' ? 'stamp-dark' : ''}">${outcome === 'larp' ? 'ERA LARP! +1 PT' : outcome === 'exact' ? 'NA MOSCA!' : 'ERA VERDADE! -1 PT'}</span></div><section class="panel ${outcome === 'larp' ? 'panel-mint' : outcome === 'exact' ? 'panel-yellow' : 'panel-crimson'} text-center"><div class="section-label">RESPOSTA REAL</div><div class="pato-number-big" style="color:var(--ink);">${ans} <span style="font-size:1.1rem;">${escapeHtml(c.unit)}</span></div><p style="margin:8px 0 0; font-weight:600;">${verdict}</p></section><section class="panel"><div class="section-label">🤓 CURIOSIDADE</div><p style="margin:4px 0 0; font-weight:600;">${escapeHtml(c.fact)}</p></section><button type="button" id="lpato-next" class="btn btn-primary btn-full btn-lg">Próxima Pergunta →</button><button type="button" id="lpato-end" class="btn btn-dark btn-full">🏆 Ver Prêmios</button></div>`;
      document.getElementById('lpato-next').addEventListener('click', startLocalPatoRound);
      document.getElementById('lpato-end').addEventListener('click', () => { soundEngine.playWin(); renderLocalPodium(); });
    }, 260);
  });
}

function renderLocalPodium() {
  stopTimer();
  appEl.innerHTML = buildPodiumMarkup(state.players, true, false);
  document.getElementById('btn-replay').addEventListener('click', startLocalMatch);
  document.getElementById('btn-back-home').addEventListener('click', () => { soundEngine.playTap(); renderHome(); });
}

// =======================
// GLOBAL LISTENERS
// =======================
document.getElementById('btn-home').addEventListener('click', () => {
  soundEngine.playTap();
  if (state.inRoom) leaveRoom(true);
  else renderHome();
});
themeBtn.addEventListener('click', toggleTheme);
document.getElementById('btn-manual-top').addEventListener('click', openManualModal);
soundBtn.addEventListener('click', () => { soundEngine.toggleMute(); updateSoundButton(); });
modalBackdrop.addEventListener('click', (e) => { if (e.target === modalBackdrop) closeModal(); });
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferredInstallPrompt = e; });

// Initialize theme button icon to match head script
applyTheme(getCurrentTheme());
updateSoundButton();
renderHome();
