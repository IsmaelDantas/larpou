import {
  DECKS,
  CARDS,
  PLOT_TWISTS,
  TABLE_QUESTIONS,
  POSER_TOPICS,
  LARPER_MANUAL,
  loadCustomCards,
  saveCustomCard,
  deleteCustomCard
} from './data.js';
import { soundEngine } from './sound.js';
import { RoomClient } from './mqtt-room.js';

const PLAYER_EMOJIS = ['🎭', '🕵️', '🦊', '😎', '🤡', '🦅', '🐸', '🦁', '🐙', '🦄', '🐼', '⚡'];
const DEFAULT_DECKS = ['pop', 'shitpost', 'nichos', 'faria_lima', 'cult', 'ostentacao', 'caos', 'boteco'];
const PLAYERS_STORAGE_KEY = 'larpou_players';
const PROFILE_STORAGE_KEY = 'larpou_profile';
const ROOM_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

const appEl = document.getElementById('app');
const shellEl = document.getElementById('app-shell');
const modalBackdrop = document.getElementById('modal-backdrop');
const modalSheet = document.getElementById('modal-sheet');
const stampOverlay = document.getElementById('stamp-overlay');
const stampBadge = document.getElementById('stamp-overlay-badge');
const soundBtn = document.getElementById('btn-sound');

const roomClient = new RoomClient();

let deferredInstallPrompt = null;
let timerInterval = null;
let stampTimeout = null;
let onlineUiTimer = null;
let twistCooldownInterval = null;

function generateRoomCode() {
  let code = '';
  for (let i = 0; i < 4; i++) {
    code += ROOM_CHARS[Math.floor(Math.random() * ROOM_CHARS.length)];
  }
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
      return {
        id,
        name: String(raw.name || '').slice(0, 18),
        emoji: raw.emoji || '🎭'
      };
    }
  } catch {}
  const profile = {
    id,
    name: '',
    emoji: PLAYER_EMOJIS[Math.floor(Math.random() * PLAYER_EMOJIS.length)]
  };
  saveProfile(profile);
  return profile;
}

function saveProfile(profile) {
  try {
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify({
      name: profile.name,
      emoji: profile.emoji
    }));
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
          score: 0,
          missions: 0,
          guesses: 0,
          breaks: 0,
          larpWins: 0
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
    const compact = state.players.map((p) => ({ id: p.id, name: p.name, emoji: p.emoji }));
    localStorage.setItem(PLAYERS_STORAGE_KEY, JSON.stringify(compact));
  } catch {}
}

const urlParams = new URLSearchParams(window.location.search);
const initialRoomParam = (urlParams.get('sala') || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);

const state = {
  playStyle: 'online', // online | local
  screen: 'home',
  mode: 'discover', // discover | poser | blitz
  profile: loadProfile(),
  joinCodeInput: initialRoomParam,

  // Shared deck/config
  selectedDecks: [...DEFAULT_DECKS],
  roundDuration: 90,
  customCards: loadCustomCards(),

  // Local 1-phone players & round
  players: loadInitialPlayers(),
  roundNumber: 0,
  turnIndex: 0,
  usedCardIds: [],
  usedTwistIndices: [],
  usedQuestionIndices: [],
  usedPoserIds: [],
  currentCard: null,
  currentLarperIndex: 0,
  secretLockedOpen: false,
  usedJargons: [],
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
  m2PeekIndex: 0,
  m2VotedIndex: null,
  m3Survived: false,

  // Online Room state
  inRoom: false,
  isHost: false,
  roomCode: '',
  connStatus: 'idle',
  online: {
    phase: 'lobby', // lobby | playing | reveal | podium | m2_playing | m2_reveal | m3_prep | m3_playing | m3_result
    mode: 'discover',
    selectedDecks: [...DEFAULT_DECKS],
    roundDuration: 90,
    roundNumber: 0,
    turnIndex: 0,
    players: [],
    larperId: null,
    topic: '',
    question: '',
    timerEndsAt: 0,
    pausedLeft: 0,
    timerPaused: false,
    twistsCount: 0,
    guessAuthors: [], // list of playerIds who submitted a guess (before reveal)
    revealedCard: null,
    revealedGuesses: [], // [{ playerId, name, emoji, text }]
    revealedTwists: [], // [string]
    // scoring toggles during reveal (controlled by host)
    selectedGuessers: [],
    larperBonusAwarded: true,
    missionDone: false,
    brokeCharacter: false,
    // Mode 2 online
    m2Category: '',
    m2Votes: {}, // voterId -> targetId
    m2RevealedTopic: '',
    m2Caught: false,
    m2AccusedName: '',
    // Mode 3 online
    m3PublicCard: null,
    m3Survived: false,
    m3BustedBy: ''
  },
  // Private state received ONLY by this phone
  privateCard: null,
  privateRole: null, // { isLarper, topic, category, tips }
  privateTwists: [],
  myGuessText: '',
  myGuessSent: false,
  twistCooldownUntil: 0,
  hostAllGuesses: [], // Host keeps guesses secretly until reveal
  hostActiveCard: null,
  hostTwistHistory: [],
  hostM2LarperId: null,
  hostM2Topic: null,
  hostAutoTwistFired: false,
  hostAutoTimerDone: false
};

// ===== Helpers =====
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
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, '0')}`;
}

function stopTimer() {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
  state.timerRunning = false;
}

function stopOnlineTicker() {
  if (onlineUiTimer) {
    clearInterval(onlineUiTimer);
    onlineUiTimer = null;
  }
  if (twistCooldownInterval) {
    clearInterval(twistCooldownInterval);
    twistCooldownInterval = null;
  }
}

function triggerShake() {
  shellEl.classList.remove('shake');
  void shellEl.offsetWidth;
  shellEl.classList.add('shake');
}

function flashStamp(text, color = 'crimson', durationMs = 1350) {
  stampBadge.textContent = text;
  stampBadge.style.color = color === 'mint' ? '#047857' : color === 'dark' ? '#18181B' : '#E11D48';
  stampBadge.style.borderColor = color === 'mint' ? '#10B981' : color === 'dark' ? '#18181B' : '#E11D48';
  stampBadge.style.background = color === 'yellow' ? '#FEF08A' : 'rgba(255,253,249,0.96)';
  stampOverlay.classList.remove('hidden');
  clearTimeout(stampTimeout);
  stampTimeout = setTimeout(() => {
    stampOverlay.classList.add('hidden');
  }, durationMs);
}

function updateSoundButton() {
  soundBtn.textContent = soundEngine.muted ? '🔇' : '🔊';
  soundBtn.classList.toggle('muted', soundEngine.muted);
}

function getAllCards() {
  return [...CARDS, ...state.customCards];
}

function getAvailableCards(deckList = state.selectedDecks) {
  const all = getAllCards();
  const filtered = all.filter((c) => deckList.includes(c.deck));
  return filtered.length > 0 ? filtered : CARDS;
}

function pickNextCard(deckList = state.selectedDecks) {
  const pool = getAvailableCards(deckList);
  let remaining = pool.filter((c) => !state.usedCardIds.includes(c.id));
  if (remaining.length === 0) {
    state.usedCardIds = [];
    remaining = pool;
  }
  const chosen = remaining[Math.floor(Math.random() * remaining.length)];
  state.usedCardIds.push(chosen.id);
  return chosen;
}

function pickRandomQuestion() {
  let indices = TABLE_QUESTIONS.map((_, i) => i).filter((i) => !state.usedQuestionIndices.includes(i));
  if (indices.length === 0) {
    state.usedQuestionIndices = [];
    indices = TABLE_QUESTIONS.map((_, i) => i);
  }
  const idx = indices[Math.floor(Math.random() * indices.length)];
  state.usedQuestionIndices.push(idx);
  return TABLE_QUESTIONS[idx];
}

function pickRandomTwist() {
  let indices = PLOT_TWISTS.map((_, i) => i).filter((i) => !state.usedTwistIndices.includes(i));
  if (indices.length === 0) {
    state.usedTwistIndices = [];
    indices = PLOT_TWISTS.map((_, i) => i);
  }
  const idx = indices[Math.floor(Math.random() * indices.length)];
  state.usedTwistIndices.push(idx);
  return PLOT_TWISTS[idx];
}

function pickNextPoserTopic() {
  let remaining = POSER_TOPICS.filter((t) => !state.usedPoserIds.includes(t.id));
  if (remaining.length === 0) {
    state.usedPoserIds = [];
    remaining = POSER_TOPICS;
  }
  const chosen = remaining[Math.floor(Math.random() * remaining.length)];
  state.usedPoserIds.push(chosen.id);
  return chosen;
}

function getConnLabel() {
  if (state.connStatus === 'online') return 'Online';
  if (state.connStatus === 'connecting') return 'Conectando...';
  if (state.connStatus === 'reconnecting') return 'Reconectando...';
  if (state.connStatus === 'local-only') return 'Modo Abas';
  return 'Offline';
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
      if (broadcastOnline && state.inRoom) {
        roomClient.publishAction({ type: 'SFX', sfx });
      }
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
      if (state.usedJargons.includes(idx)) {
        state.usedJargons = state.usedJargons.filter((i) => i !== idx);
      } else {
        state.usedJargons.push(idx);
      }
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
      <div style="font-weight:700; margin-top:2px; color:#047857;">${escapeHtml(card.mission)}</div>
    </div>
    ${renderDossierTipsMarkup(card, true)}
  `;
}

function renderDeckGrid(selectedDecks, allowPresets = true) {
  const cardCounts = {};
  Object.keys(DECKS).forEach((id) => (cardCounts[id] = 0));
  getAllCards().forEach((c) => {
    cardCounts[c.deck] = (cardCounts[c.deck] || 0) + 1;
  });

  const presetsHtml = allowPresets
    ? `
      <div class="preset-row">
        <button type="button" class="btn btn-sm" data-preset="all">Todos (${getAllCards().length})</button>
        <button type="button" class="btn btn-sm btn-yellow" data-preset="viral">🍿💀 Pop & Shitpost</button>
        <button type="button" class="btn btn-sm" data-preset="chaos">🎯🌀 Nichos & Caos</button>
      </div>
    `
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
// MODALS
// =======================
function openModal(html) {
  modalSheet.innerHTML = html;
  modalBackdrop.classList.remove('hidden');
}

function closeModal() {
  modalBackdrop.classList.add('hidden');
  modalSheet.innerHTML = '';
}

function openManualModal() {
  soundEngine.playTap();
  const rulesHtml = LARPER_MANUAL.rules
    .map(
      (r) => `
      <div class="rule-item">
        <div class="rule-num">${r.num}</div>
        <div>
          <div style="font-family:var(--font-display); font-weight:800; font-size:0.95rem;">${escapeHtml(r.title)}</div>
          <div style="font-size:0.84rem; color:var(--muted); margin-top:2px;">${escapeHtml(r.text)}</div>
        </div>
      </div>
    `
    )
    .join('');

  openModal(`
    <div class="modal-title-row">
      <h2>📖 Manual do Larper</h2>
      <button type="button" class="icon-btn" id="modal-close" aria-label="Fechar">✕</button>
    </div>
    <div class="panel panel-yellow" style="box-shadow:var(--shadow-sm);">
      <div class="section-label">${escapeHtml(LARPER_MANUAL.slangTitle)}</div>
      <p style="margin:6px 0 0; font-size:0.88rem; font-weight:600;">${escapeHtml(LARPER_MANUAL.slangBody)}</p>
    </div>
    <div class="stack-sm">${rulesHtml}</div>
    <button type="button" class="btn btn-dark btn-full" id="modal-ok">Entendi! Vou farmar aura</button>
  `);
  document.getElementById('modal-close').addEventListener('click', closeModal);
  document.getElementById('modal-ok').addEventListener('click', () => {
    soundEngine.playTap();
    closeModal();
  });
}

function openCustomDeckModal() {
  soundEngine.playTap();
  const renderModal = () => {
    const listHtml =
      state.customCards.length === 0
        ? `<div class="text-muted text-center" style="padding:12px;">Nenhuma carta criada ainda. Crie uma piada interna do grupo!</div>`
        : state.customCards
            .map(
              (c) => `
          <div class="custom-card-item">
            <div>
              <div style="font-weight:800; font-size:0.9rem;">${escapeHtml(c.title)}</div>
              <div class="text-muted" style="font-size:0.78rem;">Tema: ${escapeHtml(c.topic)}</div>
            </div>
            <button type="button" class="icon-btn" data-del-card="${c.id}" aria-label="Apagar carta">🗑️</button>
          </div>
        `
            )
            .join('');

    openModal(`
      <div class="modal-title-row">
        <h2>✍️ Deck da Galera</h2>
        <button type="button" class="icon-btn" id="modal-close" aria-label="Fechar">✕</button>
      </div>
      <form id="custom-card-form" class="stack-sm">
        <div class="form-field">
          <label for="cc-title">Persona (está larpando de...) *</label>
          <input id="cc-title" class="text-input" maxlength="80" placeholder="Ex: Especialista em airfryer" required />
        </div>
        <div class="form-field">
          <label for="cc-topic">Tema da conversa</label>
          <input id="cc-topic" class="text-input" maxlength="90" placeholder="Ex: Qual o segredo do jantar perfeito?" />
        </div>
        <div class="form-field">
          <label for="cc-mission">Missão bônus (+1 pt)</label>
          <input id="cc-mission" class="text-input" maxlength="100" placeholder="Ex: Diga que forno é coisa do passado" />
        </div>
        <div class="form-field">
          <label for="cc-posture">Dica de atuação pro Larper</label>
          <input id="cc-posture" class="text-input" maxlength="120" placeholder="Ex: Fale como se tivesse inventado o aparelho" />
        </div>
        <div class="form-field">
          <label for="cc-jargons">Jargões (separados por vírgula)</label>
          <input id="cc-jargons" class="text-input" maxlength="120" placeholder="Ex: crocante, 200 graus, sem óleo" />
        </div>
        <button type="submit" class="btn btn-primary btn-full">+ Salvar Carta no Deck</button>
      </form>
      <div class="section-label mt-2">SUAS CARTAS (${state.customCards.length})</div>
      <div class="stack-sm">${listHtml}</div>
    `);

    document.getElementById('modal-close').addEventListener('click', closeModal);
    document.getElementById('custom-card-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const title = document.getElementById('cc-title').value.trim();
      if (!title) return;
      saveCustomCard({
        title,
        topic: document.getElementById('cc-topic').value,
        mission: document.getElementById('cc-mission').value,
        posture: document.getElementById('cc-posture').value,
        jargons: document.getElementById('cc-jargons').value,
        avoid: ''
      });
      state.customCards = loadCustomCards();
      if (!state.selectedDecks.includes('custom')) state.selectedDecks.push('custom');
      if (state.isHost && !state.online.selectedDecks.includes('custom')) {
        state.online.selectedDecks.push('custom');
        broadcastOnlineState();
      }
      soundEngine.playBadumtss();
      renderModal();
      if (state.screen === 'home') renderHome();
      if (state.inRoom && state.online.phase === 'lobby') renderOnlineScreen();
    });

    modalSheet.querySelectorAll('[data-del-card]').forEach((btn) => {
      btn.addEventListener('click', () => {
        soundEngine.playTap();
        state.customCards = deleteCustomCard(btn.dataset.delCard);
        if (state.customCards.length === 0) {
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
    deferredInstallPrompt.userChoice.finally(() => {
      deferredInstallPrompt = null;
    });
    return;
  }
  openModal(`
    <div class="modal-title-row">
      <h2>📲 Instalar no Celular</h2>
      <button type="button" class="icon-btn" id="modal-close">✕</button>
    </div>
    <p style="margin:0; font-size:0.9rem;">Instale o <strong>LARPOU!</strong> na tela inicial pra abrir em tela cheia e jogar até <strong>sem internet</strong>!</p>
    <div class="rule-item">
      <div class="rule-num">🍎</div>
      <div><strong>iPhone (Safari):</strong> toque em Compartilhar (quadrado com seta) → <em>"Adicionar à Tela de Início"</em>.</div>
    </div>
    <div class="rule-item">
      <div class="rule-num">🤖</div>
      <div><strong>Android (Chrome):</strong> toque nos 3 pontinhos (⋮) → <em>"Instalar app"</em>.</div>
    </div>
    <button type="button" class="btn btn-dark btn-full" id="modal-ok">Fechou!</button>
  `);
  document.getElementById('modal-close').addEventListener('click', closeModal);
  document.getElementById('modal-ok').addEventListener('click', closeModal);
}

function openPeekModal(title, bodyHtml, cardRef = null) {
  soundEngine.playReveal();
  openModal(`
    <div class="modal-title-row">
      <h2>${title}</h2>
      <button type="button" class="icon-btn" id="modal-close">✕</button>
    </div>
    <div class="secret-dossier">${bodyHtml}</div>
    <button type="button" class="btn btn-dark btn-full" id="modal-ok">Esconder e voltar pra mesa</button>
  `);
  bindJargonChips(modalSheet, cardRef);
  document.getElementById('modal-close').addEventListener('click', closeModal);
  document.getElementById('modal-ok').addEventListener('click', () => {
    soundEngine.playTap();
    closeModal();
  });
}

// =======================
// ONLINE MULTIPLAYER ENGINE
// =======================
function getRoomShareUrl(code) {
  const url = new URL(window.location.href);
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

function leaveRoom(goHome = true) {
  stopOnlineTicker();
  if (state.inRoom && !state.isHost) {
    try {
      roomClient.publishAction({ type: 'LEAVE', playerId: state.profile.id });
    } catch {}
  }
  roomClient.disconnect();
  state.inRoom = false;
  state.isHost = false;
  state.roomCode = '';
  state.privateCard = null;
  state.privateRole = null;
  state.privateTwists = [];
  updateUrlRoomParam('');
  if (goHome) renderHome();
}

function broadcastOnlineState() {
  if (!state.isHost || !state.inRoom) return;
  roomClient.publishPublic({ type: 'STATE', online: state.online });
}

function sendJoinPing() {
  if (!state.inRoom || state.isHost) return;
  roomClient.publishAction({
    type: 'JOIN',
    player: { id: state.profile.id, name: state.profile.name, emoji: state.profile.emoji }
  });
}

function createOnlineRoom() {
  const name = state.profile.name.trim();
  if (!name) {
    flashStamp('COLOQUE SEU APELIDO!', 'crimson', 1200);
    return;
  }
  soundEngine.playTap();
  state.roomCode = generateRoomCode();
  state.isHost = true;
  state.inRoom = true;
  state.usedCardIds = [];
  state.usedPoserIds = [];
  state.usedQuestionIndices = [];
  state.usedTwistIndices = [];
  state.online = {
    phase: 'lobby',
    mode: state.mode,
    selectedDecks: [...state.selectedDecks],
    roundDuration: state.roundDuration,
    roundNumber: 0,
    turnIndex: 0,
    players: [
      { id: state.profile.id, name, emoji: state.profile.emoji, isHost: true, score: 0, missions: 0, guesses: 0, breaks: 0, larpWins: 0 }
    ],
    larperId: null,
    topic: '',
    question: '',
    timerEndsAt: 0,
    pausedLeft: 0,
    timerPaused: false,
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
    m2Votes: {},
    m2RevealedTopic: '',
    m2Caught: false,
    m2AccusedName: '',
    m3PublicCard: null,
    m3Survived: false,
    m3BustedBy: ''
  };
  updateUrlRoomParam(state.roomCode);
  roomClient.connect(state.roomCode, state.profile.id);
  renderOnlineScreen();
}

function joinOnlineRoom(codeRaw) {
  const name = state.profile.name.trim();
  const code = String(codeRaw || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (!name) {
    flashStamp('COLOQUE SEU APELIDO!', 'crimson', 1200);
    return;
  }
  if (code.length < 3) {
    flashStamp('CÓDIGO INVÁLIDO!', 'crimson', 1200);
    return;
  }
  soundEngine.playTap();
  state.roomCode = code;
  state.isHost = false;
  state.inRoom = true;
  state.privateCard = null;
  state.privateRole = null;
  state.privateTwists = [];
  state.online = {
    ...state.online,
    phase: 'lobby',
    players: [{ id: state.profile.id, name, emoji: state.profile.emoji, isHost: false, score: 0, missions: 0, guesses: 0, breaks: 0, larpWins: 0 }]
  };
  updateUrlRoomParam(code);
  roomClient.connect(code, state.profile.id);
  setTimeout(sendJoinPing, 350);
  renderOnlineScreen();
}

// Listen to room connection status
roomClient.onStatus((status) => {
  state.connStatus = status;
  if (status === 'online' && state.inRoom && !state.isHost) {
    sendJoinPing();
  }
  const pill = document.getElementById('conn-pill');
  if (pill) {
    pill.className = `conn-pill ${status}`;
    pill.innerHTML = `<span class="conn-dot"></span>${getConnLabel()}`;
  }
});

// Listen to room messages
roomClient.onMessage(({ channel, data }) => {
  if (!data || !state.inRoom) return;

  // === HOST handles actions from players ===
  if (state.isHost && channel === 'act') {
    if (data.type === 'JOIN' && data.player && data.player.id) {
      const existing = state.online.players.find((p) => p.id === data.player.id);
      if (!existing) {
        if (state.online.players.length < 12) {
          state.online.players.push({
            id: data.player.id,
            name: String(data.player.name || 'Amigo').slice(0, 18),
            emoji: data.player.emoji || '🎭',
            isHost: false,
            score: 0,
            missions: 0,
            guesses: 0,
            breaks: 0,
            larpWins: 0
          });
          soundEngine.playTap();
        }
      } else {
        existing.name = String(data.player.name || existing.name).slice(0, 18);
        existing.emoji = data.player.emoji || existing.emoji;
      }
      broadcastOnlineState();
      // If round is already active and this player is rejoining as Larper / M2, re-send their secret
      if (state.online.phase === 'playing' && data.player.id === state.online.larperId && state.hostActiveCard) {
        roomClient.publishPrivate(data.player.id, { type: 'SECRET_CARD', card: state.hostActiveCard });
      }
      renderOnlineScreen();
      return;
    }

    if (data.type === 'LEAVE' && data.playerId) {
      state.online.players = state.online.players.filter((p) => p.id !== data.playerId);
      broadcastOnlineState();
      renderOnlineScreen();
      return;
    }

    if (data.type === 'NEXT_QUESTION') {
      state.online.question = pickRandomQuestion();
      broadcastOnlineState();
      renderOnlineScreen();
      return;
    }

    if (data.type === 'SUBMIT_GUESS' && state.online.phase === 'playing') {
      const text = String(data.text || '').trim().slice(0, 120);
      if (!text) return;
      const author = state.online.players.find((p) => p.id === data.playerId);
      if (!author) return;
      state.hostAllGuesses = state.hostAllGuesses.filter((g) => g.playerId !== data.playerId);
      state.hostAllGuesses.push({ playerId: author.id, name: author.name, emoji: author.emoji, text });
      state.online.guessAuthors = state.hostAllGuesses.map((g) => g.playerId);
      soundEngine.playTap();
      broadcastOnlineState();
      renderOnlineScreen();
      return;
    }

    if (data.type === 'SEND_TWIST' && state.online.phase === 'playing') {
      hostTriggerTwist(data.fromName || 'A mesa');
      return;
    }

    if (data.type === 'TRIGGER_REVEAL' && state.online.phase === 'playing') {
      hostRevealM1();
      return;
    }

    if (data.type === 'M2_VOTE' && state.online.phase === 'm2_playing') {
      state.online.m2Votes[data.voterId] = data.targetId;
      broadcastOnlineState();
      // Auto-reveal if everyone voted
      if (Object.keys(state.online.m2Votes).length >= state.online.players.length) {
        hostRevealM2();
      } else {
        renderOnlineScreen();
      }
      return;
    }

    if (data.type === 'M3_BUST' && state.online.phase === 'm3_playing') {
      hostFinishM3(false, data.fromName || 'A mesa');
      return;
    }

    if (data.type === 'SFX' && data.sfx) {
      playSfxByName(data.sfx);
      roomClient.publishPublic({ type: 'SFX', sfx: data.sfx });
      return;
    }
  }

  // === ALL PLAYERS handle public broadcasts ===
  if (channel === 'pub') {
    if (data.type === 'STATE' && !state.isHost) {
      const prevPhase = state.online.phase;
      const prevRound = state.online.roundNumber;
      state.online = data.online;

      if (state.online.roundNumber !== prevRound || (state.online.phase === 'playing' && prevPhase !== 'playing')) {
        state.myGuessSent = false;
        state.myGuessText = '';
        state.usedJargons = [];
        state.privateTwists = [];
        if (state.online.larperId !== state.profile.id) state.privateCard = null;
      }

      if (state.online.phase === 'reveal' && prevPhase !== 'reveal') {
        soundEngine.playSiren();
        triggerShake();
        flashStamp('LARP REVELADO!', 'crimson', 1000);
      } else if (state.online.phase === 'm2_reveal' && prevPhase !== 'm2_reveal') {
        soundEngine.playSiren();
        triggerShake();
        flashStamp(state.online.m2Caught ? 'POSER PEGO!' : 'ESCAPOU!', state.online.m2Caught ? 'mint' : 'crimson', 1100);
      } else if (state.online.phase === 'm3_result' && prevPhase !== 'm3_result') {
        if (state.online.m3Survived) {
          soundEngine.playWin();
          flashStamp('SOBREVIVEU!', 'mint', 1100);
        } else {
          soundEngine.playTrombone();
          triggerShake();
          flashStamp('DESMASCARADO!', 'crimson', 1100);
        }
      } else if (state.online.phase === 'podium' && prevPhase !== 'podium') {
        soundEngine.playWin();
      }
      renderOnlineScreen();
      return;
    }

    if (data.type === 'SFX' && data.sfx) {
      playSfxByName(data.sfx);
      return;
    }

    if (data.type === 'TWIST_PING') {
      flashStamp('⚡ PLOT TWIST ENVIADO!', 'yellow', 1100);
      if (state.online.larperId !== state.profile.id) {
        soundEngine.playTap();
      }
      return;
    }
  }

  // === PRIVATE MESSAGES (ONLY THIS PHONE RECEIVES) ===
  if (channel === 'priv') {
    if (data.type === 'SECRET_CARD' && data.card) {
      state.privateCard = data.card;
      state.usedJargons = [];
      soundEngine.playReveal();
      renderOnlineScreen();
      return;
    }
    if (data.type === 'SECRET_TWIST' && data.text) {
      state.privateTwists.unshift({ text: data.text, fromName: data.fromName || 'A mesa' });
      soundEngine.playTwist();
      triggerShake();
      flashStamp('⚡ PLOT TWIST!', 'yellow', 1200);
      renderOnlineScreen();
      return;
    }
    if (data.type === 'SECRET_ROLE' && data.role) {
      state.privateRole = data.role;
      soundEngine.playReveal();
      renderOnlineScreen();
      return;
    }
  }
});

// === HOST ACTIONS FOR ONLINE MODES ===
function hostStartMatch() {
  if (!state.isHost) return;
  const o = state.online;
  if (o.mode === 'poser' && o.players.length < 3) {
    flashStamp('MÍNIMO 3 JOGADORES!', 'crimson', 1300);
    soundEngine.playTrombone();
    return;
  }
  if (o.players.length < 2) {
    flashStamp('AGUARDANDO 2+ JOGADORES!', 'crimson', 1300);
    return;
  }
  o.players.forEach((p) => {
    p.score = 0;
    p.missions = 0;
    p.guesses = 0;
    p.breaks = 0;
    p.larpWins = 0;
  });
  o.roundNumber = 0;
  o.turnIndex = 0;
  state.usedCardIds = [];
  state.usedPoserIds = [];
  if (o.mode === 'discover') hostStartM1Round();
  else if (o.mode === 'poser') hostStartM2Round();
  else hostStartM3Round();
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
  state.myGuessSent = false;
  state.myGuessText = '';
  state.privateTwists = [];
  state.usedJargons = [];

  o.phase = 'playing';
  o.larperId = larper.id;
  o.topic = card.topic;
  o.question = pickRandomQuestion();
  o.timerEndsAt = Date.now() + o.roundDuration * 1000;
  o.pausedLeft = o.roundDuration;
  o.timerPaused = false;
  o.twistsCount = 0;
  o.guessAuthors = [];
  o.revealedCard = null;
  o.revealedGuesses = [];
  o.revealedTwists = [];
  o.selectedGuessers = [];
  o.larperBonusAwarded = true;
  o.missionDone = false;
  o.brokeCharacter = false;

  // CRITICAL: NEVER include `card` in public broadcast!
  broadcastOnlineState();

  // Send secret card ONLY to Larper's private channel
  if (larper.id === state.profile.id) {
    state.privateCard = card;
    soundEngine.playReveal();
  } else {
    state.privateCard = null;
    roomClient.publishPrivate(larper.id, { type: 'SECRET_CARD', card });
  }
  renderOnlineScreen();
}

function hostTriggerTwist(fromName = 'Sistema') {
  const o = state.online;
  if (o.phase !== 'playing' || !o.larperId) return;
  const text = pickRandomTwist();
  state.hostTwistHistory.push(text);
  o.twistsCount += 1;
  broadcastOnlineState();

  if (o.larperId === state.profile.id) {
    state.privateTwists.unshift({ text, fromName });
    soundEngine.playTwist();
    triggerShake();
    flashStamp('⚡ PLOT TWIST!', 'yellow', 1200);
    renderOnlineScreen();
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
  soundEngine.playSiren();
  triggerShake();
  flashStamp('LARP REVELADO!', 'crimson', 1000);
  broadcastOnlineState();
  renderOnlineScreen();
}

function hostCommitM1Scores(goPodium = false) {
  const o = state.online;
  const larper = o.players.find((p) => p.id === o.larperId);
  o.selectedGuessers.forEach((pid) => {
    const p = o.players.find((x) => x.id === pid);
    if (p) {
      p.score += 2;
      p.guesses += 1;
    }
  });
  if (larper) {
    if (o.larperBonusAwarded) { larper.score += 2; larper.larpWins += 1; }
    if (o.missionDone) { larper.score += 1; larper.missions += 1; }
    if (o.brokeCharacter) { larper.score -= 1; larper.breaks += 1; }
  }
  if (goPodium) {
    o.phase = 'podium';
    soundEngine.playWin();
    broadcastOnlineState();
    renderOnlineScreen();
  } else {
    soundEngine.playBadumtss();
    hostStartM1Round();
  }
}

function hostStartM2Round() {
  const o = state.online;
  o.roundNumber += 1;
  const topic = pickNextPoserTopic();
  const larper = o.players[Math.floor(Math.random() * o.players.length)];
  state.hostM2Topic = topic;
  state.hostM2LarperId = larper.id;
  o.phase = 'm2_playing';
  o.larperId = null; // keep secret!
  o.m2Category = topic.category;
  o.m2Votes = {};
  o.m2RevealedTopic = '';
  o.m2Caught = false;
  o.m2AccusedName = '';

  broadcastOnlineState();

  o.players.forEach((p) => {
    const role =
      p.id === larper.id
        ? { isLarper: true, category: topic.category, tips: topic.larperSurvivalTips }
        : { isLarper: false, topic: topic.topic, category: topic.category, tips: topic.expertTips };
    if (p.id === state.profile.id) {
      state.privateRole = role;
      soundEngine.playReveal();
    } else {
      roomClient.publishPrivate(p.id, { type: 'SECRET_ROLE', role });
    }
  });
  renderOnlineScreen();
}

function hostRevealM2() {
  const o = state.online;
  const counts = {};
  Object.values(o.m2Votes).forEach((tid) => { counts[tid] = (counts[tid] || 0) + 1; });
  let accusedId = o.players[0]?.id;
  let maxVotes = -1;
  for (const [tid, cnt] of Object.entries(counts)) {
    if (cnt > maxVotes) { maxVotes = cnt; accusedId = tid; }
  }
  const caught = accusedId === state.hostM2LarperId;
  const accused = o.players.find((p) => p.id === accusedId);
  const larper = o.players.find((p) => p.id === state.hostM2LarperId);

  if (caught) {
    o.players.forEach((p) => {
      if (p.id !== state.hostM2LarperId) { p.score += 1; p.guesses += 1; }
      else p.breaks += 1;
    });
  } else if (larper) {
    larper.score += 3;
    larper.larpWins += 1;
  }

  o.phase = 'm2_reveal';
  o.larperId = state.hostM2LarperId;
  o.m2RevealedTopic = state.hostM2Topic.topic;
  o.m2Caught = caught;
  o.m2AccusedName = accused ? accused.name : 'alguém';

  soundEngine.playSiren();
  triggerShake();
  flashStamp(caught ? 'POSER PEGO!' : 'ESCAPOU!', caught ? 'mint' : 'crimson', 1100);
  broadcastOnlineState();
  renderOnlineScreen();
}

function hostStartM3Round() {
  const o = state.online;
  o.roundNumber += 1;
  const larper = o.players[o.turnIndex % o.players.length];
  o.turnIndex += 1;
  const card = pickNextCard(o.selectedDecks);

  o.phase = 'm3_prep';
  o.larperId = larper.id;
  o.m3PublicCard = card;
  o.question = pickRandomQuestion();
  o.m3Survived = false;
  o.m3BustedBy = '';
  state.hostAutoTimerDone = false;
  broadcastOnlineState();
  renderOnlineScreen();
}

function hostGoM3Play() {
  const o = state.online;
  o.phase = 'm3_playing';
  o.timerEndsAt = Date.now() + 30000;
  soundEngine.playReveal();
  broadcastOnlineState();
  renderOnlineScreen();
}

function hostFinishM3(survived, bustedBy = '') {
  const o = state.online;
  if (o.phase !== 'm3_playing') return;
  const larper = o.players.find((p) => p.id === o.larperId);
  o.phase = 'm3_result';
  o.m3Survived = survived;
  o.m3BustedBy = bustedBy;
  if (larper) {
    if (survived) { larper.score += 2; larper.larpWins += 1; }
    else larper.breaks += 1;
  }
  if (survived) { soundEngine.playWin(); flashStamp('SOBREVIVEU!', 'mint', 1100); }
  else { soundEngine.playTrombone(); triggerShake(); flashStamp('DESMASCARADO!', 'crimson', 1100); }
  broadcastOnlineState();
  renderOnlineScreen();
}

// =======================
// RENDER: HOME SCREEN
// =======================
function renderHome() {
  stopTimer();
  stopOnlineTicker();
  state.screen = 'home';

  const canStartLocal = state.mode === 'poser' ? state.players.length >= 3 : state.players.length >= 2;

  appEl.innerHTML = `
    <div class="screen">
      <section class="hero">
        <div class="hero-top">
          <h1>LARPOU!</h1>
          <span class="stamp">BR 2026</span>
        </div>
        <p class="hero-sub">Pop, Shitpost BR, Nichos aleatórios e muito mais! Descubra com o que seus amigos estão <strong>larpando</strong> — <strong>ao vivo numa sala</strong> ou num celular só.</p>
        <div class="quick-row">
          <button type="button" class="btn btn-sm btn-yellow" id="btn-open-manual">📖 Manual</button>
          <button type="button" class="btn btn-sm" id="btn-open-custom">✍️ Criar Cartas (${state.customCards.length})</button>
          <button type="button" class="btn btn-sm" id="btn-install">📲 Instalar</button>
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

  document.getElementById('btn-open-manual').addEventListener('click', openManualModal);
  document.getElementById('btn-open-custom').addEventListener('click', openCustomDeckModal);
  document.getElementById('btn-install').addEventListener('click', openInstallGuide);

  appEl.querySelectorAll('[data-ps]').forEach((btn) => {
    btn.addEventListener('click', () => {
      soundEngine.playTap();
      state.playStyle = btn.dataset.ps;
      renderHome();
    });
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
      <button type="button" id="btn-create-room" class="btn btn-primary btn-full btn-lg">
        🚀 CRIAR SALA ONLINE
      </button>
      <div style="text-align:center; font-family:var(--font-mono); font-size:0.72rem; font-weight:700; color:var(--muted);">— OU ENTRE COM CÓDIGO —</div>
      <form id="join-room-form" class="row">
        <input id="join-code-input" class="text-input code-input" maxlength="6" placeholder="ABCD" value="${escapeHtml(state.joinCodeInput)}" style="flex:1;" />
        <button type="submit" class="btn btn-dark" style="min-height:44px; padding:0 18px;">Entrar →</button>
      </form>
      <div class="text-muted" style="font-size:0.78rem;">Sem login! Cada amigo abre o link no celular e recebe as cartas secretas e plot twists na hora.</div>
    </section>
  `;
}

function bindOnlineEntry() {
  const nameInput = document.getElementById('profile-name');
  nameInput.addEventListener('input', () => {
    state.profile.name = nameInput.value.slice(0, 18);
    saveProfile(state.profile);
  });

  appEl.querySelectorAll('[data-avatar]').forEach((btn) => {
    btn.addEventListener('click', () => {
      soundEngine.playTap();
      state.profile.emoji = btn.dataset.avatar;
      saveProfile(state.profile);
      appEl.querySelectorAll('[data-avatar]').forEach((b) => b.classList.toggle('selected', b.dataset.avatar === state.profile.emoji));
    });
  });

  document.getElementById('btn-create-room').addEventListener('click', () => {
    state.profile.name = nameInput.value.trim();
    saveProfile(state.profile);
    createOnlineRoom();
  });

  const codeInput = document.getElementById('join-code-input');
  codeInput.addEventListener('input', () => {
    state.joinCodeInput = codeInput.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
    codeInput.value = state.joinCodeInput;
  });

  document.getElementById('join-room-form').addEventListener('submit', (e) => {
    e.preventDefault();
    state.profile.name = nameInput.value.trim();
    saveProfile(state.profile);
    joinOnlineRoom(codeInput.value);
  });
}

function renderLocalSetupMarkup(canStartLocal) {
  const playersHtml = state.players
    .map(
      (p) => `
      <span class="player-chip">
        <span>${p.emoji}</span>
        <span>${escapeHtml(p.name)}</span>
        ${state.players.length > 2 ? `<button type="button" class="chip-remove" data-remove-player="${p.id}" aria-label="Remover ${escapeHtml(p.name)}">×</button>` : ''}
      </span>
    `
    )
    .join('');

  return `
    <section class="panel">
      <div class="panel-header">
        <span class="section-label">1. Escolha o Modo</span>
        <span class="badge badge-dark">${state.mode === 'discover' ? 'Principal' : state.mode === 'poser' ? 'Impostor' : 'Caos'}</span>
      </div>
      <div class="mode-list">
        <button type="button" class="mode-card ${state.mode === 'discover' ? 'active' : ''}" data-mode="discover">
          <div class="mode-emoji">🎯</div>
          <div class="mode-info">
            <div class="mode-title"><span>Descubra o LARP</span><span class="mode-meta">2+ JOG.</span></div>
            <div class="mode-desc">1 pessoa atua com persona secreta + dicas. A mesa interroga pra descobrir!</div>
          </div>
        </button>
        <button type="button" class="mode-card ${state.mode === 'poser' ? 'active' : ''}" data-mode="poser">
          <div class="mode-emoji">🕵️</div>
          <div class="mode-info">
            <div class="mode-title"><span>Acha o Poser</span><span class="mode-meta">3+ JOG.</span></div>
            <div class="mode-desc">Todos sabem o tema menos 1 Larper que precisa blefar como especialista!</div>
          </div>
        </button>
        <button type="button" class="mode-card ${state.mode === 'blitz' ? 'active' : ''}" data-mode="blitz">
          <div class="mode-emoji">⚡</div>
          <div class="mode-info">
            <div class="mode-title"><span>Relâmpago 30s</span><span class="mode-meta">2+ JOG.</span></div>
            <div class="mode-desc">Todo mundo vê o LARP! Sobreviva 30s de perguntas absurdas sem rir.</div>
          </div>
        </button>
      </div>
    </section>

    <section class="panel">
      <div class="panel-header">
        <span class="section-label">2. Quem vai jogar? (${state.players.length})</span>
      </div>
      <form id="add-player-form" class="player-input-row">
        <input id="player-name-input" class="text-input" type="text" maxlength="18" placeholder="Nome do amigo..." />
        <button type="submit" class="btn btn-dark" style="min-height:44px; padding:0 16px;">+ Add</button>
      </form>
      <div class="chips-wrap">${playersHtml}</div>
      ${state.mode === 'poser' && state.players.length < 3 ? `<div class="mt-2" style="font-size:0.8rem; color:var(--crimson); font-weight:700;">⚠️ Adicione pelo menos 3 jogadores pro modo Acha o Poser.</div>` : ''}
    </section>

    ${state.mode !== 'poser' ? `
    <section class="panel">
      <div class="panel-header">
        <span class="section-label">3. Baralhos (8 temas BR)</span>
        <span class="badge">${getAvailableCards(state.selectedDecks).length} cartas</span>
      </div>
      ${renderDeckGrid(state.selectedDecks, true)}
    </section>` : ''}

    ${state.mode === 'discover' ? `
    <section class="panel">
      <div class="panel-header"><span class="section-label">4. Tempo da Rodada</span></div>
      <div class="seg-group">
        ${[60, 90, 120].map((s) => `<button type="button" class="seg-btn ${state.roundDuration === s ? 'active' : ''}" data-dur="${s}">${s}s</button>`).join('')}
      </div>
    </section>` : ''}

    <button type="button" id="btn-start" class="btn btn-primary btn-full btn-lg" ${canStartLocal ? '' : 'disabled'}>
      🚀 COMEÇAR A ZOEIRA!
    </button>
  `;
}

function bindLocalSetup() {
  appEl.querySelectorAll('[data-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      soundEngine.playTap();
      state.mode = btn.dataset.mode;
      renderHome();
    });
  });

  document.getElementById('add-player-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('player-name-input');
    const name = input.value.trim();
    if (!name || state.players.length >= 12) return;
    state.players.push({
      id: `p_${Date.now()}`,
      name,
      emoji: PLAYER_EMOJIS[state.players.length % PLAYER_EMOJIS.length],
      score: 0,
      missions: 0,
      guesses: 0,
      breaks: 0,
      larpWins: 0
    });
    persistPlayers();
    soundEngine.playTap();
    renderHome();
  });

  appEl.querySelectorAll('[data-remove-player]').forEach((btn) => {
    btn.addEventListener('click', () => {
      soundEngine.playTap();
      state.players = state.players.filter((p) => p.id !== btn.dataset.removePlayer);
      persistPlayers();
      renderHome();
    });
  });

  appEl.querySelectorAll('[data-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      soundEngine.playTap();
      state.selectedDecks = applyDeckPreset(btn.dataset.preset);
      renderHome();
    });
  });

  appEl.querySelectorAll('[data-deck]').forEach((btn) => {
    btn.addEventListener('click', () => {
      soundEngine.playTap();
      const id = btn.dataset.deck;
      if (state.selectedDecks.includes(id)) {
        if (state.selectedDecks.length === 1) return;
        state.selectedDecks = state.selectedDecks.filter((d) => d !== id);
      } else {
        state.selectedDecks.push(id);
      }
      renderHome();
    });
  });

  appEl.querySelectorAll('[data-dur]').forEach((btn) => {
    btn.addEventListener('click', () => {
      soundEngine.playTap();
      state.roundDuration = Number(btn.dataset.dur);
      renderHome();
    });
  });

  document.getElementById('btn-start').addEventListener('click', startLocalMatch);
}

// =======================
// RENDER: ONLINE ROOM SCREENS
// =======================
function renderOnlineHeader() {
  return `
    <div class="case-header">
      <span class="badge badge-dark">SALA ${escapeHtml(state.roomCode)}</span>
      <span id="conn-pill" class="conn-pill ${state.connStatus}"><span class="conn-dot"></span>${getConnLabel()}</span>
    </div>
  `;
}

function renderOnlineScreen() {
  stopOnlineTicker();
  state.screen = 'online';
  const o = state.online;

  if (o.phase === 'lobby') return renderOnlineLobby();
  if (o.phase === 'playing') return renderOnlineM1Play();
  if (o.phase === 'reveal') return renderOnlineM1Reveal();
  if (o.phase === 'm2_playing') return renderOnlineM2Play();
  if (o.phase === 'm2_reveal') return renderOnlineM2Reveal();
  if (o.phase === 'm3_prep') return renderOnlineM3Prep();
  if (o.phase === 'm3_playing') return renderOnlineM3Play();
  if (o.phase === 'm3_result') return renderOnlineM3Result();
  if (o.phase === 'podium') return renderOnlinePodium();
}

function renderOnlineLobby() {
  const o = state.online;
  const shareUrl = getRoomShareUrl(state.roomCode);
  const waText = encodeURIComponent(`🎭 Entra na minha sala do LARPOU! Código: ${state.roomCode}\n${shareUrl}`);
  const canStart = o.mode === 'poser' ? o.players.length >= 3 : o.players.length >= 2;

  const playersHtml = o.players
    .map(
      (p) => `
      <div class="room-player-row ${p.id === state.profile.id ? 'me' : ''}">
        <span>${p.emoji} ${escapeHtml(p.name)} ${p.id === state.profile.id ? '<span class="badge badge-yellow">Você</span>' : ''}</span>
        <span>${p.isHost ? '👑 Host' : '🟢'}</span>
      </div>
    `
    )
    .join('');

  appEl.innerHTML = `
    <div class="screen">
      ${renderOnlineHeader()}

      <section class="room-code-box">
        <div class="section-label" style="color:var(--ink);">CÓDIGO DA SALA</div>
        <div class="room-code-value">${escapeHtml(state.roomCode)}</div>
        <div class="row" style="justify-content:center; flex-wrap:wrap;">
          <button type="button" id="btn-copy-link" class="btn btn-sm btn-dark">📋 Copiar Link</button>
          <a href="https://wa.me/?text=${waText}" target="_blank" rel="noopener" class="btn btn-sm btn-whatsapp" style="text-decoration:none;">💬 WhatsApp</a>
        </div>
      </section>

      <section class="panel stack-sm">
        <div class="row-between">
          <span class="section-label">JOGADORES NA SALA (${o.players.length})</span>
          ${!state.isHost ? `<button type="button" id="btn-ping-join" class="btn btn-sm" style="min-height:28px; padding:2px 8px;">↻ Re-avisar</button>` : ''}
        </div>
        <div class="stack-sm">${playersHtml}</div>
      </section>

      ${state.isHost ? `
      <section class="panel stack-sm">
        <div class="section-label">MODO DE JOGO (HOST)</div>
        <div class="seg-group">
          <button type="button" class="seg-btn ${o.mode === 'discover' ? 'active' : ''}" data-omode="discover">🎯 LARP</button>
          <button type="button" class="seg-btn ${o.mode === 'poser' ? 'active' : ''}" data-omode="poser">🕵️ Poser</button>
          <button type="button" class="seg-btn ${o.mode === 'blitz' ? 'active' : ''}" data-omode="blitz">⚡ 30s</button>
        </div>
      </section>

      ${o.mode !== 'poser' ? `
      <section class="panel">
        <div class="panel-header">
          <span class="section-label">BARALHOS DA SALA</span>
          <span class="badge">${getAvailableCards(o.selectedDecks).length} cartas</span>
        </div>
        ${renderDeckGrid(o.selectedDecks, true)}
      </section>` : ''}

      ${o.mode === 'discover' ? `
      <section class="panel">
        <div class="section-label" style="margin-bottom:8px;">TEMPO DA RODADA</div>
        <div class="seg-group">
          ${[60, 90, 120].map((s) => `<button type="button" class="seg-btn ${o.roundDuration === s ? 'active' : ''}" data-odur="${s}">${s}s</button>`).join('')}
        </div>
      </section>` : ''}

      <button type="button" id="btn-online-start" class="btn btn-primary btn-full btn-lg" ${canStart ? '' : 'disabled'}>
        ${canStart ? '🚀 COMEÇAR PARTIDA!' : `Aguardando ${o.mode === 'poser' ? '3+' : '2+'} jogadores...`}
      </button>
      ` : `
      <section class="panel panel-yellow text-center">
        <div style="font-size:1.8rem;">⏳</div>
        <div style="font-family:var(--font-display); font-weight:800;">Aguardando o Host iniciar...</div>
        <div class="text-muted mt-1">Modo: <strong>${o.mode === 'discover' ? 'Descubra o LARP' : o.mode === 'poser' ? 'Acha o Poser' : 'Relâmpago 30s'}</strong></div>
      </section>
      `}

      <button type="button" id="btn-leave-room" class="btn btn-ghost btn-full">← Sair da Sala</button>
    </div>
  `;

  document.getElementById('btn-copy-link').addEventListener('click', () => {
    soundEngine.playTap();
    if (navigator.share) {
      navigator.share({ title: 'LARPOU!', text: `Entra na sala ${state.roomCode} do LARPOU!`, url: shareUrl }).catch(() => {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(shareUrl).then(() => flashStamp('LINK COPIADO!', 'mint', 1000)).catch(() => {});
    } else {
      flashStamp(shareUrl, 'dark', 1500);
    }
  });

  const pingBtn = document.getElementById('btn-ping-join');
  if (pingBtn) {
    pingBtn.addEventListener('click', () => {
      soundEngine.playTap();
      sendJoinPing();
      flashStamp('SINAL ENVIADO!', 'dark', 800);
    });
  }

  document.getElementById('btn-leave-room').addEventListener('click', () => {
    soundEngine.playTap();
    leaveRoom(true);
  });

  if (state.isHost) {
    appEl.querySelectorAll('[data-omode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        soundEngine.playTap();
        o.mode = btn.dataset.omode;
        broadcastOnlineState();
        renderOnlineScreen();
      });
    });

    appEl.querySelectorAll('[data-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        soundEngine.playTap();
        o.selectedDecks = applyDeckPreset(btn.dataset.preset);
        broadcastOnlineState();
        renderOnlineScreen();
      });
    });

    appEl.querySelectorAll('[data-deck]').forEach((btn) => {
      btn.addEventListener('click', () => {
        soundEngine.playTap();
        const id = btn.dataset.deck;
        if (o.selectedDecks.includes(id)) {
          if (o.selectedDecks.length === 1) return;
          o.selectedDecks = o.selectedDecks.filter((d) => d !== id);
        } else {
          o.selectedDecks.push(id);
        }
        broadcastOnlineState();
        renderOnlineScreen();
      });
    });

    appEl.querySelectorAll('[data-odur]').forEach((btn) => {
      btn.addEventListener('click', () => {
        soundEngine.playTap();
        o.roundDuration = Number(btn.dataset.odur);
        broadcastOnlineState();
        renderOnlineScreen();
      });
    });

    document.getElementById('btn-online-start').addEventListener('click', hostStartMatch);
  }
}

function renderOnlineM1Play() {
  const o = state.online;
  const larper = o.players.find((p) => p.id === o.larperId) || { name: '?', emoji: '🎭' };
  const amLarper = state.profile.id === o.larperId;
  const remSec = Math.max(0, Math.ceil((o.timerEndsAt - Date.now()) / 1000));
  const pct = Math.max(0, Math.min(100, (remSec / o.roundDuration) * 100));
  const twistsHtml = state.privateTwists
    .map(
      (tw) => `
      <div class="twist-banner">
        <div>
          <div style="font-family:var(--font-display); font-weight:800; font-size:0.9rem;">⚡ PLOT TWIST DE ${escapeHtml(tw.fromName.toUpperCase())}!</div>
          <div style="font-weight:700; font-size:0.9rem; margin-top:2px;">${escapeHtml(tw.text)}</div>
        </div>
      </div>
    `
    )
    .join('');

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
          <div class="badge ${o.guessAuthors.length > 0 ? 'badge-mint' : ''}">🕵️ ${o.guessAuthors.length} chute(s)</div>
        </div>
        <div class="timer-bar-track">
          <div id="obar" class="timer-bar-fill ${pct < 20 ? 'danger' : pct < 45 ? 'warn' : ''}" style="width:${pct}%"></div>
        </div>
      </section>

      ${amLarper ? `
        ${twistsHtml ? `<div class="twist-toast-list">${twistsHtml}</div>` : ''}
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
            <div style="font-weight:700; font-size:0.92rem; margin-top:4px;">"${escapeHtml(o.question)}"</div>
          </div>
        </section>

        <section class="panel stack-sm">
          <div class="section-label">🕵️ TÁ LARPANDO DE QUÊ? (SEU CHUTE)</div>
          <form id="o-guess-form" class="player-input-row" style="margin-bottom:0;">
            <input id="o-guess-input" class="text-input" maxlength="120" placeholder="Ex: Coach que acorda às 11h..." value="${escapeHtml(state.myGuessText)}" />
            <button type="submit" class="btn btn-mint" style="min-height:44px; padding:0 14px;">${state.myGuessSent ? '✓' : 'Enviar'}</button>
          </form>
          ${state.myGuessSent ? `<div style="font-size:0.78rem; color:#047857; font-weight:700;">✓ Chute registrado! Pode atualizar antes de revelarem.</div>` : ''}
        </section>

        <button type="button" id="o-send-twist" class="btn btn-yellow btn-full" ${cooldownLeft > 0 ? 'disabled' : ''}>
          ${cooldownLeft > 0 ? `⚡ Plot Twist em recarga (${cooldownLeft}s)` : `⚡ Mandar Plot Twist secreto pro ${escapeHtml(larper.name)}!`}
        </button>
      `}

      ${renderSoundboard()}

      ${state.isHost ? `
        <button type="button" id="o-reveal-btn" class="btn btn-primary btn-full btn-lg">
          🚨 DESMASCARAR / REVELAR!
        </button>
      ` : `<div class="text-center text-muted" style="font-size:0.8rem;">O Host revela quando a mesa acabar os chutes.</div>`}
    </div>
  `;

  bindSoundboard(true);
  if (amLarper && state.privateCard) bindJargonChips(appEl, state.privateCard);

  // Sync live countdown UI
  onlineUiTimer = setInterval(() => {
    const left = Math.max(0, Math.ceil((o.timerEndsAt - Date.now()) / 1000));
    const tv = document.getElementById('otimer');
    const tb = document.getElementById('obar');
    if (tv) {
      tv.textContent = formatTime(left);
      tv.classList.toggle('urgent', left <= 10 && left > 0);
    }
    if (tb) {
      const p = Math.max(0, Math.min(100, (left / o.roundDuration) * 100));
      tb.style.width = `${p}%`;
      tb.classList.remove('warn', 'danger');
      if (p < 20) tb.classList.add('danger');
      else if (p < 45) tb.classList.add('warn');
    }
    if (state.isHost && o.phase === 'playing') {
      if (!state.hostAutoTwistFired && left <= Math.floor(o.roundDuration / 2) && left > 0) {
        state.hostAutoTwistFired = true;
        hostTriggerTwist('Sistema');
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
      if (state.isHost) {
        o.question = pickRandomQuestion();
        broadcastOnlineState();
        renderOnlineScreen();
      } else {
        roomClient.publishAction({ type: 'NEXT_QUESTION' });
      }
    });

    const gInput = document.getElementById('o-guess-input');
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
        o.guessAuthors = state.hostAllGuesses.map((g) => g.playerId);
        broadcastOnlineState();
      } else {
        roomClient.publishAction({ type: 'SUBMIT_GUESS', playerId: state.profile.id, text });
      }
      flashStamp('CHUTE ENVIADO!', 'mint', 850);
      renderOnlineScreen();
    });

    const twBtn = document.getElementById('o-send-twist');
    twBtn.addEventListener('click', () => {
      if (Date.now() < state.twistCooldownUntil) return;
      state.twistCooldownUntil = Date.now() + 15000;
      if (state.isHost) {
        hostTriggerTwist(state.profile.name);
      } else {
        roomClient.publishAction({ type: 'SEND_TWIST', fromName: state.profile.name });
        flashStamp('⚡ ENVIADO!', 'yellow', 900);
      }
      renderOnlineScreen();
    });

    if (cooldownLeft > 0) {
      twistCooldownInterval = setInterval(() => {
        const rem = Math.max(0, Math.ceil((state.twistCooldownUntil - Date.now()) / 1000));
        const btn = document.getElementById('o-send-twist');
        if (!btn) return;
        if (rem <= 0) {
          btn.disabled = false;
          btn.textContent = `⚡ Mandar Plot Twist secreto pro ${larper.name}!`;
          clearInterval(twistCooldownInterval);
          twistCooldownInterval = null;
        } else {
          btn.textContent = `⚡ Plot Twist em recarga (${rem}s)`;
        }
      }, 500);
    }
  }

  if (state.isHost) {
    document.getElementById('o-reveal-btn').addEventListener('click', hostRevealM1);
  }
}

function renderOnlineM1Reveal() {
  const o = state.online;
  const larper = o.players.find((p) => p.id === o.larperId) || { name: '?', emoji: '🎭' };
  const card = o.revealedCard;
  const guessesHtml =
    o.revealedGuesses.length === 0
      ? `<div class="text-muted" style="font-size:0.84rem;">Ninguém mandou chute digitado nessa rodada.</div>`
      : o.revealedGuesses
          .map(
            (g) => `
          <div class="guess-card">
            <div class="guess-card-author">${g.emoji} ${escapeHtml(g.name)} chutou:</div>
            <div class="guess-card-text">"${escapeHtml(g.text)}"</div>
          </div>
        `
          )
          .join('');

  const others = o.players.filter((p) => p.id !== o.larperId);

  appEl.innerHTML = `
    <div class="screen">
      ${renderOnlineHeader()}
      <div class="text-center"><span class="stamp stamp-big">LARP REVELADO!</span></div>

      <section class="panel panel-yellow">
        <div class="section-label">${larper.emoji} ${escapeHtml(larper.name)} ESTAVA LARPANDO DE:</div>
        <div class="persona-title" style="color:var(--ink);">${escapeHtml(card?.title || '')}</div>
        <div class="dossier-block">
          <div class="section-label">🎯 MISSÃO BÔNUS:</div>
          <div style="font-weight:700; font-size:0.9rem;">${escapeHtml(card?.mission || '')}</div>
        </div>
        ${o.revealedTwists.length ? `
        <div class="dossier-block">
          <div class="section-label">⚡ PLOT TWISTS ENVIADOS (${o.revealedTwists.length}):</div>
          ${o.revealedTwists.map((t) => `<div style="font-size:0.82rem; font-weight:600; margin-top:3px;">• ${escapeHtml(t)}</div>`).join('')}
        </div>` : ''}
      </section>

      <section class="panel stack-sm">
        <div class="section-label">CHUTES DA GALERA</div>
        ${guessesHtml}
      </section>

      ${state.isHost ? `
      <section class="panel stack-sm">
        <div class="section-label">PONTUAR RODADA (HOST)</div>
        <div class="vote-grid">
          ${others.map((p) => {
            const sel = o.selectedGuessers.includes(p.id);
            return `<button type="button" class="vote-btn ${sel ? 'selected' : ''}" data-og="${p.id}">${p.emoji} ${escapeHtml(p.name)} ${sel ? '✓' : ''}</button>`;
          }).join('')}
        </div>
        <button type="button" id="o-tog-lp" class="toggle-row ${o.larperBonusAwarded ? 'checked' : ''}">
          <span>${larper.emoji} Boa atuação de ${escapeHtml(larper.name)}</span>
          <span class="badge badge-dark">${o.larperBonusAwarded ? '+2 pts' : '0'}</span>
        </button>
        <button type="button" id="o-tog-ms" class="toggle-row ${o.missionDone ? 'checked' : ''}">
          <span>🎯 Cumpriu Missão Bônus?</span>
          <span class="badge ${o.missionDone ? 'badge-mint' : ''}">${o.missionDone ? '+1 pt' : 'Não'}</span>
        </button>
        <button type="button" id="o-tog-br" class="toggle-row penalty ${o.brokeCharacter ? 'checked' : ''}">
          <span>🤣 Quebrou personagem / Riu!</span>
          <span class="badge ${o.brokeCharacter ? 'badge-crimson' : ''}">${o.brokeCharacter ? '-1 pt' : 'Intacto'}</span>
        </button>
      </section>
      <button type="button" id="o-next-r" class="btn btn-primary btn-full btn-lg">Salvar & Próxima Rodada →</button>
      <button type="button" id="o-end-g" class="btn btn-dark btn-full">🏆 Encerrar e Ver Prêmios</button>
      ` : `<div class="panel text-center text-muted">Host marcando a pontuação...</div>`}
    </div>
  `;

  if (state.isHost) {
    appEl.querySelectorAll('[data-og]').forEach((btn) => {
      btn.addEventListener('click', () => {
        soundEngine.playTap();
        const pid = btn.dataset.og;
        o.selectedGuessers = o.selectedGuessers.includes(pid) ? o.selectedGuessers.filter((x) => x !== pid) : [...o.selectedGuessers, pid];
        broadcastOnlineState();
        renderOnlineScreen();
      });
    });
    document.getElementById('o-tog-lp').addEventListener('click', () => {
      soundEngine.playTap(); o.larperBonusAwarded = !o.larperBonusAwarded; broadcastOnlineState(); renderOnlineScreen();
    });
    document.getElementById('o-tog-ms').addEventListener('click', () => {
      o.missionDone = !o.missionDone; if (o.missionDone) soundEngine.playClap(); broadcastOnlineState(); renderOnlineScreen();
    });
    document.getElementById('o-tog-br').addEventListener('click', () => {
      o.brokeCharacter = !o.brokeCharacter; if (o.brokeCharacter) soundEngine.playTrombone(); broadcastOnlineState(); renderOnlineScreen();
    });
    document.getElementById('o-next-r').addEventListener('click', () => hostCommitM1Scores(false));
    document.getElementById('o-end-g').addEventListener('click', () => hostCommitM1Scores(true));
  }
}

function renderOnlineM2Play() {
  const o = state.online;
  const r = state.privateRole;
  const myVote = o.m2Votes[state.profile.id];
  const votesDone = Object.keys(o.m2Votes).length;

  appEl.innerHTML = `
    <div class="screen">
      ${renderOnlineHeader()}
      <section class="panel ${r?.isLarper ? 'panel-crimson' : 'panel-mint'}">
        ${r ? (r.isLarper ? `
          <span class="badge badge-crimson">🎭 VOCÊ É O LARPER!</span>
          <div class="persona-title" style="margin-top:6px;">Finja ser especialista!</div>
          <div style="font-size:0.88rem;">Categoria: <strong>${escapeHtml(r.category)}</strong></div>
          <div class="tips-box">
            <div class="tips-box-title">💡 Dicas pra não rodar</div>
            ${r.tips.map((t) => `<div class="tip-row">• ${escapeHtml(t)}</div>`).join('')}
          </div>
        ` : `
          <span class="badge badge-mint">✅ VOCÊ É ESPECIALISTA</span>
          <div class="persona-title" style="color:var(--ink);">${escapeHtml(r.topic)}</div>
          <div class="tips-box" style="background:var(--card);">
            <div class="tips-box-title">🎯 Como testar os outros</div>
            ${r.tips.map((t) => `<div class="tip-row">• ${escapeHtml(t)}</div>`).join('')}
          </div>
        `) : `<div class="text-muted text-center">Recebendo seu papel secreto...</div>`}
      </section>

      ${renderSoundboard()}

      <section class="panel stack-sm">
        <div class="row-between">
          <span class="section-label">VOTE NO LARPER</span>
          <span class="badge">${votesDone}/${o.players.length} votos</span>
        </div>
        <div class="vote-grid">
          ${o.players.map((p) => `<button type="button" class="vote-btn danger ${myVote === p.id ? 'selected' : ''}" data-ov="${p.id}">${p.emoji} ${escapeHtml(p.name)}</button>`).join('')}
        </div>
      </section>

      ${state.isHost ? `<button type="button" id="m2-host-rev" class="btn btn-primary btn-full btn-lg">🚨 ENCERRAR VOTAÇÃO E REVELAR</button>` : ''}
    </div>
  `;

  bindSoundboard(true);
  appEl.querySelectorAll('[data-ov]').forEach((btn) => {
    btn.addEventListener('click', () => {
      soundEngine.playTap();
      const targetId = btn.dataset.ov;
      if (state.isHost) {
        o.m2Votes[state.profile.id] = targetId;
        broadcastOnlineState();
        if (Object.keys(o.m2Votes).length >= o.players.length) hostRevealM2();
        else renderOnlineScreen();
      } else {
        o.m2Votes[state.profile.id] = targetId;
        roomClient.publishAction({ type: 'M2_VOTE', voterId: state.profile.id, targetId });
        renderOnlineScreen();
      }
    });
  });

  if (state.isHost) {
    document.getElementById('m2-host-rev').addEventListener('click', hostRevealM2);
  }
}

function renderOnlineM2Reveal() {
  const o = state.online;
  const larper = o.players.find((p) => p.id === o.larperId) || { name: '?', emoji: '🎭' };
  appEl.innerHTML = `
    <div class="screen">
      ${renderOnlineHeader()}
      <div class="text-center"><span class="stamp stamp-big ${o.m2Caught ? 'stamp-green' : ''}">${o.m2Caught ? 'DESMASCARADO!' : 'ENGANOU GERAL!'}</span></div>
      <section class="panel ${o.m2Caught ? 'panel-mint' : 'panel-crimson'} text-center">
        <div style="font-size:3rem;">${larper.emoji}</div>
        <h2>${escapeHtml(larper.name)} era o LARPER!</h2>
        <p style="margin:6px 0 0; font-weight:600;">${o.m2Caught ? 'A mesa pegou o poser! (+1 pt cada)' : `Acusaram ${escapeHtml(o.m2AccusedName)}! ${escapeHtml(larper.name)} levou +3 pts!`}</p>
      </section>
      <section class="panel panel-yellow">
        <div class="section-label">O TEMA REAL ERA:</div>
        <div class="persona-title" style="color:var(--ink);">${escapeHtml(o.m2RevealedTopic)}</div>
      </section>
      ${state.isHost ? `
        <button type="button" id="om2-next" class="btn btn-primary btn-full btn-lg">Próxima Rodada →</button>
        <button type="button" id="om2-end" class="btn btn-dark btn-full">🏆 Ver Prêmios</button>
      ` : `<div class="panel text-center text-muted">Aguardando Host...</div>`}
    </div>
  `;
  if (state.isHost) {
    document.getElementById('om2-next').addEventListener('click', hostStartM2Round);
    document.getElementById('om2-end').addEventListener('click', () => { o.phase = 'podium'; broadcastOnlineState(); renderOnlineScreen(); });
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
  if (state.isHost) document.getElementById('om3-go').addEventListener('click', hostGoM3Play);
}

function renderOnlineM3Play() {
  const o = state.online;
  const larper = o.players.find((p) => p.id === o.larperId) || { name: '?', emoji: '🎭' };
  const amLarper = state.profile.id === o.larperId;
  const rem = Math.max(0, Math.ceil((o.timerEndsAt - Date.now()) / 1000));

  appEl.innerHTML = `
    <div class="screen">
      ${renderOnlineHeader()}
      <section class="panel text-center">
        <div class="section-label">${larper.emoji} ${escapeHtml(larper.name)} — NÃO RIA!</div>
        <div id="om3-t" class="timer-value" style="font-size:3.6rem; margin:6px 0;">${rem}</div>
        <div class="timer-bar-track"><div id="om3-b" class="timer-bar-fill" style="width:${(rem / 30) * 100}%;"></div></div>
      </section>
      <section class="panel panel-yellow">
        <div class="section-label">LARPANDO DE: ${escapeHtml(o.m3PublicCard?.title || '')}</div>
        <div class="dossier-block" style="font-weight:800;">"${escapeHtml(o.question)}"</div>
      </section>
      ${!amLarper ? `<button type="button" id="om3-bust" class="btn btn-primary btn-full btn-lg" style="min-height:76px;">🚨 RIU / GAGUEJOU / DESMASCARADO!</button>` : `<div class="panel text-center"><strong>Sustenta! Faltam poucos segundos!</strong></div>`}
      ${renderSoundboard()}
    </div>
  `;
  bindSoundboard(true);
  onlineUiTimer = setInterval(() => {
    const left = Math.max(0, Math.ceil((o.timerEndsAt - Date.now()) / 1000));
    const tv = document.getElementById('om3-t');
    const tb = document.getElementById('om3-b');
    if (tv) { tv.textContent = String(left); tv.classList.toggle('urgent', left <= 10); }
    if (tb) { tb.style.width = `${(left / 30) * 100}%`; if (left <= 10) tb.classList.add('danger'); }
    if (state.isHost && o.phase === 'm3_playing' && left <= 0) {
      hostFinishM3(true, '');
    }
  }, 400);

  const bust = document.getElementById('om3-bust');
  if (bust) {
    bust.addEventListener('click', () => {
      if (state.isHost) hostFinishM3(false, state.profile.name);
      else roomClient.publishAction({ type: 'M3_BUST', fromName: state.profile.name });
    });
  }
}

function renderOnlineM3Result() {
  const o = state.online;
  const larper = o.players.find((p) => p.id === o.larperId) || { name: '?', emoji: '🎭' };
  appEl.innerHTML = `
    <div class="screen">
      ${renderOnlineHeader()}
      <div class="text-center"><span class="stamp stamp-big ${o.m3Survived ? 'stamp-green' : ''}">${o.m3Survived ? 'SOBREVIVEU! +2 PTS' : 'QUEBROU O PAPEL!'}</span></div>
      <section class="panel ${o.m3Survived ? 'panel-mint' : 'panel-crimson'} text-center">
        <div style="font-size:3rem;">${larper.emoji}</div>
        <h2>${escapeHtml(larper.name)}</h2>
        <p style="margin:6px 0 0; font-weight:600;">${o.m3Survived ? 'Cara de pau histórica!' : `Desmascarado por ${escapeHtml(o.m3BustedBy || 'a mesa')}!`}</p>
      </section>
      ${state.isHost ? `
        <button type="button" id="om3-next" class="btn btn-primary btn-full btn-lg">Próximo Larper →</button>
        <button type="button" id="om3-end" class="btn btn-dark btn-full">🏆 Ver Prêmios</button>
      ` : `<div class="panel text-center text-muted">Aguardando Host...</div>`}
    </div>
  `;
  if (state.isHost) {
    document.getElementById('om3-next').addEventListener('click', hostStartM3Round);
    document.getElementById('om3-end').addEventListener('click', () => { o.phase = 'podium'; broadcastOnlineState(); renderOnlineScreen(); });
  }
}

function renderOnlinePodium() {
  const o = state.online;
  appEl.innerHTML = buildPodiumMarkup(o.players, state.isHost, true);
  if (state.isHost) {
    document.getElementById('btn-replay').addEventListener('click', hostStartMatch);
    document.getElementById('btn-back-lobby').addEventListener('click', () => {
      o.phase = 'lobby';
      broadcastOnlineState();
      renderOnlineScreen();
    });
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
  if (byLarp && byLarp.larpWins > 0) awards.push({ emoji: '🏆', title: 'Oscar de Maior Cara de Pau', name: `${byLarp.emoji} ${byLarp.name}`, sub: `${byLarp.larpWins} atuação(ões) de respeito` });
  if (byGuess && byGuess.guesses > 0) awards.push({ emoji: '🔍', title: 'Fiscal de Autenticidade', name: `${byGuess.emoji} ${byGuess.name}`, sub: `${byGuess.guesses} acerto(s) na mosca` });
  if (byMission && byMission.missions > 0) awards.push({ emoji: '🎯', title: 'Mestre da Missão Secreta', name: `${byMission.emoji} ${byMission.name}`, sub: `${byMission.missions} missão(ões) cumprida(s)` });
  if (byBreak && byBreak.breaks > 0) awards.push({ emoji: '🤡', title: 'Poser Desmascarado', name: `${byBreak.emoji} ${byBreak.name}`, sub: `${byBreak.breaks} escorregão(ões)` });

  return `
    <div class="screen">
      ${isOnline ? renderOnlineHeader() : ''}
      <div class="text-center"><span class="stamp stamp-big stamp-dark">FIM DE JOGO!</span></div>
      <section class="panel stack-sm">
        <div class="section-label">PLACAR FINAL</div>
        ${sorted.map((p, i) => `
          <div class="rank-row ${i === 0 ? 'first' : ''}">
            <div class="rank-left">
              <span class="rank-pos">${i === 0 ? '👑' : `${i + 1}º`}</span>
              <span style="font-weight:800;">${p.emoji} ${escapeHtml(p.name)}</span>
            </div>
            <span class="rank-pts">${p.score} pts</span>
          </div>
        `).join('')}
      </section>
      ${awards.length ? `
      <section class="panel panel-yellow stack-sm">
        <div class="section-label">PRÊMIOS DA ZOEIRA</div>
        ${awards.map((a) => `
          <div class="award-card">
            <div style="font-size:1.5rem;">${a.emoji}</div>
            <div>
              <div style="font-family:var(--font-display); font-weight:800; font-size:0.92rem;">${a.title}</div>
              <div style="font-weight:700; font-size:0.86rem;">${escapeHtml(a.name)}</div>
              <div class="text-muted" style="font-size:0.78rem;">${escapeHtml(a.sub)}</div>
            </div>
          </div>
        `).join('')}
      </section>` : ''}
      ${canControl ? `
        <button type="button" id="btn-replay" class="btn btn-primary btn-full btn-lg">🔁 Jogar de Novo!</button>
        ${isOnline ? `<button type="button" id="btn-back-lobby" class="btn btn-full">← Voltar ao Lobby</button>` : `<button type="button" id="btn-back-home" class="btn btn-full">← Mudar Modo / Baralhos</button>`}
      ` : `<div class="panel text-center text-muted">Aguardando Host reiniciar...</div>`}
      ${isOnline ? `<button type="button" id="btn-leave-end" class="btn btn-ghost btn-full">Sair da Sala</button>` : ''}
    </div>
  `;
}

// =======================
// LOCAL 1-CELULAR MODES
// =======================
function startLocalMatch() {
  soundEngine.playTap();
  if (state.mode === 'poser' && state.players.length < 3) {
    flashStamp('MÍNIMO 3 JOGADORES!', 'crimson', 1400);
    soundEngine.playTrombone();
    return;
  }
  state.players.forEach((p) => { p.score = 0; p.missions = 0; p.guesses = 0; p.breaks = 0; p.larpWins = 0; });
  state.roundNumber = 0;
  state.turnIndex = 0;
  state.usedCardIds = [];
  state.usedTwistIndices = [];
  state.usedQuestionIndices = [];
  state.usedPoserIds = [];

  if (state.mode === 'discover') startDiscoverRound();
  else if (state.mode === 'poser') startPoserRound();
  else startBlitzRound();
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
      <div class="case-header">
        <span class="badge badge-dark">CASO #${String(state.roundNumber).padStart(3, '0')}</span>
        <span class="badge badge-yellow">🎯 Descubra o LARP</span>
      </div>
      <section class="panel player-spotlight">
        <div class="section-label">PASSE O CELULAR PARA</div>
        <div class="big-emoji">${larper.emoji}</div>
        <div class="big-name">${escapeHtml(larper.name)}</div>
        <p class="text-muted mt-1" style="margin-bottom:0;">Olho fechado galera! Só ${escapeHtml(larper.name)} pode ver.</p>
      </section>
      <div id="hold-zone" class="hold-zone" role="button" tabindex="0">
        <div style="font-size:2.3rem;">👀</div>
        <div class="hold-zone-title">SEGURE PRA REVELAR</div>
        <div class="hold-zone-sub">Solte o dedo pra esconder na hora</div>
      </div>
      <div id="dossier-preview" class="panel secret-dossier hidden">${renderSecretDossierInner(card)}</div>
      <button type="button" id="btn-toggle-lock" class="btn btn-sm btn-ghost btn-full">🔓 Preferir deixar aberto (travar/destravar)</button>
      <button type="button" id="btn-start-interrogation" class="btn btn-primary btn-full btn-lg">DECOREI! VIRAR PRA MESA →</button>
    </div>
  `;

  const hold = document.getElementById('hold-zone');
  const sec = document.getElementById('dossier-preview');
  const lockBtn = document.getElementById('btn-toggle-lock');
  const show = () => { soundEngine.playReveal(); hold.classList.add('hidden'); sec.classList.remove('hidden'); };
  const hide = () => { if (!state.secretLockedOpen) { hold.classList.remove('hidden'); sec.classList.add('hidden'); } };

  hold.addEventListener('pointerdown', (e) => { e.preventDefault(); show(); });
  hold.addEventListener('contextmenu', (e) => e.preventDefault());
  hold.addEventListener('pointerup', hide);
  hold.addEventListener('pointercancel', hide);
  hold.addEventListener('pointerleave', hide);
  sec.addEventListener('pointerup', hide);

  lockBtn.addEventListener('click', () => {
    soundEngine.playTap();
    state.secretLockedOpen = !state.secretLockedOpen;
    if (state.secretLockedOpen) { show(); lockBtn.textContent = '🔒 Esconder carta secreta'; }
    else { hold.classList.remove('hidden'); sec.classList.add('hidden'); lockBtn.textContent = '🔓 Preferir deixar aberto (travar/destravar)'; }
  });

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
      <div class="case-header">
        <span class="badge badge-dark">${larper.emoji} LARPER: ${escapeHtml(larper.name)}</span>
        <span class="badge">CASO #${String(state.roundNumber).padStart(3, '0')}</span>
      </div>
      <section class="panel">
        <div class="timer-card">
          <div>
            <div class="section-label">INTERROGATÓRIO</div>
            <div id="timer-display" class="timer-value ${state.timerLeft <= 10 ? 'urgent' : ''}">${formatTime(state.timerLeft)}</div>
          </div>
          <div class="row">
            <button type="button" id="btn-timer-toggle" class="btn btn-sm">⏸ Pausar</button>
            <button type="button" id="btn-timer-plus" class="btn btn-sm">+30s</button>
          </div>
        </div>
        <div class="timer-bar-track"><div id="timer-bar" class="timer-bar-fill ${pct < 20 ? 'danger' : pct < 45 ? 'warn' : ''}" style="width:${pct}%"></div></div>
      </section>
      <div id="twist-slot"></div>
      <section class="panel panel-yellow">
        <div class="section-label">💬 TEMA DA CONVERSA</div>
        <div style="font-family:var(--font-display); font-weight:800; font-size:1.22rem; margin-top:4px;">"${escapeHtml(card.topic)}"</div>
        <div class="dossier-block">
          <div class="row-between">
            <span class="section-label">🔎 PERGUNTA SUGERIDA PRA MESA</span>
            <button type="button" id="btn-next-q" class="btn btn-sm" style="min-height:30px; padding:2px 8px; font-size:0.74rem;">🎲 Outra</button>
          </div>
          <div id="table-q-text" style="font-weight:700; font-size:0.92rem; margin-top:4px;">"${escapeHtml(state.currentQuestion)}"</div>
        </div>
      </section>
      <div class="row">
        <button type="button" id="btn-peek-tips" class="btn btn-yellow" style="flex:1;">🆘 Espiar Dicas</button>
        <button type="button" id="btn-force-twist" class="btn" style="flex:1;">⚡ Plot Twist</button>
      </div>
      ${renderSoundboard()}
      <button type="button" id="btn-reveal" class="btn btn-primary btn-full btn-lg">🚨 DESMASCARAR / CHUTAR!</button>
    </div>
  `;

  bindSoundboard(false);

  const updateUI = () => {
    const tEl = document.getElementById('timer-display');
    const bEl = document.getElementById('timer-bar');
    if (!tEl || !bEl) return;
    tEl.textContent = formatTime(state.timerLeft);
    tEl.classList.toggle('urgent', state.timerLeft <= 10 && state.timerLeft > 0);
    const p = Math.max(0, Math.min(100, (state.timerLeft / state.roundDuration) * 100));
    bEl.style.width = `${p}%`;
    bEl.classList.remove('warn', 'danger');
    if (p < 20) bEl.classList.add('danger');
    else if (p < 45) bEl.classList.add('warn');
  };

  const fireTwist = () => {
    state.currentTwist = pickRandomTwist();
    state.twistFired = true;
    soundEngine.playTwist();
    const slot = document.getElementById('twist-slot');
    if (slot) {
      slot.innerHTML = `
        <div class="twist-banner">
          <div>
            <div style="font-family:var(--font-display); font-weight:800; font-size:0.95rem;">⚡ PLOT TWIST PRO LARPER!</div>
            <div style="font-size:0.78rem; font-weight:600;">Só ${escapeHtml(larper.name)} pode ver!</div>
          </div>
          <button type="button" id="btn-view-twist" class="btn btn-sm btn-dark">Ver</button>
        </div>
      `;
      document.getElementById('btn-view-twist').addEventListener('click', () => {
        openPeekModal('⚡ Plot Twist Secreto!', `<div class="panel panel-yellow" style="box-shadow:none;"><div style="font-family:var(--font-display); font-weight:800; font-size:1.22rem;">${escapeHtml(state.currentTwist)}</div></div>`);
      });
    }
  };

  const startCountdown = () => {
    stopTimer();
    state.timerRunning = true;
    const tog = document.getElementById('btn-timer-toggle');
    if (tog) tog.textContent = '⏸ Pausar';
    timerInterval = setInterval(() => {
      if (state.timerLeft > 0) {
        state.timerLeft -= 1;
        updateUI();
        if (state.timerLeft <= 10 && state.timerLeft > 0) soundEngine.playTick();
        if (!state.twistFired && state.timerLeft <= Math.floor(state.roundDuration / 2)) fireTwist();
        if (state.timerLeft === 0) {
          stopTimer();
          soundEngine.playSiren();
          triggerShake();
          flashStamp('TEMPO ESGOTADO!', 'crimson', 1400);
          if (tog) tog.textContent = '▶ Rodar';
        }
      }
    }, 1000);
  };
  startCountdown();

  document.getElementById('btn-timer-toggle').addEventListener('click', () => {
    soundEngine.playTap();
    if (state.timerRunning) { stopTimer(); document.getElementById('btn-timer-toggle').textContent = '▶ Rodar'; }
    else if (state.timerLeft > 0) startCountdown();
  });
  document.getElementById('btn-timer-plus').addEventListener('click', () => { soundEngine.playTap(); state.timerLeft += 30; updateUI(); });
  document.getElementById('btn-next-q').addEventListener('click', () => { soundEngine.playTap(); state.currentQuestion = pickRandomQuestion(); document.getElementById('table-q-text').textContent = `"${state.currentQuestion}"`; });
  document.getElementById('btn-peek-tips').addEventListener('click', () => openPeekModal('🆘 Cola Secreta do Larper', renderSecretDossierInner(card), card));
  document.getElementById('btn-force-twist').addEventListener('click', fireTwist);
  document.getElementById('btn-reveal').addEventListener('click', () => {
    stopTimer();
    soundEngine.playSiren();
    triggerShake();
    flashStamp('LARP REVELADO!', 'crimson', 1000);
    setTimeout(renderM1Reveal, 250);
  });
}

function renderM1Reveal() {
  state.screen = 'm1_reveal';
  const larper = state.players[state.currentLarperIndex];
  const card = state.currentCard;
  const others = state.players.map((p, idx) => ({ p, idx })).filter(({ idx }) => idx !== state.currentLarperIndex);

  appEl.innerHTML = `
    <div class="screen">
      <div class="text-center"><span class="stamp stamp-big">LARP REVELADO!</span></div>
      <section class="panel panel-yellow">
        <div class="section-label">${larper.emoji} ${escapeHtml(larper.name)} ESTAVA LARPANDO DE:</div>
        <div class="persona-title" style="color:var(--ink);">${escapeHtml(card.title)}</div>
        <div class="dossier-block"><div class="section-label">🎯 MISSÃO BÔNUS:</div><div style="font-weight:700; font-size:0.9rem;">${escapeHtml(card.mission)}</div></div>
      </section>
      <section class="panel stack-sm">
        <div class="section-label">QUEM ACERTOU O CHUTE? (+2 PTS CADA)</div>
        <div class="vote-grid">
          ${others.map(({ p, idx }) => `<button type="button" class="vote-btn ${state.selectedGuessers.includes(idx) ? 'selected' : ''}" data-guesser="${idx}">${p.emoji} ${escapeHtml(p.name)} ${state.selectedGuessers.includes(idx) ? '✓' : ''}</button>`).join('')}
        </div>
        <button type="button" id="toggle-larper-pts" class="toggle-row ${state.larperBonusAwarded ? 'checked' : ''}"><span>${larper.emoji} Atuação convincente</span><span class="badge badge-dark">${state.larperBonusAwarded ? '+2 pts' : '0'}</span></button>
        <button type="button" id="toggle-mission" class="toggle-row ${state.missionDone ? 'checked' : ''}"><span>🎯 Cumpriu a Missão Bônus?</span><span class="badge ${state.missionDone ? 'badge-mint' : ''}">${state.missionDone ? '+1 pt' : 'Não'}</span></button>
        <button type="button" id="toggle-broke" class="toggle-row penalty ${state.brokeCharacter ? 'checked' : ''}"><span>🤣 Quebrou o personagem / Riu!</span><span class="badge ${state.brokeCharacter ? 'badge-crimson' : ''}">${state.brokeCharacter ? '-1 pt' : 'Intacto'}</span></button>
      </section>
      <button type="button" id="btn-next-round" class="btn btn-primary btn-full btn-lg">Salvar Pontos & Próxima Rodada →</button>
      <button type="button" id="btn-finish-game" class="btn btn-dark btn-full">🏆 Encerrar e Ver Prêmios</button>
    </div>
  `;

  appEl.querySelectorAll('[data-guesser]').forEach((btn) => {
    btn.addEventListener('click', () => {
      soundEngine.playTap();
      const idx = Number(btn.dataset.guesser);
      state.selectedGuessers = state.selectedGuessers.includes(idx) ? state.selectedGuessers.filter((i) => i !== idx) : [...state.selectedGuessers, idx];
      renderM1Reveal();
    });
  });
  document.getElementById('toggle-larper-pts').addEventListener('click', () => { soundEngine.playTap(); state.larperBonusAwarded = !state.larperBonusAwarded; renderM1Reveal(); });
  document.getElementById('toggle-mission').addEventListener('click', () => { state.missionDone = !state.missionDone; if (state.missionDone) soundEngine.playClap(); renderM1Reveal(); });
  document.getElementById('toggle-broke').addEventListener('click', () => { state.brokeCharacter = !state.brokeCharacter; if (state.brokeCharacter) { soundEngine.playTrombone(); triggerShake(); flashStamp('POSER! -1 PT', 'crimson', 1000); } renderM1Reveal(); });
  const commit = () => {
    state.selectedGuessers.forEach((idx) => { state.players[idx].score += 2; state.players[idx].guesses += 1; });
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
  state.m2Topic = pickNextPoserTopic();
  state.m2LarperIndex = Math.floor(Math.random() * state.players.length);
  state.m2PeekIndex = 0;
  state.m2VotedIndex = null;
  renderM2Pass();
}

function renderM2Pass() {
  state.screen = 'm2_pass';
  const player = state.players[state.m2PeekIndex];
  const isLarper = state.m2PeekIndex === state.m2LarperIndex;
  const topic = state.m2Topic;
  const isLast = state.m2PeekIndex === state.players.length - 1;

  appEl.innerHTML = `
    <div class="screen">
      <div class="case-header"><span class="badge badge-dark">RODADA #${state.roundNumber}</span><span class="badge badge-yellow">🕵️ ${state.m2PeekIndex + 1}/${state.players.length}</span></div>
      <section class="panel player-spotlight">
        <div class="section-label">PASSE O CELULAR PARA</div>
        <div class="big-emoji">${player.emoji}</div>
        <div class="big-name">${escapeHtml(player.name)}</div>
      </section>
      <div id="m2-hold" class="hold-zone"><div style="font-size:2.2rem;">🤫</div><div class="hold-zone-title">SEGURE PRA VER SEU PAPEL</div></div>
      <div id="m2-secret" class="panel secret-dossier hidden">
        ${isLarper ? `
          <div class="badge badge-crimson">🎭 VOCÊ É O LARPER!</div>
          <div class="persona-title" style="margin-top:8px;">Finja que é especialista!</div>
          <div class="dossier-block"><div class="section-label">CATEGORIA:</div><div style="font-weight:800; font-size:1.25rem;">${escapeHtml(topic.category)}</div></div>
          <div class="tips-box"><div class="tips-box-title">💡 DICAS DE SOBREVIVÊNCIA</div>${topic.larperSurvivalTips.map((t) => `<div class="tip-row">• ${escapeHtml(t)}</div>`).join('')}</div>
        ` : `
          <div class="badge badge-mint">✅ VOCÊ É ESPECIALISTA</div>
          <div class="persona-title" style="color:var(--ink);">${escapeHtml(topic.topic)}</div>
          <div class="tips-box" style="background:var(--mint-soft);"><div class="tips-box-title">🎯 COMO TESTAR</div>${topic.expertTips.map((t) => `<div class="tip-row">• ${escapeHtml(t)}</div>`).join('')}</div>
        `}
      </div>
      <button type="button" id="m2-lock" class="btn btn-sm btn-ghost btn-full">🔓 Travar/destravar aberto</button>
      <button type="button" id="m2-next" class="btn btn-primary btn-full btn-lg">${isLast ? 'COMEÇAR DEBATE →' : 'PASSAR PRO PRÓXIMO →'}</button>
    </div>
  `;
  let locked = false;
  const h = document.getElementById('m2-hold'), s = document.getElementById('m2-secret');
  const show = () => { soundEngine.playReveal(); h.classList.add('hidden'); s.classList.remove('hidden'); };
  const hide = () => { if (!locked) { h.classList.remove('hidden'); s.classList.add('hidden'); } };
  h.addEventListener('pointerdown', (e) => { e.preventDefault(); show(); });
  h.addEventListener('pointerup', hide); h.addEventListener('pointercancel', hide); h.addEventListener('pointerleave', hide); s.addEventListener('pointerup', hide);
  document.getElementById('m2-lock').addEventListener('click', () => { soundEngine.playTap(); locked = !locked; if (locked) show(); else { h.classList.remove('hidden'); s.classList.add('hidden'); } });
  document.getElementById('m2-next').addEventListener('click', () => { soundEngine.playTap(); if (isLast) renderM2Debate(); else { state.m2PeekIndex += 1; renderM2Pass(); } });
}

function renderM2Debate() {
  state.screen = 'm2_debate';
  appEl.innerHTML = `
    <div class="screen">
      <section class="panel panel-yellow">
        <div class="section-label">🕵️ Acha o Poser • ${escapeHtml(state.m2Topic.category)}</div>
        <div style="font-family:var(--font-display); font-weight:800; font-size:1.15rem; margin-top:4px;">Cada um dá 1 opinião técnica em 1 frase!</div>
      </section>
      ${renderSoundboard()}
      <section class="panel stack-sm">
        <div class="section-label">QUEM A MESA ACUSA?</div>
        <div class="vote-grid">
          ${state.players.map((p, idx) => `<button type="button" class="vote-btn danger ${state.m2VotedIndex === idx ? 'selected' : ''}" data-vote="${idx}">${p.emoji} ${escapeHtml(p.name)}</button>`).join('')}
        </div>
      </section>
      <button type="button" id="m2-accuse" class="btn btn-primary btn-full btn-lg" ${state.m2VotedIndex === null ? 'disabled' : ''}>🚨 ACUSAR E REVELAR!</button>
    </div>
  `;
  bindSoundboard(false);
  appEl.querySelectorAll('[data-vote]').forEach((btn) => { btn.addEventListener('click', () => { soundEngine.playTap(); state.m2VotedIndex = Number(btn.dataset.vote); renderM2Debate(); }); });
  document.getElementById('m2-accuse').addEventListener('click', () => {
    const caught = state.m2VotedIndex === state.m2LarperIndex;
    soundEngine.playSiren(); triggerShake(); flashStamp(caught ? 'POSER PEGO!' : 'ESCAPOU!', caught ? 'mint' : 'crimson', 1200);
    setTimeout(() => {
      const lp = state.players[state.m2LarperIndex];
      if (caught) state.players.forEach((p, i) => { if (i !== state.m2LarperIndex) { p.score += 1; p.guesses += 1; } else p.breaks += 1; });
      else { lp.score += 3; lp.larpWins += 1; }
      appEl.innerHTML = `
        <div class="screen">
          <div class="text-center"><span class="stamp stamp-big ${caught ? 'stamp-green' : ''}">${caught ? 'DESMASCARADO!' : 'ENGANOU GERAL!'}</span></div>
          <section class="panel ${caught ? 'panel-mint' : 'panel-crimson'} text-center"><div style="font-size:3rem;">${lp.emoji}</div><h2>${escapeHtml(lp.name)} era o LARPER!</h2><p style="font-weight:600;">Tema real: <strong>${escapeHtml(state.m2Topic.topic)}</strong></p></section>
          <button type="button" id="m2-again" class="btn btn-primary btn-full btn-lg">Próxima Rodada →</button>
          <button type="button" id="m2-end" class="btn btn-dark btn-full">🏆 Encerrar e Ver Prêmios</button>
        </div>
      `;
      document.getElementById('m2-again').addEventListener('click', () => { soundEngine.playBadumtss(); startPoserRound(); });
      document.getElementById('m2-end').addEventListener('click', () => { soundEngine.playWin(); renderLocalPodium(); });
    }, 260);
  });
}

function startBlitzRound() {
  stopTimer();
  state.roundNumber += 1;
  state.currentLarperIndex = state.turnIndex % state.players.length;
  state.turnIndex += 1;
  state.currentCard = pickNextCard();
  state.currentQuestion = pickRandomQuestion();
  state.timerLeft = 30;
  const larper = state.players[state.currentLarperIndex];
  const card = state.currentCard;

  appEl.innerHTML = `
    <div class="screen">
      <div class="case-header"><span class="badge badge-crimson">⚡ RELÂMPAGO 30s</span><span class="badge badge-dark">${larper.emoji} ${escapeHtml(larper.name)}</span></div>
      <section class="panel panel-yellow">
        <div class="section-label">TODO MUNDO VÊ! ${escapeHtml(larper.name)} VAI LARPAR DE:</div>
        <div class="persona-title" style="color:var(--ink);">${escapeHtml(card.title)}</div>
        ${renderDossierTipsMarkup(card, false)}
      </section>
      <button type="button" id="m3-go" class="btn btn-primary btn-full btn-lg">⏱ VALENDO! INICIAR 30 SEGUNDOS</button>
    </div>
  `;
  document.getElementById('m3-go').addEventListener('click', () => { soundEngine.playReveal(); renderM3Play(); });
}

function renderM3Play() {
  const larper = state.players[state.currentLarperIndex];
  appEl.innerHTML = `
    <div class="screen">
      <section class="panel text-center">
        <div class="section-label">${larper.emoji} ${escapeHtml(larper.name)} — NÃO RIA!</div>
        <div id="m3-timer" class="timer-value" style="font-size:3.6rem; margin:6px 0;">30</div>
        <div class="timer-bar-track"><div id="m3-bar" class="timer-bar-fill" style="width:100%;"></div></div>
      </section>
      <section class="panel panel-yellow">
        <div class="section-label">LARPANDO DE: ${escapeHtml(state.currentCard.title)}</div>
        <div class="dossier-block"><div class="row-between"><span class="section-label">💣 PERGUNTA RÁPIDA</span><button type="button" id="m3-next-q" class="btn btn-sm" style="min-height:28px; padding:2px 8px;">🎲</button></div><div id="m3-q" style="font-weight:800; margin-top:4px;">"${escapeHtml(state.currentQuestion)}"</div></div>
      </section>
      <button type="button" id="m3-bust" class="btn btn-primary btn-full btn-lg" style="min-height:76px;">🚨 RIU / GAGUEJOU / DESMASCARADO!</button>
      ${renderSoundboard()}
    </div>
  `;
  bindSoundboard(false);
  const done = (ok) => {
    stopTimer();
    if (ok) { larper.score += 2; larper.larpWins += 1; soundEngine.playWin(); flashStamp('SOBREVIVEU!', 'mint', 1100); }
    else { larper.breaks += 1; soundEngine.playTrombone(); triggerShake(); flashStamp('DESMASCARADO!', 'crimson', 1100); }
    setTimeout(() => {
      appEl.innerHTML = `
        <div class="screen">
          <div class="text-center"><span class="stamp stamp-big ${ok ? 'stamp-green' : ''}">${ok ? 'SOBREVIVEU! +2 PTS' : 'QUEBROU O PAPEL!'}</span></div>
          <section class="panel ${ok ? 'panel-mint' : 'panel-crimson'} text-center"><div style="font-size:3rem;">${larper.emoji}</div><h2>${escapeHtml(larper.name)}</h2></section>
          <button type="button" id="m3-again" class="btn btn-primary btn-full btn-lg">Próximo Larper →</button>
          <button type="button" id="m3-end" class="btn btn-dark btn-full">🏆 Ver Prêmios</button>
        </div>
      `;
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
document.getElementById('btn-manual-top').addEventListener('click', openManualModal);
soundBtn.addEventListener('click', () => { soundEngine.toggleMute(); updateSoundButton(); });
modalBackdrop.addEventListener('click', (e) => { if (e.target === modalBackdrop) closeModal(); });
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferredInstallPrompt = e; });

updateSoundButton();
renderHome();
