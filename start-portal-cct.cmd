@echo off
setlocal
where python >nul 2>nul
if %errorlevel%==0 (
  python "%~dp0server.py"
  goto :eof
)

echo Python nao encontrado. Instale o Python 3 para iniciar o portal com o backend oficial.
exit /b 1
