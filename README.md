# TecnoChile: Tienda en Línea de Electrónica Reacondicionada

¡Bienvenido al repositorio de TecnoChile! Este proyecto es una plataforma web de comercio electrónico funcional y responsiva, diseñada para la venta de productos electrónicos reacondicionados de calidad.

## Visión General del Proyecto

TecnoChile es una solución digital que promueve la sostenibilidad y la economía circular al ofrecer una alternativa económica para adquirir tecnología de alto rendimiento. Este proyecto fue desarrollado como un entregable de Front-End, demostrando habilidades en el diseño de interfaces de usuario modernas, responsivas y con lógicas de negocio implementadas en JavaScript.

## 🚀 Características Principales (Requerimientos de la Tarea)

Este proyecto cumple con los siguientes requerimientos, haciendo uso de Bootstrap 5 y JavaScript para una experiencia de usuario completa:

**Prototipo Web Responsivo:** La plataforma está construida con Bootstrap 5, asegurando que el diseño se adapte fluidamente a cualquier dispositivo (móvil, tablet y escritorio).

**Componentes de Bootstrap:** Se implementaron componentes clave como Carousel en la página de inicio, Cards para mostrar productos, Modals para el saludo al cliente y el checkout, y un Offcanvas para el carrito de compras.

**Navegación Consistente:** Un Navbar fijo y un Footer con íconos de redes sociales se mantienen en todas las páginas, proporcionando una navegación clara y una estructura uniforme.

**Saludo al Cliente:** La página solicita el nombre y apellido del usuario a través de un modal. Esta información se guarda en el navegador con localStorage y se muestra un saludo personalizado en el encabezado.

**Catálogo de Productos Dinámico:**
- La página de catálogo muestra una lista de productos cargada dinámicamente desde un **archivo Json (`productos.json`)**.
- **Control de Stock Avanzado:** Se muestra el estado del stock de cada producto:
    - Cuando el stock es **cero**, se indica como **"Agotado"** y el botón para agregarlo al carrito se deshabilita.
    - Cuando el stock es **inferior a 4**, se indica la cantidad exacta ("Sólo X en stock").
    - Cuando queda solo **1 producto**, se resalta como **"Última unidad"**.

**Funcionalidad de Carrito de Compras Avanzada:**
- Los productos se pueden añadir al carrito desde el catálogo.
- El carrito de compras, implementado con el componente Offcanvas, muestra una lista de productos, su precio unitario, y permite **cambiar la cantidad o eliminar productos directamente**.
- El estado del carrito se persiste en `localStorage`, para que los productos no se pierdan al recargar la página.
- Un totalizador en el carrito calcula y muestra el subtotal neto, el IVA (19%), un cargo por despacho (5%) que se aplica solo si la compra es menor a $100.000, y el total final.
- La cantidad de productos en el carrito está validada para **no superar el stock disponible**.

**Proceso de Checkout:**
- Al confirmar la compra, se abre un modal de checkout con un formulario que solicita los datos de envío.
- Una vez completado, se simula la generación de una boleta y **el stock de los productos comprados se rebaja automáticamente**.
- Se envía un **correo simulado al responsable**, indicando cuando un producto se queda **sin stock** después de una venta.
- Finalmente, el carrito se vacía.

**Sección "Acerca del Proyecto":** Esta sección se encuentra en `index.html` y explica los objetivos de TecnoChile. La imagen destacada en esta sección incluye un Tooltip de Bootstrap, que se activa al pasar el mouse por encima.

## 📁 Estructura del Proyecto
```
El proyecto está organizado de la siguiente manera:
├── assets/
│   ├── css/
│   │   └── style.css            # Estilos CSS.
│   ├── img/                     # Imágenes y recursos del proyecto.
│   └── js/
│       ├── main.js              # Lógica de JavaScript para el carrito, modals, y saludo.
│       └── productos.json       # Archivo JSON con la información de los productos.
├── catalogo.html                # Página del catálogo de productos.
├── index.html                   # Página de inicio del sitio.
└── README.md                    # Descripción del proyecto.
```

## ⚙️ Aspectos Técnicos

Este proyecto ha sido desarrollado con un enfoque en la legibilidad, la mantenibilidad y las buenas prácticas de desarrollo:

**HTML Semántico:** Se utilizó marcado HTML semántico para estructurar el contenido de manera lógica, mejorando la accesibilidad y el SEO.

**Bootstrap 5.3.7:** Se aprovecha el framework para la estructura y el estilo general del sitio, utilizando su sistema de grid para la responsividad.

**JavaScript (ES5):** La interactividad del sitio, la gestión de datos del carrito, la persistencia en `localStorage`, y la lógica de cálculos y filtros se manejan completamente con JavaScript en su versión ES5.

## 🚀 Cómo Ejecutar el Proyecto

Para ver el proyecto en funcionamiento, simplemente abre los archivos `index.html` o `catalogo.html` en tu navegador web. No se requiere ninguna configuración adicional de servidor.