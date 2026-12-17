# NEXO · Soporte IT y CRM básico

Prototipo de portfolio con seis incidencias y tres clientes ficticios. Elige un modo.

## Abrir la demo sin instalar nada

Descomprime todo el ZIP. Entra en web y abre index.html con Chrome o Edge. Guarda los cambios en el navegador para esa ruta. Usa únicamente datos de prueba. Si cambias de ruta o borras el almacenamiento puedes perderlos.

## Arrancar el proyecto con servidor en Windows

1. Si solo descargaste Docker Desktop, instálalo y completa el asistente. Abre Docker Desktop con contenedores Linux y espera a que esté en marcha.
2. En la carpeta descomprimida haz doble clic en Iniciar.bat. La primera compilación descarga dependencias y puede tardar varios minutos. No hace falta instalar Maven ni arrancar PostgreSQL por separado.
3. Aparecerá la página de acceso en http://localhost:8080. En Username escribe david y en Password copia el valor de ADMIN_PASS que aparece en la consola después del signo igual. La cuenta consulta usa VIEW_PASS y solo puede leer y exportar.
4. Para parar usa Detener.bat. La base de datos queda en un volumen de Docker. Mantén el archivo .env, que contiene las claves generadas. No lo compartas ni lo subas a GitHub.
5. Si falla, abre PowerShell en esta carpeta y ejecuta docker compose ps y docker compose logs --tail 40 app. Si el puerto 8080 está ocupado, cierra el otro servicio y reintenta. No publiques registros que contengan secretos.

Los dos modos tienen datos independientes. El CSV exporta solo las filas visibles. No sirve para restaurar la base de datos.

## Práctica para entrevista

Abre #106. Asigna el caso a David y selecciona En curso. Guarda y vuelve a abrirlo. Simula que un campo obligatorio del CRM no se corresponde con el formulario. Selecciona Resuelta e intenta guardar sin nota. Documenta la corrección del campo y cómo comprobarías que un contacto ficticio aparece una sola vez. Guarda, filtra por Resueltas y busca Lima. Exporta el CSV y revisa la ficha del cliente. El caso simula Zoho, sin conexión real a su API.

## Código y pruebas

- web/main.tsx contiene la interfaz React y la validación del cierre. Para modificar la demo ejecuta npm ci, npx tsc y npx esbuild main.tsx --bundle --minify --outfile=app.js dentro de web.
- src/main/java/nexo/Nexo.java usa Spring Security, GET y PUT /api/data. PostgreSQL almacena el conjunto en un documento JSONB con un contador de revisión para rechazar escrituras antiguas. Es una simplificación para la demo. Para escalar separaría clientes, incidencias y notas en tablas con claves externas.
- Para reproducir la prueba de interfaz ejecuta python -m pip install playwright, python -m playwright install chromium y python prueba.py en la carpeta principal.
- Prueba manual del servidor. Guarda un cambio con david, reinicia y verifica que persiste. En una ventana privada inicia sesión con consulta y comprueba que no hay botón Guardar. Abre dos pestañas con david y cambia un caso en ambas. La segunda escritura debería pedir recargar.

## Portfolio

Para revisar el código en VS Code usa Archivo > Abrir carpeta y selecciona NEXO. Antes de publicar comprueba que .env y node_modules no se incluyen. Esta versión es para uso local. No incluye inventario, envío de correo, conexión a Zoho ni despliegue público.
