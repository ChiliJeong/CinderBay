// ============================================================ phone apps: Odd Jobs, Car Market (see 91a_apps.js for what an app is made of)
APP.gigs={name:'Odd Jobs',bg:'linear-gradient(160deg,#7b8a94,#3f4c55)',
  ico:'<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="8" width="17" height="11.5" rx="2.2"/><path d="M8.8 8V6.2A1.7 1.7 0 0 1 10.5 4.5h3a1.7 1.7 0 0 1 1.7 1.7V8M3.5 13h17"/></svg>',
  view(){ return appTop(this.name)+'<div class="scroll"></div>'; } };
APP.cars={name:'Car Market',bg:'linear-gradient(160deg,#4d6ef0,#2a3ca8)',
  ico:'<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 16.5v-4l2-1 1.8-4.2h8.4L18 11.5l2 1v4z"/><circle cx="7.6" cy="16.5" r="1.9" fill="#fff"/><circle cx="16.4" cy="16.5" r="1.9" fill="#fff"/></svg>',
  view(){ return appTop(this.name)+'<div class="scroll"></div>'; } };
