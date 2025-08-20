
/* Loja Feminina - Front-end sem backend
   Recursos: catálogo por categoria, busca, carrinho com localStorage,
   menu mobile, checkout simulado e áreas para upgrades.
*/
const $$ = (s, el=document) => el.querySelector(s);
const $$$ = (s, el=document) => Array.from(el.querySelectorAll(s));

const state = {
  products: window.__SEED_PRODUCTS__ || [],
  filtered: [],
  cart: JSON.parse(localStorage.getItem('cart')||'[]'),
  activeTab: 'novidades'
};

// Utils
const money = v => v.toLocaleString('pt-BR', {style:'currency', currency:'BRL'});
const saveCart = () => localStorage.setItem('cart', JSON.stringify(state.cart));
const cartCountEl = $$('#cartCount');

function addToCart(prod, qty=1){
  const existing = state.cart.find(i => i.id === prod.id);
  if(existing){ existing.qty += qty; }
  else { state.cart.push({id:prod.id, name:prod.name, price:prod.price, image:prod.image, qty}); }
  saveCart(); renderCart(); bumpCount();
}
function updateQty(id, delta){
  const item = state.cart.find(i => i.id===id);
  if(!item) return;
  item.qty = Math.max(1, item.qty + delta);
  saveCart(); renderCart();
}
function removeItem(id){
  state.cart = state.cart.filter(i => i.id!==id);
  saveCart(); renderCart();
}
function cartSubtotal(){
  return state.cart.reduce((s,i)=> s + i.price * i.qty, 0);
}
function bumpCount(){
  cartCountEl.animate([{transform:'translateY(0)'},{transform:'translateY(-4px)'},{transform:'translateY(0)'}], {duration:260});
}

// Render products into each catalog grid
function renderProducts(){
  // Novidades = produtos com tag "Novidade" ou "Best-seller" etc. (exemplo)
  const novidades = state.products.filter(p => ['Novidade','Best-seller'].includes(p.tag));
  const byCat = cat => state.products.filter(p => p.category===cat);

  const mount = (selector, items) => {
    const grid = $$(selector);
    if(!grid) return;
    grid.innerHTML = items.map(p => `
      <article class="card" data-id="${p.id}">
        <img class="card__img" src="${p.image}" alt="${p.name}">
        <div class="card__body">
          <h3 class="card__title">${p.name}</h3>
          <div class="card__meta">
            <span class="price">${money(p.price)}</span>
            <span class="tag">${p.tag||''}</span>
          </div>
          <div class="card__actions">
            <button class="btn add-btn" data-id="${p.id}">Adicionar</button>
            <div class="qty">
              <button class="dec" data-id="${p.id}">−</button>
              <input type="number" min="1" value="1" aria-label="Quantidade" data-id="${p.id}">
              <button class="inc" data-id="${p.id}">+</button>
            </div>
          </div>
        </div>
      </article>
    `).join('');
  };

  mount('#novidades', novidades);
  mount('#vestidos', byCat('vestidos'));
  mount('#blusas', byCat('blusas'));
  mount('#saias', byCat('saias'));
  mount('#calcados', byCat('calcados'));
  mount('#acessorios', byCat('acessorios'));

  // Bind product card buttons
  $$$('.add-btn').forEach(btn => btn.addEventListener('click', e => {
    const id = e.currentTarget.dataset.id;
    const p = state.products.find(x => x.id===id);
    const input = $$$('input[data-id="'+id+'"]')[0];
    const qty = Math.max(1, parseInt(input?.value||'1', 10));
    addToCart(p, qty);
  }));
  $$$('.inc').forEach(btn => btn.addEventListener('click', e => {
    const input = $$$('input[data-id="'+e.currentTarget.dataset.id+'"]')[0];
    input.value = parseInt(input.value,10)+1;
  }));
  $$$('.dec').forEach(btn => btn.addEventListener('click', e => {
    const input = $$$('input[data-id="'+e.currentTarget.dataset.id+'"]')[0];
    input.value = Math.max(1, parseInt(input.value,10)-1);
  }));
}

// Tabs logic
function setupTabs(){
  const tabButtons = $$$('.tab');
  tabButtons.forEach(btn => btn.addEventListener('click', () => {
    tabButtons.forEach(b => { b.classList.remove('active'); b.setAttribute('aria-selected','false'); });
    $$$('[role="tabpanel"]').forEach(p => p.hidden = true);
    btn.classList.add('active'); btn.setAttribute('aria-selected','true');
    const id = btn.id.replace('tabbtn-','');
    state.activeTab = id;
    $$('#'+id).hidden = false;
    $$('#'+id).scrollIntoView({behavior:'smooth', block:'start'});
  }));
}

// Search
function setupSearch(){
  const input = $$('#searchInput');
  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    if(!q){ renderProducts(); return; }
    const filtered = state.products.filter(p =>
      p.name.toLowerCase().includes(q) || (p.tag||'').toLowerCase().includes(q)
    );
    const grid = $$('#'+state.activeTab);
    grid.innerHTML = filtered
        .filter(p => state.activeTab==='novidades'
          ? ['Novidade','Best-seller'].includes(p.tag)
          : (p.category===state.activeTab))
        .map(p => `
          <article class="card">
            <img class="card__img" src="${p.image}" alt="${p.name}">
            <div class="card__body">
              <h3 class="card__title">${p.name}</h3>
              <div class="card__meta">
                <span class="price">${money(p.price)}</span>
                <span class="tag">${p.tag||''}</span>
              </div>
              <div class="card__actions">
                <button class="btn add-btn" data-id="${p.id}">Adicionar</button>
                <div class="qty">
                  <button class="dec" data-id="${p.id}">−</button>
                  <input type="number" min="1" value="1" aria-label="Quantidade" data-id="${p.id}">
                  <button class="inc" data-id="${p.id}">+</button>
                </div>
              </div>
            </div>
          </article>
        `).join('');
    // Re-bind add buttons in filtered view
    $$$('.add-btn').forEach(btn => btn.addEventListener('click', e => {
      const id = e.currentTarget.dataset.id;
      const p = state.products.find(x => x.id===id);
      const input = $$$('input[data-id="'+id+'"]')[0];
      const qty = Math.max(1, parseInt(input?.value||'1', 10));
      addToCart(p, qty);
    }));
  });
}

// Cart drawer
const drawer = $$('#carrinhoDrawer');
function openDrawer(){ drawer.classList.add('open'); drawer.setAttribute('aria-hidden','false'); }
function closeDrawer(){ drawer.classList.remove('open'); drawer.setAttribute('aria-hidden','true'); }
function renderCart(){
  const c = $$('#cartItems');
  cartCountEl.textContent = state.cart.reduce((s,i)=> s+i.qty, 0);
  $$('#cartSubtotal').textContent = money(cartSubtotal());
  if(state.cart.length===0){ c.innerHTML = '<p>Seu carrinho está vazio.</p>'; return; }
  c.innerHTML = state.cart.map(i => `
    <div class="cart-item">
      <img src="${i.image}" alt="${i.name}">
      <div>
        <strong>${i.name}</strong>
        <div>${money(i.price)} · Qtde: ${i.qty}</div>
      </div>
      <div style="display:grid;gap:.25rem;justify-items:end">
        <button class="btn--ghost" onclick="updateQty('${i.id}',1)">+1</button>
        <button class="btn--ghost" onclick="updateQty('${i.id}',-1)">-1</button>
        <button class="btn" onclick="removeItem('${i.id}')">Remover</button>
      </div>
    </div>
  `).join('');
}

// Mobile menu
function setupMenu(){
  const toggle = $$('#menuToggle');
  const nav = $$('#nav');
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
  });
  $$$('.nav__list a').forEach(a => a.addEventListener('click', () => {
    nav.classList.remove('open');
    $$('#menuToggle').setAttribute('aria-expanded','false');
  }));
}

// Newsletter (simulado)
function setupNewsletter(){
  const form = $$('#newsletterForm');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    alert('Obrigada! Você foi cadastrada(o) para receber nossas novidades.');
    form.reset();
  });
}

// Checkout (simulado)
function setupCheckout(){
  const modal = $$('#checkoutModal');
  const show = () => { if(typeof modal.showModal==='function') modal.showModal(); else modal.setAttribute('open',''); };
  const close = () => { if(typeof modal.close==='function') modal.close(); else modal.removeAttribute('open'); };

  $$('#cartToggle').addEventListener('click', openDrawer);
  $$('#drawerClose').addEventListener('click', closeDrawer);
  $$('#checkoutBtn').addEventListener('click', () => {
    if(state.cart.length===0){ alert('Seu carrinho está vazio.'); return; }
    show();
  });
  $$('#confirmOrder').addEventListener('click', (e) => {
    // Aqui entra a integração real de pagamento (Pix/Cartão/Boleto)
    // TODO: Integrar com Mercado Pago/Stripe/PagSeguro/Pix via backend.
    setTimeout(() => {
      alert('Pedido confirmado! (simulado)');
      state.cart = [];
      saveCart();
      renderCart();
      close();
      closeDrawer();
    }, 150);
  });
  modal.addEventListener('cancel', (e)=> e.preventDefault());
}

// Year
function setYear(){ $$('#year').textContent = new Date().getFullYear(); }

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  setYear();
  renderProducts();
  setupTabs();
  setupSearch();
  setupMenu();
  setupNewsletter();
  setupCheckout();
  renderCart();
});

// Expose for inline handlers in cart template
window.updateQty = updateQty;
window.removeItem = removeItem;
