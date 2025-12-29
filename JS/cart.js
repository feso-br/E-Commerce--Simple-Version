document.addEventListener("DOMContentLoaded", () => {
  const cartItemsEl = document.getElementById("cart-items");
  const totalPriceEl = document.getElementById("total");
  const cartTable = document.getElementById("cart-table");
  const cartTotalSection = document.getElementById("cart-total");
  const emptyMessage = document.getElementById("empty-message");
  const badgeEls = document.querySelectorAll(".cart-badge");

  let cartItems = JSON.parse(localStorage.getItem("cartItems")) || [];
  let cartCounter = Number(localStorage.getItem("cartCounter")) || 0;

  // --- Helper Functions ---

  function updateCartState() {
    // 1. Recalculate total counter from the cartItems array
    cartCounter = cartItems.reduce((acc, item) => acc + item.qty, 0);

    // 2. Save state to localStorage
    localStorage.setItem("cartItems", JSON.stringify(cartItems));
    localStorage.setItem("cartCounter", cartCounter);

    // 3. Update all badges on the page
    badgeEls.forEach(b => b.textContent = cartCounter);
  }

  function checkEmptyCart() {
    if (cartItems.length === 0) {
      emptyMessage.style.display = "block";
      cartTable.style.display = "none";
      cartTotalSection.style.display = "none";
    } else {
      emptyMessage.style.display = "none";
      cartTable.style.display = "";
      cartTotalSection.style.display = "block";
    }
  }

  // --- Main Render Function ---

  async function renderCart() {
    // Start by checking the current cart status
    checkEmptyCart(); 

    if (cartItems.length === 0) {
        totalPriceEl.textContent = '0.00';
        return; 
    }

    try {
      const res = await fetch("https://fakestoreapi.com/products");
      const products = await res.json();

      let total = 0;
      cartItemsEl.innerHTML = "";

      cartItems.forEach(item => {
        const product = products.find(p => Number(p.id) === Number(item.id));
        if (!product) return;

        const subtotal = (product.price * item.qty);
        total += subtotal;

        const tr = document.createElement("tr");

        tr.innerHTML = `
          <td><img src="${product.image}" width="100"></td>
          <td>${product.title}</td>
          <td>$${product.price.toFixed(2)}</td>
          <td>
            <div class="qty-group">
              <button class="qty-decrease" data-id="${product.id}">-</button>
              <span class="qty-value">${item.qty}</span>
              <button class="qty-increase" data-id="${product.id}">+</button>
            </div>
          </td>
          <td>$${subtotal.toFixed(2)}</td>
          <td><button class="delete-btn" data-id="${product.id}"><i class="fas fa-trash-alt"></i></button></td>
        `;

        cartItemsEl.appendChild(tr);
      });

      totalPriceEl.textContent = total.toFixed(2);

    } catch (err) {
      console.error(err);
      emptyMessage.textContent = "Failed to load product data.";
      emptyMessage.style.display = "block";
    }
  }

  // --- Event Listener for Controls ---

  document.addEventListener("click", e => {
    // Use closest() to find the relevant button (or null) regardless of whether
    // the button or the icon inside it was clicked.
    const button = e.target.closest('.qty-increase, .qty-decrease, .delete-btn');
    
    if (!button) {
        return; 
    }

    const id = Number(button.dataset.id);

    // Find the item index in the cartItems array
    let itemIndex = cartItems.findIndex(item => item.id === id);
    if (itemIndex === -1) return; 

    if (button.classList.contains("qty-increase")) {
        cartItems[itemIndex].qty += 1;

    } else if (button.classList.contains("qty-decrease")) {
        cartItems[itemIndex].qty -= 1;
        if (cartItems[itemIndex].qty <= 0) {
            cartItems.splice(itemIndex, 1); // Remove item if quantity drops to zero
        }

    } else if (button.classList.contains("delete-btn")) {
        cartItems.splice(itemIndex, 1); // Remove item entirely
    }

    // After modifying the array:
    updateCartState(); 
    renderCart(); // Re-render the cart table to reflect changes
  });

  // Initial calls
  updateCartState(); 
  renderCart();
});