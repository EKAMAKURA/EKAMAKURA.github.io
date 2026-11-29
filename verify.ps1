# home の合格判定: ビルド → 検査
$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
node build.cjs
if ($LASTEXITCODE -ne 0) { Write-Host 'verify: FAIL（ビルド）' -ForegroundColor Red; exit 1 }
node --test tests/home.test.cjs
if ($LASTEXITCODE -ne 0) { Write-Host 'verify: FAIL（検査）' -ForegroundColor Red; exit 1 }
Write-Host 'verify: PASS' -ForegroundColor Green
