const presets = [
  { coins: 20, price: 0.29 },
  { coins: 70, price: 1.00 },
  { coins: 350, price: 5.00 },
  { coins: 700, price: 10.00 },
  { coins: 1400, price: 20.00 },
  { coins: 3500, price: 50.00 },
  { coins: 7000, price: 100.00 },
  { coins: 17500, price: 250.00 },
];

const balanceValue = document.getElementById('balanceValue');
const presetGrid = document.getElementById('presetGrid');
const customAmount = document.getElementById('customAmount');
const customPrice = document.getElementById('customPrice');
const topUpBtn = document.getElementById('topUpBtn');
const sendUser = document.getElementById('sendUser');

const confirmModal = document.getElementById('confirmModal');
const closeModal = document.getElementById('closeModal');
const countdownEl = document.getElementById('countdown');

let selectedCoins = null;

function formatPrice(value) {
  return `$${value.toFixed(2)}`;
}

function renderPresetTiles() {
  const frag = document.createDocumentFragment();
  presets.forEach((p, idx) => {
    const tile = document.createElement('button');
    tile.className = 'tile';
    tile.type = 'button';
    tile.setAttribute('data-coins', String(p.coins));
    tile.innerHTML = `
      <div class="amount"><img src="/assets/coin.svg" class="coin sm" alt=""/><span>${p.coins}</span></div>
      <div class="price">${formatPrice(p.price)}</div>
    `;
    tile.addEventListener('click', () => {
      setSelectedCoins(p.coins);
      customAmount.value = '';
    });
    if (idx === 0) {
      tile.classList.add('active');
      selectedCoins = p.coins;
      updateCustomPriceFromCoins(p.coins);
    }
    frag.appendChild(tile);
  });
  presetGrid.appendChild(frag);
}

function setSelectedCoins(coins) {
  selectedCoins = coins;
  for (const el of presetGrid.querySelectorAll('.tile')) {
    el.classList.toggle('active', Number(el.getAttribute('data-coins')) === coins);
  }
  updateCustomPriceFromCoins(coins);
}

function pricePerCoinFromTable() {
  // Determine nearest preset price-per-coin using linear interpolation between surrounding presets.
  const sorted = presets.slice().sort((a,b) => a.coins - b.coins);
  return function priceFor(coins) {
    if (coins <= sorted[0].coins) return sorted[0].price / sorted[0].coins;
    for (let i = 0; i < sorted.length - 1; i++) {
      const a = sorted[i];
      const b = sorted[i + 1];
      if (coins === a.coins) return a.price / a.coins;
      if (coins > a.coins && coins < b.coins) {
        const t = (coins - a.coins) / (b.coins - a.coins);
        const price = a.price + t * (b.price - a.price);
        return price / coins;
      }
    }
    const last = sorted[sorted.length - 1];
    return last.price / last.coins; // flat beyond last tier
  };
}

const ppc = pricePerCoinFromTable();

function updateCustomPriceFromCoins(coins) {
  const price = coins * ppc(coins);
  customPrice.textContent = formatPrice(price);
}

function handleCustomInput() {
  const value = Number(customAmount.value.replace(/[^0-9]/g, ''));
  if (!value) {
    // revert to selected preset pricing
    if (selectedCoins) updateCustomPriceFromCoins(selectedCoins);
    return;
  }
  // deselect presets when typing custom
  for (const el of presetGrid.querySelectorAll('.tile')) el.classList.remove('active');
  selectedCoins = value;
  updateCustomPriceFromCoins(value);
}

function openConfirmModal() {
  confirmModal.classList.remove('hidden');
  startCountdown(5 * 60);
}

function startCountdown(seconds) {
  let remaining = seconds;
  function render() {
    const m = Math.floor(remaining / 60).toString().padStart(2, '0');
    const s = (remaining % 60).toString().padStart(2, '0');
    countdownEl.textContent = `${m}:${s}`;
  }
  render();
  const timer = setInterval(() => {
    remaining -= 1;
    if (remaining <= 0) {
      clearInterval(timer);
      countdownEl.textContent = '00:00';
    } else {
      render();
    }
  }, 1000);
}

function getChosenCoins() {
  if (customAmount.value) return Number(customAmount.value);
  return selectedCoins || presets[0].coins;
}

function simulateTopUp() {
  const coins = getChosenCoins();
  const recipient = (sendUser.value || '').trim();
  // Simulate adding to balance only if not sending to someone else
  if (!recipient) {
    const current = Number(balanceValue.textContent || 0);
    balanceValue.textContent = String(current + coins);
  }
  openConfirmModal();
}

function init() {
  renderPresetTiles();
  customAmount.addEventListener('input', handleCustomInput);
  topUpBtn.addEventListener('click', simulateTopUp);
  closeModal.addEventListener('click', () => confirmModal.classList.add('hidden'));
}

init();
