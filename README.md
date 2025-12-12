# ILOVEPDFPERSONAL

ILOVEPDFPERSONAL es una aplicación web completa para trabajar con archivos PDF. Proporciona una variedad de herramientas para manipular PDFs de manera eficiente y segura.

## Características

- **Unir PDFs**: Combina múltiples archivos PDF en uno solo
- **Dividir PDFs**: Extrae páginas específicas de un PDF
- **Comprimir PDFs**: Reduce el tamaño de los archivos PDF
- **Rotar PDFs**: Gira páginas en diferentes ángulos
- **Proteger PDFs**: Agrega contraseñas de apertura y permisos
- **Desbloquear PDFs**: Elimina la protección de PDFs con contraseña
- **Organizar páginas**: Reordena las páginas de un PDF
- **Convertir PDFs**: Convierte PDFs a Word, PowerPoint, Excel o JPG
- **Convertir a PDF/A**: Convierte PDFs al formato PDF/A para archivado a largo plazo

## Tecnologías utilizadas

- Node.js
- Express.js
- PDF-lib
- Puppeteer
- HTML5, CSS3 y JavaScript moderno
- Multer para manejo de archivos
- Archiver para compresión

## Instalación

1. Clona el repositorio
2. Ejecuta `npm install` para instalar las dependencias
3. Ejecuta `npm start` para iniciar el servidor
4. Accede a la aplicación en `http://localhost:3000`

## Uso

La aplicación tiene una interfaz web intuitiva con navegación entre diferentes herramientas de PDF. Simplemente selecciona la herramienta que necesitas, sube tus archivos PDF y sigue las instrucciones.

## Seguridad

- Validación de tipo de archivo
- Límites de tamaño de archivo
- Limpieza automática de archivos temporales
- CORS y Helmet para seguridad web
