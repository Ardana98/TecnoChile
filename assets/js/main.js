console.log("main.js cargado correctamente!");

// Constantes globales de la tienda
const IVA_RATE = 0.19;
const DESPATCH_CHARGE_RATE = 0.05;
const DESPATCH_CHARGE_THRESHOLD = 100000;
let cart = JSON.parse(localStorage.getItem('shoppingCart')) || [];
let products = [];

// Función para guardar el carrito en localStorage
function saveCart() {
    localStorage.setItem('shoppingCart', JSON.stringify(cart));
    updateTotalizerDisplay();
}

// Función para agregar productos al carrito
function addToCart(productId, quantity) {
    const productToAdd = products.find(p => p.id === productId);
    if (!productToAdd) {
        console.error('Error: Producto no encontrado. No se puede añadir al carrito.');
        return;
    }

    const existingItem = cart.find(item => item.id === productId);
    const currentQuantityInCart = existingItem ? existingItem.quantity : 0;
    const totalQuantity = currentQuantityInCart + quantity;

    if (totalQuantity > productToAdd.stock) {
        alert(`No puedes añadir más productos de este tipo. Solo quedan ${productToAdd.stock} en stock.`);
        return;
    }

    if (existingItem) {
        existingItem.quantity = totalQuantity;
    } else {
        cart.push({ ...productToAdd, quantity });
    }
    saveCart();
    const cartOffcanvas = new bootstrap.Offcanvas(document.getElementById('cartOffcanvas'));
    cartOffcanvas.show();
}

// Función para quitar productos del carrito
function removeItemFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
}

// Función para vaciar el carrito
function clearCart() {
    cart = [];
    saveCart();
}

// Función para actualizar la cantidad de un item en el carrito
function updateCartItemQuantity(productId, newQuantity) {
    const item = cart.find(item => item.id === productId);
    if (item) {
        const productInStock = products.find(p => p.id === productId);
        if (newQuantity > productInStock.stock) {
            alert(`No puedes seleccionar más de ${productInStock.stock} unidades de este producto. Se ha ajustado la cantidad.`);
            item.quantity = productInStock.stock;
        } else {
            item.quantity = Math.max(1, newQuantity);
        }
        saveCart();
    }
}

// Función para actualizar el contador y el contenido del offcanvas
function updateTotalizerDisplay() {
    const cartItemsCountBadge = document.getElementById('cartItemsCountBadge');
    if (!cartItemsCountBadge) return;

    cart = JSON.parse(localStorage.getItem('shoppingCart')) || [];
    const totalItemsInCart = cart.reduce((total, item) => total + item.quantity, 0);

    cartItemsCountBadge.textContent = totalItemsInCart;
    cartItemsCountBadge.style.display = totalItemsInCart > 0 ? 'inline-block' : 'none';

    const cartOffcanvasElement = document.getElementById('cartOffcanvas');
    if (cartOffcanvasElement) {
        const cartItemsList = document.getElementById('cartItemsList');
        const cartSummaryDetails = document.getElementById('cartSummaryDetails');
        const emptyCartMessage = document.getElementById('emptyCartMessage');
        const clearCartButton = document.getElementById('clearCartButton');
        const confirmPurchaseButton = document.getElementById('confirmPurchaseButton');

        if (cart.length === 0) {
            if (cartSummaryDetails) cartSummaryDetails.style.display = 'none';
            if (emptyCartMessage) emptyCartMessage.style.display = 'block';
            if (clearCartButton) clearCartButton.style.display = 'none';
            if (confirmPurchaseButton) confirmPurchaseButton.style.display = 'none';
            return;
        }

        if (cartSummaryDetails) cartSummaryDetails.style.display = 'block';
        if (emptyCartMessage) emptyCartMessage.style.display = 'none';
        if (clearCartButton) clearCartButton.style.display = 'block';
        if (confirmPurchaseButton) confirmPurchaseButton.style.display = 'block';

        if (cartItemsList) {
            cartItemsList.innerHTML = '';
            let subtotal = 0;
            cart.forEach(item => {
                const itemTotal = item.price * item.quantity;
                subtotal += itemTotal;
                const itemDiv = document.createElement('div');
                itemDiv.classList.add('d-flex', 'justify-content-between', 'align-items-center', 'mb-2', 'py-2', 'border-bottom');
                itemDiv.innerHTML = `
                    <span>${item.name} (${item.quantity} unidades)</span>
                    <div class="d-flex align-items-center">
                        <input type="number" class="form-control form-control-sm me-2 cart-item-quantity" data-product-id="${item.id}" value="${item.quantity}" min="1" max="${products.find(p => p.id === item.id)?.stock}" style="width: 70px;">
                        <span class="fw-bold me-2">$${Math.round(itemTotal).toLocaleString('es-CL')}</span>
                        <button class="btn btn-sm btn-outline-danger remove-from-cart-btn" data-product-id="${item.id}"><i class="bi bi-trash"></i></button>
                    </div>
                `;
                cartItemsList.appendChild(itemDiv);
                
                const removeButton = itemDiv.querySelector('.remove-from-cart-btn');
                if (removeButton) {
                    removeButton.addEventListener('click', (event) => {
                        const productId = event.currentTarget.dataset.productId;
                        removeItemFromCart(productId);
                    });
                }
            });
        }
        
        // Agregar evento de cambio a los inputs de cantidad
        document.querySelectorAll('.cart-item-quantity').forEach(input => {
            input.addEventListener('change', e => {
                const productId = e.currentTarget.dataset.productId;
                const newQuantity = parseInt(e.currentTarget.value);
                if (newQuantity && !isNaN(newQuantity)) {
                    updateCartItemQuantity(productId, newQuantity);
                }
            });
        });

        if (cartSummaryDetails) {
            const { subtotal, iva, despatchCharge, total } = getCartTotal();
            cartSummaryDetails.innerHTML = `
                <div class="d-flex justify-content-between"><span>Subtotal Neto:</span><span class="fw-bold">$${Math.round(subtotal).toLocaleString('es-CL')}</span></div>
                <div class="d-flex justify-content-between"><span>IVA (19%):</span><span class="fw-bold">$${Math.round(iva).toLocaleString('es-CL')}</span></div>
                <div class="d-flex justify-content-between"><span>Cargo Despacho:</span><span class="fw-bold">$${Math.round(despatchCharge).toLocaleString('es-CL')}</span></div>
                <hr>
                <div class="d-flex justify-content-between"><h4>Total:</h4><h4 class="fw-bold text-success">$${Math.round(total).toLocaleString('es-CL')}</h4></div>
            `;
        }
    }
}

// Función para calcular el total del carrito
function getCartTotal() {
    const subtotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);
    const iva = subtotal * IVA_RATE;
    const despatchCharge = subtotal < DESPATCH_CHARGE_THRESHOLD ? subtotal * DESPATCH_CHARGE_RATE : 0;
    const total = subtotal + iva + despatchCharge;
    return { subtotal, iva, despatchCharge, total };
}

// Función para procesar la compra (se ejecuta en el submit del checkout)
function processPurchase() {
    const checkoutForm = document.getElementById('checkoutForm');
    checkoutForm.classList.add('was-validated');

    if (checkoutForm.checkValidity()) {
        const clientEmail = document.getElementById('clientEmail').value;
        
        cart.forEach(cartItem => {
            const productInStock = products.find(p => p.id === cartItem.id);
            if (productInStock) {
                productInStock.stock -= cartItem.quantity;
                if (productInStock.stock <= 0) {
                    console.log(`--- Alerta de Stock ---`);
                    console.log(`Correo enviado al responsable: ¡El producto ${productInStock.name} ha quedado sin stock!`);
                }
            }
        });
        
        localStorage.setItem('products', JSON.stringify(products)); // Actualiza el stock en localStorage
        clearCart();
        renderProducts(products); // Vuelve a renderizar los productos para mostrar el stock actualizado

        // Cierra el modal de checkout y luego muestra el de éxito
        const checkoutModal = bootstrap.Modal.getInstance(document.getElementById('checkoutModal'));
        if (checkoutModal) checkoutModal.hide();

        const successSendModal = new bootstrap.Modal(document.getElementById('successSendModal'));
        document.getElementById('sentEmailDisplay').textContent = clientEmail;
        successSendModal.show();
    }
}

// Función para renderizar el saludo al cliente
function renderClientGreeting() {
    const clientName = localStorage.getItem('clientName');
    const clientSurname = localStorage.getItem('clientSurname');
    const greetingElement = document.getElementById('clientGreeting');
    const welcomeModal = new bootstrap.Modal(document.getElementById('welcomeModal'));

    if (clientName && clientSurname && greetingElement) {
        greetingElement.textContent = `Hola, ${clientName} ${clientSurname}`;
        const newUrl = window.location.href.split('?')[0];
        window.history.replaceState(null, '', newUrl);
    } else {
        if (window.location.href.includes('?firstVisit=true')) {
            setTimeout(() => welcomeModal.show(), 500);
        }
    }

    const clientNameForm = document.getElementById('clientNameForm');
    if (clientNameForm) {
        clientNameForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('clientNameInput').value;
            const surname = document.getElementById('clientSurnameInput').value;
            if (name && surname) {
                localStorage.setItem('clientName', name);
                localStorage.setItem('clientSurname', surname);
                welcomeModal.hide();
                renderClientGreeting();
            }
        });
    }
}

// Función para renderizar las tarjetas de productos
function renderProducts(productsToRender) {
    const productsGrid = document.getElementById('productsGrid');
    if (!productsGrid) return;
    productsGrid.innerHTML = '';
    productsToRender.forEach(product => {
        const stockMessage = renderStockMessage(product.stock);
        const isOutOfStock = product.stock === 0;
        const buttonHtml = isOutOfStock ? 
            `<button class="btn btn-secondary w-100 mt-auto" disabled>Agotado</button>` :
            `<button class="btn btn-warning mt-auto" data-bs-toggle="modal" data-bs-target="#productDetailModal" data-product-id="${product.id}">Ver Detalle</button>`;

        const colDiv = document.createElement('div');
        colDiv.classList.add('col');
        colDiv.setAttribute('data-category', product.category);
        colDiv.setAttribute('data-product-id', product.id);
        colDiv.innerHTML = `
            <div class="card h-100 text-center shadow-sm">
                <img src="${product.imageSrc}" class="card-img-top mx-auto mt-3" alt="${product.name}" style="max-width: 200px; height: 180px; object-fit: contain;">
                <div class="card-body d-flex flex-column">
                    <h5 class="card-title">${product.name}</h5>
                    <p class="card-text">${product.description}</p>
                    <div class="d-flex justify-content-between align-items-center mt-auto">
                        <h6>$${product.price.toLocaleString('es-CL')}</h6>
                        <div class="stock-info">${stockMessage}</div>
                    </div>
                    <div class="mt-3">
                        ${buttonHtml}
                    </div>
                </div>
            </div>
        `;
        productsGrid.appendChild(colDiv);
    });
    attachModalEventListeners();
}

// Función para generar los mensajes de stock
function renderStockMessage(stock) {
    if (stock === 0) {
        return '<span class="badge bg-danger">AGOTADO</span>';
    } else if (stock === 1) {
        return '<span class="badge bg-warning text-dark">Última unidad</span>';
    } else if (stock > 1 && stock <= 4) {
        return `<span class="badge bg-warning text-dark">Sólo ${stock} en stock</span>`;
    }
    return '';
}

// Función para renderizar los productos destacados en el index
function renderFeaturedProducts() {
    const featuredProductsContainer = document.getElementById('featuredProductsContainer');
    if (!featuredProductsContainer) return;

    // IDs de los productos destacados (ajustado a tu nueva lista)
    const featuredProductIds = ["prod-laptop-007", "prod-smartphone-003", "prod-smartwatch-001"];
    const featured = products.filter(product => featuredProductIds.includes(product.id));

    featuredProductsContainer.innerHTML = featured.map(product => `
        <div class="col-md-4">
            <div class="card h-100 text-center shadow-sm">
                <img src="${product.imageSrc}" class="card-img-top mx-auto mt-3" alt="${product.name}" style="max-width: 200px; height: 180px; object-fit: contain;">
                <div class="card-body d-flex flex-column">
                    <h5 class="card-title">${product.name}</h5>
                    <p class="card-text text-info fw-bold fs-5">$${product.price.toLocaleString('es-CL')}</p>
                    <a href="catalogo.html" class="btn btn-warning mt-auto">Ver Producto</a>
                </div>
            </div>
        </div>
    `).join('');
}

// Función para asociar eventos a los botones de "Ver Detalle"
function attachModalEventListeners() {
    const productDetailModalElement = document.getElementById('productDetailModal');
    if (!productDetailModalElement) return;
    const viewDetailButtons = document.querySelectorAll('.card .btn[data-bs-toggle="modal"]');
    
    viewDetailButtons.forEach(button => {
        button.addEventListener('click', () => {
            const productId = button.dataset.productId;
            const product = products.find(p => p.id === productId);
            if (product) {
                document.querySelector('.product-modal-image').src = product.imageSrc;
                document.querySelector('.product-modal-image').alt = product.name;
                document.querySelector('.product-modal-title').textContent = product.name;
                document.querySelector('.product-modal-price').textContent = `$${product.price.toLocaleString('es-CL')}`;
                document.querySelector('.product-modal-description').textContent = product.description;
                document.querySelector('.product-modal-stock').textContent = `Stock: ${product.stock}`;
                document.querySelector('.product-modal-add-to-cart').dataset.productId = product.id;
            }
        });
    });

    // Evento del botón "Agregar al Carrito" dentro del modal de detalle
    const addToCartButton = document.querySelector('.product-modal-add-to-cart');
    const productQuantityInput = document.querySelector('#productQuantity');
    if (addToCartButton) {
        addToCartButton.addEventListener('click', () => {
            const productId = addToCartButton.dataset.productId;
            const quantity = parseInt(productQuantityInput.value, 10);
            if (productId && quantity > 0) {
                addToCart(productId, quantity);
                const modalInstance = bootstrap.Modal.getInstance(productDetailModalElement);
                if (modalInstance) {
                    modalInstance.hide();
                }
            }
        });
    }
}

// Función para cargar los productos (usando fetch para el JSON)
async function loadProducts() {
    const storedProducts = localStorage.getItem('products');
    if (storedProducts) {
        products = JSON.parse(storedProducts);
    } else {
        try {
            const response = await fetch('./assets/js/productos.json');
            const data = await response.json();
            products = data.map(p => ({ ...p, stock: p.stock || 5 })); // Asigna un stock por defecto si no existe
            localStorage.setItem('products', JSON.stringify(products));
        } catch (error) {
            console.error('Error al cargar productos.json:', error);
        }
    }
}

// Evento principal de carga del DOM
document.addEventListener('DOMContentLoaded', async () => {
    await loadProducts(); // Carga los productos antes de cualquier renderizado
    renderClientGreeting();
    updateTotalizerDisplay();

    // Eventos para el offcanvas y modales
    const cartOffcanvasElement = document.getElementById('cartOffcanvas');
    if (cartOffcanvasElement) {
        cartOffcanvasElement.addEventListener('show.bs.offcanvas', updateTotalizerDisplay);
    }

    const clearCartButton = document.getElementById('clearCartButton');
    if (clearCartButton) {
        clearCartButton.addEventListener('click', clearCart);
    }

    const confirmPurchaseButton = document.getElementById('confirmPurchaseButton');
    if (confirmPurchaseButton) {
        confirmPurchaseButton.addEventListener('click', () => {
            if (cart.length > 0) {
                const checkoutModal = new bootstrap.Modal(document.getElementById('checkoutModal'));
                checkoutModal.show();
                const cartOffcanvas = new bootstrap.Offcanvas(document.getElementById('cartOffcanvas'));
                cartOffcanvas.hide();
            } else {
                alert('Tu carrito está vacío. Agrega productos para confirmar tu compra.');
            }
        });
    }

    const checkoutForm = document.getElementById('checkoutForm');
    if (checkoutForm) {
        checkoutForm.addEventListener('submit', e => {
            e.preventDefault();
            processPurchase();
        });
    }

    // Lógica para el catálogo (solo si el elemento existe)
    const productsGrid = document.getElementById('productsGrid');
    if (productsGrid) {
        renderProducts(products);
        const filterButtons = document.querySelectorAll('.filter-button');
        filterButtons.forEach(button => {
            button.addEventListener('click', () => {
                filterButtons.forEach(btn => {
                    btn.classList.remove('active', 'btn-info');
                    btn.classList.add('btn-outline-info');
                });
                button.classList.add('active', 'btn-info');
                button.classList.remove('btn-outline-info');

                const category = button.dataset.category;
                const filteredProducts = category === 'todos' ? products : products.filter(p => p.category === category);
                renderProducts(filteredProducts);
            });
        });
    }

    // Lógica para el index (productos destacados)
    const featuredProductsContainer = document.getElementById('featuredProductsContainer');
    if (featuredProductsContainer) {
        renderFeaturedProducts();
    }
});