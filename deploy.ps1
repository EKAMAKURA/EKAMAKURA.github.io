# 公開: verify が通り、作業がコミット済みのときだけ GitHub（EKAMAKURA.github.io）へ送る
$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
& powershell -NoProfile -ExecutionPolicy Bypass -File .\verify.ps1
if ($LASTEXITCODE -ne 0) { Write-Host 'verify が通らないので公開しません' -ForegroundColor Red; exit 1 }
if (git status --porcelain) { throw '未コミットの変更があります（index.html の作り直しを含む）。コミットしてから公開してください' }
git push -u origin main
if ($LASTEXITCODE -ne 0) { throw 'GitHub への送信に失敗しました' }
Write-Host '公開しました: https://ekamakura.github.io/ （反映まで1〜2分）' -ForegroundColor Green
