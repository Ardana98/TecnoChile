# TecnoChile: Tienda en Línea de Electrónica Reacondicionada

¡Bienvenido al repositorio de TecnoChile! Este proyecto es una plataforma web de comercio electrónico funcional y responsiva, diseñada para la venta de productos electrónicos reacondicionados de calidad.

## Visión General del Proyecto

TecnoChile es una solución digital que promueve la sostenibilidad y la economía circular al ofrecer una alternativa económica para adquirir tecnología de alto rendimiento. Este proyecto fue desarrollado como un entregable de Front-End, demostrando habilidades en el diseño de interfaces de usuario modernas, responsivas y con lógicas de negocio implementadas en JavaScript bajo el paradigma de Programación Orientada a Objetos (POO).

## 🚀 Características Principales

Este proyecto cumple con los siguientes requerimientos, haciendo uso de **Bootstrap 5**, **JavaScript ES6** y el almacenamiento local para una experiencia de usuario completa:

* **Prototipo Web Responsivo:** La plataforma está construida con Bootstrap 5, asegurando que el diseño se adapte fluidamente a cualquier dispositivo (móvil, tablet y escritorio).
* **Componentes de Bootstrap:** Se implementaron componentes clave como Carousel, Cards, Modals y Offcanvas.
* **Navegación Consistente:** Un Navbar fijo y un Footer con íconos de redes sociales se mantienen en todas las páginas, proporcionando una navegación clara y una estructura uniforme.
* **Saludo Personalizado:** La página solicita el nombre y apellido del usuario, que se guarda y recupera con `localStorage` para mostrar un saludo personalizado.
* **Catálogo de Productos Dinámico:** Los productos se cargan dinámicamente desde un archivo JSON, mostrando un catálogo completo en `catalogo.html`.

### Funcionalidad Avanzada

* **Carrito de Compras (POO):** El carrito de compras, implementado con el componente Offcanvas, gestiona productos, precios y cantidades. El estado se persiste en `localStorage` y calcula automáticamente el subtotal neto, IVA, y cargo por despacho (condicional).
* **Filtros de Búsqueda:** El catálogo incluye un sistema de filtrado avanzado que permite a los clientes buscar productos por **categoría**, **precio** y **texto libre**. La búsqueda por texto libre incluye coincidencias en el **nombre**, la **descripción**, la **categoría** y las **etiquetas** de cada producto.
* **Proceso de Checkout:** Al confirmar la compra, se simula la generación de una boleta, se actualiza el stock de los productos y se vacía el carrito.
* **Administrador de Inventario (CRUD):**
    * **Listado de Productos:** La página `inventario.html` muestra un listado completo de productos desde `localStorage`, con opciones para **editar** y **eliminar** cada registro.
    * **Creación, Edición y Eliminación:** El sistema permite a un administrador **crear nuevos productos**, **modificar** los datos de productos existentes y **eliminar** productos de forma definitiva.

## ⚡ Programación Asíncrona

Se implementó la programación asíncrona para simular el comportamiento de operaciones de red del mundo real, garantizando que la interfaz de usuario no se congele durante procesos que toman tiempo. Las funcionalidades asíncronas incluyen:

**Carga de Datos Asíncrona:** La lectura del inventario de productos desde productos.json se realiza de forma asíncrona usando fetch() y el patrón async/await.

**Simulación de Operaciones de Servidor:** Las funciones de actualización de stock y notificación por correo simulan la latencia del servidor usando setTimeout(). Esto asegura que las actualizaciones del inventario y los correos de confirmación no sean instantáneos.

**Manejo Asíncrono de Errores:** Al intentar comprar un producto sin stock, el sistema lo detecta de forma asíncrona y muestra un mensaje de error al usuario, evitando que se complete una compra no válida.

## 📁 Estructura del Proyecto

El proyecto está organizado de la siguiente manera:
```
├── assets/
│   ├── css/
│   │   └── style.css              # Estilos CSS.
│   ├── img/                       # Imágenes y recursos del proyecto.
│   └── js/
│       ├── classes.js             # Clases POO para gestionar productos, carrito y tienda.
│       ├── store.js               # Lógica principal, que incluye la gestión del carrito, filtros e inventario.
│       └── productos.json         # Datos de los productos de la tienda.
├── catalogo.html                  # Página del catálogo de productos.
├── index.html                     # Página de inicio del sitio.
├── inventario.html                # Página del administrador de inventario (CRUD).
└── README.md                      # Descripción del proyecto.
```


## ⚙️ Aspectos Técnicos

Este proyecto ha sido desarrollado con un enfoque en la legibilidad, la mantenibilidad y las buenas prácticas de desarrollo:

* **HTML Semántico:** Se utilizó marcado HTML semántico para estructurar el contenido de manera lógica.
* **Bootstrap 5.3.7:** Se aprovecha el framework para la estructura y el estilo general del sitio.
* **JavaScript (ES6):** La lógica completa del sitio se ha refactorizado a ES6, utilizando **módulos** para una mejor organización del código. La persistencia de datos se maneja con `localStorage`.

## 🚀 Cómo Ejecutar el Proyecto

Para ver el proyecto en funcionamiento, simplemente abre los archivos `index.html`, `catalogo.html` o `inventario.html` en tu navegador web. No se requiere ninguna configuración adicional de servidor.