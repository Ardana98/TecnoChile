// store.js

import { StoreManager, Product, CartItem, Cart } from './classes.js';

const store = new StoreManager();
let filteredProducts = [];
let isEditing = false;

// Función para renderizar el carrito en el offcanvas
function renderCart() {
    const cartItemsList = document.getElementById('cartItemsList');
    const cartSummaryDetails = document.getElementById('cartSummaryDetails');
    const emptyCartMessage = document.getElementById('emptyCartMessage');
    const clearCartButton = document.getElementById('clearCartButton');
    const confirmPurchaseButton = document.getElementById('confirmPurchaseButton');

    if (!cartItemsList) return;

    cartItemsList.innerHTML = '';
    
    if (store.cart.items.length === 0) {
        if (cartSummaryDetails) cartSummaryDetails.style.display = 'none';
        if (emptyCartMessage) emptyCartMessage.style.display = 'block';
        if (clearCartButton) clearCartButton.style.display = 'none';
        if (confirmPurchaseButton) confirmPurchaseButton.style.display = 'none';
    } else {
        if (cartSummaryDetails) cartSummaryDetails.style.display = 'block';
        if (emptyCartMessage) emptyCartMessage.style.display = 'none';
        if (clearCartButton) clearCartButton.style.display = 'block';
        if (confirmPurchaseButton) confirmPurchaseButton.style.display = 'block';

        store.cart.items.forEach(item => {
            const itemTotal = item.total;
            const itemDiv = document.createElement('div');
            itemDiv.classList.add('d-flex', 'justify-content-between', 'align-items-center', 'mb-2', 'py-2', 'border-bottom');
            itemDiv.innerHTML = `
                <span>${item.product.name} (${item.quantity} unidades)</span>
                <div class="d-flex align-items-center">
                    <input type="number" class="form-control form-control-sm me-2 cart-item-quantity" data-product-id="${item.product.id}" value="${item.quantity}" min="1" max="${item.product.stock}" style="width: 70px;">
                    <span class="fw-bold me-2">$${Math.round(itemTotal).toLocaleString('es-CL')}</span>
                    <button class="btn btn-sm btn-outline-danger remove-from-cart-btn" data-product-id="${item.product.id}"><i class="bi bi-trash"></i></button>
                </div>
            `;
            cartItemsList.appendChild(itemDiv);
        });

        // Event Listeners para los botones de eliminar y los inputs de cantidad
        document.querySelectorAll('.remove-from-cart-btn').forEach(button => {
            button.addEventListener('click', e => {
                store.cart.removeItem(e.currentTarget.dataset.productId);
                renderCart();
                updateCartBadge();
                if (document.getElementById('productsGrid')) {
                    renderProducts(filteredProducts.length > 0 ? filteredProducts : store.products, 'productsGrid');
                }
            });
        });

        document.querySelectorAll('.cart-item-quantity').forEach(input => {
            input.addEventListener('change', e => {
                const productId = e.currentTarget.dataset.productId;
                const newQuantity = parseInt(e.currentTarget.value);
                if (newQuantity && !isNaN(newQuantity)) {
                    store.cart.updateQuantity(productId, newQuantity);
                    renderCart();
                    updateCartBadge();
                }
            });
        });

        // Resumen del total
        const { subtotal, iva, despatchCharge, total } = store.cart.totalValue;
        cartSummaryDetails.innerHTML = `
            <div class="d-flex justify-content-between"><span>Subtotal Neto:</span><span class="fw-bold">$${Math.round(subtotal).toLocaleString('es-CL')}</span></div>
            <div class="d-flex justify-content-between"><span>IVA (19%):</span><span class="fw-bold">$${Math.round(iva).toLocaleString('es-CL')}</span></div>
            <div class="d-flex justify-content-between"><span>Cargo Despacho:</span><span class="fw-bold">$${Math.round(despatchCharge).toLocaleString('es-CL')}</span></div>
            <hr>
            <div class="d-flex justify-content-between"><h4>Total:</h4><h4 class="fw-bold text-success">$${Math.round(total).toLocaleString('es-CL')}</h4></div>
        `;
    }
    updateCartBadge();
}

// Actualizar el contador del carrito en el navbar
function updateCartBadge() {
    const cartItemsCountBadge = document.getElementById('cartItemsCountBadge');
    if (cartItemsCountBadge) {
        const totalItemsInCart = store.cart.totalItems;
        cartItemsCountBadge.textContent = totalItemsInCart;
        cartItemsCountBadge.style.display = totalItemsInCart > 0 ? 'inline-block' : 'none';
    }
}

// Renderizar los productos en la cuadrícula
function renderProducts(productsToRender, containerId) {
    const productsGrid = document.getElementById(containerId);
    if (!productsGrid) return;
    productsGrid.innerHTML = '';
    productsToRender.forEach(product => {
        const stockMessage = renderStockMessage(product.stock);
        const isOutOfStock = product.stock === 0;
        const buttonHtml = isOutOfStock ? 
            `<button class="btn btn-secondary w-100 mt-auto" disabled>Agotado</button>` :
            `<button class="btn btn-primary w-100 mt-auto add-to-cart-btn" data-product-id="${product.id}">Agregar al Carrito</button>`;

        const colDiv = document.createElement('div');
        colDiv.classList.add('col');
        colDiv.setAttribute('data-category', product.category);
        colDiv.setAttribute('data-product-id', product.id);
        colDiv.innerHTML = `
            <div class="card h-100 shadow-sm">
                <img src="${product.imageSrc}" class="card-img-top mx-auto mt-3" alt="${product.name}" style="max-width: 200px; height: 180px; object-fit: contain;">
                <div class="card-body d-flex flex-column">
                    <h5 class="card-title text-center">${product.name}</h5>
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
    attachAddToCartEventListeners();
}

// Generar el mensaje de stock
function renderStockMessage(stock) {
    if (stock === 0) {
        return '<span class="badge bg-danger">AGOTADO</span>';
    } else if (stock > 0 && stock <= 4) {
        return `<span class="badge bg-warning text-dark">Sólo ${stock} en stock</span>`;
    }
    return '';
}

// Asociar los eventos a los botones de "Agregar al Carrito"
function attachAddToCartEventListeners() {
    document.querySelectorAll('.add-to-cart-btn').forEach(button => {
        button.addEventListener('click', (e) => {
            const productId = e.currentTarget.dataset.productId;
            const product = store.getProductById(productId);
            if (product) {
                const added = store.cart.addItem(product, 1);
                if (added) {
                    renderCart();
                    updateCartBadge();
                    const cartOffcanvas = new bootstrap.Offcanvas(document.getElementById('cartOffcanvas'));
                    cartOffcanvas.show();
                } else {
                    alert('No puedes añadir más productos de este tipo. Ya no hay suficiente stock.');
                }
            }
        });
    });
}

// Lógica de filtrado
function applyFilters() {
    const category = document.querySelector('.filter-button.active')?.dataset.category || 'todos';
    const priceRange = document.getElementById('priceRange')?.value;
    const searchText = document.getElementById('freeTextSearch')?.value.toLowerCase();

    let tempProducts = store.products.slice();

    // Filtro por texto libre
    if (searchText) {
        tempProducts = tempProducts.filter(p => 
            p.name.toLowerCase().includes(searchText) ||
            p.description.toLowerCase().includes(searchText) ||
            p.category.toLowerCase().includes(searchText) ||
            (p.tags && p.tags.some(tag => tag.toLowerCase().includes(searchText)))
        );
    }
    
    // Filtro por categoría
    if (category !== 'todos') {
        tempProducts = tempProducts.filter(p => p.category === category);
    }

    // Filtro por precio
    if (priceRange > 0) {
        const maxPrice = parseFloat(priceRange);
        tempProducts = tempProducts.filter(p => p.price <= maxPrice);
    }

    filteredProducts = tempProducts;
    renderProducts(filteredProducts, 'productsGrid');
}

// Función para inicializar los valores de los filtros
function setupFilters() {
    const priceRangeInput = document.getElementById('priceRange');
    const priceValueDisplay = document.getElementById('priceValue');

    if (priceRangeInput && priceValueDisplay) {
        priceValueDisplay.textContent = `$${parseFloat(priceRangeInput.value).toLocaleString('es-CL')}`;
        priceRangeInput.addEventListener('input', () => {
            priceValueDisplay.textContent = `$${parseFloat(priceRangeInput.value).toLocaleString('es-CL')}`;
            applyFilters();
        });
    }

    // Añadir event listeners a los botones de filtro de categoría
    document.querySelectorAll('.filter-button').forEach(button => {
        button.addEventListener('click', e => {
            document.querySelector('.filter-button.active')?.classList.remove('active');
            e.currentTarget.classList.add('active');
            applyFilters();
        });
    });

    const searchText = document.getElementById('freeTextSearch');
    if (searchText) {
        searchText.addEventListener('input', applyFilters);
    }
}

// Función para renderizar productos destacados en la página de inicio
function renderFeaturedProducts() {
    const featuredProductsContainer = document.getElementById('featuredProductsContainer');
    if (!featuredProductsContainer) return;
    
    const featured = store.products.slice(0, 3);
    renderProducts(featured, 'featuredProductsContainer');
}

// Función para actualizar la visualización del nombre del cliente
function updateClientNameDisplay() {
    const name = localStorage.getItem('clientName');
    const clientNameDisplay = document.getElementById('clientNameDisplay');
    const clientNameDisplayMobile = document.getElementById('clientNameDisplayMobile');
    
    if (name) {
        if (clientNameDisplay) clientNameDisplay.textContent = `¡Hola, ${name}!`;
        if (clientNameDisplayMobile) clientNameDisplayMobile.textContent = `¡Hola, ${name}!`;
    } else {
        if (clientNameDisplay) clientNameDisplay.textContent = '¡Hola!';
        if (clientNameDisplayMobile) clientNameDisplayMobile.textContent = '¡Hola!';
    }
}

// =========================================================================
// INICIO DE LA LÓGICA DE INVENTARIO
// =========================================================================

// Función para renderizar el listado de productos en la página de inventario
function renderInventory() {
    const tableBody = document.getElementById('inventoryTableBody');
    if (!tableBody) return;

    tableBody.innerHTML = '';
    store.products.forEach(product => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${product.id}</td>
            <td>${product.name}</td>
            <td>${product.description}</td>
            <td>$${product.price.toLocaleString('es-CL')}</td>
            <td>${product.category}</td>
            <td>${product.stock}</td>
            <td>
                  <div class="d-flex flex-column gap-2">
            <button class="btn btn-sm btn-warning edit-btn" data-product-id="${product.id}" data-bs-toggle="modal" data-bs-target="#productModal">
                <i class="bi bi-pencil-square"></i> Editar
            </button>
            <button class="btn btn-sm btn-danger delete-btn" data-product-id="${product.id}">
                <i class="bi bi-trash"></i> Eliminar
            </button>
        </div>
            </td>
        `;
        tableBody.appendChild(row);
    });

    // Añadir event listeners a los botones de Editar y Eliminar
    document.querySelectorAll('.edit-btn').forEach(button => {
        button.addEventListener('click', (e) => {
            const productId = e.currentTarget.dataset.productId;
            const productToEdit = store.getProductById(productId);
            if (productToEdit) {
                isEditing = true;
                setupProductModal(productToEdit);
            }
        });
    });

    document.querySelectorAll('.delete-btn').forEach(button => {
        button.addEventListener('click', (e) => {
            const productId = e.currentTarget.dataset.productId;
            deleteProduct(productId);
        });
    });
}

// Función para preparar el modal de creación/edición de productos
function setupProductModal(product = null) {
    const modalTitle = document.getElementById('productModalLabel');
    const productIdInput = document.getElementById('productId');
    const productNameInput = document.getElementById('productName');
    const productPriceInput = document.getElementById('productPrice');
    const productStockInput = document.getElementById('productStock');
    const productCategoryInput = document.getElementById('productCategory');
    const productDescriptionInput = document.getElementById('productDescription');
    const productForm = document.getElementById('productForm');

    if (product) {
        modalTitle.textContent = `Editar Producto: ${product.name}`;
        productIdInput.value = product.id;
        productNameInput.value = product.name;
        productPriceInput.value = product.price;
        productStockInput.value = product.stock;
        productCategoryInput.value = product.category;
        productDescriptionInput.value = product.description;
        isEditing = true;
    } else {
        modalTitle.textContent = 'Agregar Nuevo Producto';
        productIdInput.value = '';
        productForm.reset();
        isEditing = false;
    }
}

// Función para guardar (crear o editar) un producto
function saveProduct(event) {
    event.preventDefault();
    const productId = document.getElementById('productId').value;
    const productName = document.getElementById('productName').value;
    const productPrice = document.getElementById('productPrice').value;
    const productStock = document.getElementById('productStock').value;
    const productCategory = document.getElementById('productCategory').value;
    const productDescription = document.getElementById('productDescription').value;

    if (isEditing) {
        // Actualizar el producto existente
        store.products = store.products.map(p => p.id === productId ? { ...p,
            name: productName,
            price: Number(productPrice),
            stock: Number(productStock),
            category: productCategory,
            description: productDescription,
        } : p);
    } else {
        // Crear un nuevo producto
        const newProduct = new Product(
            'prod-' + productCategory + '-' + Date.now().toString().slice(-4), 
            'code-' + Date.now().toString().slice(-4), 
            productName,
            productDescription,
            Number(productPrice),
            Number(productStock),
            'assets/img/placeholder.jpg', // Imagen por defecto
            productCategory,
            [] // Tags vacíos
        );
        store.products.push(newProduct);
    }
    
    store.saveProducts(); // Guarda los cambios en localStorage
    renderInventory();    // Renderiza la tabla con los datos actualizados
    
    const productModal = bootstrap.Modal.getInstance(document.getElementById('productModal'));
    productModal.hide();
}

// Función para eliminar un producto
function deleteProduct(productId) {
    const productName = store.getProductById(productId)?.name;
    const confirmDelete = confirm(`¿Estás seguro de que deseas eliminar el producto: ${productName}?`);
    
    if (confirmDelete) {
        store.products = store.products.filter(p => p.id !== productId);
        store.saveProducts();
        renderInventory();
        alert('Producto eliminado con éxito.');
    }
}

// =========================================================================
// FIN DE LA LÓGICA DE INVENTARIO
// =========================================================================

// Evento principal de carga del DOM
document.addEventListener('DOMContentLoaded', async () => {
    await store.loadProducts();

    // Lógica para manejar el formulario de nombre de cliente
    updateClientNameDisplay();
    const clientNameForm = document.getElementById('clientNameForm');
    if (clientNameForm) {
        clientNameForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('clientNameInput').value;
            const surname = document.getElementById('clientSurnameInput').value;
            if (name && surname) {
                store.setClientName(name, surname);
                updateClientNameDisplay();
                const clientNameModal = bootstrap.Modal.getInstance(document.getElementById('clientNameModal'));
                clientNameModal.hide();
            }
        });
    }

    // Inicializa la vista del carrito
    updateCartBadge();

    // Eventos para el offcanvas
    const cartOffcanvasElement = document.getElementById('cartOffcanvas');
    if (cartOffcanvasElement) {
        cartOffcanvasElement.addEventListener('show.bs.offcanvas', renderCart);
        
        // Asocia los listeners para los botones de vaciar y confirmar compra
        const clearCartButton = document.getElementById('clearCartButton');
        if(clearCartButton) {
            clearCartButton.addEventListener('click', () => {
                store.cart.clear();
                renderCart();
                updateCartBadge();
                if (document.getElementById('productsGrid')) {
                    renderProducts(store.products, 'productsGrid');
                }
            });
        }
        
        const confirmPurchaseButton = document.getElementById('confirmPurchaseButton');
        if(confirmPurchaseButton) {
            confirmPurchaseButton.addEventListener('click', () => {
                const checkoutModal = new bootstrap.Modal(document.getElementById('checkoutModal'));
                checkoutModal.show();
            });
        }
    }
    
    // Lógica para el catálogo
    if (document.getElementById('productsGrid')) {
        filteredProducts = store.products;
        renderProducts(store.products, 'productsGrid');
        setupFilters();
    }
    
    // Lógica para productos destacados en el index
    if (document.getElementById('featuredProductsContainer')) {
        renderFeaturedProducts();
    }

    // Lógica para la página de inventario
    if (document.getElementById('inventoryTableBody')) {
        renderInventory();
        
        // Asociar el evento de guardar al formulario del modal
        const productForm = document.getElementById('productForm');
        if (productForm) {
            productForm.addEventListener('submit', saveProduct);
        }

        // Asociar el evento para abrir el modal en modo "nuevo producto"
        const addNewProductBtn = document.getElementById('addNewProductBtn');
        if (addNewProductBtn) {
            addNewProductBtn.addEventListener('click', () => setupProductModal(null));
        }
    }
});



// Lógica para el formulario de checkout
const checkoutForm = document.getElementById('checkoutForm');
if (checkoutForm) {
    checkoutForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        event.stopPropagation();
        if (checkoutForm.checkValidity()) {
            const clientEmail = document.getElementById('clientEmail').value;
            const sentEmailDisplay = document.getElementById('sentEmailDisplay');
            if (sentEmailDisplay) {
                sentEmailDisplay.textContent = clientEmail;
            }

            try {
                // Verificación y actualización de stock
                for (const cartItem of store.cart.items) {
                    const product = store.getProductById(cartItem.product.id);
                    if (product) {
                        await store.updateStockAfterPurchase(product.id, cartItem.quantity);
                    }
                }
                
                // Generación de boleta y vaciado de carrito (código existente)
                const { subtotal, iva, despatchCharge, total } = store.cart.totalValue;
                let receipt = `
                *****************************************************
                        BOLETA ELECTRÓNICA - TECNOCHILE
                *****************************************************
Fecha: ${new Date().toLocaleDateString('es-CL')}
Cliente: ${document.getElementById('clientName').value}
Email: ${clientEmail}
-----------------------------------------------------
DETALLE DE LA COMPRA:
`;
                store.cart.items.forEach(item => {
                    receipt += `${item.product.name} x${item.quantity}  -  $${Math.round(item.product.price).toLocaleString('es-CL')}\n`;
                });
                receipt += `
-----------------------------------------------------
Subtotal Neto:         $${Math.round(subtotal).toLocaleString('es-CL')}
IVA (19%):             $${Math.round(iva).toLocaleString('es-CL')}
Cargo Despacho:        $${Math.round(despatchCharge).toLocaleString('es-CL')}
-----------------------------------------------------
TOTAL A PAGAR:         $${Math.round(total).toLocaleString('es-CL')}
*****************************************************
¡Gracias por tu compra!
`;
                console.log(receipt);

                store.cart.clear();
                renderCart();
                updateCartBadge();
                
                if (document.getElementById('productsGrid')) {
                    renderProducts(store.products, 'productsGrid');
                }
                
                const checkoutModal = bootstrap.Modal.getInstance(document.getElementById('checkoutModal'));
                checkoutModal.hide();
                
                const successModal = new bootstrap.Modal(document.getElementById('successSendModal'));
                successModal.show();
                
                // Llamada a la nueva función asíncrona de notificación
                await store.sendEmailNotification(clientEmail);
            } catch (error) {
                // Manejo de errores si la Promise se rechaza (sin stock)
                alert(error);
            }
        }
        checkoutForm.classList.add('was-validated');
    }, false);
}