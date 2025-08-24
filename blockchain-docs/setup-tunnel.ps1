<#
  Sets up an SSH tunnel for Avalanche RPC on Windows PowerShell
  Usage:
    .\setup-tunnel.ps1 -User admindeb -RemoteHost 10.10.11.71 -LocalPort 45681 -RemotePort 45681
#>
param(
  [string]$User = "admindeb",
  [string]$RemoteHost = "10.10.11.71",
  [int]$LocalPort = 45681,
  [int]$RemotePort = 45681,
  [int]$Port = 22
)

Write-Host "`nSetting up SSH tunnel to MyBlockchain..." -ForegroundColor Cyan
Write-Host "Creating SSH tunnel..." -ForegroundColor Cyan
Write-Host ("   Local port: {0}" -f $LocalPort) -ForegroundColor Gray
Write-Host ("   Remote host: {0}:{1}" -f $RemoteHost, $RemotePort) -ForegroundColor Gray
Write-Host ("   SSH port: {0}" -f $Port) -ForegroundColor Gray

$ssh = Get-Command ssh -ErrorAction SilentlyContinue
if (-not $ssh) { Write-Error "OpenSSH 'ssh' not found in PATH."; exit 1 }

Write-Host "`nTesting SSH connection..." -ForegroundColor Cyan
try {
  ssh -o BatchMode=yes -p $Port ("{0}@{1}" -f $User, $RemoteHost) "exit"
  if ($LASTEXITCODE -ne 0) { throw "SSH test failed ($LASTEXITCODE)" }
  Write-Host "SSH connection successful" -ForegroundColor Green
} catch {
  Write-Error ("SSH connection failed: {0}" -f $_); exit 1
}

Write-Host "`nStarting SSH tunnel... (keep this window open)" -ForegroundColor Cyan
ssh -p $Port -L ("{0}:127.0.0.1:{1}" -f $LocalPort, $RemotePort) ("{0}@{1}" -f $User, $RemoteHost) -N -v
