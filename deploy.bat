@echo off
chcp 65001 >nul
echo ============================================
echo    🍳 食用手册 - GitHub Pages 部署脚本
echo ============================================
echo.

:: 检查 Git
git --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ 未找到 Git，请先安装 Git
    pause
    exit /b 1
)

:: 获取用户名
set /p GITHUB_USER="请输入你的 GitHub 用户名: "
if "%GITHUB_USER%"=="" (
    echo ❌ 用户名不能为空
    pause
    exit /b 1
)

echo.
echo ✅ 用户名: %GITHUB_USER%
echo 📦 仓库名: food-manual
echo.

:: 设置远程仓库
git remote remove origin 2>nul
git remote add origin https://github.com/%GITHUB_USER%/food-manual.git

echo 🚀 正在推送到 GitHub...
echo 💡 如果弹出登录窗口，请用你的 GitHub 账号登录
echo.

git push -u origin main

if %errorlevel% neq 0 (
    echo.
    echo ❌ 推送失败！请检查：
    echo    1. 是否已在 GitHub 创建了 food-manual 仓库？
    echo    2. GitHub 用户名是否正确？
    echo    3. 网络连接是否正常？
    echo.
    echo 🔗 创建仓库: https://github.com/new
    pause
    exit /b 1
)

echo.
echo ============================================
echo   ✅ 推送成功！
echo ============================================
echo.
echo 🔗 接下来启用 GitHub Pages:
echo    1. 打开 https://github.com/%GITHUB_USER%/food-manual/settings/pages
echo    2. "Source" 选择 "Deploy from a branch"
echo    3. "Branch" 选择 "main" 然后点 "Save"
echo.
echo 🎉 几分钟后，网站链接为:
echo    https://%GITHUB_USER%.github.io/food-manual/
echo.
start "" "https://github.com/%GITHUB_USER%/food-manual/settings/pages"

pause
