// ============================================================ people who remember you
// FOLK_IDS: the regular characters. folkDid(id,what) may be called by anybody when something happens between you and one of them.
const FOLK_IDS=['mags','sunday','dov','aida','wei','muthu','lenggang','rosa','pakdin'];
function folkDid(id,what){ if(!FOLK_IDS.includes(id)) return; }
