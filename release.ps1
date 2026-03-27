param (
    [string]$Token = $null
)

$ErrorActionPreference = "Stop"

Write-Host "==============================================" -ForegroundColor Cyan
Write-Host "       CaCao Agent - CI/CD Pipeline           " -ForegroundColor Cyan
Write-Host "       Build & Release to GitHub              " -ForegroundColor Cyan
Write-Host "==============================================" -ForegroundColor Cyan
Write-Host ""

if ([string]::IsNullOrWhiteSpace($env:GH_TOKEN)) {
    if ([string]::IsNullOrWhiteSpace($Token)) {
        $Token = Read-Host "Nhập GitHub Token (GH_TOKEN) của bạn để Publish (Hoặc nhấn Enter để bỏ qua, chỉ Build file .exe tại máy)"
    }
    
    if (-not [string]::IsNullOrWhiteSpace($Token)) {
        $env:GH_TOKEN = $Token
        Write-Host "[OK] Đã nạp biến môi trường GH_TOKEN." -ForegroundColor Green
    } else {
        Write-Host "[WARNING] Không có Token. CLI sẽ chỉ Build file cài đặt NSIS nội bộ." -ForegroundColor Yellow
    }
} else {
    Write-Host "[OK] Đã tìm thấy GH_TOKEN trong biến môi trường hệ thống." -ForegroundColor Green
}

Write-Host ""
Write-Host "[*] Tiến trình Build & Đóng gói bắt đầu..." -ForegroundColor Cyan

Set-Location -Path "apps\desktop"
npm run release

Write-Host ""
Write-Host "==============================================" -ForegroundColor Cyan
Write-Host "[*] Hoàn tất tiến trình!" -ForegroundColor Green
Write-Host "File Cài đặt (CaCao Agent Setup.exe) đã xuất xưởng tại:" -ForegroundColor White
Write-Host "   => apps\desktop\release\" -ForegroundColor Yellow
Write-Host ""

Pause
