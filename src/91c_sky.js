// ============================================================ phone apps: Weather, Music (see 91a_apps.js for what an app is made of)
APP.weather={name:'Weather',bg:'linear-gradient(160deg,#6fb8f2,#2a6fc4)',
  ico:'<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8.5" r="3.6" fill="#fff"/><path d="M8 18.5h8.6a3.4 3.4 0 0 0 .3-6.8 4.7 4.7 0 0 0-9-.4A3.7 3.7 0 0 0 8 18.5z" fill="#fff" stroke="#4a93da"/></svg>',
  view(){ return appTop(this.name)+'<div class="scroll"></div>'; } };
APP.music={name:'Music',bg:'linear-gradient(160deg,#f2637e,#c22a62)',
  ico:'<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 17.5V6l9.5-2v11.3"/><circle cx="6.6" cy="17.5" r="2.4" fill="#fff"/><circle cx="16.1" cy="15.3" r="2.4" fill="#fff"/></svg>',
  view(){ return appTop(this.name)+'<div class="scroll"></div>'; } };
