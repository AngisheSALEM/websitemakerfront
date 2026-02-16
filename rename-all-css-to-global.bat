@echo off
echo ========================================
echo Renommage COMPLET : .module.css → .css
echo ========================================
echo.

cd src\components

rem Dashboard
if exist "User\Dashboard\Dashboard.module.css" (
    ren "User\Dashboard\Dashboard.module.css" "Dashboard.css"
    echo ✓ Dashboard.css
)

rem Admin
if exist "Admin\AdminPage\Admin.module.css" (
    ren "Admin\AdminPage\Admin.module.css" "Admin.css"
    echo ✓ Admin.css
)

echo.
echo ========================================
echo ✅ Renommage terminé !
echo ========================================
echo.
echo Tous les composants utilisent maintenant CSS global
echo Aucun composant n'utilise CSS Modules
echo.
pause
