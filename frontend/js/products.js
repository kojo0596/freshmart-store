function productCardHTML(p) {
  const img = "images/" + p.image;
  return `
  <div class="product-card" data-id="${p._id || p.slug}">
    ${p.featured ? '<span class="badge">Popular</span>' : ""}
    <a class="thumb" href="product.html?slug=${p.slug}"><img src="${img}" alt="${p.name}" loading="lazy"></a>
    <div class="body">
      <span class="category-label">${p.category}</span>
      <h3><a href="product.html?slug=${p.slug}">${p.name}</a></h3>
      <span class="unit">${p.unit}</span>
      <div class="price-row">
        <span class="price">${money(p.price)}</span>
        <button class="add-btn" title="Add to cart" data-action="add" data-id="${p._id || p.slug}">+</button>
      </div>
    </div>
  </div>`;
}

function wireAddToCartButtons(container, products) {
  container.querySelectorAll('[data-action="add"]').forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.id;
      const product = products.find((p) => (p._id || p.slug) === id);
      if (!product) return;
      Cart.add(product, 1);
      showToast(product.name + " added to cart");
    });
  });
}

const CATEGORY_ICON = {
  "Grains & Rice": "🌾",
  "Fresh Vegetables": "🥕",
  "Fresh Fruits": "🍎",
  "Cooking Oils": "🫒",
  Bakery: "🍞",
  "Dairy & Eggs": "🥚",
  "Meat & Fish": "🍗",
  Beverages: "🧃",
  "Mobile Phones": "📱",
  "TVs & Audio": "📺",
  "Home Appliances": "🧺",
  Accessories: "🎧",
};
