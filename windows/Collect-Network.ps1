# NEXO 6.0 - Captura de red IPv4 de solo lectura (Windows PowerShell 5.1).
# Solo se conservan contadores, estados y resultados agregados, sin IP/MAC/nombres.
# Dos pings como maximo hacia la puerta de enlace local elegida; DNS externo opcional.
param([switch]$TestDns,[switch]$SkipGatewayProbe)
$ErrorActionPreference = 'Stop'
$warnings = New-Object 'System.Collections.Generic.List[string]'
function Read-Optional([string]$label,[scriptblock]$action) {
    try { & $action } catch { $warnings.Add($label + ': no disponible o sin permiso.') }
}
$adapters = $null; $ips = $null; $routes = $null; $dns = $null; $interfaces = $null
# El objeto de cada consulta mantiene la distincion entre cero resultados y error.
$adapters = Read-Optional 'Adaptadores' { [pscustomobject]@{ items = @(Get-NetAdapter -ErrorAction Stop | Sort-Object ifIndex) } }
$ips = Read-Optional 'Direcciones IPv4' { [pscustomobject]@{ items = @(Get-NetIPAddress -AddressFamily IPv4 -ErrorAction Stop) } }
$routes = Read-Optional 'Rutas por defecto IPv4' { [pscustomobject]@{ items = @(Get-NetRoute -AddressFamily IPv4 -ErrorAction Stop | Where-Object DestinationPrefix -eq '0.0.0.0/0') } }
$dns = Read-Optional 'Configuracion DNS IPv4' { [pscustomobject]@{ items = @(Get-DnsClientServerAddress -AddressFamily IPv4 -ErrorAction Stop) } }
$interfaces = Read-Optional 'Metricas de interfaz' { [pscustomobject]@{ items = @(Get-NetIPInterface -AddressFamily IPv4 -ErrorAction Stop) } }
$ids = @{}; $active = @{}; $adapterRows = $null
if ($null -ne $adapters) {
    $adapterRows = @(for ($i=0; $i -lt $adapters.items.Count; $i++) {
        $a = $adapters.items[$i]
        $idx = [int]$a.ifIndex
        $ids[$idx] = $true
        $state = if ($a.Status -eq 'Up') { 'up' } elseif ($a.Status -in @('Disabled','Disconnected','Not Present','Lower Layer Down','Down')) { 'down' } else { 'unknown' }
        if ($state -eq 'up') { $active[$idx]=$true }
        $link = $null
        if ([string]$a.LinkSpeed -match '^\s*(\d+(?:[.,]\d+)?)\s*(Kbps|Mbps|Gbps|Tbps|bps)\s*$') { $link = ([string]$a.LinkSpeed).Trim() }
        $nIp = $null; $nApipa = $null; $nDns = $null; $nRoute = $null
        if ($null -ne $ips) {
            $onAdapter = @($ips.items | Where-Object InterfaceIndex -eq $idx)
            $nIp = $onAdapter.Count
            $nApipa = @($onAdapter | Where-Object IPAddress -like '169.254.*').Count
        }
        if ($null -ne $dns) { $nDns = @($dns.items | Where-Object InterfaceIndex -eq $idx | ForEach-Object { $_.ServerAddresses } | Where-Object { $_ }).Count }
        if ($null -ne $routes) { $nRoute = @($routes.items | Where-Object InterfaceIndex -eq $idx).Count }
        [ordered]@{ id = ('NIC-' + ($i+1).ToString('00')); state = $state; linkSpeed = $link; ipv4Count = $nIp; apipaCount = $nApipa; dnsCount = $nDns; defaultRouteCount = $nRoute }
    })
}
# Se usa una puerta de enlace IPv4 configurada en un adaptador activo.
# No se consulta una lista de destinos, ni se guardan las direcciones.
$candidates = @()
if ($null -ne $routes -and $null -ne $adapters) {
    $candidates = @($routes.items | Where-Object { $active.ContainsKey([int]$_.InterfaceIndex) -and $_.NextHop -and $_.NextHop -ne '0.0.0.0' })
}
$gateway = [ordered]@{ status = 'not-run'; sent = 0; received = 0; avgMs = $null }
if (-not $SkipGatewayProbe) {
    if ($null -eq $routes -or $null -eq $adapters) { $gateway.status = 'unavailable' }
    elseif ($candidates.Count -eq 0) { $gateway.status = 'no-gateway' }
    elseif ($candidates.Count -gt 1 -and $null -eq $interfaces) { $gateway.status = 'unavailable'; $warnings.Add('Multiple rutas: no se pudo determinar una metrica de interfaz.') }
    else {
        $metrics = @{}
        if ($null -ne $interfaces) { foreach ($iface in $interfaces.items) { $metrics[[int]$iface.InterfaceIndex] = [long]$iface.InterfaceMetric } }
        $route = $candidates | Sort-Object @{Expression={ [long]$_.RouteMetric + [long]$metrics[[int]$_.InterfaceIndex] }}, InterfaceIndex | Select-Object -First 1
        $address = $null
        if ([System.Net.IPAddress]::TryParse([string]$route.NextHop,[ref]$address) -and $address.AddressFamily -eq [System.Net.Sockets.AddressFamily]::InterNetwork) {
            $ping = New-Object System.Net.NetworkInformation.Ping
            $times = @()
            try {
                for ($i=0;$i -lt 2;$i++) {
                    $gateway.sent++
                    try { $reply = $ping.Send($address,1000); if ($reply.Status -eq [System.Net.NetworkInformation.IPStatus]::Success) { $times += [long]$reply.RoundtripTime } } catch {}
                }
            } finally { $ping.Dispose() }
            $gateway.received = $times.Count
            if ($times.Count -gt 0) { $gateway.avgMs = [math]::Round(($times | Measure-Object -Average).Average,1) }
            $gateway.status = if ($times.Count -eq 2) { 'reachable' } elseif ($times.Count -eq 1) { 'partial' } else { 'no-reply' }
        } else { $gateway.status = 'unavailable' }
    }
}
$dnsTest = 'not-run'
if ($TestDns) {
    try {
        # Consulta A de un dominio fijo de ejemplo a traves del resolvedor configurado.
        $result = @(Resolve-DnsName -Name 'example.com' -Type A -DnsOnly -QuickTimeout -ErrorAction Stop | Where-Object Type -eq 'A')
        $dnsTest = if ($result.Count -gt 0) { 'resolved' } else { 'no-answer' }
    } catch { $dnsTest = 'no-answer' }
}
$snapshot = [ordered]@{
    schema = 'nexo.noc.snapshot.v1'; source = 'windows-local'; capturedUtc = [DateTime]::UtcNow.ToString('o')
    adapters = $adapterRows; gateway = $gateway; dnsTest = $dnsTest; warnings = @($warnings.ToArray())
}
$outputFolder = Join-Path (Split-Path -Parent $PSScriptRoot) 'network-reports'
$null = New-Item -Path $outputFolder -ItemType Directory -Force
$path = Join-Path $outputFolder ('NEXO-Red-' + [DateTime]::UtcNow.ToString('yyyyMMdd-HHmmssfff') + '.json')
$snapshot | ConvertTo-Json -Depth 7 | Set-Content -LiteralPath $path -Encoding UTF8
Write-Host 'Captura guardada localmente:'
Write-Host $path
Write-Host 'Sin cambiar ajustes ni exportar direcciones IP, MAC o nombres.'
