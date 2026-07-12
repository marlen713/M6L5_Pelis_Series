// Importamos Express para crear el servidor y definir rutas.
import express from "express";

// Importamos "fs" para leer y escribir en archivos de forma non-blocking.
import fs from "fs";
import { promisify } from "util";

// Convertimos las funciones de callback de fs a promesas para usar async/await
const readFile = promisify(fs.readFile);
const writeFile = promisify(fs.writeFile);
const appendFile = promisify(fs.appendFile);

// Creamos la aplicacion de Express
const app = express();

// CONFIGURAMOS EL ENTORNO - Definimos el puerto donde escuchará nuestro servidor.
const PORT = 3000;

/* 
     MIDDLEWARES
*/
// Middleware nativo para parsear JSON. Esto permite que Express pueda leer datos enviados en formato JSON desde el body.
app.use(express.json());

// Middleware para servir archivos estáticos (HTML, CSS, JS) desde la carpeta "public"
app.use(express.static("public"));

// Rutas de los archivos de datos
const PELICULAS_PATH = "./data/peliculas.txt";
const SERIES_PATH = "./data/series.txt";

/* 
     FUNCIONES AUXILIARES PARA LEER Y ESCRIBIR ARCHIVOS (NON-BLOCKING)
*/

// Función para leer un archivo de texto y devolver un array de objetos
async function leerArchivo(ruta) {
  try {
    const contenido = await readFile(ruta, "utf-8");
    // Si el archivo está vacío, devolvemos un array vacío
    if (!contenido.trim()) return [];
    
    // Dividimos por saltos de línea y filtramos líneas vacías
    const lineas = contenido.split("\n").filter(linea => linea.trim() !== "");
    return lineas;
  } catch (error) {
    // Si el archivo no existe, lo creamos y devolvemos array vacío
    if (error.code === "ENOENT") {
      await writeFile(ruta, "", "utf-8");
      return [];
    }
    throw error;
  }
}

// Función para guardar un array de líneas en un archivo de texto
async function guardarArchivo(ruta, lineas) {
  const contenido = lineas.join("\n") + "\n";
  await writeFile(ruta, contenido, "utf-8");
}

/* 
     RUTAS GET - Obtener películas o series
*/

// GET /peliculas - Devuelve la lista de películas
app.get("/peliculas", async (req, res) => {
  try {
    const lineas = await leerArchivo(PELICULAS_PATH);
    // Convertimos cada línea en un objeto con propiedades claras
    const peliculas = lineas.map(linea => {
      const [nombre, director, anio] = linea.split(",").map(item => item.trim());
      return { nombre, director, anio: parseInt(anio) };
    });
    res.json(peliculas);
  } catch (error) {
    res.status(500).json({ error: "Error al leer películas" });
  }
});

// GET /series - Devuelve la lista de series
app.get("/series", async (req, res) => {
  try {
    const lineas = await leerArchivo(SERIES_PATH);
    // Convertimos cada línea en un objeto con propiedades claras
    const series = lineas.map(linea => {
      const [nombre, anio, temporadas] = linea.split(",").map(item => item.trim());
      return { nombre, anio: parseInt(anio), temporadas: parseInt(temporadas) };
    });
    res.json(series);
  } catch (error) {
    res.status(500).json({ error: "Error al leer series" });
  }
});

/* 
     RUTAS POST - Agregar nueva película o serie
*/

// POST /peliculas - Agrega una nueva película
app.post("/peliculas", async (req, res) => {
  try {
    const { nombre, director, anio } = req.body;
    
    // Validación básica
    if (!nombre || !director || !anio) {
      return res.status(400).json({ error: "Faltan campos: nombre, director, anio" });
    }
    
    // Formato: Nombre, director, año
    const nuevaLinea = `${nombre}, ${director}, ${anio}`;
    await appendFile(PELICULAS_PATH, nuevaLinea + "\n", "utf-8");
    
    res.status(201).json({ mensaje: "Película agregada correctamente", pelicula: { nombre, director, anio: parseInt(anio) } });
  } catch (error) {
    res.status(500).json({ error: "Error al guardar película" });
  }
});

// POST /series - Agrega una nueva serie
app.post("/series", async (req, res) => {
  try {
    const { nombre, anio, temporadas } = req.body;
    
    // Validación básica
    if (!nombre || !anio || !temporadas) {
      return res.status(400).json({ error: "Faltan campos: nombre, anio, temporadas" });
    }
    
    // Formato: Nombre, año, temporadas
    const nuevaLinea = `${nombre}, ${anio}, ${temporadas}`;
    await appendFile(SERIES_PATH, nuevaLinea + "\n", "utf-8");
    
    res.status(201).json({ mensaje: "Serie agregada correctamente", serie: { nombre, anio: parseInt(anio), temporadas: parseInt(temporadas) } });
  } catch (error) {
    res.status(500).json({ error: "Error al guardar serie" });
  }
});

/* 
     RUTAS DELETE - Eliminar película o serie por nombre
*/

// DELETE /peliculas/:nombre - Elimina una película por nombre
app.delete("/peliculas/:nombre", async (req, res) => {
  try {
    const nombreABuscar = req.params.nombre;
    const lineas = await leerArchivo(PELICULAS_PATH);
    
    // Buscamos la película por nombre (ignorando mayúsculas/minúsculas)
    const lineaIndex = lineas.findIndex(linea => {
      const nombre = linea.split(",")[0].trim().toLowerCase();
      return nombre === nombreABuscar.toLowerCase();
    });
    
    if (lineaIndex === -1) {
      return res.status(404).json({ error: "Película no encontrada" });
    }
    
    // Eliminamos la línea encontrada
    const lineaEliminada = lineas.splice(lineaIndex, 1)[0];
    await guardarArchivo(PELICULAS_PATH, lineas);
    
    res.json({ mensaje: "Película eliminada", pelicula: lineaEliminada });
  } catch (error) {
    res.status(500).json({ error: "Error al eliminar película" });
  }
});

// DELETE /series/:nombre - Elimina una serie por nombre
app.delete("/series/:nombre", async (req, res) => {
  try {
    const nombreABuscar = req.params.nombre;
    const lineas = await leerArchivo(SERIES_PATH);
    
    // Buscamos la serie por nombre (ignorando mayúsculas/minúsculas)
    const lineaIndex = lineas.findIndex(linea => {
      const nombre = linea.split(",")[0].trim().toLowerCase();
      return nombre === nombreABuscar.toLowerCase();
    });
    
    if (lineaIndex === -1) {
      return res.status(404).json({ error: "Serie no encontrada" });
    }
    
    // Eliminamos la línea encontrada
    const lineaEliminada = lineas.splice(lineaIndex, 1)[0];
    await guardarArchivo(SERIES_PATH, lineas);
    
    res.json({ mensaje: "Serie eliminada", serie: lineaEliminada });
  } catch (error) {
    res.status(500).json({ error: "Error al eliminar serie" });
  }
});

/* 
     MIDDLEWARE PARA RECHAZAR OTROS MÉTODOS HTTP
*/
// Este middleware se ejecuta después de todas las rutas definidas.
// Si la petición llega aquí, significa que no coincidió con ninguna ruta o método permitido.
app.use((req, res) => {
  // Verificamos si la ruta existe pero el método no es permitido
  const rutasPermitidas = ["/peliculas", "/series"];
  const metodoPermitido = ["GET", "POST", "DELETE"];
  
  if (rutasPermitidas.some(ruta => req.path.startsWith(ruta)) && !metodoPermitido.includes(req.method)) {
    return res.status(405).json({ error: `Método ${req.method} no permitido. Use GET, POST o DELETE.` });
  }
  
  // Si la ruta no existe
  res.status(404).json({ error: "Ruta no encontrada" });
});

/* 
     INICIAR SERVIDOR
*/
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
  console.log("Archivos de datos:");
  console.log(`- Películas: ${PELICULAS_PATH}`);
  console.log(`- Series: ${SERIES_PATH}`);
});
