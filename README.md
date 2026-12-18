# NEXO 3.0 · Soporte IT y CRM

Proyecto personal de David Quiñones con asistencia de IA. [Probar la demo](https://nexo-soporte-dq.bubblylyre16.chatgpt.site)
![Panel de NEXO con filtros de prioridad y plazos de resolución](docs/panel.png)

## Recorrido de un caso

Un técnico recibe un aviso de fallo en la VPN. Filtra por prioridad, revisa el equipo en la ficha del cliente y documenta el diagnóstico. Al cerrar la incidencia queda registrada la solución. El panel permite comprobar el cumplimiento del plazo.

![Inventario de equipos y asignaciones de ejemplo](docs/inventario.png)


## Probar en dos minutos

Abre web/index.html en Chrome o Edge o visita la demo. Usa datos ficticios. El modo demo guarda los cambios en el navegador. Restaurar demo elimina esos cambios de Nexo. El panel muestra los totales globales. Pulsa una barra, un estado o el número de vencidas para filtrar la lista. El CSV recoge las filas visibles.

1. Abre Inventario, registra un equipo con código único y asígnalo a Lima Estudio.
2. En Clientes abre Lima Estudio y comprueba el equipo y las incidencias. Guarda tus notas antes de cambiar de ficha.
3. En Incidencias abre el caso #106, asigna técnico, documenta la solución y marca Resuelta. Comprueba el historial y exporta el CSV.
4. Los objetivos de resolución son 4, 12 y 24 horas naturales para prioridad alta, media y baja. Se calculan con el reloj del navegador desde el alta. Cambiar prioridad recalcula el objetivo. Reabrir mantiene la fecha original. Los registros antiguos sin fecha quedan fuera del cálculo. Los ejemplos iniciales usan fechas simuladas.

## Windows con Docker Desktop

Descomprime el ZIP en una carpeta nueva. Para probar con datos independientes conserva el nombre NEXO3. Detén NEXO 2 con su Detener.bat para liberar el puerto 8080. Arranca Docker Desktop y ejecuta Iniciar.bat de NEXO3. La primera compilación requiere internet. Abre http://localhost:8080 y usa david con ADMIN_PASS o consulta con VIEW_PASS. Las claves están en el archivo privado .env de esa carpeta. Detener.bat conserva el volumen.

## Actualización opcional conservando datos de la instalación original NEXO

Mantén la carpeta anterior y su .env. Con la versión 2 en marcha, abre CMD en su carpeta y ejecuta:

    docker compose exec -T db pg_dump -U postgres nexo > "%USERPROFILE%\\nexo-respaldo.sql"

Verifica que se creó el respaldo sin errores y que contiene datos. Guárdalo fuera del repositorio. Ejecuta Detener.bat de la versión 2. Usa una copia recién extraída de NEXO3 que aún no hayas arrancado. Copia a ella el .env original de forma privada. Si el proyecto anterior se llamaba nexo, añade al final de la copia de .env una línea nueva con COMPOSE_PROJECT_NAME=nexo. Así reutilizas el volumen anterior. Ejecuta Iniciar.bat en la nueva carpeta y comprueba las fichas antes de guardar. Evita alternar versiones sobre el mismo volumen, ya que el código antiguo puede perder campos nuevos al editar. No borres volúmenes.

## Desarrollo y límites

React y TypeScript en web/main.tsx. En web ejecuta npm ci, npx tsc y npx esbuild main.tsx --bundle --minify --outfile=app.js para regenerar la demo local. El atributo data-demo de la página pública activa la demo estática. Docker recompila la interfaz para usar el servidor Java 21 y Spring Boot. GET y PUT /api/data leen y actualizan un documento PostgreSQL JSONB con control de revisión. Un conflicto devuelve 409. Copia tus notas y recarga.

Para la prueba de interfaz ejecuta python -m pip install playwright, python -m playwright install chromium y python prueba.py desde la carpeta del proyecto. La prueba usa un perfil temporal de Chromium. No valida el servidor.

Prototipo educativo de uso local. No incluye conexión real a Zoho, avisos por correo, cumplimiento contractual de SLA ni autenticación apta para producción. No publiques .env, respaldos SQL ni datos reales.
