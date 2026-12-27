@echo off
setlocal
chcp 65001 >nul
cd /d "%~dp0"

set "MSG=%~1"
if "%MSG%"=="" set "MSG=Atualizacao dos arquivos"

echo [1/3] Preparando arquivos...
git add -A
if errorlevel 1 goto erro

echo [2/3] Criando commit...
git diff --cached --quiet
if errorlevel 1 (
    git commit -m "%MSG%"
    if errorlevel 1 goto erro
) else (
    echo Nenhuma alteracao nova para commitar.
)

echo [3/3] Enviando para o GitHub...
git push
if errorlevel 1 goto erro

echo.
echo Pronto! Arquivos enviados para o GitHub.
exit /b 0

:erro
echo.
echo ERRO: algo deu errado. Verifique as mensagens acima.
exit /b 1
