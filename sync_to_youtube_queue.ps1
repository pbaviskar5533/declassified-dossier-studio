param(
    [ValidateSet("9x16", "16x9")]
    [string]$Format = "9x16",
    [string]$QueueFolderId = "1iy36WvoY1vnjDcK9Cgy3lO0MpbqUpue1",
    [string]$PublishedFolderId = "1E5kK5MJwT3KYQMTdYXbE_ALT9jSMWRPz"
)

$ErrorActionPreference = "Stop"
$ExportsRoot = Join-Path $PSScriptRoot "99-exports"

if (-not (Test-Path $ExportsRoot)) {
    throw "Exports folder not found: $ExportsRoot"
}

function Invoke-GdriveWithRetry {
    param(
        [scriptblock]$Action,
        [int]$MaxAttempts = 6,
        [int]$WaitSeconds = 65
    )
    for ($attempt = 1; $attempt -le $MaxAttempts; $attempt++) {
        $prevPref = $ErrorActionPreference
        $ErrorActionPreference = "Continue"
        $output = & $Action 2>&1
        $exitCode = $LASTEXITCODE
        $ErrorActionPreference = $prevPref
        $text = ($output | ForEach-Object { $_.ToString() }) -join "`n"
        if ($exitCode -eq 0) {
            return $text
        }
        if ($text -match "RATE_LIMIT_EXCEEDED|rateLimitExceeded|403" -and $attempt -lt $MaxAttempts) {
            Write-Host "Shared Drive API rate limit hit (attempt $attempt/$MaxAttempts). Waiting ${WaitSeconds}s for quota window reset..."
            Start-Sleep -Seconds $WaitSeconds
            continue
        }
        throw "gdrive command failed (exit $exitCode): $text"
    }
}

$queuedRaw = Invoke-GdriveWithRetry { gdrive readonly ls $QueueFolderId --json }
$publishedRaw = Invoke-GdriveWithRetry { gdrive readonly ls $PublishedFolderId --json }

$queuedJson = if ($queuedRaw.Trim()) { $queuedRaw | ConvertFrom-Json } else { @() }
$publishedJson = if ($publishedRaw.Trim()) { $publishedRaw | ConvertFrom-Json } else { @() }

$existingNames = @{}
foreach ($item in @($queuedJson) + @($publishedJson)) {
    if ($item -and $item.name) {
        $existingNames[$item.name] = $true
    }
}

$pattern = "*_$Format.mp4"
$files = Get-ChildItem -Path $ExportsRoot -Recurse -Filter $pattern |
    Where-Object { $_.Name -ne "selftest.mp4" } |
    Sort-Object Name

foreach ($file in $files) {
    if (-not $existingNames.ContainsKey($file.Name)) {
        Write-Host "UPLOADING -> YouTube Daily Queue: $($file.Name)"
        $res = Invoke-GdriveWithRetry { gdrive mutate upload $file.FullName --parent $QueueFolderId --mime-type video/mp4 --json }
        Write-Host $res.Trim()
        Start-Sleep -Seconds 35
    } else {
        Write-Host "SKIP (already in Drive Queue/Published): $($file.Name)"
    }

    $slug = $file.BaseName -replace "_(9x16|16x9)$", ""
    $thumbFile = Join-Path $file.DirectoryName "${slug}_thumb.jpg"
    $pubCheck = @($publishedJson) | Where-Object { $_ -and $_.name -eq $file.Name }
    if ((Test-Path $thumbFile) -and (-not $pubCheck)) {
        $thumbName = [System.IO.Path]::GetFileName($thumbFile)
        if (-not $existingNames.ContainsKey($thumbName)) {
            Write-Host "UPLOADING THUMB -> YouTube Daily Queue: $thumbName"
            $tres = Invoke-GdriveWithRetry { gdrive mutate upload $thumbFile --parent $QueueFolderId --mime-type image/jpeg --json }
            Write-Host $tres.Trim()
            Start-Sleep -Seconds 3
        }
    }
}

Write-Host "Sync complete. Current YouTube Daily Queue:"
Invoke-GdriveWithRetry { gdrive readonly ls $QueueFolderId }
