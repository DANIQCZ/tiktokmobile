'use strict';

// Pricing model: simple mapping and per-coin rate fallback
const presetPacks = [
  { coins: 20, price: 0.29 },
  { coins: 70, price: 1.00 },
  { coins: 350, price: 5.00 },
  { coins: 700, price: 10.00 },
  { coins: 1400, price: 20.00 },
  { coins: 3500, price: 50.00 },
  { coins: 7000, price: 100.00 },
  { coins: 17500, price: 250.00 },
];

const perCoinRate = 100 / 7000; // fallback ~ $0.014285...

const el = (id) => document.getElementById(id);

const state = {
  selectedCoins: 0,
  selectedPrice: 0,
  custom: false,
  username: '',
  countdownTimer: null,
  countdownEnd: null,
};

function formatPrice(value) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency', currency: 'USD', maximumFractionDigits: 2,
  }).format(value);
}

function computePriceForCoins(coins) {
  const found = presetPacks.find(p => p.coins === coins);
  if (found) return found.price;
  return +(coins * perCoinRate).toFixed(2);
}

function renderPacks() {
  const grid = el('packsGrid');
  grid.innerHTML = '';

  // Create preset cards
  presetPacks.forEach((pack, idx) => {
    const item = document.createElement('button');
    item.type = 'button';
    item.className = 'pack';
    item.setAttribute('data-coins', String(pack.coins));

    item.innerHTML = `
      <div class="coins">
        <span class="coin-icon small">
          <svg viewBox="0 0 48 48" width="18" height="18" class="coin-svg">
            <defs>
              <linearGradient id="pg${idx}" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#FFD36A"/>
                <stop offset="100%" stop-color="#F6A800"/>
              </linearGradient>
            </defs>
            <circle cx="24" cy="24" r="22" fill="url(#pg${idx})" stroke="#E39C00" stroke-width="2" />
            <path d="M23 12h6a2 2 0 0 1 0 4h-4v10a8 8 0 1 1-6-7.746V16a4 4 0 0 1 4-4Z" fill="#fff"/>
          </svg>
        </span>
        <span class="num">${pack.coins}</span>
      </div>
      <div class="price">${formatPrice(pack.price)}</div>
    `;

    item.addEventListener('click', () => selectCoins(pack.coins));
    grid.appendChild(item);
  });

  // Custom tile
  const custom = document.createElement('button');
  custom.type = 'button';
  custom.className = 'pack';
  custom.setAttribute('data-custom', 'true');
  custom.innerHTML = `
    <div class="coins"><span class="num">Custom</span></div>
    <div class="price">Podporována větší množství</div>
  `;
  custom.addEventListener('click', () => enableCustom());
  grid.appendChild(custom);
}

function updateSummary() {
  el('selectedCoins').textContent = String(state.selectedCoins);
  el('selectedPrice').textContent = formatPrice(state.selectedPrice);
  const btn = el('topupBtn');
  btn.disabled = !(state.selectedCoins > 0);
}

function markActiveTile() {
  const grid = el('packsGrid');
  const items = grid.querySelectorAll('.pack');
  items.forEach((node) => node.classList.remove('active'));
  if (state.custom) {
    const custom = grid.querySelector('[data-custom="true"]');
    if (custom) custom.classList.add('active');
  } else {
    const match = grid.querySelector(`.pack[data-coins="${state.selectedCoins}"]`);
    if (match) match.classList.add('active');
  }
}

function selectCoins(coins) {
  state.custom = false;
  el('customWrap').hidden = true;
  state.selectedCoins = coins;
  state.selectedPrice = computePriceForCoins(coins);
  markActiveTile();
  updateSummary();
}

function enableCustom() {
  state.custom = true;
  el('customWrap').hidden = false;
  const input = el('customCoins');
  input.focus();
  input.select();
  handleCustomInput();
  markActiveTile();
}

function handleCustomInput() {
  const input = el('customCoins');
  const raw = input.value.trim();
  const coins = Math.max(0, parseInt(raw || '0', 10) || 0);
  state.selectedCoins = coins;
  state.selectedPrice = computePriceForCoins(coins);
  updateSummary();
}

function handleUsernameInput() {
  const input = el('usernameInput');
  state.username = input.value.trim();
}

function openModal() {
  const backdrop = el('confirmModal');
  el('confirmUser').textContent = state.username || 'neznámý';
  backdrop.hidden = false;
  startCountdown(5 * 60); // 5 minutes
}

function closeModal() {
  const backdrop = el('confirmModal');
  backdrop.hidden = true;
  stopCountdown();
}

function startCountdown(seconds) {
  stopCountdown();
  const end = Date.now() + seconds * 1000;
  state.countdownEnd = end;
  tickCountdown();
  state.countdownTimer = setInterval(tickCountdown, 250);
}

function stopCountdown() {
  if (state.countdownTimer) {
    clearInterval(state.countdownTimer);
    state.countdownTimer = null;
  }
}

function tickCountdown() {
  const now = Date.now();
  const remainingMs = Math.max(0, (state.countdownEnd || now) - now);
  const totalSec = Math.ceil(remainingMs / 1000);
  const mm = String(Math.floor(totalSec / 60)).padStart(2, '0');
  const ss = String(totalSec % 60).padStart(2, '0');
  el('countdown').textContent = `${mm}:${ss}`;
  if (totalSec <= 0) stopCountdown();
}

function init() {
  renderPacks();
  selectCoins(20);
  el('customCoins').addEventListener('input', handleCustomInput);
  el('usernameInput').addEventListener('input', handleUsernameInput);
  el('topupBtn').addEventListener('click', () => {
    // In a real app, you'd call payment API here
    openModal();
  });
  el('closeModalBtn').addEventListener('click', closeModal);
}

window.addEventListener('DOMContentLoaded', init);
