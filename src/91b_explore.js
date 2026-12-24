// ============================================================ phone apps: Explore, Passport (see 91a_apps.js for what an app is made of)
APP.explore={name:'Explore',bg:'linear-gradient(160deg,#2fb39a,#12706a)',
  ico:'<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M15.6 8.4l-2 5.2-5.2 2 2-5.2z" fill="#fff"/></svg>',
  view(){ return appTop(this.name)+'<div class="scroll"></div>'; } };
APP.passport={name:'Passport',bg:'linear-gradient(160deg,#a8324a,#6b1d33)',
  ico:'<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="14" height="18" rx="2.5"/><circle cx="12" cy="10.5" r="3.4"/><path d="M9 17.3h6"/></svg>',
  view(){ return appTop(this.name)+'<div class="scroll"></div>'; } };
