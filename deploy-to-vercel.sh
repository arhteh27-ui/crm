#!/bin/bash
# Vercel Deployment Script
# Используйте: ./deploy-to-vercel.sh

set -e

echo "🚀 CRM System - Vercel Deployment Script"
echo "=========================================="

# Проверка зависимостей
echo "✓ Проверка зависимостей..."
if ! command -v vercel &> /dev/null; then
    echo "❌ Vercel CLI не установлен"
    echo "   Установите: npm install -g vercel"
    exit 1
fi

if ! command -v git &> /dev/null; then
    echo "❌ Git не установлен"
    exit 1
fi

# Проверка статуса репозитория
echo "✓ Проверка статуса Git..."
if [ ! -d ".git" ]; then
    echo "⚠️  Git репозиторий не инициализирован"
    read -p "Инициализировать новый репозиторий? (y/n) " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        git init
        git add .
        git commit -m "Initial commit - CRM for Vercel deployment"
    fi
fi

# Проверка build
echo "✓ Проверка сборки backend..."
cd backend
if ! npm run build; then
    echo "❌ Backend build ошибка"
    exit 1
fi
cd ..

echo "✓ Проверка сборки frontend..."
cd frontend
if ! npm run build; then
    echo "❌ Frontend build ошибка"
    exit 1
fi
cd ..

# Git операции
echo "✓ Git операции..."
if [ -n "$(git status --porcelain)" ]; then
    echo "  - Есть неразмещённые изменения"
    read -p "Закоммитить все изменения? (y/n) " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        git add .
        read -p "Введите сообщение коммита: " COMMIT_MSG
        git commit -m "$COMMIT_MSG"
    fi
fi

# Проверка GitHub удалённого репозитория
if ! git remote get-url origin &> /dev/null; then
    echo "⚠️  GitHub удалённый репозиторий не настроен"
    read -p "Введите URL GitHub репозитория (or пропустите): " REPO_URL
    if [ -n "$REPO_URL" ]; then
        git remote add origin "$REPO_URL"
        git branch -M main
        git push -u origin main
    fi
fi

# Развёртывание
echo ""
echo "🎯 Развёртывание на Vercel..."
echo "=============================="

if [ -z "$VERCEL_TOKEN" ]; then
    echo "⚠️  Переменная VERCEL_TOKEN не установлена"
    echo "   Используйте токен: 4cmYRt4FHDpQkhnIjusUVp0O"
    read -p "Введите Vercel токен: " VERCEL_TOKEN
fi

# Развёртывание
if [ -n "$VERCEL_TOKEN" ]; then
    vercel --prod --token="$VERCEL_TOKEN"
else
    vercel --prod
fi

echo ""
echo "✅ Развёртывание завершено!"
echo "=============================="
echo ""
echo "🌐 Ваше приложение доступно на Vercel Dashboard:"
echo "   https://vercel.com/dashboard"
echo ""
echo "💡 Для просмотра логов используйте:"
echo "   vercel logs"
echo ""
