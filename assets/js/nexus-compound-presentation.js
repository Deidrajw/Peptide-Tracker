// Shared outline icons for the contextual compound actions.
// Purely visual: existing buttons retain all classes, data-name and event handlers.
function nxCompoundMenuIcon(kind) {
  const shapes = {
    history:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18"/>',
    settings:'<path d="M4 6h16M4 12h16M4 18h16"/><circle cx="9" cy="6" r="2" fill="var(--surface-2)"/><circle cx="15" cy="12" r="2" fill="var(--surface-2)"/><circle cx="10" cy="18" r="2" fill="var(--surface-2)"/>',
    palette:'<path d="M12 3a9 9 0 1 0 0 18c2 0 3-1 3-2.5 0-1-.7-1.5-.7-2.5 0-1.2 1-1.5 2.2-1.5H18A3 3 0 0 0 21 11a9 9 0 0 0-9-8Z"/><circle cx="7.5" cy="11" r="1" fill="currentColor" stroke="none"/><circle cx="10" cy="7.5" r="1" fill="currentColor" stroke="none"/><circle cx="15" cy="7.5" r="1" fill="currentColor" stroke="none"/>',
    pause:'<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>',
    remove:'<path d="M5 12h14M12 5v14" transform="rotate(45 12 12)"/>'
  };
  return '<svg class="nx-compound-menu-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(shapes[kind]||"")+'</svg>';
}
// Shared visual content for compact and expanded Today disclosures.
// Keep both states structurally identical; only the label and chevron direction change.
function nxTodayDisclosureInner(expanded) {
  return `<span class="nx-today-disclosure-text">${expanded?"Hide details":"View details"}</span><svg class="nx-today-disclosure-icon${expanded?" nx-today-disclosure-icon-up":""}" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>`;
}

