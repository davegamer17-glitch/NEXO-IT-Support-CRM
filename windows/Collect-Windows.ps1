# NEXO 60 - Instantanea local, de solo lectura. Compatible con Windows PowerShell 5.1.
# No ejecuta acciones de remediacion, no solicita credenciales ni transmite datos.
$ErrorActionPreference = 'Stop'
$warnings = New-Object 'System.Collections.Generic.List[string]'
function Read-Optional([string]$name, [scriptblock]$action) {
    try { & $action } catch { $warnings.Add($name + ': no disponible o sin permiso.') }
}
$cpu = $null; $memory = $null; $os = $null
$cpus = @(Read-Optional 'CPU' { Get-CimInstance Win32_Processor | Select-Object -ExpandProperty LoadPercentage })
$loads = @($cpus | Where-Object { $null -ne $_ -and $_ -ge 0 -and $_ -le 100 })
if ($loads.Count -gt 0) { $cpu = [math]::Round(($loads | Measure-Object -Average).Average, 1) }
$osInfo = Read-Optional 'Sistema y memoria' { Get-CimInstance Win32_OperatingSystem }
if ($null -ne $osInfo) {
    $os = [ordered]@{ caption = [string]$osInfo.Caption; version = [string]$osInfo.Version; build = [string]$osInfo.BuildNumber }
    $total = [double]$osInfo.TotalVisibleMemorySize
    $free = [double]$osInfo.FreePhysicalMemory
    if ($total -gt 0 -and $free -ge 0 -and $free -le $total) {
        $memory = [ordered]@{ totalGiB = [math]::Round($total / 1048576, 2); availableGiB = [math]::Round($free / 1048576, 2); usedPct = [math]::Round(100 * ($total - $free) / $total, 1) }
    }
}
$disks = @(Read-Optional 'Discos fijos' {
    Get-CimInstance Win32_LogicalDisk -Filter 'DriveType=3' | ForEach-Object {
        if ($_.Size -gt 0 -and $null -ne $_.FreeSpace) {
            [ordered]@{ drive = [string]$_.DeviceID; totalGiB = [math]::Round($_.Size / 1GB, 2); freeGiB = [math]::Round($_.FreeSpace / 1GB, 2); freePct = [math]::Round(100 * $_.FreeSpace / $_.Size, 1) }
        }
    }
})
$services = @(foreach ($name in @('EventLog','Dnscache','Dhcp','Spooler','W32Time','WinDefend')) {
    try {
        $s = Get-Service -Name $name -ErrorAction Stop
        [ordered]@{ name = $name; status = [string]$s.Status }
    } catch { [ordered]@{ name = $name; status = 'Unavailable' } }
})
$network = $null
$network = Read-Optional 'Adaptadores de red' {
    $adapters = @(Get-NetAdapter -ErrorAction Stop)
    [ordered]@{ total = $adapters.Count; up = @($adapters | Where-Object { $_.Status -eq 'Up' }).Count }
}
# Vista acotada, ultimas 24 h. No se exportan mensajes, cuentas, direcciones IP ni campos XML.
$logs = @(foreach ($log in @('System','Application')) {
    $items = @(); $available = $true
    try { $items = @(Get-WinEvent -FilterHashtable @{LogName=$log; StartTime=(Get-Date).AddHours(-24); Level=@(1,2,3)} -MaxEvents 100 -ErrorAction Stop) }
    catch {
        if ($_.FullyQualifiedErrorId -notlike 'NoMatchingEventsFound*') {
            $available = $false
            $warnings.Add($log + ': registros no disponibles o sin permiso.')
        }
    }
    $latest = @(foreach ($event in ($items | Select-Object -First 10)) {
        [ordered]@{ id = [int]$event.Id; provider = [string]$event.ProviderName; level = [int]$event.Level; timeUtc = $event.TimeCreated.ToUniversalTime().ToString('o') }
    })
    [ordered]@{ log = $log; available = $available; sampled = $items.Count; capReached = ($items.Count -eq 100); latest = $latest }
})
$snapshot = [ordered]@{
    schema = 'nexo.windows.snapshot.v1'; source = 'windows-local'; capturedUtc = [DateTime]::UtcNow.ToString('o')
    os = $os; cpuPct = $cpu; memory = $memory; disks = $disks; services = $services; network = $network
    logs = $logs; warnings = @($warnings.ToArray())
}
$outputFolder = Join-Path (Split-Path -Parent $PSScriptRoot) 'windows-reports'
$null = New-Item -Path $outputFolder -ItemType Directory -Force
$path = Join-Path $outputFolder ('NEXO-Windows-' + [DateTime]::UtcNow.ToString('yyyyMMdd-HHmmssfff') + '.json')
$snapshot | ConvertTo-Json -Depth 8 | Set-Content -LiteralPath $path -Encoding UTF8
Write-Host 'Captura guardada localmente:'
Write-Host $path
Write-Host 'No se han modificado servicios, usuarios ni configuraciones.'
if ($warnings.Count -gt 0) { Write-Host ('Advertencias de recogida: ' + $warnings.Count) }
