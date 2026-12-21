# NEXO 6.0 Multiárea — Fase 1: Security Control (candidato)

Proyecto personal de David Quiñones con asistencia de IA. Esta rama parte de NEXO 5.0 Professional y conserva sus funciones de soporte IT/CRM. La rama 5.0 y main no se modifican.

## Novedad: laboratorio de operaciones de seguridad física

Desde el panel principal, abre **Security Control**. También puedes abrir `web/security.html` directamente en Chrome o Edge, sin Docker. Es una simulación educativa, independiente de la base PostgreSQL: las señales, instalaciones y actuaciones son ficticias, se guardan en localStorage del navegador y no se aplican los roles del servidor al ejercicio. No conecta a cámaras, centrales de alarma, policía, clientes ni SIEM; no introducir datos reales. El historial local es editable por el usuario del navegador y no equivale a una auditoría de producción.

1. Genera una señal sintética (intrusión, acceso, fallo de cámara, alarma técnica o mantenimiento).
2. Filtra por instalación/ID, prioridad o estado. Revisa contexto y marca comprobaciones simuladas.
3. Guarda una nota y pasa a verificación. Clasifica y justifica la decisión; si confirmas un incidente ficticio, escala antes de cerrarlo. Para cerrar, se exige clasificación y las tres comprobaciones.
4. Consulta la cronología, exporta la cola filtrada a CSV o imprime el caso seleccionado en PDF desde el navegador.
5. Recarga para comprobar persistencia; Restaurar simulación solo borra los ejercicios de este módulo en el navegador.

## Instalación segura en Windows

Detén NEXO 5 con su Detener.bat. Descarga esta rama como ZIP, extráela en una carpeta nueva llamada NEXO6 (no reutilices la carpeta ni el .env de NEXO5 y no borres volúmenes). Abre Docker Desktop, ejecuta Iniciar.bat y accede en http://localhost:8080. También puedes probar el laboratorio sin Docker abriendo web/security.html. La primera compilación requiere conexión a internet. Si cambias de versión, conserva los datos y credenciales anteriores; no uses docker compose down -v. No compartas contraseñas.

## Pruebas y portfolio

`python -m pip install playwright`, `python -m playwright install chromium`, `python prueba_security.py`. Comprobación de lógica local: `node prueba_security_smoke.cjs` (DOM simulado, no sustituye la prueba de navegador). Prueba de interfaz nueva: recepción, triaje, bloqueo de cierre prematuro, escalado, cierre, historial, persistencia, filtros, exportación y responsive. Revisar resultados de Actions y probar en el PC antes de afirmar que se ha validado la instalación Docker. Para entrevista: presentar un ejercicio completo con datos ficticios y explicar los límites.

## Roadmap Multiárea

- Soporte IT/CRM y diagnóstico N1: base heredada de 5.0.
- Security Control: primera versión simulada (esta rama); integración con backend y auditoría/roles reales pendientes.
- Sistemas Windows/Linux: pendiente.
- SOC y SIEM (Wazuh), redes/NOC, QA, CRM avanzado, DevOps y análisis: pendientes; no afirmar integración o experiencia real.

---

# NEXO 5.0 Professional · Soporte IT y CRM (candidato a versión)

Proyecto personal de David Quiñones con asistencia de IA. Prototipo educativo local, no destinado a producción.

## Instalación y comprobación en Windows
1. Conserva NEXO 4.0 y sus datos. Detén su servidor con Detener.bat.
2. Descarga esta rama como ZIP y extrae en una carpeta nueva NEXO5. No copies .env ni reutilices el volumen anterior para una prueba limpia.
3. Abre Docker Desktop y ejecuta Iniciar.bat. Genera credenciales locales para david, tecnico y consulta. No compartas .env ni capturas con contraseñas.
4. Abre http://localhost:8080 e inicia sesión como david. Guarda una primera modificación para inicializar los datos.
5. Comprueba el laboratorio N1, Administración, auditoría y Swagger. Prueba tecnico (incidencias e inventario) y consulta (solo lectura).
6. Detener.bat conserva los datos. No uses docker compose down -v en una instancia con datos útiles.

## Seguridad y alcance
- Administrador: edición general, auditoría, estado de servicios e inventario de cuentas.
- Técnico: edición de incidencias e inventario tras inicialización por administrador.
- Consulta: lectura. Las restricciones se comprueban en el servidor.
- Las tres cuentas son locales y fijas; sus claves se gestionan en .env y se aplican al recrear el contenedor. No hay alta/baja dinámica ni gestión de sesiones avanzada.
- Monitorización básica de Java y PostgreSQL cada 30 segundos en el panel; no hay alertas externas.
- OpenAPI: /v3/api-docs; Swagger: /swagger-ui/index.html.
- GitHub Actions ejecuta pruebas del laboratorio y de integración con una base aislada. Consulta el resultado del último commit antes de instalar. La instalación Windows requiere validación manual.
- La demo pública anterior sigue siendo la versión 4; no contiene el servidor ni los nuevos permisos.

## Documentación histórica de NEXO 4.0

Proyecto personal de David Quiñones con asistencia de IA. [Probar la demo pública de la versión 4](https://nexo-soporte-dq.bubblylyre16.chatgpt.site)
![Panel de NEXO con filtros de prioridad y plazos de resolución](docs/panel.png)
## Novedades de la versión 4.0

Abre Guías para buscar procedimientos por título, categoría o contenido. Puedes crear y editar artículos y consultarlos dentro de una incidencia. Elige la guía de VPN y registra en la nota únicamente las comprobaciones realizadas.

Pulsa Imprimir / PDF para imprimir la lista filtrada o elegir Guardar como PDF en el navegador. En Guías también se imprimen los pasos. Usa solo datos ficticios.

El servidor local calcula hashes BCrypt al arrancar para sus dos usuarios en memoria. Las claves originales siguen en .env en texto claro. No compartas ese archivo ni capturas del arranque.

Pruebas realizadas en la demo local con Chromium. El servidor se ha compilado y probado directamente con Java 21 y PostgreSQL 16. La versión candidata también se compiló y arrancó con Docker Desktop en Windows. Para usar esta versión por separado, detén la instancia anterior y extrae el ZIP en una carpeta nueva. No reutilices su .env si prefieres una base independiente.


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

Descomprime el ZIP en una carpeta nueva. Para probar con datos independientes conserva el nombre NEXO4. Detén NEXO 2 con su Detener.bat para liberar el puerto 8080. Arranca Docker Desktop y ejecuta Iniciar.bat de NEXO4. La primera compilación requiere internet. Abre http://localhost:8080 y usa david con ADMIN_PASS o consulta con VIEW_PASS. Las claves están en el archivo privado .env de esa carpeta. Detener.bat conserva el volumen.

## Actualización opcional conservando datos de la instalación original NEXO

Mantén la carpeta anterior y su .env. Con la versión anterior en marcha, abre CMD en su carpeta y ejecuta:

    docker compose exec -T db pg_dump -U postgres nexo > "%USERPROFILE%\\nexo-respaldo.sql"

Verifica que se creó el respaldo sin errores y que contiene datos. Guárdalo fuera del repositorio. Ejecuta Detener.bat de la versión anterior. Usa una copia recién extraída de NEXO4 que aún no hayas arrancado. Copia a ella el .env original de forma privada. Si el proyecto anterior se llamaba nexo, añade al final de la copia de .env una línea nueva con COMPOSE_PROJECT_NAME=nexo. Así reutilizas el volumen anterior. Ejecuta Iniciar.bat en la nueva carpeta y comprueba las fichas antes de guardar. Evita alternar versiones sobre el mismo volumen, ya que el código antiguo puede perder campos nuevos al editar. No borres volúmenes.

## Desarrollo y límites

React y TypeScript en web/main.tsx. En web ejecuta npm ci, npx tsc y npx esbuild main.tsx --bundle --minify --outfile=app.js para regenerar la demo local. El atributo data-demo de la página pública activa la demo estática. Docker recompila la interfaz para usar el servidor Java 21 y Spring Boot. GET y PUT /api/data leen y actualizan un documento PostgreSQL JSONB con control de revisión. Un conflicto devuelve 409. Copia tus notas y recarga.

Para la prueba de interfaz ejecuta python -m pip install playwright, python -m playwright install chromium y python prueba.py desde la carpeta del proyecto. La prueba usa un perfil temporal de Chromium. No valida el servidor.

Prototipo educativo de uso local. No incluye conexión real a Zoho, avisos por correo, cumplimiento contractual de SLA ni autenticación apta para producción. No publiques .env, respaldos SQL ni datos reales.

## Prueba de integración

Usa exclusivamente una instancia de ensayo vacía en localhost:8080. La prueba crea una guía y comprueba su persistencia tras recargar, el rechazo de una revisión antigua (409) y la denegación de escritura al perfil consulta (403). Instala Playwright y Chromium como se indica arriba. Con el servidor iniciado, abre PowerShell en la carpeta de ensayo y ejecuta lo siguiente para usar las claves generadas por Iniciar.bat sin mostrarlas.

```powershell
Get-Content .env | ForEach-Object {
  if ($_ -match '^(ADMIN_PASS|VIEW_PASS)=(.+)$') {
    Set-Item -Path ("Env:" + $Matches[1]) -Value $Matches[2]
  }
}
python prueba_servidor.py
Remove-Item Env:ADMIN_PASS, Env:VIEW_PASS
```
