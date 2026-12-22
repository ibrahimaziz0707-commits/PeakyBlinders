(() => {
  const host = document.getElementById('bestSellersContainer');
  if (!host || !Array.isArray(window.peakyProducts)) return;
  const products = window.peakyProducts;
  const money = n => `£${Number(n || 0).toFixed(0)}`;
  const read = key => { try { const v=JSON.parse(localStorage.getItem(key)||'[]'); return Array.isArray(v)?v:[]; } catch { return []; } };
  const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));
  const favorites = () => read('pb_favorites');
  const bag = () => read('pb_bag');
  function render(){
    host.innerHTML = products.slice(0,8).map(p => {
      const fav = favorites().map(String).includes(String(p.id));
      return `<article class="best-product-card">
        <button class="best-fav-btn ${fav?'active':''}" data-fav="${p.id}" aria-label="Favoritə əlavə et" aria-pressed="${fav}"><i class="${fav?'fa-solid':'fa-regular'} fa-heart"></i></button>
        <a class="best-product-link" href="ekran.htm?id=${encodeURIComponent(p.id)}">
          <img class="best-product-image" src="${p.image}" alt="${p.name}" loading="lazy">
          <h3 class="best-product-title">${p.name}</h3><p class="best-product-price">${money(p.price)}</p>
        </a>
      </article>`;
    }).join('');
    const count=document.getElementById('bagCount'); if(count) count.textContent=bag().length;
  }
  host.addEventListener('click', e => {
    const fav=e.target.closest('[data-fav]');
    if(fav){ e.preventDefault(); const id=fav.dataset.fav; let list=favorites().map(String); list=list.includes(String(id))?list.filter(x=>x!==String(id)):[...list,String(id)]; write('pb_favorites',list); render(); return; }
    const add=e.target.closest('[data-add]');
    if(add){ const id=add.dataset.add; const item=products.find(p=>p.id===id); if(!item)return; const list=bag(); if(!list.some(x=>x.id===id)) list.push({id,size:'M'}); write('pb_bag',list); add.innerHTML='<i class="fa-solid fa-check"></i> Added'; add.classList.add('added'); const count=document.getElementById('bagCount'); if(count)count.textContent=list.length; }
  });
  document.getElementById('shopBestBtn')?.addEventListener('click',()=>host.scrollIntoView({behavior:'smooth',block:'center'}));
  document.getElementById('nextBtn')?.addEventListener('click',()=>host.scrollBy({left:host.clientWidth*.85,behavior:'smooth'}));
  document.getElementById('prevBtn')?.addEventListener('click',()=>host.scrollBy({left:-host.clientWidth*.85,behavior:'smooth'}));
  host.addEventListener('scroll',()=>{const prev=document.getElementById('prevBtn'); if(prev)prev.style.display=host.scrollLeft>5?'block':'none';});
  render();
})();
