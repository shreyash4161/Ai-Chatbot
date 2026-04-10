$ErrorActionPreference = 'Stop'

Write-Host 'Starting local Chroma on http://127.0.0.1:8000 ...'
chroma run --host 127.0.0.1 --port 8000
