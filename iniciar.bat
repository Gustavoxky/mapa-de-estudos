@echo off
chcp 65001 >nul
cd /d "%~dp0"
node -e "const [a,b]=process.versions.node.split('.').map(Number);process.exit(a>20||(a===20&&b>=9)?0:1)" >nul 2>nul
if errorlevel 1 (
  echo O app precisa do Node.js 20.9 ou mais novo.
  echo Instale em https://nodejs.org/pt/download e abra este arquivo de novo.
  pause
  exit /b 1
)
node local\iniciar.mjs %*
if errorlevel 1 pause
