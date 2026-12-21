@echo off
cd /d "%~dp0"
echo NEXO - Diagnostico IPv4 de solo lectura.
echo Se consultaran estados locales y hasta dos pings a tu puerta de enlace.
echo No se prueban otros equipos.
echo La prueba DNS opcional consulta example.com mediante tu DNS configurado.
choice /C SN /N /M "Incluir prueba DNS externa? [S/N] " /T 15 /D N
if errorlevel 2 goto local
if not errorlevel 1 goto local
powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File "%~dp0windows\Collect-Network.ps1" -TestDns
goto result
:local
powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File "%~dp0windows\Collect-Network.ps1"
:result
if errorlevel 1 (
 echo No se pudo obtener la captura. Revisa el mensaje anterior.
 echo No cambies la politica global de PowerShell.
 pause
 exit /b 1
)
if exist "%~dp0network-reports" explorer "%~dp0network-reports"
pause
