// ============================================================ phone apps: Bay Bank, Friends (see 91a_apps.js for what an app is made of)
APP.bank={name:'Bay Bank',bg:'linear-gradient(160deg,#1f8a6d,#0d4f43)',
  ico:'<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 9.5L12 4l8.5 5.5zM5.5 9.5v7.5M10 9.5v7.5M14 9.5v7.5M18.5 9.5v7.5M3.5 19.5h17"/></svg>',
  view(){ return appTop(this.name)+'<div class="scroll"></div>'; } };
APP.friends={name:'Friends',bg:'linear-gradient(160deg,#a06be8,#6236b4)',
  ico:'<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8.5" r="3.3"/><path d="M3 19c.6-3.6 3-5.3 6-5.3s5.4 1.7 6 5.3"/><path d="M15.5 5.6a3 3 0 0 1 0 5.8M17.5 14.2c2 .7 3.2 2.3 3.6 4.8"/></svg>',
  view(){ return appTop(this.name)+'<div class="scroll"></div>'; } };
