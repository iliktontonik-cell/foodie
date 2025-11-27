// Swiper Initialization
var swiper = new Swiper(".mySwiper", {
  loop: true,
  navigation: {
    nextEl: "#next",
    prevEl: "#prev",
  },
});

// DOM Elements
const cartIcon = document.querySelector('.cart-icon');
const cartTab = document.querySelector('.cart-tab');
const closeBtn = document.querySelector('.close-btn');
const cartList = document.querySelector('.cart-list');
const cartTotal = document.querySelector('.cart-total');
const cartValue = document.querySelector('.cart-value');
const cardList = document.querySelector('.card-list');

// FIXED: corrected class name
const hamburger = document.querySelector('.hamburger'); 
const mobileMenu = document.querySelector('.mobile-menu'); 
const bars = document.querySelector('.fa-bars');
// Cart Toggle
cartIcon.addEventListener('click', () => {
  cartTab.classList.add('cart-tab-active');
});

closeBtn.addEventListener('click', () => {
  cartTab.classList.remove('cart-tab-active');
});

closeBtn.addEventListener('click', () => {
  bars.classList.remove('.fa-xmark');
}); 

// Mobile Menu Toggle
hamburger.addEventListener('click', () => {
  mobileMenu.classList.toggle('mobile-menu-active');
});

// Data storage
let productList = [];
let cartProduct = [];

// Update cart totals
const updateTotals = () => {
  let totalPrice = 0;
  let totalQuantity = 0;

  document.querySelectorAll('.item').forEach(item => {
    const quantity = parseInt(item.querySelector('.quantity-value').textContent);
    const price = parseFloat(
      item.querySelector('.item-total').textContent.replace('₱', '')
    );

    totalPrice += price;
    totalQuantity += quantity;
  });

  cartTotal.textContent = `₱${totalPrice.toFixed(2)}`;
  cartValue.textContent = totalQuantity;
};

// Display product cards
const showCards = () => {
  productList.forEach(product => {
    const orderCard = document.createElement('div');
    orderCard.classList.add('order-card');

    orderCard.innerHTML = `
      <div class="card-image">
        <img src="${product.image}">
      </div>
      <h4>${product.name}</h4>
      <h4 class="price">${product.price}</h4>
      <a href="#" class="btn card-btn">Add to cart</a>
    `;

    cardList.appendChild(orderCard);

    const cardBtn = orderCard.querySelector('.card-btn');
    cardBtn.addEventListener('click', (e) => {
      e.preventDefault();
      addToCart(product);
    });
  });
};

// Add item to cart
const addToCart = (product) => {
  const existingProduct = cartProduct.find(item => item.id === product.id);

  if (existingProduct) {
    alert('Food is already in your cart!');
    return;
  }

  cartProduct.push(product);

  let quantity = 1;
  let price = parseFloat(product.price.replace('₱', ''));

  const cartItem = document.createElement('div');
  cartItem.classList.add('item');

  cartItem.innerHTML = `
    <div class="item-image">
      <img src="${product.image}">
    </div>

    <div class="detail">
      <h4>${product.name}</h4>
      <h4 class="item-total">${product.price}</h4>
    </div>

    <div class="flex">
      <a href="#" class="quantity-btn minus">
        <i class="fa-solid fa-minus"></i>
      </a>

      <h4 class="quantity-value">${quantity}</h4>

      <a href="#" class="quantity-btn plus">
        <i class="fa-solid fa-plus"></i>
      </a>
    </div>
  `;

  cartList.appendChild(cartItem);
  updateTotals();

  const plusBtn = cartItem.querySelector('.plus');
  const minusBtn = cartItem.querySelector('.minus');
  const quantityValue = cartItem.querySelector('.quantity-value');
  const itemTotal = cartItem.querySelector('.item-total');

  // Increase quantity
  plusBtn.addEventListener('click', (e) => {
    e.preventDefault();
    quantity++;
    quantityValue.textContent = quantity;
    itemTotal.textContent = `₱${(price * quantity).toFixed(2)}`;
    updateTotals();
  });

  // Decrease quantity
  minusBtn.addEventListener('click', (e) => {
    e.preventDefault();

    if (quantity > 1) {
      quantity--;
      quantityValue.textContent = quantity;
      itemTotal.textContent = `₱${(price * quantity).toFixed(2)}`;
      updateTotals();
    } else {
      cartItem.classList.add('slide-out');

      setTimeout(() => {
        cartItem.remove();
        cartProduct = cartProduct.filter(item => item.id !== product.id);
        updateTotals();
      }, 300);
    }
  });
};

// Initialize App
const initApp = () => {
  fetch('./products.json')
    .then(response => response.json())
    .then(data => {
      productList = data;
      showCards();
    })
    .catch(err => console.log("Fetch error:", err));
};

initApp();

// ===============================
// CHECKOUT + RECEIPT SYSTEM
// ===============================

// Select checkout button
const checkoutBtn = document.querySelector('.btn-container .btn:last-child');

// Create Receipt Modal
const receiptModal = document.createElement('div');
receiptModal.classList.add('receipt-modal');
receiptModal.innerHTML = `
  <div class="receipt-box">
      <h2>ORDER RECEIPT</h2>
      <p><strong>Order No:</strong> <span class="order-number"></span></p>
      <p><strong>Date:</strong> <span class="order-date"></span></p>

      <div class="receipt-items"></div>

      <h3 class="receipt-total"></h3>

      <div class="receipt-actions">
          <button class="btn print-btn">Print Receipt</button>
          <button class="btn close-receipt">Close</button>
      </div>
  </div>
`;
document.body.appendChild(receiptModal);

// Checkout Click
checkoutBtn.addEventListener('click', (e) => {
  e.preventDefault();

  const items = document.querySelectorAll('.item');
  if (items.length === 0) {
    alert("Your cart is empty!");
    return;
  }

  // Generate date & order number
  document.querySelector('.order-number').textContent = Math.floor(100000 + Math.random() * 900000);
  document.querySelector('.order-date').textContent = new Date().toLocaleString();

  // Receipt items container
  const receiptItems = document.querySelector('.receipt-items');
  receiptItems.innerHTML = "";

  let finalTotal = 0;

  // Loop through cart items and add to receipt
  items.forEach(item => {
    const name = item.querySelector('.detail h4').textContent;
    const qty = item.querySelector('.quantity-value').textContent;
    const total = item.querySelector('.item-total').textContent;

    // Add each item to receipt list
    const row = document.createElement('p');
    row.classList.add('receipt-row');
    row.innerHTML = `${name} — Qty: ${qty} — ${total}`;
    receiptItems.appendChild(row);

    finalTotal += parseFloat(total.replace('₱', ''));
  });

  document.querySelector('.receipt-total').textContent = "TOTAL: ₱" + finalTotal.toFixed(2);

  // Show receipt
  receiptModal.classList.add('show-receipt');
});

// Close receipt
document.querySelector('.close-receipt').addEventListener('click', () => {
  receiptModal.classList.remove('show-receipt');
});

// Print receipt
document.querySelector('.print-btn').addEventListener('click', () => {
  window.print();
});

