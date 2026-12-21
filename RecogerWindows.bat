@echo off
cd /d "%~dp0"
echo NEXO - Recogida local de Windows, solo lectura.
echo No necesita permisos de administrador ni conexion a Internet.
echo Se guardara una captura JSON en windows-reports.
powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File "%~dp0windows\Collect-Windows.ps1"
if errorlevel 1 (
 echo No se pudo obtener la captura. Revisa el mensaje anterior.
 echo Si Windows bloquea el script descargado, no cambies la politica global.
 pause
 exit /b 1
)
if exist "%~dp0windows-reports" explorer "%~dp0windows-reports"
pause
