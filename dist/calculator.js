(function(root) {
  const types = [
    {id:'hosomaki',name:'Hosomaki',en:'Hosomaki',unit:'roll',rice:36,nori:0.5,pieces:6,default:4,icon:'roll'},
    {id:'uramaki',name:'Uramaki',en:'Uramaki',unit:'roll',rice:50,nori:0.5,pieces:8,default:4,icon:'inside'},
    {id:'temaki',name:'Temaki',en:'Temaki',unit:'piece',rice:23,nori:0.5,pieces:1,default:0,icon:'cone'},
    {id:'nigiri',name:'Nigiri',en:'Nigiri',unit:'piece',rice:8,nori:0,pieces:1,default:8,icon:'nigiri'},
    {id:'gunkan',name:'Gunkan',en:'Gunkan',unit:'piece',rice:7,nori:0.125,pieces:1,default:0,icon:'boat'}
  ];
  const initial = () => ({mode:'people',guests:4,meal:'main',appetite:'normal',buffer:false,quantities:Object.fromEntries(types.map(t=>[t.id,t.default]))});
  function clamp(value,min,max,fallback) {const n=Number(value);return Number.isFinite(n)?Math.max(min,Math.min(max,Math.round(n))):fallback;}
  function normalize(s={}) {const d=initial();return {...d,mode:s.mode==='mix'?'mix':'people',guests:clamp(s.guests??4,1,100,4),meal:s.meal==='side'?'side':'main',appetite:['light','normal','hungry'].includes(s.appetite)?s.appetite:'normal',buffer:!!s.buffer,quantities:Object.fromEntries(types.map(t=>[t.id,clamp(s.quantities?.[t.id]??t.default,0,200,t.default)]))};}
  function calculate(input) {const s=normalize(input),factor={light:0.8,normal:1,hungry:1.2}[s.appetite];const perPerson=(s.meal==='main'?125:75)*factor;const base=s.mode==='people'?s.guests*perPerson:types.reduce((sum,t)=>sum+s.quantities[t.id]*t.rice,0);const rice=Math.ceil(base*(s.buffer?1.1:1));const pieces=types.reduce((sum,t)=>sum+s.quantities[t.id]*t.pieces,0);const noriBase=s.mode==='people'?s.guests*2:types.reduce((sum,t)=>sum+s.quantities[t.id]*t.nori,0);return {rice,water:Math.round(rice*1.2),cooked:Math.round(rice*2.4),vinegar:Math.round(rice*0.2),sugar:Math.round(rice*0.12*10)/10,salt:Math.round(rice*0.03*10)/10,nori:Math.ceil(noriBase*(s.buffer?1.1:1)),pieces,perPerson,empty:rice===0};}
  const api={types,initial,normalize,calculate};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.SushiCalculator=api;
})(typeof globalThis!=='undefined'?globalThis:this);
