// classes.js

/**
 * Clase que representa un producto de la tienda.
 */
export class Product {
    constructor(id, code, name, description, price, stock, imageSrc, category, tags = []) {
        this.id = id;
        this.code = code;
        this.name = name;
        this.description = description;
        this.price = Number(price); 
        this.stock = Number(stock); 
        this.imageSrc = imageSrc;
        this.category = category;
        this.tags = tags;
    }
}

/**
 * Clase que representa un item en el carrito, con su producto y cantidad.
 */
export class CartItem {
    constructor(product, quantity) {
        this.product = product;
        this.quantity = Number(quantity); // Asegurarse de que la cantidad sea un número
    }

    get total() {
        
        return this.product.price * this.quantity;
    }
}

/**
 * Clase que gestiona el carrito de compras.
 */
export class Cart {
    constructor() {
        const storedItems = JSON.parse(localStorage.getItem('shoppingCart')) || [];
        this.items = storedItems.map(item => new CartItem(new Product(
            item.product.id,
            item.product.code,
            item.product.name,
            item.product.description,
            item.product.price, // Se convierte a número en el constructor de Product
            item.product.stock, // Se convierte a número en el constructor de Product
            item.product.imageSrc,
            item.product.category,
            item.product.tags
        ), item.quantity)); // La cantidad se convierte a número en el constructor de CartItem

        this.IVA_RATE = 0.19;
        this.DESPATCH_CHARGE_RATE = 0.05;
        this.DESPATCH_CHARGE_THRESHOLD = 100000;
    }

    save() {
        localStorage.setItem('shoppingCart', JSON.stringify(this.items));
    }

    addItem(product, quantity) {
        const existingItem = this.items.find(item => item.product.id === product.id);
        if (existingItem) {
            if (existingItem.quantity + quantity > product.stock) {
                return false; // No hay suficiente stock
            }
            existingItem.quantity += quantity;
        } else {
            if (quantity > product.stock) {
                return false; // No hay suficiente stock
            }
            this.items.push(new CartItem(product, quantity));
        }
        this.save();
        return true;
    }

    removeItem(productId) {
        this.items = this.items.filter(item => item.product.id !== productId);
        this.save();
    }

    clear() {
        this.items = [];
        this.save();
    }

    updateQuantity(productId, newQuantity) {
        const item = this.items.find(item => item.product.id === productId);
        if (item) {
            item.quantity = Math.min(newQuantity, item.product.stock);
            this.save();
        }
    }

    get totalItems() {
        return this.items.reduce((total, item) => total + item.quantity, 0);
    }

    get totalValue() {
        const subtotal = this.items.reduce((total, item) => total + item.total, 0);
        const iva = subtotal * this.IVA_RATE;
        const despatchCharge = subtotal < this.DESPATCH_CHARGE_THRESHOLD ? subtotal * this.DESPATCH_CHARGE_RATE : 0;
        const total = subtotal + iva + despatchCharge;
        return { subtotal, iva, despatchCharge, total };
    }
}

/**
 * Clase principal que gestiona el estado de la tienda.
 */
export class StoreManager {
    constructor() {
        this.products = [];
        this.cart = new Cart();
        this.clientName = localStorage.getItem('clientName') || '';
    }
     async updateStockAfterPurchase(productId, quantityToBuy) {
        return new Promise((resolve, reject) => {
            const product = this.getProductById(productId);
            if (!product) {
                return reject("Error: Producto no encontrado.");
            }

            // Simula la verificación de stock y la actualización en un servidor
            setTimeout(() => {
                if (product.stock >= quantityToBuy) {
                    product.stock -= quantityToBuy;
                    this.saveProducts(); // Guarda el estado actualizado
                    resolve();
                } else {
                    reject(`Lo sentimos, el producto "${product.name}" no tiene suficiente stock.`);
                }
            }, 1000); // Simula 1 segundo de demora
        });
    }

    async loadProducts() {
        const storedProducts = localStorage.getItem('products');
        if (storedProducts) {
            this.products = JSON.parse(storedProducts).map(p => new Product(p.id, p.code, p.name, p.description, p.price, p.stock, p.imageSrc, p.category, p.tags));
        } else {
            try {
                const response = await fetch('./assets/js/productos.json');
                const data = await response.json();
                this.products = data.map(p => new Product(p.id, p.code, p.name, p.description, p.price, p.stock, p.imageSrc, p.category, p.tags));
                this.saveProducts();
            } catch (error) {
                console.error('Error al cargar productos.json:', error);
            }
        }
    }
      async sendEmailNotification(email) {
        return new Promise((resolve) => {
            console.log(`✉️ Enviando correo de confirmación a: ${email}...`);
            setTimeout(() => {
                console.log(`✅ Correo de confirmación enviado con éxito a ${email}.`);
                resolve();
            }, 1500); // Simula una demora de 1.5 segundos
        });
    }

    saveProducts() {
        localStorage.setItem('products', JSON.stringify(this.products));
    }

    getProductById(productId) {
        return this.products.find(p => p.id === productId);
    }

    setClientName(name, surname) {
        this.clientName = `${name} ${surname}`;
        localStorage.setItem('clientName', this.clientName);
        localStorage.setItem('clientSurname', surname);
    }
    
}