$ErrorActionPreference = 'Stop'

function Test-Endpoint {
  param(
    [string]$Name,
    [string]$Url
  )

  try {
    $response = Invoke-WebRequest -UseBasicParsing $Url -TimeoutSec 5
    Write-Host "[OK] $Name -> $Url"
    Write-Host $response.Content
  }
  catch {
    Write-Host "[FAIL] $Name -> $Url"
    Write-Host $_.Exception.Message
  }
}

Write-Host 'Checking local JARWIS dependencies...'
Test-Endpoint -Name 'Ollama' -Url 'http://127.0.0.1:11434/api/tags'
Test-Endpoint -Name 'Chroma' -Url 'http://127.0.0.1:8000/api/v2/heartbeat'
Test-Endpoint -Name 'JARWIS API' -Url 'http://127.0.0.1:4000/api/health'
