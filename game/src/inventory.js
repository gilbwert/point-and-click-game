// inventory.js — the strip at the bottom of the screen. Each item is a
// small canvas-drawn icon (so the strip needs no image files) with a name.
// Click an item to pick it up for use, click again to put it down.

export const ITEMS = {
  key: { name: 'Brass key', hint: 'Opens the sea-chest' },
  oil: { name: 'Oil can', hint: 'Fills the great lamp' },
  matches: { name: 'Dry matches', hint: 'Lights the lamp' },
};

// Draw one item's icon into a 44x44 canvas: key, oil can, or matchbox.
export function drawItemIcon(canvas, item) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  ctx.lineWidth = 2.5;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  if (item === 'key') {
    ctx.strokeStyle = '#e8c33c';
    ctx.fillStyle = '#e8c33c';
    ctx.beginPath();
    ctx.arc(16, 16, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(21, 21);
    ctx.lineTo(34, 34);
    ctx.moveTo(29, 29);
    ctx.lineTo(33, 25);
    ctx.moveTo(33, 33);
    ctx.lineTo(37, 29);
    ctx.stroke();
  } else if (item === 'oil') {
    ctx.strokeStyle = '#d8d8d8';
    ctx.fillStyle = '#8a8f96';
    ctx.beginPath();
    ctx.moveTo(10, 20);
    ctx.lineTo(10, 36);
    ctx.lineTo(30, 36);
    ctx.lineTo(30, 20);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(30, 24);
    ctx.lineTo(38, 14);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(14, 20);
    ctx.lineTo(14, 12);
    ctx.lineTo(24, 12);
    ctx.lineTo(24, 20);
    ctx.stroke();
    ctx.strokeStyle = '#e8c33c';
    ctx.beginPath();
    ctx.moveTo(10, 28);
    ctx.lineTo(30, 28);
    ctx.stroke();
  } else if (item === 'matches') {
    ctx.fillStyle = '#7a2e3d';
    ctx.fillRect(8, 14, 28, 20);
    ctx.strokeStyle = '#c9a227';
    ctx.strokeRect(8, 14, 28, 20);
    ctx.strokeStyle = '#efe6d0';
    ctx.beginPath();
    ctx.moveTo(14, 20);
    ctx.lineTo(30, 20);
    ctx.moveTo(14, 28);
    ctx.lineTo(30, 28);
    ctx.stroke();
    ctx.fillStyle = '#f4ead0';
    ctx.font = 'bold 9px sans-serif';
    ctx.fillText('MATCH', 11, 32);
  }
}

// Rebuild the strip's DOM from the state. `onSelect` fires with the item id.
export function renderInventory(strip, state, onSelect) {
  strip.innerHTML = '';
  const slots = ['key', 'oil', 'matches'];
  for (const item of slots) {
    const owned = state.inventory.includes(item);
    const slot = document.createElement('button');
    slot.className = 'slot' + (owned ? ' filled' : '') + (state.selectedItem === item ? ' selected' : '');
    slot.type = 'button';
    slot.setAttribute('aria-label', ITEMS[item].name + (owned ? '' : ' (not found yet)'));
    const icon = document.createElement('canvas');
    icon.width = 44;
    icon.height = 44;
    if (owned) drawItemIcon(icon, item);
    slot.appendChild(icon);
    const label = document.createElement('span');
    label.textContent = owned ? ITEMS[item].name : '???';
    slot.appendChild(label);
    if (owned) {
      slot.addEventListener('click', () => onSelect(item));
    }
    strip.appendChild(slot);
  }
}
