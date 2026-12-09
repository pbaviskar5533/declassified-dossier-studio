$ErrorActionPreference = "SilentlyContinue"
$Port = 8765
$BaseUrl = "http://127.0.0.1:$Port"
$HealthUrl = "$BaseUrl/api/health"
$ServerScript = Join-Path $PSScriptRoot "server.py"
$LogFile = Join-Path $PSScriptRoot "dashboard.log"

function Test-DashboardAlive {
    try {
        $resp = Invoke-RestMethod -Uri $HealthUrl -TimeoutSec 2
        return ($resp -and $resp.ok -eq $true)
    } catch {
        return $false
    }
}

if (-not (Test-DashboardAlive)) {
    $pyExe = (Get-Command pythonw -ErrorAction SilentlyContinue).Source
    if (-not $pyExe) {
        $pyExe = (Get-Command python -ErrorAction SilentlyContinue).Source
    }
    if (-not $pyExe) {
        throw "Python was not found on PATH."
    }

    Start-Process -FilePath $pyExe `
        -ArgumentList "`"$ServerScript`"" `
        -WorkingDirectory (Split-Path $PSScriptRoot -Parent) `
        -WindowStyle Hidden

    for ($i = 0; $i -lt 25; $i++) {
        Start-Sleep -Milliseconds 250
        if (Test-DashboardAlive) { break }
    }
}

Start-Process $BaseUrl
