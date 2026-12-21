```javascript
import {PRAYERS} from './config.js';
import {escapeHtml} from './utils.js';
import {findPrayer} from './prayers.js';

export function renderGarden(state, date) {
  const prayerFlowers = PRAYERS.map(([name]) => ({
    label: name,
    done: !!findPrayer(state, date, name)
  }));

  const checks = state.checks[date] || {};

  const taskFlowers = state.tasks.map(task => ({
    label: task.name,
    done: !!checks[task.id]
  }));

  const flowers = [...prayerFlowers, ...taskFlowers];
  const bloomed = flowers.filter(f => f.done).length;

  const count = document.getElementById('gardenCount');
  const grid = document.getElementById('flowerGrid');

  if (!count || !grid) return;

  count.textContent = `${bloomed}/${flowers.length} blooming 🌸`;

  // Use widely supported flower emojis to avoid missing-glyph boxes.
  const flowerTypes = ['🌸', '🌼', '🌷', '🌺', '🌻'];

  grid.innerHTML = flowers.map((flower, index) => `
    <div class="garden-flower ${flower.done ? 'blooming' : 'sleepy'}"
         title="${escapeHtml(flower.label)}: ${flower.done ? 'Blooming' : 'Waiting for a little care'}">

      <span class="flower-face">
        ${flower.done ? flowerTypes[index % flowerTypes.length] : '🌷'}
      </span>

      <small>${escapeHtml(flower.label)}</small>
    </div>
  `).join('');
}
```
