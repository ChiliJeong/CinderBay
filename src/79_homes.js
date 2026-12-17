// ============================================================ where people live
// Room recipes (see 73_venlib.js for the toolkit, 71_interiors.js for ctx). Whole buildings: every floor, stairs or a lift.

// ---------------------------------------------------------------- a block of flats: a hall on every floor, neighbours' doors, one or two flats open
VEN.flats={name:'Flats',ex:.84,build(c){
  const g=c.floor===0,P=VL.spine(c,{rects:true,bw:4.2,fw:4.8,hall:{name:g?'entrance hall':'landing',floor:g?c.pick(['checker','terrazzo','tile']):c.pick(['lino','greycarpet','plank']),wall:c.pick(['cream','sage','plaster','sky','butter']),light:{kind:c.pick(['globe','panel','bulb']),col:'warm',k:1.25}}});
  c.way();
  const rects=[...P.back,...P.front],area=r=>(r[2]-r[0])*(r[3]-r[1]),order=rects.slice().sort((a,b)=>area(b)-area(a)),open=new Set(order.slice(0,rects.length>3&&c.chance(.5)?2:1).filter(r=>area(r)>=11));
  rects.forEach((r,i)=>{ const num=`${c.floor+1}${'ABCDEFGH'[i]||'X'}`; if(open.has(r)) VL.flat(c,P.hall,r,{who:{lines:VL.lines('resident')}}); else VL.shut(c,P.hall,r,{num,lines:VL.SAY.door}); });
  // the hall: letterboxes and the notices by the door downstairs, a radiator and a plant on the landings
  const E=P.entry.length?P.entry[0]:P.hall;
  if(g){ VL.wall(c,'mailboxes',E,['left','right'],{w:min(1.5,.3*max(2,rects.length*c.floors/2))},[.4,.6,.25,.75]); const nb=c.hang('noticeboard',E,'right',.5,1.3)||c.hang('noticeboard',P.hall,'back',.3,1.3);
    if(nb) VL.lookAt(c,nb,'Read the notices',['“Whoever keeps taking the parcels: we know it’s you, Clive.”','“Bins go out on Thursday. Not Wednesday. Not “whenever”. Thursday.”','“Lost: one cat, ginger, answers to nothing.”','“The lift is not a toilet. Signed, everyone.”']); }
  VL.wall(c,'radiator',P.hall,['back','front','left','right'],{w:.8},[.15,.85,.5]); if(c.chance(.6)) VL.corners(c,'plant',P.hall,{},['fl','fr','bl']);
  if(c.chance(c.night?.15:.45)) VL.standers(c,P.hall,1,{role:'Neighbour',dress:c.chance(.4)?'old':undefined,lines:['You’re not from this floor. I know everyone on this floor. I wish I didn’t.','The man in 2C plays the accordion at midnight. Badly. On purpose.','Mind the third step. It’s been loose since the flood. Which flood? Exactly.','Are you the new tenant? You look like you need a sit-down.']});
}};
