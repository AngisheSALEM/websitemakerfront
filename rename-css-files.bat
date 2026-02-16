@echo off
echo Renommage des fichiers CSS modules en CSS globaux...

cd src\components

rem AuthForm
if exist "Auth\AuthForm\AuthForm.module.css" (
    ren "Auth\AuthForm\AuthForm.module.css" "AuthForm.css"
    echo ✓ AuthForm.css
)

rem Hosting
if exist "User\Hosting\hosting.module.css" (
    ren "User\Hosting\hosting.module.css" "hosting.css"
    echo ✓ hosting.css
)

rem History
if exist "User\History\History.module.css" (
    ren "User\History\History.module.css" "History.css"
    echo ✓ History.css
)

rem Settings User
if exist "User\settings\settings.module.css" (
    ren "User\settings\settings.module.css" "settings.css"
    echo ✓ settings.css (User)
)

rem Settings Admin
if exist "Admin\settings\settings.module.css" (
    ren "Admin\settings\settings.module.css" "settings.css"
    echo ✓ settings.css (Admin)
)

rem ForgotPassword
if exist "Auth\Forgot\ForgotPassword.module.css" (
    ren "Auth\Forgot\ForgotPassword.module.css" "ForgotPassword.css"
    echo ✓ ForgotPassword.css
)

rem ElementsPanel
if exist "User\Canevas\components\ElementsPanel.module.css" (
    ren "User\Canevas\components\ElementsPanel.module.css" "ElementsPanel.css"
    echo ✓ ElementsPanel.css
)

rem DatabaseSchemaEditor
if exist "User\Canevas\components\DatabaseSchemaEditor\DatabaseSchemaEditor.module.css" (
    ren "User\Canevas\components\DatabaseSchemaEditor\DatabaseSchemaEditor.module.css" "DatabaseSchemaEditor.css"
    echo ✓ DatabaseSchemaEditor.css
)

rem ExportDeployDialog
if exist "User\Canevas\components\ExportDeployDialog\ExportDeployDialog.module.css" (
    ren "User\Canevas\components\ExportDeployDialog\ExportDeployDialog.module.css" "ExportDeployDialog.css"
    echo ✓ ExportDeployDialog.css
)

rem TemplateImporter
if exist "User\Canevas\components\TemplateImporter\TemplateImporter.module.css" (
    ren "User\Canevas\components\TemplateImporter\TemplateImporter.module.css" "TemplateImporter.css"
    echo ✓ TemplateImporter.css
)

echo.
echo ✅ Renommage terminé !
echo.
echo Les fichiers suivants gardent .module.css (déjà migrés) :
echo   - Dashboard.module.css
echo   - Admin.module.css
echo   - Canevas.module.css
echo.
pause
