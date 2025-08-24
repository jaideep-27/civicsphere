<#
  Switch the CivicSphere backend RPC target on Windows PowerShell.
  Modes:
    - tunnel: Use local SSH-tunneled RPC (localhost:45681)
    - fuji:   Use Avalanche Fuji public RPC (no SSH needed)
    - custom: Use a custom RPC URL provided via -CustomUrl

  Usage examples:
    .\switch-rpc.ps1 -Mode fuji
    .\switch-rpc.ps1 -Mode tunnel
    .\switch-rpc.ps1 -Mode custom -CustomUrl https://your-rpc.example.com
#>
param(
  [ValidateSet('tunnel','fuji','custom')]
  [string]$Mode = 'fuji',
  [string]$CustomUrl
)

Write-Host "\nSwitching backend RPC target..." -ForegroundColor Cyan
Write-Host ("Mode: {0}" -f $Mode) -ForegroundColor Gray

# Resolve repo root based on this script's path
$repoRoot = Split-Path -Parent (Split-Path -Parent $PSCommandPath)
$backendEnv = Join-Path $repoRoot 'backend\.env'
$frontendEnv = Join-Path $repoRoot 'civicsphere-frontend\.env.development'

function Ensure-File {
  param([string]$Path)
  if (-not (Test-Path $Path)) {
    New-Item -ItemType File -Path $Path -Force | Out-Null
  }
}

function Set-KeyValue {
  param(
    [string]$Path,
    [string]$Key,
    [string]$Value
  )
  Ensure-File -Path $Path
  $lines = Get-Content -LiteralPath $Path -ErrorAction SilentlyContinue
  if (-not $lines) { $lines = @() }
  $idx = ($lines | ForEach-Object { $_ }) | ForEach-Object { if ($_ -match "^$([regex]::Escape($Key))=") { $_ } } | ForEach-Object { $lines.IndexOf($_) }
  if ($idx -ne $null -and $idx -ge 0) {
    $lines[$idx] = "$Key=$Value"
  } else {
    $lines += "$Key=$Value"
  }
  Set-Content -LiteralPath $Path -Value $lines -Encoding UTF8
}

switch ($Mode) {
  'tunnel' { $rpc = 'http://localhost:45681/ext/bc/fDjmnK1pyKUGDXW381fbtwBVuuCFUsRqMkpS62TnDv3ZgELNQ/rpc' }
  'fuji'   { $rpc = 'https://api.avax-test.network/ext/bc/C/rpc' }
  'custom' {
    if (-not $CustomUrl) { Write-Error 'Provide -CustomUrl for custom mode.'; exit 1 }
    $rpc = $CustomUrl
  }
}

# Backend env
Ensure-File -Path $backendEnv
Set-KeyValue -Path $backendEnv -Key 'PORT' -Value '5000'
Set-KeyValue -Path $backendEnv -Key 'JWT_SECRET' -Value 'civicsphere-dev-secret'
Set-KeyValue -Path $backendEnv -Key 'AVALANCHE_RPC_URL' -Value $rpc

# Frontend env (optional; frontend prefers backend proxy when on localhost)
Ensure-File -Path $frontendEnv
Set-KeyValue -Path $frontendEnv -Key 'REACT_APP_CHAIN_ID' -Value '43113'
Set-KeyValue -Path $frontendEnv -Key 'REACT_APP_RPC_URL' -Value $rpc

Write-Host ("\nUpdated:") -ForegroundColor Green
Write-Host ("  - {0}" -f $backendEnv) -ForegroundColor Green
Write-Host ("  - {0}" -f $frontendEnv) -ForegroundColor Green
Write-Host ("\nAVALANCHE_RPC_URL => {0}" -f $rpc) -ForegroundColor Green
Write-Host "\nRestart the backend: cd backend; npm run dev" -ForegroundColor Yellow
