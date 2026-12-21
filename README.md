# NEXO 6.0 Multiárea — Security Control, Sistemas Windows y Redes/NOC (candidato)

Proyecto personal de David Quiñones con asistencia de IA. Esta rama parte de NEXO 5.0 Professional y conserva sus funciones de soporte IT/CRM. La rama 5.0 y main no se modifican.

## Fase 3: Redes y NOC (diagnóstico IPv4 puntual)
 
Descarga y extrae el ZIP en una carpeta nueva, sin borrar NEXO6 ni sus datos. Para empezar sin Docker, abre `web/noc.html`, pulsa **Cargar ejemplo simulado** y después **Simular recuperación**: el ejemplo de APIPA y ausencia de ruta cambia a un escenario ficticio con conectividad restaurada; la comparación muestra dos muestras. Para obtener datos reales en tu Windows, revisa `windows/Collect-Network.ps1` y ejecuta `RecogerRed.bat` sin elevación. Si Windows bloquea el .ps1 descargado, revisa el código y la procedencia; solo en un equipo propio y de confianza se puede desbloquear ese archivo concreto desde Propiedades, sin cambiar la política global. El BAT consulta si quieres incluir una prueba DNS externa (S/N, por defecto N). El JSON se crea en `network-reports/`, ignorado por Git y Docker. Importa una o dos capturas del mismo equipo y revisa el diagnóstico. Imprimir / PDF genera un informe local.
 
- Inventario de adaptadores visibles, con identificadores de sesión NIC-01, NIC-02, etc., estado, velocidad negociada, cantidades IPv4/APIPA, servidores DNS IPv4 y rutas IPv4 por defecto. No exporta direcciones IP, MAC, nombres de equipo/interfaces, ni direcciones de resolvedores. Las referencias NIC pueden variar entre ejecuciones.
- Prueba ICMP acotada: hasta dos pings de un segundo hacia una única puerta IPv4 configurada de un adaptador activo, elegida orientativamente por métrica de ruta + interfaz. Sin escaneo ni pruebas contra otros equipos. La falta de respuesta puede deberse a filtrado y dos observaciones no prueban SLA ni disponibilidad continua. CI omite pings y DNS. La consulta opcional A de example.com utiliza el resolvedor configurado; no guarda direcciones ni respuesta detallada. No equivale a verificar acceso general a Internet o IPv6.
- Modo muestra local/importada y modo simulado identificados; las muestras se conservan solo en memoria de la página. El importador no autentica el origen de un JSON manualmente alterado. La comparación no debe usarse con capturas de equipos diferentes.
- Laboratorio NOC de cinco casos ficticios (puerta de enlace, DNS, APIPA, enlace, latencia): comprobaciones, prioridad, decisión y descarga TXT. No cambia configuración, ejecuta comandos ni administra dispositivos. El diagnóstico no demuestra una causa ni aplica protocolos reales de una organización.
- Para integrar con la instalación NEXO6 existente, haz copia de su carpeta fuera del proyecto, detén Docker usando Detener.bat y copia los nuevos `web/noc.html`, `web/index.html`, `Dockerfile`, `RecogerRed.bat`, `windows/Collect-Network.ps1`, `.gitignore` y `.dockerignore` a las rutas correspondientes, sin sobrescribir .env ni eliminar volúmenes. Ejecuta Iniciar.bat para recompilar. No hace falta Docker para probar esta fase.
- Pruebas: `node prueba_noc_smoke.cjs` (DOM simulado), `python prueba_noc.py` (Playwright), y CI Windows valida el esquema de una captura local sin publicar datos ni ejecutar pruebas de red. Las tres suites de la fase Windows pasaron en el commit anterior babcb03; en el PC del usuario se comprobó la captura real y el laboratorio TXT. No son resultados de esta fase.
 
## Fase 2: Sistemas Windows (captura local y diagnóstico N1)

**Prueba sin Docker:** descarga esta rama como ZIP, descomprímela en una carpeta nueva (por ejemplo NEXO6-Windows) sin tocar la anterior. Abre `web/windows.html` en Chrome o Edge. Pulsa Cargar ejemplo simulado para conocer la interfaz. Para obtener una captura local, revisa `windows/Collect-Windows.ps1` y ejecuta `RecogerWindows.bat` en Windows sin elevación. Genera un JSON en `windows-reports/` (ignorado por Git y Docker). Importa el archivo en la página, revisa las métricas y exporta el informe mediante Imprimir / PDF. No se guarda automáticamente ni se envía al servidor. Si una política de ejecución bloquea el script, no cambies la política global; revisa el aviso y consulta antes de desbloquear el archivo descargado. El BAT usa RemoteSigned únicamente para su proceso PowerShell; las políticas de organización prevalecen.

La captura es una instantánea (no streaming) de CPU CIM, memoria física (aproximación mediante memoria libre), discos fijos, seis servicios locales, cantidad de adaptadores activos y hasta 100 eventos recientes por canal (System/Application, niveles crítico, error y advertencia durante las últimas 24 horas, con hasta 10 detalles por canal, sin mensajes/usuarios/host/IP). Se indica ausencia de datos o permisos, y superar un umbral solo sugiere revisión. Los proveedores de eventos y la versión de Windows pueden revelar características del equipo: revisa los archivos e informes antes de compartirlos. Se crea exclusivamente el archivo de captura, no se cambian servicios, usuarios, red ni permisos. Sin conexión remota ni recopilación de credenciales. La vista importada no certifica el origen de un JSON manualmente alterado.

**Laboratorio:** cinco casos ficticios (lentitud, disco, conectividad, servicio y permisos) con comprobaciones y nota, exportables a TXT. No ejecuta comandos ni modifica cuentas. La gestión real de AD, PowerShell de administración, RDP, copias de seguridad y telemetría continua quedan pendientes. No afirmar experiencia profesional.

**Integración Docker:** el enlace Sistemas Windows se añade al panel junto a Security Control. Si quieres conservar la base de NEXO6 anterior, haz copia de su carpeta fuera del proyecto, detén el servidor con Detener.bat y copia únicamente los archivos `web/index.html`, `web/windows.html`, `Dockerfile`, `RecogerWindows.bat`, las carpetas nuevas `windows/` y las exclusiones `.gitignore` y `.dockerignore` a la carpeta NEXO6 original, sin copiar ni borrar .env, sin renombrar la carpeta y sin borrar volúmenes. Ejecuta Iniciar.bat para recompilar. Alternativamente inicia desde una nueva carpeta por separado con volumen nuevo, después de detener la instancia que ocupa el puerto 8080. Para conservar el historial Security Control usa el mismo navegador y el mismo origen, sin restaurar la simulación.

**Pruebas:** `node prueba_windows_smoke.cjs` (lógica y DOM simulado), `python prueba_windows.py` (Chrome/Chromium con Playwright, importación de datos sintéticos, BOM, rechazo de JSON y descarga TXT), CI de Windows ejecuta el recolector en una máquina temporal e importa su esquema sin publicar datos. La ejecución en tu PC se comprueba por separado. Security Control y el servidor pasaron Actions en el commit anterior 1815fb36; no es resultado del código nuevo. El ejercicio de recepción, escalado, cierre y exportación CSV se comprobó manualmente en Windows, con PDF indicado por el usuario.

## Fase 1: laboratorio de operaciones de seguridad física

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
- Sistemas Windows: captura local de solo lectura y laboratorio N1 (esta fase). Integración continua, administración real y Linux: pendientes.
- Redes/NOC: captura IPv4 puntual, comparación y laboratorio educativo (esta fase). Monitorización continua, switches y equipos remotos: pendientes.
- SOC y SIEM (Wazuh), QA, CRM avanzado, DevOps y análisis: pendientes; no afirmar integración o experiencia real.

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
