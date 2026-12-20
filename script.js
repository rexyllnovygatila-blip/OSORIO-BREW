const products = [
  {id:1,name:"Cappuccino",category:"Hot Coffee",price:120,description:"Espresso with steamed milk and a soft foam finish.",image:"https://images.unsplash.com/photo-1534778101976-628478f8a5b3?w=700"},
  {id:2,name:"Classic Americano",category:"Hot Coffee",price:100,description:"A smooth, bold espresso diluted with hot water.",image:"https://images.unsplash.com/photo-1517701604599-bb29b565090c?w=700"},
  {id:3,name:"Caramel Latte",category:"Hot Coffee",price:145,description:"Espresso, silky milk, and a touch of caramel.",image:"https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=700"},
  {id:4,name:"Iced Spanish Latte",category:"Iced Coffee",price:150,description:"Chilled espresso with creamy, sweet milk.",image:"https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=700"},
  {id:5,name:"Iced Mocha",category:"Iced Coffee",price:155,description:"Coffee and chocolate served over ice.",image:"https://images.unsplash.com/photo-1517701604599-bb29b565090c?w=700"},
  {id:6,name:"Cold Brew",category:"Iced Coffee",price:140,description:"Slow-steeped coffee with a naturally smooth taste.",image:"https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?w=700"},
  {id:7,name:"Butter Croissant",category:"Pastries",price:85,description:"A flaky, buttery pastry baked until golden.",image:"https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=700"},
  {id:8,name:"Chocolate Muffin",category:"Pastries",price:75,description:"A soft muffin filled with chocolate goodness.",image:"https://images.unsplash.com/photo-1607958996333-41aef7caefaa?w=700"}
];

let cart = (() => {
  try {
    const saved = JSON.parse(localStorage.getItem("bb_cart") || "[]");
    if (!Array.isArray(saved)) return [];
    return saved
      .filter(item => item && products.some(p => p.id === item.id))
      .map(item => ({ id: item.id, qty: Math.max(1, Math.floor(Number(item.qty) || 1)) }));
  } catch (_) {
    return [];
  }
})();
const money = value => "₱" + value.toFixed(2);
const productGrid = document.getElementById("productGrid");

function renderProducts(category="All") {
  const shown = category === "All" ? products : products.filter(p => p.category === category);
  productGrid.innerHTML = shown.map(p => `
    <article class="product-card">
      <img src="${p.image}" alt="${p.name}" loading="lazy">
      <div class="product-info">
        <span class="category">${p.category}</span>
        <h3>${p.name}</h3><p>${p.description}</p>
        <div class="product-foot"><span class="price">${money(p.price)}</span>
        <button class="add-button" aria-label="Add ${p.name} to cart" onclick="addToCart(${p.id})">+</button></div>
      </div>
    </article>`).join("");
}

function saveCart() {
  localStorage.setItem("bb_cart", JSON.stringify(cart));
  renderCart();
}
function addToCart(id) {
  const item = cart.find(x => x.id === id);
  if (item) item.qty++;
  else cart.push({id,qty:1});
  saveCart();
  openCart();
}
function changeQty(id, amount) {
  const item = cart.find(x => x.id === id);
  if (!item) return;
  item.qty += amount;
  cart = cart.filter(x => x.qty > 0);
  saveCart();
}
function cartTotal() {
  return cart.reduce((sum,item) => {
    const p = products.find(x => x.id === item.id);
    return sum + (p ? p.price * item.qty : 0);
  },0);
}
function renderCart() {
  const count = cart.reduce((sum,x) => sum + x.qty,0);
  document.getElementById("cartCount").textContent = count;
  const holder = document.getElementById("cartItems");
  if (!cart.length) holder.innerHTML = '<p class="empty-cart">Your cart is empty.<br>Add something delicious from the menu.</p>';
  else holder.innerHTML = cart.map(item => {
    const p = products.find(x => x.id === item.id);
    if (!p) return "";
    return `<div class="cart-row"><div><h4>${p.name}</h4><small>${money(p.price)} each</small>
      <div class="qty"><button onclick="changeQty(${p.id},-1)" aria-label="Decrease quantity">−</button><span>${item.qty}</span><button onclick="changeQty(${p.id},1)" aria-label="Increase quantity">+</button></div>
      </div><strong>${money(p.price*item.qty)}</strong></div>`;
  }).join("");
  document.getElementById("cartTotal").textContent = money(cartTotal());
  document.getElementById("checkoutTotal").textContent = money(cartTotal());
}
function openCart() {
  document.getElementById("cartDrawer").classList.add("open");
  document.getElementById("overlay").classList.add("show");
}
function closeCart() {
  document.getElementById("cartDrawer").classList.remove("open");
  document.getElementById("overlay").classList.remove("show");
}
function order(productName) {
  const p = products.find(x => x.name === productName);
  if (p) addToCart(p.id);
}

document.getElementById("openCart").addEventListener("click",openCart);
document.getElementById("closeCart").addEventListener("click",closeCart);
document.getElementById("overlay").addEventListener("click",closeCart);
document.getElementById("filters").addEventListener("click",e => {
  const btn = e.target.closest("button[data-category]");
  if (!btn) return;
  document.querySelectorAll(".filter").forEach(x => x.classList.remove("active"));
  btn.classList.add("active");
  renderProducts(btn.dataset.category);
});
document.getElementById("checkoutButton").addEventListener("click",() => {
  if (!cart.length) { alert("Your cart is empty. Please add an item first."); return; }
  closeCart();
  document.getElementById("checkoutModal").classList.add("show");
});
document.getElementById("closeCheckout").addEventListener("click",() => document.getElementById("checkoutModal").classList.remove("show"));
document.getElementById("checkoutModal").addEventListener("click",e => {
  if (e.target.id === "checkoutModal") e.currentTarget.classList.remove("show");
});
document.getElementById("checkoutForm").addEventListener("submit",e => {
  e.preventDefault();
  if (!cart.length) return;
  const form = new FormData(e.currentTarget);
  const order = {
    orderNo:"BB" + Date.now().toString().slice(-7),
    customer:form.get("customer").trim(),
    phone:form.get("phone").trim(),
    orderType:form.get("orderType"),
    notes:form.get("notes").trim(),
    items:cart.map(item => {
      const p=products.find(x=>x.id===item.id);
      return {name:p.name,price:p.price,qty:item.qty};
    }),
    total:cartTotal(),
    date:new Date().toLocaleString(),
    status:"Pending"
  };
  const orders=JSON.parse(localStorage.getItem("bb_orders") || "[]");
  orders.unshift(order);
  localStorage.setItem("bb_orders",JSON.stringify(orders));
  cart=[];
  saveCart();
  e.currentTarget.reset();
  document.getElementById("checkoutModal").classList.remove("show");
  alert("Thank you! Your demo order " + order.orderNo + " has been saved in this browser. Please contact the shop to confirm.");
});
document.getElementById("menuToggle").addEventListener("click",() => document.getElementById("mainNav").classList.toggle("show"));
document.querySelectorAll("#mainNav a").forEach(a => a.addEventListener("click",() => document.getElementById("mainNav").classList.remove("show")));
document.getElementById("year").textContent = new Date().getFullYear();

renderProducts();
renderCart();
