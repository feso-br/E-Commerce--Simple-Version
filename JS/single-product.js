document.addEventListener("DOMContentLoaded", () => {
    const productContent = document.getElementById('product-content');
    const cartBadge = document.querySelector(".cart-badge");

    // 1. Get Product ID from URL
    const urlParams = new URLSearchParams(window.location.search);
    const productId = urlParams.get('id');

    // Initialize cart state (copied from main.js/cart.js)
    let cartCounter = Number(localStorage.getItem("cartCounter")) || 0;
    let cartItems = JSON.parse(localStorage.getItem("cartItems")) || [];
    cartBadge.textContent = cartCounter;

    if (!productId) {
        productContent.innerHTML = '<div class="error-message">Error: No product ID specified in the URL.</div>';
        return;
    }

    // Helper function to render star rating
    function renderRating(rate, count) {
        const fullStars = Math.floor(rate);
        const emptyStars = 5 - fullStars;
        let stars = '';

        for (let i = 0; i < fullStars; i++) {
            stars += '<i class="fas fa-star"></i>';
        }
        for (let i = 0; i < emptyStars; i++) {
            stars += '<i class="far fa-star"></i>';
        }
        return `<span class="rating-stars">${stars}</span> (${rate.toFixed(1)} / ${count} reviews)`;
    }
    
    // Helper function to save cart state
    function saveCartState() {
        cartCounter = cartItems.reduce((acc, item) => acc + item.qty, 0);
        localStorage.setItem("cartItems", JSON.stringify(cartItems));
        localStorage.setItem("cartCounter", cartCounter);
        cartBadge.textContent = cartCounter;
    }

    // 2. Fetch and Render Product
    async function fetchProduct(id) {
        try {
            const res = await fetch(`https://fakestoreapi.com/products/${id}`);
            if (!res.ok) {
                throw new Error("Product not found.");
            }
            const product = await res.json();
            document.getElementById('product-page-title').textContent = product.title;

            // 3. Inject product data into the HTML
            productContent.innerHTML = `
                <div class="product-container">
                    <div class="product-image-container">
                        <img src="${product.image}">
                    </div>
                    <div class="product-info">
                        <h1>${product.title}</h1>
                        <p class="product-category">Category: ${product.category}</p>
                        <div class="product-rating">
                            ${renderRating(product.rating.rate, product.rating.count)}
                        </div>
                        <p class="product-price">$${product.price.toFixed(2)}</p>
                        <p class="product-description">${product.description}</p>
                        
                        <div class="product-action-group">
                            <button class="add-to-cart-btn" data-id="${product.id}">Add to Cart</button>
                        </div>
                    </div>
                </div>
            `;
        } catch (error) {
            console.error(error);
            productContent.innerHTML = `<div class="error-message">${error.message}</div>`;
        }
    }

    // 4. Handle Add to Cart Click
    productContent.addEventListener('click', e => {
        const target = e.target;
        if (target.classList.contains("add-to-cart-btn")) {
            const id = Number(target.dataset.id);
            const existing = cartItems.find(item => item.id === id);

            if(existing){
                existing.qty += 1;
            } else {
                cartItems.push({id: id, qty: 1});
            }

            saveCartState();

            // Provide user feedback
            target.textContent = "Added!";
            target.style.background = "#f28b00";
            setTimeout(()=> {
                target.textContent = "Add to Cart";
                target.style.background = "#0d6efd";
            }, 800);
        }
    });

    fetchProduct(productId);
});