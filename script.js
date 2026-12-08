const thumb=(t)=>window.novaThumbUrl?window.novaThumbUrl(t):'';
const thumbV=(t,v)=>window.novaViewUrl?window.novaViewUrl(t,v):'';
const GALLERY=[['main','3/4'],['front','Front'],['side','Side'],['back','Back'],['top','Top']];
let activeCategory="All";
let cart=[];
let selectedProduct=null;
const products=[
 {id:1,name:"NOVA Gaming Headphones",category:"Audio",price:1290,tag:"BESTSELLER",model:"headphones",desc:"Over-ear gaming headset with leather cushions, blue ring accents and a steel-look headband.",spec:"Bluetooth 5.3 · 40h battery · Mic boom · USB-C",color:"Black / Electric blue"},
 {id:2,name:"Pulse Wireless Earbuds",category:"Audio",price:590,tag:"POPULAR",model:"earbuds",desc:"True wireless earbuds with a glossy pocket case and an open lid for quick pairing.",spec:"Bluetooth 5.3 · 24h with case · Touch control",color:"Pearl white"},
 {id:3,name:"Prism RGB Mechanical Keyboard",category:"Gaming",price:890,tag:"RGB",model:"keyboard",desc:"Compact mechanical keyboard with a glowing edge strip and a tidy desk footprint.",spec:"87 keys · RGB lighting · USB-C",color:"Black / RGB"},
 {id:4,name:"Viper Gaming Mouse",category:"Gaming",price:390,tag:"NEW",model:"mouse",desc:"Low-profile ergonomic mouse with a lit scroll wheel and a sculpted side grip.",spec:"26K DPI sensor · 6 buttons · Wireless",color:"Black / Electric blue"},
 {id:5,name:"Nova Wireless Controller",category:"Gaming",price:690,tag:"NEW",model:"controller",desc:"Ergonomic controller with a light bar, responsive sticks and comfortable grips.",spec:"Wireless · Dual vibration · USB-C",color:"Arctic white"},
 {id:6,name:"Pulse Smartwatch",category:"Tech",price:990,tag:"POPULAR",model:"watch",desc:"Square smartwatch with a glowing dial, metal case and silicone strap.",spec:"AMOLED · 7-day battery · GPS",color:"Graphite / Navy"},
 {id:7,name:"Orbit Smartphone",category:"Tech",price:4290,tag:"PRO",model:"phone",desc:"Slim smartphone with an edge-to-edge display and a precision camera bump.",spec:"6.7-inch OLED · 256GB · 5G",color:"Midnight"},
 {id:8,name:"Creator Mirrorless Camera",category:"Tech",price:5490,tag:"PRO PICK",model:"camera",desc:"Mirrorless camera with a dial layout, pentaprism hump and a sharp lens.",spec:"24MP sensor · 4K video · Wi-Fi",color:"Matte black"},
 {id:9,name:"Bass Bluetooth Speaker",category:"Audio",price:990,tag:"POPULAR",model:"speaker",desc:"Cylinder speaker with a fabric grille, RGB rings and top touch controls.",spec:"20W output · 12h playtime · IP67",color:"Graphite / RGB"},
 {id:10,name:"Titan Gaming Laptop",category:"Gaming",price:12990,tag:"PRO",model:"laptop",desc:"Thin gaming laptop with a lit keyboard deck and a bright high-refresh display.",spec:"16in 165Hz · 32GB RAM · RTX-class GPU",color:"Aluminum"},
 {id:11,name:"Velocity Sneakers",category:"Lifestyle",price:1150,tag:"BESTSELLER",model:"sneakers",desc:"Performance sneakers with a knit upper, blue stripes and a cushioned sole.",spec:"Knit upper · Cushion midsole · Rubber outsole",color:"Navy / Blue"},
 {id:12,name:"Metro Tech Backpack",category:"Lifestyle",price:1150,tag:"BESTSELLER",model:"backpack",desc:"Structured everyday backpack with a front pocket, light strip and padded straps.",spec:"22L capacity · Laptop sleeve · Water resistant",color:"Midnight navy"},
 {id:13,name:"Noir Eau de Parfum",category:"Lifestyle",price:480,tag:"LIMITED",model:"perfume",desc:"Blue glass bottle with a brushed metal cap and a deep modern character.",spec:"100ml · Eau de parfum",color:"Midnight blue"},
 {id:14,name:"Halo Desk Lamp",category:"Lifestyle",price:750,tag:"",model:"lamp",desc:"Articulated LED desk lamp with a ring light head and a weighted base.",spec:"LED · Dimmable · USB powered",color:"Black / Warm white"},
 {id:15,name:"Canvas Pro Tablet",category:"Tech",price:3290,tag:"PRO PICK",model:"tablet",desc:"Slim tablet with a bright screen and a tilt-back stand.",spec:"11-inch display · 128GB · USB-C",color:"Space grey"},
 {id:16,name:"Nova VR Headset",category:"Gaming",price:3490,tag:"NEW",model:"vr",desc:"Immersive VR headset with twin lenses, a soft face cushion and adjustable straps.",spec:"2K per eye · 120Hz · Inside-out tracking",color:"Black / Blue"},
 {id:17,name:"Apex 27 Gaming Monitor",category:"Gaming",price:2490,tag:"GAMING",model:"monitor",desc:"Flat gaming monitor with a slim bezel and a stable stand.",spec:"27in QHD · 165Hz · 1ms",color:"Black"},
 {id:18,name:"Throne Gaming Chair",category:"Gaming",price:2990,tag:"PRO",model:"chair",desc:"Racing-style gaming chair with a high back, cushioned headrest and electric blue accent stripe.",spec:"Leather · Reclining · 4D armrests",color:"Black / Electric blue"}
];
const gamingCatalog=products;
let visibleLimit=24;
const grid = document.getElementById("productGrid");
const modal = document.getElementById("productModal");
const drawer = document.getElementById("cartDrawer");
const overlay = document.getElementById("overlay");
const toast = document.getElementById("toast");
function money(value){ return `${value.toLocaleString("en-US")} MAD`; }
function renderProducts(){
  const query=document.getElementById("searchInput").value.trim().toLowerCase();
  const sort=document.getElementById("sortSelect").value;
  let shown=gamingCatalog.filter(p=>(activeCategory==="All"||p.category===activeCategory)&&(p.name.toLowerCase().includes(query)||p.category.toLowerCase().includes(query)||p.desc.toLowerCase().includes(query)));
  if(sort==="low")shown.sort((a,b)=>a.price-b.price);
  if(sort==="high")shown.sort((a,b)=>b.price-a.price);
  document.querySelector('[data-category="All"] span').textContent=String(gamingCatalog.length).padStart(2,'0');
  const visible=shown.slice(0,visibleLimit);
  grid.innerHTML=visible.length?visible.map(p=>`<article class="product-card" data-id="${p.id}" tabindex="0" aria-label="Explore ${p.name}">
    <div class="product-visual">
      <div class="product-3d-stage">
        <div class="product-face product-front">
          <span class="product-number">${p.number}</span>${p.tag?`<span class="product-tag">${p.tag}</span>`:''}
          <img src="${thumb(p.model)}" alt="${p.name} — front view" width="320" height="320" loading="lazy">
          <div class="rotate-controls" aria-label="Rotate ${p.name}">
            <button type="button" data-rotate="up" aria-label="Rotate up">⌃</button>
            <button type="button" data-rotate="left" aria-label="Rotate left">‹</button>
            <button type="button" data-rotate="right" aria-label="Rotate right">›</button>
            <button type="button" data-rotate="down" aria-label="Rotate down">⌄</button>
          </div>
          <button class="quick-view" data-view="${p.id}">QUICK VIEW ↗</button>
          <button class="flip-btn" data-flip="${p.id}" aria-label="Turn product to see the back">↻ VIEW BACK</button>
        </div>
        <div class="product-face product-back">
          <span class="back-kicker">NOVA OBJECT / ${String(p.id).padStart(3,'0')}</span>
          <img src="${thumb(p.model)}" alt="${p.name} — reverse showcase" width="320" height="320" loading="lazy">
          <h4>${p.name}</h4>
          <p>${p.spec}</p>
          <button class="flip-btn back-flip" data-flip="${p.id}">↻ FRONT VIEW</button>
        </div>
      </div>
    </div>
    ${cardMeta(p)}
  </article>`).join(''):`<p class="empty-cart">No products found. Try another category or search.</p>`;
  const loadMore=document.getElementById("loadMore");
  if(loadMore){
    loadMore.hidden=visible.length>=shown.length;
    loadMore.textContent=`Load more · ${Math.min(12,shown.length-visible.length)} remaining`;
  }
}
function cardMeta(p){
  const seed=(p.id*37)%100;
  const rating=(4.2+((seed%8)/10)).toFixed(1);
  const count=12+seed*9;
  const off=[0,20,30,50][p.id%4];
  const original=off?Math.round(p.price/(1-off/100)):0;
  const publisher=["NOVA Studio","Pixel Forge","Orbit Labs","Vector Co."][p.id%4];
  const full=Math.round(Number(rating));
  const stars='★'.repeat(full)+'☆'.repeat(5-full);
  return `<div class="product-meta">
    <span class="product-publisher">${publisher}</span>
    <h3>${p.name}</h3>
    <div class="product-rating"><span class="stars" aria-hidden="true">${stars}</span><span>${rating}</span><small>(${count})</small></div>
    <div class="product-price-row">${off?`<s>${money(original)}</s>`:''}<span class="product-price">${money(p.price)}</span>${off?`<em class="off">-${off}%</em>`:''}</div>
  </div>`;
}
function showToast(message){toast.textContent=message;toast.classList.add('show');setTimeout(()=>toast.classList.remove('show'),1900);}
function openProduct(id){selectedProduct=products.find(p=>p.id===Number(id));if(!selectedProduct)return;document.getElementById('modalImage').src=thumb(selectedProduct.model);document.getElementById('modalImage').alt=selectedProduct.name;document.getElementById('modalCategory').textContent=`${selectedProduct.category.toUpperCase()} / ${selectedProduct.number}`;document.getElementById('modalName').textContent=selectedProduct.name;document.getElementById('modalPrice').textContent=money(selectedProduct.price);document.getElementById('modalDescription').textContent=selectedProduct.desc;document.getElementById('modalDesign').textContent=selectedProduct.spec;document.getElementById('modalStock').textContent=selectedProduct.color;modal.classList.add('open');setupGallery(selectedProduct);modal.setAttribute('aria-hidden','false');document.body.classList.add('overlay-open');document.getElementById('modalClose').focus();}
function addToCart(product){const found=cart.find(item=>item.id===product.id);if(found)found.quantity++;else cart.push({...product,quantity:1});renderCart();showToast(`${product.name} added to your bag`);}
function renderCart(){const count=cart.reduce((sum,item)=>sum+item.quantity,0);document.getElementById('cartCount').textContent=count;document.getElementById('drawerCount').textContent=`(${count})`;document.getElementById('subtotal').textContent=money(cart.reduce((sum,item)=>sum+item.price*item.quantity,0));document.getElementById('cartItems').innerHTML=cart.length?cart.map(item=>`<div class="cart-item"><img src="${thumb(item.model)}" alt="" width="70" height="70"><div><h4>${item.name}</h4><p>${money(item.price)} × ${item.quantity}</p></div><button class="remove-item" data-remove="${item.id}" aria-label="Remove ${item.name}">×</button></div>`).join(''):`<div class="empty-cart">Your bag is waiting for something good.</div>`;}
function closeModal(){if(window.novaViewer)window.novaViewer.close();modal.classList.remove('open');modal.setAttribute('aria-hidden','true');document.body.classList.remove('overlay-open');}
function openCart(){drawer.classList.add('open');drawer.setAttribute('aria-hidden','false');overlay.classList.add('open');document.body.classList.add('overlay-open');document.getElementById('cartClose').focus();document.getElementById('cartOpen').setAttribute('aria-expanded','true');}function closeCart(){drawer.classList.remove('open');drawer.setAttribute('aria-hidden','true');overlay.classList.remove('open');document.body.classList.remove('overlay-open');document.getElementById('cartOpen').setAttribute('aria-expanded','false');}
grid.addEventListener('click',e=>{
  if(window.novaSuppressCardOpen)return;
  if(e.target.closest('[data-rotate]'))return;
  const flip=e.target.closest('[data-flip]');
  if(flip){e.stopPropagation();const card=flip.closest('.product-card');card.classList.toggle('is-flipped');return;}
  const view=e.target.closest('[data-view]');
  const card=e.target.closest('.product-card');
  if(view)openProduct(view.dataset.view);else if(card)openProduct(card.dataset.id);
});
grid.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.classList.contains('product-card')){e.preventDefault();openProduct(e.target.dataset.id);}});
document.getElementById('filters').addEventListener('click',e=>{const btn=e.target.closest('[data-category]');if(!btn)return;activeCategory=btn.dataset.category;visibleLimit=24;document.querySelectorAll('.filter').forEach(b=>b.classList.toggle('active',b===btn));renderProducts();});
document.getElementById('searchInput').addEventListener('input',()=>{visibleLimit=24;renderProducts();});document.getElementById('sortSelect').addEventListener('change',()=>{visibleLimit=24;renderProducts();});
document.getElementById('loadMore')?.addEventListener('click',()=>{visibleLimit+=12;renderProducts();});
document.getElementById('searchToggle').addEventListener('click',()=>{const searchWrap=document.getElementById('searchWrap');const open=searchWrap.classList.toggle('show');document.getElementById('searchToggle').setAttribute('aria-expanded',String(open));if(open)document.getElementById('searchInput').focus();});
document.getElementById('cartOpen').addEventListener('click',openCart);document.getElementById('cartClose').addEventListener('click',closeCart);overlay.addEventListener('click',closeCart);
document.getElementById('modalClose').addEventListener('click',closeModal);modal.addEventListener('click',e=>{if(e.target===modal)closeModal();});document.getElementById('modalAdd').addEventListener('click',()=>{if(selectedProduct)addToCart(selectedProduct);closeModal();});
document.getElementById('cartItems').addEventListener('click',e=>{const btn=e.target.closest('[data-remove]');if(!btn)return;cart=cart.filter(item=>item.id!==Number(btn.dataset.remove));renderCart();});
document.getElementById('checkoutBtn').addEventListener('click',()=>{if(!cart.length){showToast('Your bag is empty');return;}showToast('Demo checkout — no real payment is processed');});
document.getElementById('menuToggle').addEventListener('click',()=>document.getElementById('mainNav').classList.toggle('open'));document.querySelectorAll('.main-nav a').forEach(a=>a.addEventListener('click',()=>document.getElementById('mainNav').classList.remove('open')));
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeModal();closeCart();}});
renderProducts();renderCart();

// Subtle pointer tilt: lets the product cards respond in three dimensions.
grid.addEventListener('pointermove', e => {
  const card = e.target.closest('.product-card');
  if (!card || card.classList.contains('is-flipped')) return;
  const rect = card.getBoundingClientRect();
  const x = (e.clientX - rect.left) / rect.width;
  const y = (e.clientY - rect.top) / rect.height;
  card.style.setProperty('--tilt-x', `${(0.5 - y) * 7}deg`);
  card.style.setProperty('--tilt-y', `${(x - 0.5) * 9}deg`);
});
grid.addEventListener('pointerout', e => {
  const card = e.target.closest('.product-card');
  if (card && !card.contains(e.relatedTarget)) {
    card.style.setProperty('--tilt-x', '0deg');
    card.style.setProperty('--tilt-y', '0deg');
  }
});


/* V4 interactions: opening doors, light/dark, accent colors, language and drag-to-rotate */
(() => {
  const entry = document.getElementById('entryScreen');
  if (entry) {
    window.addEventListener('load', () => {
      setTimeout(() => entry.classList.add('opening'), 650);
      setTimeout(() => entry.classList.add('done'), 2050);
    });
    entry.addEventListener('click', () => { entry.classList.add('opening'); setTimeout(()=>entry.classList.add('done'),1400); });
    entry.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        entry.click();
      }
    });
  }

  const heroViewer=document.getElementById('heroViewer');
  const heroProduct=document.getElementById('heroProduct');
  if(heroViewer&&heroProduct){
    let heroX=-8;
    let heroY=-9;
    let heroDragging=false;
    let heroStartX=0;
    let heroStartY=0;
    let startHeroX=0;
    let startHeroY=0;
    const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const renderHero=()=>{
      heroProduct.style.transform=`perspective(900px) rotateX(${heroX}deg) rotateY(${heroY}deg) translateZ(18px)`;
    };

    heroViewer.addEventListener('pointerdown',event=>{
      heroDragging=true;
      heroStartX=event.clientX;
      heroStartY=event.clientY;
      startHeroX=heroX;
      startHeroY=heroY;
      heroViewer.setPointerCapture?.(event.pointerId);
    });
    heroViewer.addEventListener('pointermove',event=>{
      if(!heroDragging)return;
      heroX=Math.max(-24,Math.min(24,startHeroX-(event.clientY-heroStartY)*.22));
      heroY=Math.max(-55,Math.min(55,startHeroY+(event.clientX-heroStartX)*.35));
      renderHero();
    });
    heroViewer.addEventListener('pointerup',()=>{heroDragging=false;});
    heroViewer.addEventListener('pointercancel',()=>{heroDragging=false;});

    let lastTime=0;
    const autoRotate=(time)=>{
      if(!heroDragging&&!reduceMotion){
        if(lastTime===0)lastTime=time;
        heroY=-9+Math.sin((time-lastTime)/1800)*18;
        heroX=-5+Math.sin((time-lastTime)/2600)*5;
        renderHero();
      }
      requestAnimationFrame(autoRotate);
    };
    renderHero();
    requestAnimationFrame(autoRotate);
  }

  const modeButton = document.getElementById('modeToggle');
  modeButton?.addEventListener('click', () => {
    document.body.classList.toggle('light-mode');
    const light = document.body.classList.contains('light-mode');
    modeButton.textContent = light ? '☾' : '☼';
    modeButton.title = light ? 'Switch to dark mode' : 'Switch to light mode';
    localStorage.setItem('nova-mode', light ? 'light' : 'dark');
  });
  if ((localStorage.getItem('nova-mode') || 'light') === 'light') {
    document.body.classList.add('light-mode');
    if (modeButton) modeButton.textContent = '☾';
  }

  document.querySelectorAll('[data-accent]').forEach(button => {
    button.addEventListener('click', () => {
      document.body.dataset.accent = button.dataset.accent;
      document.querySelectorAll('[data-accent]').forEach(b=>b.classList.toggle('active',b===button));
      localStorage.setItem('nova-accent-v2',button.dataset.accent);
    });
  });
  const savedAccent=localStorage.getItem('nova-accent-v2');
  if(savedAccent){document.body.dataset.accent=savedAccent;document.querySelectorAll('[data-accent]').forEach(b=>b.classList.toggle('active',b.dataset.accent===savedAccent));}

  const languages = ['EN','FR','AR'];
  let languageIndex=0;
  const languageButton=document.getElementById('languageToggle');
  const translations={
    EN:{home:'Home',shop:'Shop','3D Experience':'3D Experience',about:'About','Explore gaming gear':'Explore gaming gear','Gear worth':'Gear worth'},
    FR:{home:'Accueil',shop:'Boutique','3D Experience':'Expérience 3D',about:'À propos','Explore gaming gear':'Voir les produits gaming','Gear worth':'Du matériel à découvrir'},
    AR:{home:'الرئيسية',shop:'المتجر','3D Experience':'تجربة ثلاثية الأبعاد',about:'من نحن','Explore gaming gear':'اكتشف منتجات الألعاب','Gear worth':'معدات تستحق الاكتشاف'}
  };
  function applyLanguage(){
    const lang=languages[languageIndex];
    if(languageButton)languageButton.textContent=lang;
    document.documentElement.lang=lang.toLowerCase();
    document.documentElement.dir=lang==='AR'?'rtl':'ltr';
    document.querySelectorAll('.main-nav a').forEach(a=>{
      const key=a.textContent.trim();
      if(translations[lang][key])a.textContent=translations[lang][key];
    });
    const explore=document.querySelector('.hero-actions .btn-primary');
    if(explore)explore.childNodes[0].textContent=translations[lang]['Explore gaming gear'];
    localStorage.setItem('nova-language',lang);
  }
  const savedLanguage=localStorage.getItem('nova-language');
  if(savedLanguage&&languages.includes(savedLanguage))languageIndex=languages.indexOf(savedLanguage);
  applyLanguage();
  languageButton?.addEventListener('click',()=>{languageIndex=(languageIndex+1)%languages.length;applyLanguage();});

  // Drag the product image to inspect a simulated 3D angle; directional buttons add rotation.
  let dragState=null;
  document.addEventListener('pointerdown',e=>{
    const image=e.target.closest('.product-front img');
    if(!image)return;
    window.novaSuppressCardOpen=false;
    dragState={image,x:e.clientX,y:e.clientY,rx:Number(image.dataset.rx||0),ry:Number(image.dataset.ry||0),pointerId:e.pointerId};
    image.setPointerCapture?.(e.pointerId);
  });
  document.addEventListener('pointermove',e=>{
    if(!dragState)return;
    const dx=e.clientX-dragState.x,dy=e.clientY-dragState.y;
    if(Math.abs(dx)+Math.abs(dy)>4)window.novaSuppressCardOpen=true;
    const rx=Math.max(-35,Math.min(35,dragState.rx-dy*.45));
    const ry=Math.max(-55,Math.min(55,dragState.ry+dx*.55));
    dragState.image.style.transform=`translateZ(55px) rotateX(${rx}deg) rotateY(${ry}deg) scale(1.04)`;
    dragState.image.dataset.rx=rx;dragState.image.dataset.ry=ry;
  });
  document.addEventListener('pointerup',()=>{
    dragState=null;
    setTimeout(()=>{window.novaSuppressCardOpen=false;},0);
  });
  document.addEventListener('click',e=>{
    const button=e.target.closest('[data-rotate]');
    if(!button)return;
    const card=button.closest('.product-card');
    const image=card?.querySelector('.product-front img');
    if(!image)return;
    let rx=Number(image.dataset.rx||0),ry=Number(image.dataset.ry||0);
    if(button.dataset.rotate==='left')ry-=25;
    if(button.dataset.rotate==='right')ry+=25;
    if(button.dataset.rotate==='up')rx-=20;
    if(button.dataset.rotate==='down')rx+=20;
    rx=Math.max(-55,Math.min(55,rx));ry=Math.max(-75,Math.min(75,ry));
    image.dataset.rx=rx;image.dataset.ry=ry;
    image.style.transform=`translateZ(55px) rotateX(${rx}deg) rotateY(${ry}deg) scale(1.04)`;
  });
})();


/* RGB mode: animated accent glow on cards and buttons */
(() => {
  const rgbBtn = document.getElementById('rgbToggle');
  if (!rgbBtn) return;
  const apply = on => {
    document.body.classList.toggle('rgb-mode', on);
    rgbBtn.setAttribute('aria-pressed', String(on));
    localStorage.setItem('nova-rgb', on ? 'on' : 'off');
  };
  rgbBtn.addEventListener('click', () => apply(!document.body.classList.contains('rgb-mode')));
  apply(localStorage.getItem('nova-rgb') === 'on');
})();

/* Refresh catalog once the 3D thumbnails are rendered */
window.addEventListener('nova-thumbs-ready',()=>{
  renderProducts();
  renderCart();
  const hp=document.getElementById('heroProduct');
  if(hp)hp.src=thumb('controller');
  const ei=document.querySelector('.experience-object img');
  if(ei)ei.src=thumb('headphones');
});

/* Product gallery: thumbnails of real model views + IMAGE / 3D mode switch */
function setImageMode(){
  const img=document.getElementById('modalImage');
  const host=document.getElementById('viewer3d');
  if(window.novaViewer)window.novaViewer.close();
  if(img)img.style.display='';
  if(host)host.hidden=true;
  document.getElementById('viewerTools').hidden=true;
  document.getElementById('galleryThumbs').hidden=false;
  document.getElementById('modeImage').classList.add('active');
  document.getElementById('modeView3d').classList.remove('active');
}
function setViewMode(){
  if(!window.novaViewer||!selectedProduct)return;
  window.novaViewer.open(selectedProduct.model);
  document.getElementById('viewerTools').hidden=false;
  document.getElementById('galleryThumbs').hidden=true;
  document.getElementById('modeView3d').classList.add('active');
  document.getElementById('modeImage').classList.remove('active');
}
function setupGallery(p){
  const box=document.getElementById('galleryThumbs');
  box.innerHTML=GALLERY.map(([v,l],i)=>{
    const src=v==='main'?thumb(p.model):thumbV(p.model,v);
    return `<button type="button" class="g-thumb${i===0?' active':''}" data-view="${v}" aria-label="${p.name} ${l} view"><img src="${src}" alt="${p.name} ${l} view"><small>${l}</small></button>`;
  }).join('');
  document.getElementById('modalImage').src=thumb(p.model);
  setImageMode();
}
document.getElementById('galleryThumbs').addEventListener('click',e=>{
  const b=e.target.closest('.g-thumb');
  if(!b)return;
  document.querySelectorAll('.g-thumb').forEach(x=>x.classList.toggle('active',x===b));
  document.getElementById('modalImage').src=b.querySelector('img').src;
  setImageMode();
});
document.getElementById('modeImage').addEventListener('click',setImageMode);
document.getElementById('modeView3d').addEventListener('click',setViewMode);
