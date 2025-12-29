const slides = document.querySelectorAll('.hero-slide');
const dots = document.querySelectorAll('.dot');
let index = 0;
setInterval(() => {
  slides[index].classList.remove('active');
  dots[index].classList.remove('active');
  index = (index + 1) % slides.length;
  slides[index].classList.add('active');
  dots[index].classList.add('active');
}, 4000);

// Add Products & cart logic
let Containerproducts = document.getElementById("products");
let CartBadge = document.querySelector(".cart-badge");

// ensure cartCounter initialized
let cartCounter = Number(localStorage.getItem("cartCounter")) || 0;
CartBadge.innerHTML = cartCounter;

// cartItems will be an array of objects: [{id:1, qty:2}, ...]
let cartItems = JSON.parse(localStorage.getItem("cartItems")) || [];

function saveCartState(){
  localStorage.setItem("cartItems", JSON.stringify(cartItems));
  localStorage.setItem("cartCounter", cartCounter);
  CartBadge.textContent = cartCounter;
}

async function getProducts(){
  // show loading
  Containerproducts.innerHTML = "<p>Loading...</p>";
  try {
    const res = await fetch("https://fakestoreapi.com/products");
    const products = await res.json();

    Containerproducts.innerHTML = products.map( p =>
  `<div class="product-card">
    <a href="single-product.html?id=${p.id}">
        <img src="${p.image}"> 
    </a>
    <a href="single-product.html?id=${p.id}">
        <h3> ${p.title} </h3>
    </a>
    <p>$ ${p.price} </p>
    <button class="add-btn" data-id="${p.id}">Add Cart</button>
  </div>`
).join("");

  } catch (err) {
    Containerproducts.innerHTML = "<p>Failed to load products</p>";
    console.error(err);
  }
}

document.addEventListener("click" , e=>{
  if(e.target.classList.contains("add-btn"))
  {
    const id = Number(e.target.dataset.id); // make sure number
    // check if exists in cart
    const existing = cartItems.find(item => item.id === id);
    if(existing){
      existing.qty += 1;
    } else {
      cartItems.push({id: id, qty: 1});
    }

    cartCounter += 1;
    saveCartState();

    e.target.textContent = "Added";
    setTimeout(()=> e.target.textContent="Add Cart" , 800);
  }
});

getProducts();
