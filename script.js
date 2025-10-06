const appContainer = document.getElementById('app-container');
const cartCountElement = document.getElementById('cart-count');

// --- Helper Functions ---

function getProduct(id) {
    return state.products.find(p => p.id === parseInt(id));
}

function updateCartCount() {
    const totalItems = state.cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCountElement.textContent = totalItems;
}

// --- Page Renderer Functions ---

function renderHome() {
    appContainer.innerHTML = `
        <section class="hero-section animated fadeIn">
            <h1 class="bounce-in">Welcome to The Store</h1>
            <p>Your one-stop shop for high-quality electronics and lifestyle products.</p>
            <a href="#products" class="btn primary-btn pulse">Shop Now</a>
        </section>

        <section class="featured-products">
            <h2 class="slide-up">Featured Items</h2>
            <div class="product-grid">
                ${state.products.slice(0, 2).map(p => `
                    <div class="product-card animated fadeIn delay-1" data-id="${p.id}">
                        <img src="assets/ww.JPG" alt="${p.name}">
                        <h3>${p.name}</h3>
                        <p class="price">$${p.price.toFixed(2)}</p>
                        <a href="#product/${p.id}" class="btn detail-btn">View Details</a>
                    </div>
                `).join('')}
            </div>
        </section>
    `;
    document.title = "Home | E-Commerce SPA";
}

function renderProducts() {
    appContainer.innerHTML = `
        <h1 class="page-title animated fadeInRight">All Products</h1>
        <section class="product-grid">
            ${state.products.map((p, index) => `
                <div class="product-card animated zoomIn delay-${index}" data-id="${p.id}">
                    <img src="assets/hp.JPG" alt="${p.name}">
                    <h3>${p.name}</h3>
                    <p>${p.description}</p>
                    <p class="price">$${p.price.toFixed(2)}</p>
                    <a href="#product/${p.id}" class="btn detail-btn">View Details</a>
                    <button class="btn primary-btn add-to-cart-btn" data-id="${p.id}">Add to Cart</button>
                </div>
            `).join('')}
        </section>
    `;

    document.querySelectorAll('.add-to-cart-btn').forEach(button => {
        button.addEventListener('click', (e) => addToCart(e.target.dataset.id));
    });
    document.title = "Products | E-Commerce SPA";
}


function renderProductDetail(productId) {
    const product = getProduct(productId);
    if (!product) {
        appContainer.innerHTML = `<h1 class="error-404">Product Not Found!</h1>`;
        return;
    }

    appContainer.innerHTML = `
        <section class="product-detail-page animated slideInLeft">
            <div class="image-column">
                <img src="https://via.placeholder.com/400x300?text=${product.name.replace(/ /g, '+')}" alt="${product.name}" class="product-image animated fadeIn delay-2">
            </div>
            <div class="info-column">
                <h1 class="animated fadeInDown">${product.name}</h1>
                <p class="price animated fadeIn delay-1">$${product.price.toFixed(2)}</p>
                <p class="description animated fadeIn delay-1">${product.description}</p>
                <div class="action-bar animated fadeIn delay-2">
                    <input type="number" id="qty-input" value="1" min="1" max="10">
                    <button class="btn primary-btn large-btn" id="add-to-cart-detail" data-id="${product.id}">
                        <i class="fas fa-cart-plus"></i> Add to Cart
                    </button>
                </div>
                <a href="#products" class="back-link animated fadeInUp delay-3">← Back to Shopping</a>
            </div>
        </section>
    `;

    document.getElementById('add-to-cart-detail').addEventListener('click', (e) => {
        const qty = parseInt(document.getElementById('qty-input').value) || 1;
        addToCart(e.target.dataset.id, qty);
    });
    document.title = `${product.name} | E-Commerce SPA`;
}


function renderCart() {
    const cartItemsHTML = state.cart.length > 0
        ? state.cart.map(item => `
            <div class="cart-item animated slideInLeft">
                <img src="https://via.placeholder.com/80x60?text=${item.name.replace(/ /g, '+')}" alt="${item.name}">
                <div class="item-details">
                    <h3>${item.name}</h3>
                    <p>Price: $${item.price.toFixed(2)}</p>
                    <p>Quantity: ${item.quantity}</p>
                </div>
                <button class="btn danger-btn remove-btn" data-id="${item.id}">Remove</button>
            </div>
        `).join('')
        : `<p class="empty-cart-message animated fadeIn">Your cart is empty. <a href="#products">Start shopping!</a></p>`;

    const subtotal = state.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * 0.10;
    const total = subtotal + tax;

    appContainer.innerHTML = `
        <h1 class="page-title animated fadeInDown">Your Shopping Cart</h1>
        <section class="cart-container">
            <div class="cart-list">
                ${cartItemsHTML}
            </div>
            <div class="cart-summary animated fadeInRight">
                <h2>Order Summary</h2>
                <p>Subtotal: <span>$${subtotal.toFixed(2)}</span></p>
                <p>Tax (10%): <span>$${tax.toFixed(2)}</span></p>
                <hr>
                <h3>Total: <span>$${total.toFixed(2)}</span></h3>
                <button class="btn primary-btn large-btn checkout-btn ${state.cart.length === 0 ? 'disabled' : ''}">Proceed to Checkout</button>
            </div>
        </section>
    `;

    document.querySelectorAll('.remove-btn').forEach(button => {
        button.addEventListener('click', (e) => removeFromCart(e.target.dataset.id));
    });
    document.title = "Cart | E-Commerce SPA";
}

// --- Cart Actions ---

function addToCart(productId, quantity = 1) {
    const product = getProduct(productId);
    if (!product) return;

    const existingItem = state.cart.find(item => item.id === product.id);

    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        state.cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            quantity: quantity
        });
    }

    updateCartCount();
    // Simple Toast/Notification animation
    appContainer.insertAdjacentHTML('afterbegin', `<div class="toast-notification animated slideInDown">Added ${product.name} to cart!</div>`);
    setTimeout(() => {
        document.querySelector('.toast-notification').remove();
    }, 2000);
}

function removeFromCart(productId) {
    state.cart = state.cart.filter(item => item.id !== parseInt(productId));
    updateCartCount();
    renderCart(); // Re-render the cart page immediately
}


// --- SPA Routing Logic ---

const routes = {
    '': renderHome,          // Default route for "/"
    'home': renderHome,
    'products': renderProducts,
    'cart': renderCart,
    'product/\\d+': (id) => renderProductDetail(id), // Dynamic route: product/123
};

function router() {
    // Get the part after the hash, e.g., '#product/1' -> 'product/1'
    let hashPath = window.location.hash.slice(1).toLowerCase() || '';
    if (hashPath.startsWith('/')) hashPath = hashPath.slice(1);

    // Dynamic Route Check (e.g., product/1)
    const detailMatch = hashPath.match(/^product\/(\d+)$/);
    if (detailMatch && routes['product/\\d+']) {
        routes['product/\\d+'](detailMatch[1]);
        return;
    }

    // Static Route Check (e.g., home, products, cart)
    if (routes[hashPath]) {
        routes[hashPath]();
    } else {
        // Fallback for non-existent routes
        appContainer.innerHTML = `<h1 class="error-404 animated shake">404 - Page Not Found</h1><p>The page <code>/${hashPath}</code> does not exist.</p>`;
        document.title = "404 Not Found";
    }
}

// Event Listeners for Routing
window.addEventListener('load', () => {
    // Navigate to #home if no hash exists on load
    if (!window.location.hash) {
        window.location.hash = '#home';
    }
    router();
    updateCartCount();
});
window.addEventListener('hashchange', router); // Listen for hash changes