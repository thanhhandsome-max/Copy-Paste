# Script xóa các file JS/HTML cũ sau khi migrate sang TS/TSX
# CHỈ CHẠY SAU KHI ĐÃ TEST KỸ CÀNG!

Write-Host "⚠️  CẢNH BÁO: Script này sẽ XÓA các file JS/HTML cũ!" -ForegroundColor Red
Write-Host ""
Write-Host "Các file sẽ bị xóa:" -ForegroundColor Yellow
Write-Host "  - src/app.js"
Write-Host "  - src/server.js"
Write-Host "  - src/config/db.js"
Write-Host "  - src/models/landmark.model.js"
Write-Host "  - src/controllers/landmark.controller.js"
Write-Host "  - src/routes/landmark.routes.js"
Write-Host "  - src/public/*.html"
Write-Host "  - src/public/js/ar-demo.js"
Write-Host ""

$response = Read-Host "Bạn đã test kỹ và chắc chắn muốn xóa? (yes/no)"

if ($response -ne "yes") {
    Write-Host "Đã hủy. Không xóa file nào." -ForegroundColor Green
    exit 0
}

Write-Host ""
Write-Host "🗑️  Đang xóa file cũ..." -ForegroundColor Yellow

# Backup trước khi xóa
$backupDir = "backup_old_files_$(Get-Date -Format 'yyyyMMdd_HHmmss')"
Write-Host "📦 Tạo backup tại: $backupDir" -ForegroundColor Cyan
New-Item -ItemType Directory -Path $backupDir -Force | Out-Null

# Backup backend JS files
$filesToBackup = @(
    "src/app.js",
    "src/server.js", 
    "src/config/db.js",
    "src/models/landmark.model.js",
    "src/controllers/landmark.controller.js",
    "src/routes/landmark.routes.js"
)

foreach ($file in $filesToBackup) {
    if (Test-Path $file) {
        $backupPath = Join-Path $backupDir $file
        $backupFolder = Split-Path $backupPath -Parent
        New-Item -ItemType Directory -Path $backupFolder -Force | Out-Null
        Copy-Item $file $backupPath
        Write-Host "  ✓ Backed up: $file" -ForegroundColor Green
    }
}

# Backup HTML files
$htmlFiles = Get-ChildItem "src/public/*.html" -File
foreach ($file in $htmlFiles) {
    $backupPath = Join-Path $backupDir "src/public" $file.Name
    $backupFolder = Split-Path $backupPath -Parent
    New-Item -ItemType Directory -Path $backupFolder -Force | Out-Null
    Copy-Item $file.FullName $backupPath
    Write-Host "  ✓ Backed up: $($file.Name)" -ForegroundColor Green
}

# Backup JS files
if (Test-Path "src/public/js/ar-demo.js") {
    $backupPath = Join-Path $backupDir "src/public/js/ar-demo.js"
    $backupFolder = Split-Path $backupPath -Parent
    New-Item -ItemType Directory -Path $backupFolder -Force | Out-Null
    Copy-Item "src/public/js/ar-demo.js" $backupPath
    Write-Host "  ✓ Backed up: ar-demo.js" -ForegroundColor Green
}

Write-Host ""
Write-Host "🗑️  Xóa file cũ..." -ForegroundColor Yellow

# Xóa backend JS files
foreach ($file in $filesToBackup) {
    if (Test-Path $file) {
        Remove-Item $file -Force
        Write-Host "  ✓ Deleted: $file" -ForegroundColor Red
    }
}

# Xóa HTML files
foreach ($file in $htmlFiles) {
    Remove-Item $file.FullName -Force
    Write-Host "  ✓ Deleted: $($file.Name)" -ForegroundColor Red
}

# Xóa ar-demo.js
if (Test-Path "src/public/js/ar-demo.js") {
    Remove-Item "src/public/js/ar-demo.js" -Force
    Write-Host "  ✓ Deleted: ar-demo.js" -ForegroundColor Red
}

Write-Host ""
Write-Host "✅ HOÀN TẤT!" -ForegroundColor Green
Write-Host ""
Write-Host "📦 Backup lưu tại: $backupDir" -ForegroundColor Cyan
Write-Host "🚀 Project giờ chỉ dùng TypeScript + React!" -ForegroundColor Green
Write-Host ""
Write-Host "Nếu có vấn đề, restore từ backup:" -ForegroundColor Yellow
Write-Host "  Copy-Item -Recurse -Force ""$backupDir\*"" ." -ForegroundColor White
