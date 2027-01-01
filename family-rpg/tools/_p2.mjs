const r='../public/js/shared/';const { ITEMS }=await import(r+'data/items.js'),{ MONSTERS }=await import(r+'data/monsters.js'),SD=await import(r+'data/secret.js'),G=await import(r+'data/gacha-r88.js'),T=await import(r+'data/treasure.js'),RL=await import(r+'data/rare-loot.js'),FG=await import(r+'data/forge.js'),{SHOPS}=await import(r+'data/shops.js');
await import(r+'maps/index.js');
const hit=(l)=>[...new Set(JSON.stringify(l).match(/"c17[^"]*"/g)||[])];
console.log('sd pool',hit(SD.sdMonsterPool()));console.log('gacha',hit(G.gachaWorks().map(w=>G.gachaPool(w).all)),'r88shop',hit(G.r88ShopItems()));
for(const [k,v] of Object.entries(ITEMS))if(/^c17/.test(k)&&!v.base&&v.type!=='key')console.log(k,v.type,'rank',v.rank,'price',v.price,'src',v.src||'','star',!!v.star,'rarity',v.rarity||'','unique',!!v.unique);
for(const [k,s] of Object.entries(SHOPS)){const h=hit(s);if(h.length)console.log('SHOP',k,h.length,JSON.stringify((s.more||[]).filter(m=>hit(m).length).map(m=>m.show||m.need||m.flag||Object.keys(m))),hit(s.items||[]).length)}
const rnd=()=>{let s=1;return()=>(s=(s*16807)%2147483647)/2147483647};
for(const [n,m] of [['T',T],['SD',SD],['RL',RL],['FG',FG]])console.log(n,Object.keys(m).filter(k=>typeof m[k]==='function').join());
process.exit()
