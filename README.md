# 🏎️ Aventuras sobre ruedas | Web

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-000000?style=for-the-badge&logo=three.js&logoColor=white)

## 📖 Descripción

**Aventuras sobre ruedas** es una experiencia web interactiva que combina el mundo de los vehículos, la personalización en tiempo real y la exploración de escenarios tridimensionales mediante una interfaz moderna, dinámica e inmersiva.

El proyecto busca ofrecer una experiencia diferente a la navegación web tradicional, integrando modelos 3D, animaciones, elementos narrativos y controles interactivos que permiten al usuario explorar, personalizar y protagonizar su propia aventura.

La experiencia se complementa con una aplicación móvil para Android, que incorpora un videojuego de conducción y un sistema de récords personales.

## ✨ Funcionalidades

- **Garaje interactivo:** presentación de vehículos mediante modelos tridimensionales.
- **Colección de vehículos:** exploración de diferentes automóviles y sus características.
- **Experiencia narrativa:** integración de contenido visual, animaciones y transiciones a lo largo de la página.
- **Personalización 3D:** modificación del color de la carrocería, acabado, rines y tintado de las ventanas en tiempo real.
- **Aventura cinematográfica:** recorrido animado por un paisaje montañoso utilizando el vehículo personalizado.
- **Integración móvil:** acceso a la aplicación para Android mediante un código QR y un botón de descarga.

## 🛠️ Tecnologías utilizadas

| Tecnología | Propósito |
| --- | --- |
| React | Desarrollo de interfaces mediante componentes reutilizables. |
| TypeScript | Tipado estático y mantenimiento del código. |
| Vite | Entorno de desarrollo y compilación del proyecto. |
| Tailwind CSS | Diseño, estilos y adaptación responsive. |
| Three.js | Creación y renderizado de entornos tridimensionales. |
| React Three Fiber | Integración declarativa de escenas 3D con React. |
| Motion | Animaciones, transiciones e interacciones visuales. |
| Lucide React | Iconografía de la interfaz. |

## 📂 Estructura del proyecto

- **`src/app/`** — Configuración general y organización de la aplicación.
- **`src/components/layout/`** — Componentes estructurales, encabezado, pie de página y acceso a la aplicación móvil.
- **`src/components/ui/`** — Componentes de interfaz reutilizables.
- **`src/features/garage/`** — Presentación interactiva del garaje.
- **`src/features/collection/`** — Colección y exhibición de vehículos.
- **`src/features/customizer/`** — Sistema de personalización de vehículos en 3D.
- **`src/features/adventure/`** — Escenarios, animaciones y lógica de la aventura cinematográfica.
- **`src/features/narrative/`** — Contenido narrativo de la experiencia.
- **`src/styles/`** — Estilos y configuración visual.
- **`public/`** — Modelos 3D, imágenes y recursos estáticos.
- **`.agents/`** — Skills utilizadas durante el desarrollo asistido por inteligencia artificial.

## 🚀 Clonar y ejecutar el proyecto

### Requisitos

- Node.js
- npm

### Clonar el repositorio

```bash
git clone https://github.com/Juan17-santa/Aventura-sobre-ruedas.git

cd Aventura-sobre-ruedas
```

### Instalar dependencias

```bash
npm install
```

### Iniciar el proyecto

```bash
npm run dev
```

Abre la dirección proporcionada por Vite en el navegador.

## 📱 Aplicación móvil

Aventuras sobre ruedas cuenta con una versión móvil desarrollada con React Native, Expo, TypeScript y Three.js, que amplía la experiencia mediante un garaje interactivo, un taller de personalización y un videojuego 3D con obstáculos, monedas y récords personales.

La aplicación puede descargarse desde la interfaz de la página web mediante el código QR o el botón de descarga para Android.

**Repositorio:** [Aventuras sobre ruedas | Mobile](https://github.com/Juan17-santa/Aventura-sobre-ruedas-Mobile)