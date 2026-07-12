// Este archivo contiene la lógica del cliente para interactuar con el servidor.

// Variable para almacenar el tipo de lista actual ("peliculas" o "series")
let tipoListaActual = null;
// Variable para almacenar los datos actuales
let datosActuales = [];

// Cuando la página carga, configuramos los event listeners
document.addEventListener("DOMContentLoaded", () => {
    // Botones para mostrar listas
    const btnPeliculas = document.getElementById("btn-peliculas");
    const btnSeries = document.getElementById("btn-series");
    
    // Formularios
    const formPelicula = document.getElementById("form-pelicula");
    const formSerie = document.getElementById("form-serie");
    
    // Event listeners para botones de lista
    btnPeliculas.addEventListener("click", () => cargarLista("peliculas"));
    btnSeries.addEventListener("click", () => cargarLista("series"));
    
    // Event listeners para formularios
    formPelicula.addEventListener("submit", agregarPelicula);
    formSerie.addEventListener("submit", agregarSerie);
    
    // Event listeners para botones de ordenamiento
    const botonesOrden = document.querySelectorAll(".btn-orden");
    botonesOrden.forEach(boton => {
        boton.addEventListener("click", () => ordenarLista(boton.dataset.orden));
    });
});

// Función para cargar y mostrar una lista (películas o series)
async function cargarLista(tipo) {
    tipoListaActual = tipo;
    
    try {
        // Hacemos la petición GET al servidor
        const respuesta = await fetch(`/${tipo}`);
        
        if (!respuesta.ok) {
            throw new Error(`Error al obtener ${tipo}`);
        }
        
        // Convertimos la respuesta a JSON
        datosActuales = await respuesta.json();
        
        // Mostramos las opciones de ordenamiento
        mostrarOpcionesOrden(tipo);
        
        // Mostramos la lista en el DOM
        mostrarLista(datosActuales, tipo);
        
    } catch (error) {
        mostrarMensaje(`Error: ${error.message}`, "error");
    }
}

// Función para mostrar las opciones de ordenamiento según el tipo
function mostrarOpcionesOrden(tipo) {
    const opcionesOrden = document.getElementById("opciones-orden");
    const btnDirector = document.getElementById("btn-orden-director");
    const btnTemporadas = document.getElementById("btn-orden-temporadas");
    
    // Mostramos el contenedor de opciones
    opcionesOrden.style.display = "block";
    
    // Mostramos u ocultamos opciones específicas según el tipo
    if (tipo === "peliculas") {
        btnDirector.style.display = "inline-block";
        btnTemporadas.style.display = "none";
    } else {
        btnDirector.style.display = "none";
        btnTemporadas.style.display = "inline-block";
    }
}

// Función para mostrar la lista en el DOM
function mostrarLista(datos, tipo) {
    const contenedor = document.getElementById("lista-contenedor");
    
    // Si no hay datos, mostramos un mensaje
    if (datos.length === 0) {
        contenedor.innerHTML = `<p class="mensaje-vacio">No hay ${tipo} registradas.</p>`;
        return;
    }
    
    // Creamos el HTML para la lista
    let html = `<h2>${tipo === "peliculas" ? "🎥 Películas" : "📺 Series"}</h2>`;
    html += `<ul class="lista-items">`;
    
    datos.forEach(item => {
        html += `<li class="item-lista">`;
        html += `<div class="item-info">`;
        html += `<strong>${item.nombre}</strong>`;
        
        if (tipo === "peliculas") {
            html += `<span>Director: ${item.director} | Año: ${item.anio}</span>`;
        } else {
            html += `<span>Año: ${item.anio} | Temporadas: ${item.temporadas}</span>`;
        }
        
        html += `</div>`;
        html += `<button class="btn btn-eliminar" onclick="eliminarItem('${tipo}', '${item.nombre}')">Eliminar</button>`;
        html += `</li>`;
    });
    
    html += `</ul>`;
    
    contenedor.innerHTML = html;
}

// Función para ordenar la lista
function ordenarLista(campo) {
    if (datosActuales.length === 0) return;
    
    // Ordenamos los datos según el campo seleccionado
    const datosOrdenados = [...datosActuales].sort((a, b) => {
        if (typeof a[campo] === "string") {
            return a[campo].localeCompare(b[campo]);
        }
        return a[campo] - b[campo];
    });
    
    // Actualizamos los datos actuales y mostramos la lista ordenada
    datosActuales = datosOrdenados;
    mostrarLista(datosOrdenados, tipoListaActual);
}

// Función para agregar una nueva película
async function agregarPelicula(event) {
    event.preventDefault(); // Evitamos que el formulario recargue la página
    
    // Obtenemos los valores del formulario
    const nombre = document.getElementById("nombre-pelicula").value.trim();
    const director = document.getElementById("director-pelicula").value.trim();
    const anio = document.getElementById("anio-pelicula").value.trim();
    
    // Validación básica
    if (!nombre || !director || !anio) {
        mostrarMensaje("Por favor, completa todos los campos.", "error");
        return;
    }
    
    try {
        // Hacemos la petición POST al servidor
        const respuesta = await fetch("/peliculas", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ nombre, director, anio: parseInt(anio) })
        });
        
        if (!respuesta.ok) {
            const error = await respuesta.json();
            throw new Error(error.error || "Error al agregar película");
        }
        
        // Mostramos mensaje de éxito
        mostrarMensaje("Película agregada correctamente", "exito");
        
        // Limpiamos el formulario
        document.getElementById("form-pelicula").reset();
        
        // Si estamos viendo la lista de películas, la recargamos
        if (tipoListaActual === "peliculas") {
            await cargarLista("peliculas");
        }
        
    } catch (error) {
        mostrarMensaje(`Error: ${error.message}`, "error");
    }
}

// Función para agregar una nueva serie
async function agregarSerie(event) {
    event.preventDefault(); // Evitamos que el formulario recargue la página
    
    // Obtenemos los valores del formulario
    const nombre = document.getElementById("nombre-serie").value.trim();
    const anio = document.getElementById("anio-serie").value.trim();
    const temporadas = document.getElementById("temporadas-serie").value.trim();
    
    // Validación básica
    if (!nombre || !anio || !temporadas) {
        mostrarMensaje("Por favor, completa todos los campos.", "error");
        return;
    }
    
    try {
        // Hacemos la petición POST al servidor
        const respuesta = await fetch("/series", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ nombre, anio: parseInt(anio), temporadas: parseInt(temporadas) })
        });
        
        if (!respuesta.ok) {
            const error = await respuesta.json();
            throw new Error(error.error || "Error al agregar serie");
        }
        
        // Mostramos mensaje de éxito
        mostrarMensaje("Serie agregada correctamente", "exito");
        
        // Limpiamos el formulario
        document.getElementById("form-serie").reset();
        
        // Si estamos viendo la lista de series, la recargamos
        if (tipoListaActual === "series") {
            await cargarLista("series");
        }
        
    } catch (error) {
        mostrarMensaje(`Error: ${error.message}`, "error");
    }
}

// Función para eliminar un elemento (película o serie)
async function eliminarItem(tipo, nombre) {
    // Pedimos confirmación antes de eliminar
    if (!confirm(`¿Estás seguro de que quieres eliminar "${nombre}"?`)) {
        return;
    }
    
    try {
        // Hacemos la petición DELETE al servidor
        const respuesta = await fetch(`/${tipo}/${encodeURIComponent(nombre)}`, {
            method: "DELETE"
        });
        
        if (!respuesta.ok) {
            const error = await respuesta.json();
            throw new Error(error.error || "Error al eliminar");
        }
        
        // Mostramos mensaje de éxito
        mostrarMensaje(`${tipo === "peliculas" ? "Película" : "Serie"} eliminada correctamente`, "exito");
        
        // Recargamos la lista
        await cargarLista(tipo);
        
    } catch (error) {
        mostrarMensaje(`Error: ${error.message}`, "error");
    }
}

// Función para mostrar mensajes al usuario
function mostrarMensaje(texto, tipo) {
    const contenedor = document.getElementById("mensaje-estado");
    contenedor.textContent = texto;
    contenedor.className = `mensaje-estado ${tipo}`;
    contenedor.style.display = "block";
    
    // Ocultamos el mensaje después de 3 segundos
    setTimeout(() => {
        contenedor.style.display = "none";
    }, 3000);
}
