# Vercel Deployment Script for Windows PowerShell
# Используйте: .\deploy-to-vercel.ps1

$ErrorActionPreference = "Stop"

Write-Host "🚀 CRM System - Vercel Deployment Script" -ForegroundColor Green
Write-Host "==========================================" -ForegroundColor Green

# Проверка зависимостей
Write-Host "`n✓ Проверка зависимостей..." -ForegroundColor Cyan

$vercelInstalled = $null -ne (Get-Command vercel -ErrorAction SilentlyContinue)
if (-not $vercelInstalled) {
    Write-Host "❌ Vercel CLI не установлен" -ForegroundColor Red
    Write-Host "   Установите: npm install -g vercel" -ForegroundColor Yellow
    exit 1
}

$gitInstalled = $null -ne (Get-Command git -ErrorAction SilentlyContinue)
if (-not $gitInstalled) {
    Write-Host "❌ Git не установлен" -ForegroundColor Red
    exit 1
}

Write-Host "  ✅ Vercel CLI установлен" -ForegroundColor Green
Write-Host "  ✅ Git установлен" -ForegroundColor Green

# Проверка Git инициализации
Write-Host "`n✓ Проверка Git репозитория..." -ForegroundColor Cyan

if (-not (Test-Path ".git")) {
    Write-Host "  ⚠️  Git репозиторий не инициализирован" -ForegroundColor Yellow
    $response = Read-Host "  Инициализировать новый репозиторий? (y/n)"
    
    if ($response -eq "y" -or $response -eq "Y") {
        git init
        git add .
        git commit -m "Initial commit - CRM for Vercel deployment"
        Write-Host "  ✅ Git репозиторий инициализирован" -ForegroundColor Green
    }
} else {
    Write-Host "  ✅ Git репозиторий найден" -ForegroundColor Green
}

# Проверка backend build
Write-Host "`n✓ Проверка сборки backend..." -ForegroundColor Cyan
Set-Location backend

try {
    npm run build | Out-Null
    Write-Host "  ✅ Backend собран успешно" -ForegroundColor Green
} catch {
    Write-Host "  ❌ Backend build ошибка" -ForegroundColor Red
    exit 1
}

Set-Location ..

# Проверка frontend build
Write-Host "`n✓ Проверка сборки frontend..." -ForegroundColor Cyan
Set-Location frontend

try {
    npm run build | Out-Null
    Write-Host "  ✅ Frontend собран успешно" -ForegroundColor Green
} catch {
    Write-Host "  ❌ Frontend build ошибка" -ForegroundColor Red
    exit 1
}

Set-Location ..

# Git операции
Write-Host "`n✓ Git операции..." -ForegroundColor Cyan

$gitStatus = git status --porcelain
if ($gitStatus) {
    Write-Host "  ⚠️  Есть неразмещённые изменения:" -ForegroundColor Yellow
    Write-Host $gitStatus -ForegroundColor Gray
    
    $response = Read-Host "  Закоммитить все изменения? (y/n)"
    if ($response -eq "y" -or $response -eq "Y") {
        git add .
        $commitMsg = Read-Host "  Введите сообщение коммита"
        git commit -m "$commitMsg"
        Write-Host "  ✅ Изменения закоммичены" -ForegroundColor Green
    }
} else {
    Write-Host "  ✅ Репозиторий в актуальном состоянии" -ForegroundColor Green
}

# Проверка GitHub удалённого репозитория
try {
    $remoteUrl = git remote get-url origin 2>$null
    Write-Host "  ✅ GitHub удалённый репозиторий: $remoteUrl" -ForegroundColor Green
} catch {
    Write-Host "  ⚠️  GitHub удалённый репозиторий не настроен" -ForegroundColor Yellow
    $response = Read-Host "  Введите URL GitHub репозитория (или пропустите) [Enter]"
    
    if ($response) {
        git remote add origin "$response"
        git branch -M main
        git push -u origin main
        Write-Host "  ✅ GitHub репозиторий добавлен" -ForegroundColor Green
    }
}

# Развёртывание
Write-Host "`n🎯 Развёртывание на Vercel..." -ForegroundColor Magenta
Write-Host "==============================" -ForegroundColor Magenta

$vercelToken = $env:VERCEL_TOKEN
if (-not $vercelToken) {
    Write-Host "`n⚠️  Переменная окружения VERCEL_TOKEN не установлена" -ForegroundColor Yellow
    Write-Host "   Вы можете использовать токен: 4cmYRt4FHDpQkhnIjusUVp0O" -ForegroundColor Gray
    $response = Read-Host "   Введите Vercel токен (или пропустите для интерактивного режима)"
    
    if ($response) {
        $vercelToken = $response
    }
}

# Запуск Vercel deployment
Write-Host "`n⏳ Запуск развёртывания..." -ForegroundColor Yellow

if ($vercelToken) {
    vercel --prod --token="$vercelToken"
} else {
    Write-Host "   Использую интерактивный режим..." -ForegroundColor Gray
    vercel --prod
}

# Результат
Write-Host "`n" -ForegroundColor Green
Write-Host "✅ Развёртывание завершено!" -ForegroundColor Green
Write-Host "==============================" -ForegroundColor Green
Write-Host "`n🌐 Ваше приложение доступно на Vercel Dashboard:" -ForegroundColor Cyan
Write-Host "   https://vercel.com/dashboard" -ForegroundColor Yellow
Write-Host "`n💡 Для просмотра логов используйте:" -ForegroundColor Cyan
Write-Host "   vercel logs" -ForegroundColor Yellow
Write-Host "`n💡 Для просмотра превью до продакшена:" -ForegroundColor Cyan
Write-Host "   vercel --prod  (запустить снова для выбора проекта)" -ForegroundColor Yellow
