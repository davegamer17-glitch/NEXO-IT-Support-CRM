@echo off
cd /d "%~dp0"
docker info >nul 2>&1
if errorlevel 1 (
 echo Abre Docker Desktop, espera a que arranque y vuelve a intentarlo.
 pause
 exit /b 1
)
if not exist .env powershell -NoProfile -Command "('DB_PASS='+[guid]::NewGuid().ToString('N')),('ADMIN_PASS='+[guid]::NewGuid().ToString('N')),('VIEW_PASS='+[guid]::NewGuid().ToString('N')) | Set-Content -Encoding ascii .env"
docker compose up -d --build
if errorlevel 1 goto fallo
powershell -NoProfile -Command "1..60 | ForEach-Object {try {Invoke-WebRequest -UseBasicParsing http://localhost:8080/login -TimeoutSec 2 | Out-Null; exit 0} catch {Start-Sleep 2}}; exit 1"
if errorlevel 1 goto fallo
echo Usuarios david (ADMIN_PASS) y consulta (VIEW_PASS)
findstr /B "ADMIN_PASS VIEW_PASS" .env
start "" http://localhost:8080/
pause
exit /b
:fallo
docker compose logs --tail 20 app
pause
