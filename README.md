# Catálogo Netflix - Películas y Series

Aplicación web para gestionar un catálogo de películas y series de Netflix. Consta de un servidor backend en Node.js/Express y un frontend que consume una API REST.

## Funcionalidades

- **Listar** películas y series desde archivos de texto
- **Agregar** nuevas películas y series
- **Eliminar** películas y series por nombre
- **Ordenar** las listas por nombre, año, director (películas) o temporadas (series)

## Estructura del proyecto

```
M6L5_Catalogo_PeliSeries/
├── data/
│   ├── peliculas.txt        ← Datos de películas
│   └── series.txt           ← Datos de series
├── public/
│   ├── index.html           ← Página principal
│   ├── css/style.css        ← Estilos
│   └── js/main.js           ← Lógica del cliente
├── requests/
│   └── rutas.rest           ← Ejemplos de peticiones REST
├── index.js                 ← Servidor Express
├── package.json
└── .gitignore
```

## Cómo levantar el proyecto

1. Instalar dependencias:
```bash
npm install
```

2. Iniciar el servidor:
```bash
npm start
```

3. Abrir en el navegador:
```
http://localhost:3000
```

## Endpoints de la API

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | /peliculas | Lista todas las películas |
| GET | /series | Lista todas las series |
| POST | /peliculas | Agrega una nueva película |
| POST | /series | Agrega una nueva serie |
| DELETE | /peliculas/:nombre | Elimina una película por nombre |
| DELETE | /series/:nombre | Elimina una serie por nombre |

### Ejemplo POST (película)

```json
{
  "nombre": "Avatar",
  "director": "James Cameron",
  "anio": 2009
}
```

### Ejemplo POST (serie)

```json
{
  "nombre": "Dark",
  "anio": 2017,
  "temporadas": 3
}
```

## Tecnologías utilizadas

- **Backend:** Node.js, Express 5
- **Frontend:** HTML, CSS, JavaScript vanilla
- **Datos:** Archivos de texto (.txt)
