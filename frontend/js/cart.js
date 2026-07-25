/* Cart is stored in the browser (localStorage) so it survives refreshes.
   Each item: { id, name, image, price, unit, quantity } */

const CART_KEY = "fm_cart";

const Cart = {
  getItems() {
    try {
      return JSON.parse(localStorage.getItem(CART_KEY)) || [];
    } catch {
      return [];
    }
  },

  save(items) {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
    updateCartBadge();
  },

  add(product, qty = 1) {
    const items = this.getItems();
    const id = product._id || product.id || product.slug;
    const existing = items.find((i) => i.id === id);
    if (existing) {
      existing.quantity += qty;
    } else {
      items.push({
        id,
        name: product.name,
        image: product.image,
        price: product.price,
        unit: product.unit,
        quantity: qty,
      });
    }
    this.save(items);
  },

  setQuantity(id, qty) {
    let items = this.getItems();
    if (qty <= 0) {
      items = items.filter((i) => i.id !== id);
    } else {
      const item = items.find((i) => i.id === id);
      if (item) item.quantity = qty;
    }
    this.save(items);
  },

  remove(id) {
    const items = this.getItems().filter((i) => i.id !== id);
    this.save(items);
  },

  clear() {
    this.save([]);
  },

  count() {
    return this.getItems().reduce((sum, i) => sum + i.quantity, 0);
  },

  itemsTotal() {
    return this.getItems().reduce((sum, i) => sum + i.price * i.quantity, 0);
  },

  deliveryFee() {
    const total = this.itemsTotal();
    return total === 0 ? 0 : total >= 50 ? 0 : 3.99;
  },

  grandTotal() {
    return this.itemsTotal() + this.deliveryFee();
  },
};

function updateCartBadge() {
  document.querySelectorAll(".cart-count").forEach((el) => {
    const n = Cart.count();
    el.textContent = n;
    el.style.display = n > 0 ? "flex" : "none";
  });
}

function money(n) {
  return "$" + Number(n).toFixed(2);
}
