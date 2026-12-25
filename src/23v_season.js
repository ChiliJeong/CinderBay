// ============================================================ the festival calendar: four festivals go round the year, each for two days in the whole city
// A game year has 24 days: four ordinary days, then two of a festival, four times over. The day is GAME.day, which friends in a room share, so everybody has the same feast.
// What anybody may ask: seaOf(day) and seaNow() -> {id,name,day:0|1,first,last} or null; seaNext() -> {id,name,in} (days from today, at least 1).
const SEA_L=[['cny','Lunar New Year'],['raya','Hari Raya'],['harvest','Harvest Festival'],['deepa','Deepavali']],SEA_GAP=6;
const seaOf=day=>{ const d=((floor(day)-1)%24+24)%24,k=d%SEA_GAP-4; if(k<0) return null; const [id,name]=SEA_L[floor(d/SEA_GAP)]; return {id,name,day:k,first:k===0,last:k===1}; };
const seaNow=()=>seaOf(GAME.day);
const seaNext=()=>{ for(let i=1;;i++){ const s=seaOf(GAME.day+i); if(s&&s.first) return {id:s.id,name:s.name,in:i}; } };
