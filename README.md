# GGP 3D

Catálogo público de impresiones 3D. Las ventas, pagos y envíos se realizan en Wallapop mediante enlace manual; no hay pasarela propia ni sincronización automática.

## Funciones
- Catálogo responsive con foto, nombre, categoría, estado y precio opcional.
- Búsqueda, filtros, ordenación y 8 paletas más modo Sistema.
- Ficha individual enlazable con vídeo opcional y enlace Wallapop.
- Administración por correo y contraseña: alta, edición, borrador/publicación y eliminación.
- Modelo STL, OBJ o GLB privado: visor Three.js con rotación y zoom, solo para administradores.
- Sin productos ficticios ni claves privadas en GitHub.

## Puesta en marcha
1. Crear un proyecto Supabase independiente (comprobar límites gratuitos). No usar ni modificar GGP BD.
2. Ejecutar una sola vez `supabase/schema.sql` en SQL Editor de ese proyecto.
3. En Authentication > Users, crear una cuenta administradora con contraseña propia, confirmarla y desactivar el registro público si no se necesita. Ejecutar la sentencia comentada al final del SQL sustituyendo el UUID por el usuario real. Volver a iniciar sesión tras cambiar los permisos.
4. Editar `config.js` con URL de proyecto y clave publicable (o anon). Nunca usar service_role/secret ni guardar contraseñas en el repo.
5. GitHub > Settings > Pages > Deploy from a branch > main > / (root). Abrir la URL que confirme GitHub Pages. También puede probarse con `python -m http.server 8000` y http://localhost:8000. No abrir index.html mediante file://.
6. Acceder a Administración, añadir foto JPG/PNG/WebP (hasta 15 MB), vídeo MP4/WebM y modelo STL/OBJ/GLB autocontenido (hasta 50 MB cada uno, sujeto a cuota/ajustes de Storage). Marcar Publicar cuando proceda.

## Seguridad
Los buckets web3d-media y web3d-models son privados. RLS permite a visitantes leer fichas publicadas y firmar únicamente medios asociados a ellas. Los modelos y sus rutas viven en una tabla y bucket separados, accesibles solo con la autorización web3d_admin en app_metadata, no user_metadata. La URL firmada del modelo expira en 120 s; el administrador puede guardar el archivo o compartir deliberadamente una URL mientras siga vigente. Una foto/vídeo firmado previamente puede seguir siendo accesible hasta su expiración (10 min). No guardar diseños privados en GitHub. Los permisos JWT cambian al refrescar la sesión; revocar sesiones ante incidentes. Las operaciones de Storage y PostgreSQL no son una transacción conjunta: revisar archivos huérfanos si ocurre un fallo parcial.

## Estado y pruebas
Primera versión de código estático modular con dependencias CDN versionadas. El esquema no se ha aplicado a un proyecto real; no se ha probado autenticación, RLS o visor en navegador. Verificar: crear borrador y comprobar que un visitante no lo ve; publicar y abrir ficha sin sesión; confirmar que anónimo y usuario normal no pueden leer product_models ni firmar archivos de modelos; probar vídeo, alta/edición/borrado y vista móvil. Las acciones de GitHub comprueban sintaxis JS, no sustituyen esas pruebas. Comprobar la licencia comercial de modelos de terceros antes de vender impresiones. 
