// -------------------------
// Basic game state
// -------------------------
const state = {
  coins: 20,
  inventory: { seagrass:1, coral:0, rocks:0, castle:0 },
  selectedItem: null,
  placeMode: true,
  fishes: {}
}

// Utility: update coin displays
function updateCoins(){
  document.getElementById('coin-counter').textContent = state.coins;
  document.getElementById('coins').textContent = state.coins;
}

// Init inventory UI
function initInventory(){
  const inv = document.getElementById('inventory');
  inv.innerHTML = '';
  const mapping = { seagrass:'🌿', coral:'🪸', rocks:'🪨', castle:'🏰' };
  Object.keys(mapping).forEach(k=>{
    const el = document.createElement('div');
    el.className='inv-item small';
    el.dataset.item = k;
    el.innerHTML = `<div style="font-size:20px">${mapping[k]}</div><div style="font-size:12px;margin-top:6px">${k}</div><span class='price'>x${state.inventory[k]||0}</span>`;
    el.addEventListener('click', ()=>{
      state.selectedItem = k;
      document.getElementById('selected-name').textContent = k;
    });
    inv.appendChild(el);
  });
}

// Place decor at click location
function placeDecoration(x,y){
  if(!state.selectedItem) return;
  if((state.inventory[state.selectedItem]||0) <=0) { alert('You do not own this item. Buy it from the shop.');return }
  const bowl = document.getElementById('fish-bowl');
  const deco = document.createElement('div');
  deco.className='decor-'+state.selectedItem;
  deco.style.position='absolute';
  deco.style.left = x+'px';
  deco.style.top = y+'px';
  deco.style.pointerEvents='auto';
  // simple visuals
  if(state.selectedItem==='seagrass') deco.innerHTML='🌿', deco.style.fontSize='30px';
  if(state.selectedItem==='coral') deco.innerHTML='🪸', deco.style.fontSize='26px';
  if(state.selectedItem==='rocks') deco.innerHTML='🪨', deco.style.fontSize='26px';
  if(state.selectedItem==='castle') deco.innerHTML='🏰', deco.style.fontSize='28px';
  bowl.appendChild(deco);
  state.inventory[state.selectedItem]--;
  initInventory();
}

// Simple fish interactions
function makeFish(id,species,left,bottom){
  const bowl = document.getElementById('fish-bowl');
  const f = document.createElement('div');
  f.className='fish-entity swim-medium';
  f.dataset.id = id;
  f.dataset.age = 1;
  f.dataset.species = species;
  f.style.left = left;
  f.style.bottom = bottom;
  f.innerHTML = '<div class="eye"></div><div class="tail"></div>';
  f.addEventListener('click', (e)=>{ e.stopPropagation(); openFishPanel(f); });
  bowl.appendChild(f);
  state.fishes[id]=f;
}

function openFishPanel(f){
  const existing = document.getElementById('fish-panel'); if(existing) existing.remove();
  const panel = document.createElement('div');
  panel.id='fish-panel';
  panel.style.position='absolute'; panel.style.zIndex=9999; panel.style.left='10px'; panel.style.bottom='10px';
  panel.className='chip';

  const feedBtn = document.createElement('button'); feedBtn.className='play-btn'; feedBtn.style.padding='8px'; feedBtn.textContent='Feed';
  feedBtn.addEventListener('click', ()=>{ feedFish(f);panel.remove(); });

  const sellBtn = document.createElement('button'); sellBtn.className='play-btn'; sellBtn.style.background='linear-gradient(90deg,#ffb36b,#ff6b6b)'; sellBtn.textContent='Sell';
  sellBtn.addEventListener('click', ()=>{ sellFish(f);panel.remove(); });

  panel.appendChild(feedBtn); panel.appendChild(sellBtn);
  document.getElementById('aquarium').appendChild(panel);
  setTimeout(()=>panel.remove(),4000);
}

function feedFish(f){
  const age = Number(f.dataset.age)||1; f.dataset.age = age+0.2;
  const scale = 1+ (Number(f.dataset.age)-1)/4;
  f.style.transform = `scale(${scale})`;
  const b = document.createElement('div'); b.textContent='💧'; b.style.position='absolute'; b.style.left='10px'; b.style.bottom='-8px'; b.style.fontSize='18px'; f.appendChild(b);
  setTimeout(()=>b.remove(),1400);
  if(Math.random()<0.5){ state.coins += 2; updateCoins(); flashCoin('+2'); }
}

function sellFish(f){
  const age = Number(f.dataset.age)||1; const price = Math.round(5*age);
  if(!confirm(`Sell this ${f.dataset.species} for ${price} tokens?`)) return;
  state.coins += price; updateCoins(); flashCoin('+'+price);
  f.remove(); delete state.fishes[f.dataset.id];
}

function flashCoin(txt){
  const c = document.createElement('div'); c.textContent = txt; c.style.position='fixed'; c.style.right='24px'; c.style.top='64px'; c.style.padding='8px 12px'; c.style.borderRadius='8px'; c.style.background='linear-gradient(90deg,#fff,#ddd)'; c.style.zIndex=99999; document.body.appendChild(c);
  setTimeout(()=>c.remove(),1200);
}

// -------------------------
// SHOP behaviour
// -------------------------
document.addEventListener('DOMContentLoaded', ()=>{
  updateCoins(); initInventory();

  const shack = document.getElementById('fishing-shack');
  const shopModal = document.getElementById('shop-modal');
  const closeBtn = document.getElementById('close-shop');
  const dock = document.getElementById('dock');
  const shopNav = document.getElementById('shop-nav-btn');

  function openShop(e){ if(e) e.preventDefault(); shack.classList.add('open'); shack.setAttribute('aria-expanded','true'); }
  function closeShop(){ shack.classList.remove('open'); shack.setAttribute('aria-expanded','false'); }

  [shopNav].forEach(el=>{ if(el) el.addEventListener('click', openShop) });
  if(closeBtn) closeBtn.addEventListener('click',(e)=>{ e.stopPropagation(); closeShop(); });
  shack.addEventListener('click',(e)=>{ if(e.target === shack) closeShop(); });

  document.querySelectorAll('.category-btn').forEach(b=>b.addEventListener('click',(ev)=>{
    const cat = b.dataset.cat || ev.target.dataset.cat;
    const cont = shopModal.querySelector('.shop-contents'); cont.innerHTML='';
    if(cat==='decor') cont.appendChild(document.getElementById('decor-template').content.cloneNode(true));
    if(cat==='fish') cont.appendChild(document.getElementById('fish-template').content.cloneNode(true));
    cont.querySelectorAll('.shop-row').forEach(row=>{
      row.style.padding='8px'; row.style.borderBottom='1px dashed rgba(0,0,0,0.06)'; row.style.cursor='pointer';
      row.addEventListener('click', ()=>{ 
        const item = row.dataset.item; 
        const price = Number(row.dataset.price);
        if(state.coins < price){ alert('Not enough tokens');return }
        state.coins -= price; updateCoins(); flashCoin('-'+price);
        if(cat==='decor'){ state.inventory[item] = (state.inventory[item]||0)+1; initInventory(); alert(`Bought ${item}! Check your inventory to place it.`) }
        if(cat==='fish'){ const id='fish'+Date.now(); makeFish(id,item,'20%','20%'); alert('A new fish joins your aquarium!') }
      })
    })
  }))

  // play buttons
  document.getElementById('play-button').addEventListener('click', ()=>{
    document.getElementById('home-overlay').style.display='none'; 
    document.getElementById('game-wrap').style.display='block';
    window.scrollTo({top:0,behavior:'smooth'});
  });
  document.getElementById('demo-button').addEventListener('click', ()=>{
    document.getElementById('home-overlay').style.display='none'; 
    document.getElementById('game-wrap').style.display='block';
  });

  // inventory place / remove toggles
  document.getElementById('place-mode').addEventListener('click', ()=>{
    state.placeMode=true; 
    document.getElementById('place-mode').style.opacity=1; 
    document.getElementById('remove-mode').style.opacity=0.6;
  });
  document.getElementById('remove-mode').addEventListener('click', ()=>{
    state.placeMode=false; 
    document.getElementById('remove-mode').style.opacity=1; 
    document.getElementById('place-mode').style.opacity=0.6;
  });

  // clicking aquarium to place/remove decor
  const bowl = document.getElementById('fish-bowl');
  bowl.addEventListener('click',(e)=>{
    const rect = bowl.getBoundingClientRect();
    const x = Math.round(e.clientX - rect.left - 12); 
    const y = Math.round(e.clientY - rect.top - 12);
    if(state.placeMode){ placeDecoration(x,y); }
    else{ 
      const children = Array.from(bowl.querySelectorAll('[class^="decor-"]'));
      if(children.length===0) return; 
      const nearest = children.reduce((a,c)=>{
        const dx = (c.offsetLeft-x); 
        const dy=(c.offsetTop-y); 
        const d = dx*dx+dy*dy; 
        if(!a || d < a.d) return {el:c,d}; 
        return a; 
      },null);
      if(nearest && confirm('Remove this decoration?')){ nearest.el.remove(); }
    }
  });

  document.getElementById('aquarium').addEventListener('click', ()=>{ 
    const p = document.getElementById('fish-panel'); if(p) p.remove(); 
  });

  // map starter fishes in state AND add click listener
  document.querySelectorAll('.fish-entity').forEach(f=>{
    state.fishes[f.dataset.id] = f;
    f.addEventListener('click', (e)=>{ e.stopPropagation(); openFishPanel(f); });
  });

  updateCoins();
});
