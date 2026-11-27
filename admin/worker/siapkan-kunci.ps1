# Script kecil: mengubah `kunci-service-account.json` menjadi `.dev.vars`
# supaya Worker (mode uji lokal) bisa memakai kunci itu.
#
# CARA PAKAI (dari folder worker):
#   powershell -ExecutionPolicy Bypass -File siapkan-kunci.ps1
#
# Script ini:
#   1. Membaca kunci-service-account.json (satu folder di atas, atau di sini)
#   2. Mengubahnya jadi satu baris
#   3. Menulis .dev.vars

$ErrorActionPreference = 'Stop'

# Cari file kunci di beberapa lokasi yang mungkin
$kandidat = @(
  '.\kunci-service-account.json',
  '..\kunci-service-account.json',
  '..\..\kunci-service-account.json',
  "$env:USERPROFILE\Downloads\kunci-service-account.json"
)
$fileKunci = $kandidat | Where-Object { Test-Path $_ } | Select-Object -First 1

if (-not $fileKunci) {
  Write-Host "❌ File 'kunci-service-account.json' tidak ditemukan." -ForegroundColor Red
  Write-Host "   Letakkan file kunci itu di salah satu lokasi ini:" -ForegroundColor Yellow
  $kandidat | ForEach-Object { Write-Host "     - $_" }
  exit 1
}

Write-Host "✅ Menemukan kunci: $fileKunci" -ForegroundColor Green

# Baca + ubah jadi satu baris
$json = Get-Content $fileKunci -Raw
$satuBaris = ($json | ConvertFrom-Json | ConvertTo-Json -Compress -Depth 10)

# Tulis .dev.vars
$isi = "GOOGLE_SERVICE_ACCOUNT_JSON=$satuBaris`n"
Set-Content -Path '.dev.vars' -Value $isi -Encoding UTF8 -NoNewline

Write-Host "✅ Selesai! File '.dev.vars' dibuat." -ForegroundColor Green
Write-Host ""
Write-Host "Langkah berikutnya:" -ForegroundColor Cyan
Write-Host "  1. Hentikan Worker (Ctrl+C di terminal)"
Write-Host "  2. Jalankan lagi:  npm run dev"
Write-Host "  3. Buka: http://127.0.0.1:8787/list"
