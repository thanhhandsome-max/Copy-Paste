# Dataset Organizer Script
# Automatically organize uploaded images into training dataset structure

param(
    [string]$UploadsDir = "D:\WIN\2025\HackAthon\my-app\uploads",
    [string]$DatasetDir = "D:\WIN\2025\HackAthon\my-app\ar-ai\dataset\train"
)

Write-Host "Organizing uploaded images into dataset structure..."

# Create dataset folders
$box1Dir = Join-Path $DatasetDir "box1"
$box2Dir = Join-Path $DatasetDir "box2"
New-Item -ItemType Directory -Force -Path $box1Dir | Out-Null
New-Item -ItemType Directory -Force -Path $box2Dir | Out-Null

# Get all image files from uploads
$images = Get-ChildItem -Path $UploadsDir -Filter "*.png" -ErrorAction SilentlyContinue

if ($images.Count -eq 0) {
    Write-Host "No images found in $UploadsDir"
    exit 0
}

Write-Host "Found $($images.Count) images"

$box1Count = 0
$box2Count = 0

foreach ($img in $images) {
    # Parse label from filename (format: timestamp_label.png)
    if ($img.Name -match '_(\w+)\.png$') {
        $label = $matches[1]
        
        if ($label -eq "box1") {
            Copy-Item $img.FullName -Destination $box1Dir -Force
            $box1Count++
            Write-Host "  ✓ $($img.Name) → box1/"
        }
        elseif ($label -eq "box2") {
            Copy-Item $img.FullName -Destination $box2Dir -Force
            $box2Count++
            Write-Host "  ✓ $($img.Name) → box2/"
        }
        else {
            Write-Host "  ? $($img.Name) → unknown label '$label', skipped"
        }
    }
    else {
        Write-Host "  ? $($img.Name) → no label in filename, skipped"
    }
}

Write-Host ""
Write-Host "Summary:"
Write-Host "  box1: $box1Count images"
Write-Host "  box2: $box2Count images"
Write-Host "Dataset ready at: $DatasetDir"
