@echo off
cd src\components\User\Canevas
if exist "Canevas.module.css" (
    ren "Canevas.module.css" "Canevas.css"
    echo ✓ Canevas.module.css renommé en Canevas.css
) else (
    echo ✗ Fichier Canevas.module.css introuvable
)
pause
