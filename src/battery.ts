const labels = ['Scarica', 'Molto bassa', 'Bassa', 'Media', 'Buona', 'Piena'] as const;

export function batteryLevel(value: number): number {
 return Math.min(5, Math.max(0, Math.ceil(value / 20)));
}

export function batteryLabel(value: number): string {
 return labels[batteryLevel(value)]!;
}

// Both modes share the same shell and segments; only the onboarding mode is interactive.
export function battery(value: number, interactive = false): string {
 const level = batteryLevel(value);
 const segments = Array.from({length: 5}, (_, i) => {
  const filled = i < level ? ' filled' : '';
  return interactive
   ? `<button type="button" class="battery__segment${filled}" data-energy="${(i+1)*20}" aria-label="${labels[i+1]}" aria-pressed="${i+1===level}"></button>`
   : `<i class="battery__segment${filled}"></i>`;
 }).join('');
 return `<span class="battery${interactive?' battery--interactive':''}" ${interactive?'role="group" aria-label="Batteria sociale"':'aria-hidden="true"'}>${segments}</span>`;
}
