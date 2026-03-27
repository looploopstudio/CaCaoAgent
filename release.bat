@echo off
setlocal EnableDelayedExpansion
chcp 65001 >nul

echo ==============================================
echo        CaCao Agent - CI/CD Pipeline
echo        Build ^& Release to GitHub
echo ==============================================
echo.

:: Kiem tra xem GH_TOKEN da co trong bien moi truong chua
if "%GH_TOKEN%"=="" (
    set /p "USER_TOKEN=Nhap GitHub Token (GH_TOKEN) cua ban (Hoac nhan Enter de bo qua, chi Build file .exe local): "
    if not "!USER_TOKEN!"=="" (
        set GH_TOKEN=!USER_TOKEN!
        echo [OK] Da nap Token tam thoi cho phien lam viec nay.
    ) else (
        echo [WARNING] Khong co Token. He thong chi tien hanh Build file Install xuong thu muc release ma khong day len mang.
    )
) else (
    echo [OK] Da tim thay GH_TOKEN tren may cua ban.
)

echo.
echo ==============================================
echo [*] Dang tien hanh Build Giao dien (Vite) va Dong goi (Electron-Builder)...
cd apps\desktop
call npm run release

echo ==============================================
echo [*] Hoan tat quy trinh!
echo Ban co the lay file Cai dat (CaCao Agent Setup.exe) trong:
echo    apps\desktop\release\
echo.
pause
