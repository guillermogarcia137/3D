# 3D

Catálogo público de piezas, modelos y creaciones impresas en 3D. Nombre comercial pendiente de decidir.

[**Abrir web**](https://guillermogarcia137.github.io/3d/) · [Administración](https://guillermogarcia137.github.io/3d/#/admin) · [Documentación en Notion](https://app.notion.com/p/42995e370a79803687d9d0e181940990)

## Catálogo

- Fotografías reales, ficha de producto, descripción, precio opcional y características.
- Búsqueda, categorías, ordenación y favoritos locales sin registro.
- Vídeo de impresión opcional y enlace manual a Wallapop, donde se gestionan ventas, pagos y envíos.
- 50 paletas + modo Sistema, incluidas 42 paletas procedentes de PanelVerse, con el desplegable sencillo original. Solo se importan colores, no la interfaz de PanelVerse.
- Tipografía Space Grotesk (Google Fonts) y tema inicial Tokyo Night.
- Diseño responsive para móvil, tableta y escritorio: navegación compacta, catálogo de dos columnas en móvil, fichas y formularios de una columna, controles táctiles de 44 px.
- Favicon del pájaro carpintero aportado por el usuario (PNG transparente de 48 × 48).

## Administración

Acceso desde el pie de página. Dos cuentas autorizadas mediante Supabase Auth y app_metadata.web3d_admin.

| Sección | Funciones |
| --- | --- |
| Productos | Alta, edición, borrador, publicación y eliminación |
| Archivos | Foto JPG/PNG/WebP; vídeo MP4/WebM; modelo privado STL/OBJ/GLB |
| Visor | Rotación y zoom de modelos 3D exclusivos para administradores |
| Desplegables | Añadir categorías, materiales, colores y estados compartidos |
| Comentarios | Buzón privado, lectura, eliminación y respuesta manual por correo |

## Arquitectura

HTML/CSS/JavaScript modular, Three.js y Supabase. Código fuente en este repositorio; copia estática en el repositorio de la web principal, carpeta `3d/`. GitHub Pages y el 404 global normalizan las rutas /3D y /3d a /3d/, conservando parámetros y fragmentos.

PostgreSQL y Storage en el proyecto independiente GGP-3D. Las políticas RLS restringen modelos, borradores y comentarios. Los archivos originales nunca se publican en GitHub. Las fotos y vídeos de fichas publicadas se sirven mediante enlaces firmados; su acceso puede persistir hasta que caduquen. El cliente solo contiene una clave publicable, no secretos. Los favoritos se guardan por navegador y no se sincronizan entre dispositivos.

## Instalación independiente

1. Crear un proyecto Supabase independiente y confirmar cuotas y coste.
2. Aplicar en orden `supabase/schema.sql`, `supabase/categories.sql`, `supabase/feedback.sql`, `supabase/product_options.sql`.
3. Crear y confirmar las cuentas administradoras, asignar el permiso indicado en schema.sql y volver a iniciar sesión.
4. Configurar URL y clave publicable en config.js. Nunca usar claves secretas o service_role.
5. Servir los archivos desde un servidor HTTP estático o GitHub Pages. Para desarrollo local: `python -m http.server 8000`.
6. Ejecutar `npm test` para comprobar sintaxis y realizar pruebas en navegador.

## Estado

- Proyecto de Supabase activo, migraciones aplicadas, dos administradores confirmados.
- Catálogo y archivos de la aplicación publicados en main de la web principal.
- Permisos de lectura anónima de medios publicados verificados en SQL. La foto de prueba existe en Storage; se ha corregido su carga en el frontend con reintento y mensajes de error.
- Sintaxis JS comprobada; pruebas simuladas de selección, persistencia y modo Sistema superadas. El selector funciona independientemente de la conexión a Supabase. Pendiente comprobar despliegue HTTP, carga real de fotografía, formulario de comentarios, visor, acceso de administrador y móvil en navegador.
- No hay notificaciones automáticas por correo, sincronización de favoritos ni integración automática de ventas. Pendiente reforzar antispam, protección de contraseñas filtradas y copias de seguridad.
- Los vídeos/modelos tienen límite inicial de 50 MB y fotos 15 MB, sujetos a la cuota de Storage. Revisar la licencia comercial de modelos de terceros antes de vender.
