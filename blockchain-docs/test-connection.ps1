<#
  Tests the tunneled Avalanche RPC connection (Windows PowerShell)
  Usage:
    .\test-connection.ps1 -RpcUrl http://localhost:45681/...
#>
param(
  [string]$RpcUrl
)

Write-Host "`nTesting MyBlockchain connection..." -ForegroundColor Cyan

# If RpcUrl isn't provided, try to read from backend .env; otherwise default to Fuji
$repoRoot = Split-Path -Parent (Split-Path -Parent $PSCommandPath)
$backendEnv = Join-Path $repoRoot 'backend\.env'
if (-not $RpcUrl -and (Test-Path $backendEnv)) {
  $line = Get-Content -LiteralPath $backendEnv | Where-Object { $_ -match '^AVALANCHE_RPC_URL=' } | Select-Object -First 1
  if ($line) { $RpcUrl = ($line -replace '^AVALANCHE_RPC_URL=', '') }
}
if (-not $RpcUrl) { $RpcUrl = 'https://api.avax-test.network/ext/bc/C/rpc' }
Write-Host ("RPC URL: {0}" -f $RpcUrl) -ForegroundColor Gray

# Port connectivity (only for localhost URLs)
if ($RpcUrl -match '^http://localhost:(\d+)/') {
  $port = [int]$Matches[1]
  Write-Host "`n1) Testing port connectivity..." -ForegroundColor Cyan
  try {
    $client = New-Object System.Net.Sockets.TcpClient
    $client.Connect('localhost', $port)
    if ($client.Connected) { Write-Host ("Port {0} is accessible" -f $port) -ForegroundColor Green }
    $client.Close()
  } catch {
    Write-Error "Port not accessible - Ensure SSH tunnel is running"; exit 1
  }
}

# Helper to POST JSON-RPC
function Invoke-Rpc($method, $params=@()) {
  $payload = @{ jsonrpc = "2.0"; method = $method; params = $params; id = 1 } | ConvertTo-Json -Compress
  return Invoke-RestMethod -Uri $RpcUrl -Method Post -Body $payload -ContentType 'application/json'
}

# Chain id
Write-Host "`n2) Testing blockchain RPC..." -ForegroundColor Cyan
$response = Invoke-Rpc -method 'eth_chainId'
if ($response.result -ne "0xa869") { Write-Error ("Unexpected chainId: {0}" -f $($response.result)); exit 1 }
Write-Host "Blockchain RPC is working (chainId 0xa869)" -ForegroundColor Green

# Latest block
$block = Invoke-Rpc -method 'eth_blockNumber'
Write-Host ("Latest block: {0}" -f $($block.result)) -ForegroundColor Green

# Dev account balance
$bal = Invoke-Rpc -method 'eth_getBalance' -params @("0x8db97C7cEcE249c2b98bDC0226Cc4C2A57BF52FC","latest")
Write-Host ("Dev account balance: {0}" -f $($bal.result)) -ForegroundColor Green

Write-Host "`nAll tests completed." -ForegroundColor Green
