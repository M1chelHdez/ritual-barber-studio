# RITUAL Barber Club 💈

**Sitio web comercial demostrativo para una barbería**, desarrollado con Angular, TypeScript y SCSS. Incluye una interfaz responsive, catálogo de servicios, galería visual y un asistente conversacional basado en reglas para orientar a los visitantes.

## 📌 Descripción

RITUAL Barber Club es un proyecto de portafolio que simula la presencia digital de una barbería moderna, con una identidad visual urbana y una experiencia de navegación enfocada en la presentación de servicios y la atención al cliente.

El proyecto incorpora un asistente virtual frontend que reconoce intenciones, identifica servicios y conserva contexto básico durante la conversación, ofreciendo orientación y acceso a WhatsApp para solicitar una cita.

**Estado:** Versión 2.0.2 — Chatbot conversacional y acceso a WhatsApp.

## ✨ Funcionalidades

### Sitio web

- Diseño moderno y adaptable a dispositivos móviles.
- Navegación sticky con menú responsive.
- Hero principal con carrusel de cuatro imágenes.
- Catálogo de servicios con precios y duración aproximada.
- Galería fotográfica.
- Sección de contacto y ubicación.
- Botones de contacto mediante WhatsApp.
- Animaciones sutiles y soporte para `prefers-reduced-motion`.
- Metadatos básicos y estados de foco para navegación por teclado.

### RITUAL Assistant

Asistente conversacional desarrollado íntegramente en Angular y TypeScript, sin servicios externos ni API de inteligencia artificial.

Entre sus funcionalidades destacan:

- Reconocimiento de intenciones y palabras clave.
- Normalización de texto para reconocer términos con o sin acentos.
- Identificación de servicios individuales y combinados.
- Selección de opciones mediante nombres u ordinales.
- Conservación del contexto básico de la conversación.
- Respuestas sobre precios, duración y horarios.
- Recomendaciones generales de cortes.
- Orientación para solicitar una cita.
- Generación de un enlace de WhatsApp con un mensaje contextual que incluye el servicio seleccionado.
- Respuestas de orientación cuando una consulta está fuera del alcance del negocio.

El asistente no confirma citas, disponibilidad ni existencias. La coordinación de las reservaciones se realiza directamente con el establecimiento mediante WhatsApp.

## 🛠️ Tecnologías utilizadas

| Tecnología | Uso |
|---|---|
| Angular 20 | Framework frontend |
| TypeScript | Lógica y tipado |
| SCSS | Estilos y diseño responsive |
| HTML5 | Estructura de la aplicación |
| Git | Control de versiones |
| GitHub | Repositorio del proyecto |
| Cloudflare Pages | Plataforma prevista para despliegue |

## 📂 Estructura del proyecto

```text
ritual-barber-studio/
├── .github/
├── docs/
├── public/
├── src/
│   └── app/
│       ├── components/
│       │   └── chatbot/
│       │       ├── ritual-chatbot.component.ts
│       │       ├── ritual-chatbot.component.html
│       │       └── ritual-chatbot.component.scss
│       ├── app.component.ts
│       ├── app.component.html
│       └── app.component.scss
├── .env.example
├── .gitignore
├── angular.json
├── package.json
├── package-lock.json
├── tsconfig.json
└── README.md
```

## ⚙️ Requisitos

- Node.js LTS compatible con Angular 20.
- npm.
- Git (para clonar y administrar el repositorio).

## 🚀 Instalación y ejecución local

1. Clonar el repositorio:

```bash
git clone https://github.com/M1chelHdez/ritual-barber-studio.git
```

2. Entrar al directorio:

```bash
cd ritual-barber-studio
```

3. Instalar dependencias:

```bash
npm install
```

4. Iniciar el servidor de desarrollo:

```bash
npm start
```

5. Abrir en el navegador:

```text
http://localhost:4200
```

## 🏗️ Compilación para producción

Ejecutar:

```bash
npm run build
```

Los archivos generados se encuentran en:

```text
dist/ritual-barber-studio/browser
```

## 📲 Configuración de WhatsApp

El proyecto permite configurar el número de WhatsApp en dos ubicaciones:

**Contacto general del sitio**

Archivo:

`src/app/app.component.ts`

**Asistente conversacional**

Archivo:

`src/app/components/chatbot/ritual-chatbot.component.ts`

Configurar `whatsappNumber` utilizando un número autorizado en formato internacional, únicamente con dígitos y sin espacios, guiones ni el símbolo `+`.

Para México, normalmente se utiliza el prefijo `52` seguido del número de 10 dígitos.

Mientras el número permanezca vacío, WhatsApp abrirá el mensaje preparado y el visitante tendrá que seleccionar el destinatario.

## 📍 Ubicación y Google Maps

La sección de contacto utiliza una dirección de prueba:

`H3GV+CHX La Haciendita, Veracruz`

El enlace de ubicación utiliza Google Maps Search y la inserción del mapa utiliza una URL de Google Maps. No se requiere una clave de API para esta implementación.

Antes de utilizar el sitio como representación de un negocio real, es necesario sustituir la dirección de prueba y verificar que el mapa señale la ubicación correcta.

## 🧠 Arquitectura del asistente conversacional

RITUAL Assistant utiliza un enfoque basado en reglas (*rule-based chatbot*).

La lógica de reconocimiento de intenciones, procesamiento de mensajes y generación de respuestas se encuentra en:

`src/app/components/chatbot/ritual-chatbot.component.ts`

El asistente funciona del lado del cliente y no requiere:

- Backend.
- Base de datos.
- API de inteligencia artificial.
- Servicios externos de procesamiento de lenguaje.

Esta implementación permite demostrar conceptos de interacción conversacional, reconocimiento de intenciones y manejo básico del contexto utilizando Angular y TypeScript.

## 🔒 Consideraciones del proyecto

Este proyecto es una demostración de portafolio.

- Los precios y horarios son ilustrativos.
- La ubicación configurada es de prueba.
- El número de WhatsApp debe configurarse con un destino autorizado.
- Las imágenes externas son recursos de referencia y deben verificarse sus condiciones de uso.
- No se realizan reservaciones internas ni se consulta disponibilidad en tiempo real.
- No se gestionan inventarios ni pagos.

No se requieren variables de entorno en la versión actual.

## ☁️ Despliegue

El proyecto está preparado para desplegarse mediante Cloudflare Pages conectado al repositorio de GitHub.

Configuración de compilación:

| Parámetro | Valor |
|---|---|
| Framework preset | Angular |
| Build command | `npm run build` |
| Build output directory | `dist/ritual-barber-studio/browser` |
| Production branch | `main` |

La publicación queda pendiente de configurar y verificar.

## 📝 Mejoras futuras

- Incorporar un backend para administrar servicios, precios y horarios.
- Implementar un sistema de reservaciones.
- Integrar persistencia de conversaciones.
- Incorporar un catálogo dinámico de productos.
- Conectar el asistente con servicios externos si el proyecto lo requiere.
- Implementar pruebas automatizadas para los componentes principales.

## 👨‍💻 Autor

Proyecto desarrollado como parte de un portafolio profesional de desarrollo de software.

**Tecnologías principales:** Angular · TypeScript · SCSS

---

*RITUAL Barber Club — Estilo, identidad y experiencia.*