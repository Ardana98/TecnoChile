// main.js - Refactorizado a ES5

console.log("main.js cargado correctamente!");

// Variables globales de la tienda
var products = [];
var cart = JSON.parse(localStorage.getItem('shoppingCart')) || [];
var IVA_RATE = 0.19;
var DESPATCH_CHARGE_RATE = 0.05;
var DESPATCH_CHARGE_THRESHOLD = 100000;

// --- Funciones para manejar la persistencia de productos en localStorage ---
function saveProducts() {
    localStorage.setItem('products', JSON.stringify(products));
}

// --- Funciones para Renderizar Contenido ---
function renderAllContent() {
    if (document.getElementById('productsGrid')) {
        renderProducts(products);
        setupFilterButtons();
    }
    if (document.getElementById('featuredProductsContainer')) {
        renderFeaturedProducts();
    }
}

function renderProducts(productsToRender) {
    var productsGrid = document.getElementById('productsGrid');
    if (!productsGrid) {
        return;
    }
    productsGrid.innerHTML = '';
    var i;
    for (i = 0; i < productsToRender.length; i++) {
        var product = productsToRender[i];
        var stockMessage = renderStockMessage(product.stock);
        var isOutOfStock = product.stock === 0;
        var buttonHtml = isOutOfStock ? '<button class="btn btn-secondary w-100 mt-auto" disabled>Agotado</button>' :
            '<button class="btn btn-primary w-100 mt-auto add-to-cart-btn" data-product-id="' + product.id + '">Agregar al Carrito</button>';

        var productCardHtml =
            '<div class="col">' +
            '<div class="card h-100 shadow-sm">' +
            '<img src="' + product.imageSrc + '" class="card-img-top img-fluid mx-auto mt-3" alt="' + product.name + '">' +
            '<div class="card-body d-flex flex-column">' +
            '<h5 class="card-title text-center">' + product.name + '</h5>' +
            '<p class="card-text">' + product.description + '</p>' +
            '<div class="d-flex justify-content-between align-items-center mt-auto">' +
            '<h6>$' + product.price.toLocaleString('es-CL') + '</h6>' +
            '<div class="stock-info">' + stockMessage + '</div>' +
            '</div>' +
            '<div class="mt-3">' +
            buttonHtml +
            '</div>' +
            '</div>' +
            '</div>' +
            '</div>';
        productsGrid.innerHTML += productCardHtml;
    }
    setupAddToCartButtons();
}

function renderFeaturedProducts() {
    var featuredProductsContainer = document.getElementById('featuredProductsContainer');
    if (!featuredProductsContainer) {
        return;
    }
    featuredProductsContainer.innerHTML = '';
    var featured = [];
    var i;
    var sortedProducts = products.slice(0);
    sortedProducts.sort(function(a, b) {
        return b.stock - a.stock;
    });
    featured = sortedProducts.slice(0, 3);
    
    for (i = 0; i < featured.length; i++) {
        var product = featured[i];
        var stockMessage = renderStockMessage(product.stock);
        var isOutOfStock = product.stock === 0;
        var buttonHtml = isOutOfStock ? '<button class="btn btn-secondary w-100 mt-auto" disabled>Agotado</button>' :
            '<button class="btn btn-primary w-100 mt-auto add-to-cart-btn" data-product-id="' + product.id + '">Agregar al Carrito</button>';

        var productCardHtml =
            '<div class="col">' +
            '<div class="card h-100 shadow-sm">' +
            '<img src="' + product.imageSrc + '" class="card-img-top img-fluid mx-auto mt-3" alt="' + product.name + '">' +
            '<div class="card-body d-flex flex-column">' +
            '<h5 class="card-title text-center">' + product.name + '</h5>' +
            '<p class="card-text">' + product.description + '</p>' +
            '<div class="d-flex justify-content-between align-items-center mt-auto">' +
            '<h6>$' + product.price.toLocaleString('es-CL') + '</h6>' +
            '<div class="stock-info">' + stockMessage + '</div>' +
            '</div>' +
            '<div class="mt-3">' +
            buttonHtml +
            '</div>' +
            '</div>' +
            '</div>' +
            '</div>';
        featuredProductsContainer.innerHTML += productCardHtml;
    }
    setupAddToCartButtons();
}

function renderStockMessage(stock) {
    if (stock === 0) {
        return '<span class="badge bg-danger">AGOTADO</span>';
    } else if (stock === 1) {
        return '<span class="badge bg-warning text-dark">Última unidad</span>';
    } else if (stock > 1 && stock <= 4) {
        return '<span class="badge bg-warning text-dark">Sólo ' + stock + ' en stock</span>';
    }
    return '';
}

// --- Funciones de Utilidad ---
function getProductById(id) {
    var i;
    for (i = 0; i < products.length; i++) {
        if (products[i].id === id) {
            return products[i];
        }
    }
    return null;
}

function getCartItemById(id) {
    var i;
    for (i = 0; i < cart.length; i++) {
        if (cart[i].id === id) {
            return cart[i];
        }
    }
    return null;
}

// --- Lógica del Carrito ---
function saveCart() {
    localStorage.setItem('shoppingCart', JSON.stringify(cart));
    updateTotalizerDisplay();
}

function addToCart(productId, quantity) {
    var productToAdd = getProductById(productId);
    if (!productToAdd) {
        return;
    }

    var existingItem = getCartItemById(productId);
    var currentQuantityInCart = existingItem ? existingItem.quantity : 0;
    var totalQuantity = currentQuantityInCart + quantity;

    if (totalQuantity > productToAdd.stock) {
        alert('No puedes añadir ' + quantity + ' unidades de este producto. Solo quedan ' + productToAdd.stock + ' en stock.');
        return;
    }

    if (existingItem) {
        existingItem.quantity = totalQuantity;
    } else {
        cart.push({
            id: productToAdd.id,
            code: productToAdd.code,
            name: productToAdd.name,
            description: productToAdd.description,
            price: productToAdd.price,
            imageSrc: productToAdd.imageSrc,
            category: productToAdd.category,
            stock: productToAdd.stock,
            quantity: quantity
        });
    }
    saveCart();
    var cartOffcanvas = document.getElementById('cartOffcanvas') ? new bootstrap.Offcanvas(document.getElementById('cartOffcanvas')) : null;
    if (cartOffcanvas) {
        cartOffcanvas.show();
    }
}

function removeItemFromCart(productId) {
    var newCart = [];
    for (var i = 0; i < cart.length; i++) {
        if (cart[i].id !== productId) {
            newCart.push(cart[i]);
        }
    }
    cart = newCart;
    saveCart();
    var cartOffcanvas = document.getElementById('cartOffcanvas') ? new bootstrap.Offcanvas(document.getElementById('cartOffcanvas')) : null;
    if (cartOffcanvas) {
        cartOffcanvas.show();
    }
}

function clearCart() {
    cart = [];
    saveCart();
}

function updateCartItemQuantity(productId, newQuantity) {
    var item = getCartItemById(productId);
    if (item) {
        var productInStock = getProductById(productId);
        if (newQuantity > productInStock.stock) {
            alert('No puedes seleccionar más de ' + productInStock.stock + ' unidades de este producto. Se ha ajustado la cantidad.');
            item.quantity = productInStock.stock;
        } else {
            item.quantity = Math.max(1, newQuantity);
        }
        saveCart();
    }
}

function updateTotalizerDisplay() {
    var cartItemsCountBadge = document.getElementById('cartItemsCountBadge');
    if (!cartItemsCountBadge) {
        return;
    }

    cart = JSON.parse(localStorage.getItem('shoppingCart')) || [];
    var totalItemsInCart = 0;
    for (var i = 0; i < cart.length; i++) {
        totalItemsInCart += cart[i].quantity;
    }

    cartItemsCountBadge.textContent = totalItemsInCart;
    cartItemsCountBadge.style.display = totalItemsInCart > 0 ? 'inline-block' : 'none';

    var cartOffcanvasElement = document.getElementById('cartOffcanvas');
    var cartItemsList = document.getElementById('cartItemsList');
    var cartSummaryDetails = document.getElementById('cartSummaryDetails');
    var emptyCartMessage = document.getElementById('emptyCartMessage');
    var clearCartButton = document.getElementById('clearCartButton');
    var confirmPurchaseButton = document.getElementById('confirmPurchaseButton');

    if (cartOffcanvasElement) {
        if (cartItemsList) cartItemsList.innerHTML = '';
        if (cartSummaryDetails) cartSummaryDetails.innerHTML = '';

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

        var subtotal = 0;
        for (i = 0; i < cart.length; i++) {
            var item = cart[i];
            var itemTotal = item.price * item.quantity;
            subtotal += itemTotal;
            var itemDiv = document.createElement('div');
            itemDiv.classList.add('d-flex', 'justify-content-between', 'align-items-center', 'mb-2', 'py-2', 'border-bottom');
            itemDiv.innerHTML = '<span>' + item.name + ' (' + item.code + ' x' + item.quantity + ')</span>' +
                '<div class="d-flex align-items-center">' +
                '<input type="number" class="form-control form-control-sm me-2 cart-item-quantity" data-product-id="' + item.id + '" value="' + item.quantity + '" min="1" style="width: 70px;">' +
                '<span class="fw-bold me-2">$' + Math.round(itemTotal).toLocaleString('es-CL') + '</span>' +
                '<button class="btn btn-sm btn-outline-danger remove-from-cart-btn" data-product-id="' + item.id + '"><i class="bi bi-trash"></i></button>' +
                '</div>';
            cartItemsList.appendChild(itemDiv);
        }

        var iva = subtotal * IVA_RATE;
        var despatchCharge = subtotal < DESPATCH_CHARGE_THRESHOLD ? subtotal * DESPATCH_CHARGE_RATE : 0;
        var total = subtotal + iva + despatchCharge;

        cartSummaryDetails.innerHTML =
            '<div class="d-flex justify-content-between"><span>Subtotal Neto:</span><span class="fw-bold">$' + Math.round(subtotal).toLocaleString('es-CL') + '</span></div>' +
            '<div class="d-flex justify-content-between"><span>IVA (19%):</span><span class="fw-bold">$' + Math.round(iva).toLocaleString('es-CL') + '</span></div>' +
            '<div class="d-flex justify-content-between"><span>Cargo Despacho:</span><span class="fw-bold">$' + Math.round(despatchCharge).toLocaleString('es-CL') + '</span></div>' +
            '<hr>' +
            '<div class="d-flex justify-content-between"><h4>Total:</h4><h4 class="fw-bold text-success">$' + Math.round(total).toLocaleString('es-CL') + '</h4></div>';

        setupCartItemEvents();
    }
}

// --- Funciones para Eventos ---
function setupFilterButtons() {
    var filterButtons = document.querySelectorAll('.filter-button');
    if (!filterButtons) return;
    for (var i = 0; i < filterButtons.length; i++) {
        filterButtons[i].addEventListener('click', function() {
            var category = this.getAttribute('data-category');
            filterProducts(category);
        });
    }
}

function filterProducts(category) {
    var filteredProducts = [];
    var i;
    if (category === 'todos') {
        filteredProducts = products;
    } else {
        for (i = 0; i < products.length; i++) {
            if (products[i].category === category) {
                filteredProducts.push(products[i]);
            }
        }
    }
    renderProducts(filteredProducts);
}

function setupAddToCartButtons() {
    var addToCartBtns = document.querySelectorAll('.add-to-cart-btn');
    for (var i = 0; i < addToCartBtns.length; i++) {
        addToCartBtns[i].addEventListener('click', function() {
            var productId = this.getAttribute('data-product-id');
            addToCart(productId, 1);
        });
    }
}

function setupCartItemEvents() {
    var removeItemBtns = document.querySelectorAll('.remove-from-cart-btn');
    for (var i = 0; i < removeItemBtns.length; i++) {
        removeItemBtns[i].addEventListener('click', function() {
            var productId = this.getAttribute('data-product-id');
            removeItemFromCart(productId);
        });
    }

    var quantityInputs = document.querySelectorAll('.cart-item-quantity');
    for (var i = 0; i < quantityInputs.length; i++) {
        quantityInputs[i].addEventListener('change', function() {
            var productId = this.getAttribute('data-product-id');
            var newQuantity = parseInt(this.value);
            if (newQuantity && !isNaN(newQuantity)) {
                updateCartItemQuantity(productId, newQuantity);
            }
        });
    }
}

// Lógica de Saludo al Cliente
function renderClientGreeting() {
    var storedName = localStorage.getItem('clientName');
    var storedSurname = localStorage.getItem('clientSurname');
    var nameDisplayElements = document.querySelectorAll('#clientNameDisplay, #clientNameDisplayMobile');
    var nameButtonElements = document.querySelectorAll('#clientNameButton, #clientNameButtonMobile');

    var i;
    if (storedName && storedSurname) {
        for (i = 0; i < nameDisplayElements.length; i++) {
            nameDisplayElements[i].textContent = 'Hola, ' + storedName + ' ' + storedSurname + '!';
        }
        for (i = 0; i < nameButtonElements.length; i++) {
            nameButtonElements[i].innerHTML = '<i class="bi bi-pencil-fill"></i>';
        }
    } else {
        for (i = 0; i < nameDisplayElements.length; i++) {
            nameDisplayElements[i].textContent = '¡Hola, cliente!';
        }
        for (i = 0; i < nameButtonElements.length; i++) {
            nameButtonElements[i].innerHTML = '<i class="bi bi-person-circle"></i>';
        }
    }
}

// --- Evento de carga principal ---
document.addEventListener('DOMContentLoaded', function() {

    // Lógica principal de carga de productos (ahora dentro de DOMContentLoaded)
    var storedProducts = localStorage.getItem('products');
    if (storedProducts) {
        products = JSON.parse(storedProducts);
        renderAllContent();
    } else {
        var xhr = new XMLHttpRequest();
        xhr.open('GET', './assets/js/productos.json', true);
        xhr.onload = function() {
            if (xhr.status === 200) {
                products = JSON.parse(xhr.responseText);
                saveProducts();
                renderAllContent();
            } else {
                console.error('Error al cargar productos.json: ' + xhr.status);
            }
        };
        xhr.onerror = function() {
            console.error('Error de red al intentar cargar productos.json');
        };
        xhr.send();
    }

    // Inicializar lógica de bienvenida
    renderClientGreeting();

    // --- Lógica para activar el enlace de navegación actual (Bootstrap Navbar) ---
    var currentPath = window.location.pathname.split('/').pop() || 'index.html';
    var navLinks = document.querySelectorAll('.navbar-nav .nav-link');

    for (var i = 0; i < navLinks.length; i++) {
        var link = navLinks[i];
        link.classList.remove('active');
        link.removeAttribute('aria-current');

        var linkPath = link.getAttribute('href');
        if (linkPath === currentPath) {
            link.classList.add('active');
            link.setAttribute('aria-current', 'page');
        }
    }

    // --- Referencias a elementos del DOM y Event Listeners ---
    var clientNameForm = document.getElementById('clientNameForm');
    var clientNameInput = document.getElementById('clientNameInput');
    var clientSurnameInput = document.getElementById('clientSurnameInput');
    var clientNameModalElement = document.getElementById('clientNameModal');
    var clientNameModal = clientNameModalElement ? new bootstrap.Modal(clientNameModalElement) : null;
    var cartOffcanvasElement = document.getElementById('cartOffcanvas');
    var cartOffcanvas = cartOffcanvasElement ? new bootstrap.Offcanvas(cartOffcanvasElement) : null;
    var clearCartButton = document.getElementById('clearCartButton');
    var confirmPurchaseButton = document.getElementById('confirmPurchaseButton');
    var checkoutModalElement = document.getElementById('checkoutModal');
    var checkoutModal = checkoutModalElement ? new bootstrap.Modal(checkoutModalElement) : null;
    var checkoutForm = document.getElementById('checkoutForm');
    var successSendModalElement = document.getElementById('successSendModal');
    var successSendModal = successSendModalElement ? new bootstrap.Modal(successSendModalElement) : null;
    var sentEmailDisplay = document.getElementById('sentEmailDisplay');

    if (clientNameForm && clientNameModal) {
        clientNameForm.addEventListener('submit', function(event) {
            event.preventDefault();
            var name = clientNameInput.value.trim();
            var surname = clientSurnameInput.value.trim();
            if (name && surname) {
                localStorage.setItem('clientName', name);
                localStorage.setItem('clientSurname', surname);
                renderClientGreeting();
                clientNameModal.hide();
            } else {
                alert('Por favor, ingresa tu nombre y apellido.');
            }
        });
    }

    if (clientNameModalElement) {
        clientNameModalElement.addEventListener('hidden.bs.modal', function() {
            if (clientNameForm) {
                clientNameForm.reset();
            }
        });
    }

    if (clearCartButton) {
        clearCartButton.addEventListener('click', function() {
            clearCart();
        });
    }

    if (confirmPurchaseButton) {
        confirmPurchaseButton.addEventListener('click', function() {
            if (cart.length > 0) {
                if (checkoutModal) {
                    checkoutModal.show();
                    if (cartOffcanvas) {
                        cartOffcanvas.hide();
                    }
                }
            } else {
                alert('Tu carrito está vacío. Agrega productos para confirmar tu compra.');
            }
        });
    }

    if (checkoutForm) {
        checkoutForm.addEventListener('submit', function(event) {
            event.preventDefault();
            event.stopPropagation();
            checkoutForm.classList.add('was-validated');

            if (checkoutForm.checkValidity()) {
                var clientName = document.getElementById('clientName').value;
                var clientEmail = document.getElementById('clientEmail').value;
    
                for (var i = 0; i < cart.length; i++) {
                    var cartItem = cart[i];
                    var productInStock = getProductById(cartItem.id);
                    if (productInStock) {
                        productInStock.stock -= cartItem.quantity;
                        // --- INICIO: Lógica para enviar alerta de stock simulada ---
                        if (productInStock.stock <= 0) {
                            console.log('--- Alerta de Stock ---');
                            console.log('Correo enviado al responsable: ¡El producto ' + productInStock.name + ' (' + productInStock.code + ') ha quedado sin stock!');
                            console.log('------------------------');
                        }
                        // --- FIN: Lógica para enviar alerta de stock simulada ---
                    }
                }
                
                saveProducts();

                var ticketContent = 'Estimado(a) ' + clientName + ', su compra ha sido procesada con éxito.\n\n';
                ticketContent += 'Detalle de la compra:\n';
    
                for (var j = 0; j < cart.length; j++) {
                    var item = cart[j];
                    ticketContent += '- ' + item.name + ' (' + item.quantity + ' unidades)\n';
                }
                
                console.log('--- BOLETA DE COMPRA SIMULADA ---');
                console.log(ticketContent);
                console.log('---------------------------------');

                clearCart();
                updateTotalizerDisplay();
                renderAllContent();

                if (checkoutModal) {
                    checkoutModal.hide();
                }
                if (successSendModal) {
                    var sentEmailDisplay = document.getElementById('sentEmailDisplay');
                    if (sentEmailDisplay) {
                        sentEmailDisplay.textContent = clientEmail;
                    }
                    successSendModal.show();
                }
            }
        });
    }

    updateTotalizerDisplay();

    if (cartOffcanvasElement) {
        cartOffcanvasElement.addEventListener('show.bs.offcanvas', function() {
            updateTotalizerDisplay();
        });
    }
});