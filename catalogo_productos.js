// FASE 2. IMPLEMENTACIÓN DE MONGODB - CATÁLOGO DE E-COMMERCE
// -----------------------------------------------------------

// --- SETUP INICIAL: CREACIÓN DE LA BASE DE DATOS Y COLECCIÓN ---
// El comando 'use' crea la base de datos si no existe y cambia a ella.
use EcommerceDB
db.productos.drop(); // Limpia la colección si existe para empezar de cero

// --- 1. INSERCIÓN DE UN CONJUNTO DE DATOS DE PRUEBA (100 DOCUMENTOS) ---
print("--- 1. Insertando 100 documentos de prueba ---");

let productosDePrueba = [];

// Bucle para generar 100 documentos de producto
for (let i = 1; i <= 100; i++) {
    // Lógica para variar categorías y precios de forma controlada
    let categoria;
    if (i % 3 === 0) {
        categoria = "Electrónica";
    } else if (i % 3 === 1) {
        categoria = "Ropa";
    } else {
        categoria = "Libros";
    }

    // Definición de precio base
    let precioBase;
    switch (categoria) {
        case "Electrónica":
            precioBase = 500;
            break;
        case "Ropa":
            precioBase = 30;
            break;
        case "Libros":
        default:
            precioBase = 15;
            break;
    }

    // Cálculo final del precio y stock
    // .toFixed(2) devuelve un string, por eso usamos parseFloat para el objeto final.
    const precioCalculado = (precioBase + i + 5).toFixed(2);
    const stock = Math.floor(Math.random() * 200) + 10; // Stock entre 10 y 210

    productosDePrueba.push({
        nombre: `Producto de Prueba ${i}`,
        categoria: categoria,
        descripcion: `Descripción detallada para el producto ${i} en la categoría ${categoria}.`,
        precio: parseFloat(precioCalculado), // Se guarda como número
        stock: stock,
        // Campos anidados para la estructura NoSQL
        especificaciones: {
            peso: `${Math.floor(Math.random() * 5) + 0.5} kg`,
            dimensiones: "Variable"
        },
        valoraciones: [], // Inicialmente vacío
        etiquetas: ["prueba", categoria.toLowerCase(), i % 10 === 0 ? "oferta" : "regular"],
        fechaCreacion: new Date()
    });
}

// Insertar todos los documentos en una sola operación para mayor eficiencia
db.productos.insertMany(productosDePrueba);

print(`Se insertaron ${productosDePrueba.length} documentos en la colección 'productos'.`);

// --- 2. ACTUALIZACIÓN DE DATOS (AÑADIR VALORACIONES) ---

// Añadir algunas valoraciones a productos específicos para tener datos anidados
db.productos.updateOne(
    { nombre: "Producto de Prueba 1" },
    {
        $push: {
            valoraciones: { usuario: "userA", puntaje: 5, comentario: "¡Excelente producto!", fecha: new Date() }
        }
    }
);

db.productos.updateMany(
    { categoria: "Ropa" },
    {
        $push: {
            valoraciones: { usuario: "userB", puntaje: 4, comentario: "Buena calidad.", fecha: new Date() }
        }
    }
);

print("Se han añadido algunas valoraciones de prueba.");

// --- 3. EJEMPLOS DE CONSULTAS (PARA EL ANÁLISIS EN POWER BI) ---

print("--- EJEMPLO DE CONSULTA: Productos con más de 100 unidades en stock ---");
db.productos.find({ stock: { $gt: 100 } }).limit(5).pretty();

print("--- EJEMPLO DE AGREGACIÓN: Calcular el precio promedio por categoría ---");
db.productos.aggregate([
    {
        $group: {
            _id: "$categoria",
            precioPromedio: { $avg: "$precio" },
            totalProductos: { $sum: 1 }
        }
    }
]).pretty();

print("Script de carga de datos finalizado.");
