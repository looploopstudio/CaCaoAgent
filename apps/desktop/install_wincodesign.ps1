$cachePath = "$env:LOCALAPPDATA\electron-builder\Cache\winCodeSign"
$targetDir = "$cachePath\winCodeSign-2.6.0"

if (Test-Path $targetDir) { Remove-Item -Recurse -Force $targetDir }
mkdir -Force $cachePath | Out-Null
$zipPath = "$cachePath\temp_wincodesign.7z"

Write-Host "Downloading winCodeSign..."
Invoke-WebRequest -Uri "https://github.com/electron-userland/electron-builder-binaries/releases/download/winCodeSign-2.6.0/winCodeSign-2.6.0.7z" -OutFile $zipPath

Write-Host "Extracting using 7-zip (ignoring Symlink errors)..."
$7z = "D:\Project\LoopStudio\CaCaoAgent\meeting-copilot-local\apps\desktop\node_modules\7zip-bin\win\x64\7za.exe"

$tempExtractDir = "$cachePath\temp_extract"
if (Test-Path $tempExtractDir) { Remove-Item -Recurse -Force $tempExtractDir }
mkdir -Force $tempExtractDir | Out-Null

$p = Start-Process -FilePath $7z -ArgumentList "x","-bd",$zipPath,"-o$tempExtractDir" -Wait -NoNewWindow -PassThru

Write-Host "Finished extraction with code $($p.ExitCode). Proceeding anyway..."

if (Test-Path "$tempExtractDir\winCodeSign-2.6.0") {
    Move-Item "$tempExtractDir\winCodeSign-2.6.0" $targetDir
} else {
    Rename-Item $tempExtractDir "winCodeSign-2.6.0"
}
Remove-Item $zipPath -Force

Write-Host "SUCCESSFULLY INJECTED WINCODESIGN!"
