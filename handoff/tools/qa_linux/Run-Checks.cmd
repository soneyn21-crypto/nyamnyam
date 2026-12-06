@echo off
setlocal
powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%~dp0Run-Checks.ps1" %*
set "NYAM_CHECK_EXIT=%errorlevel%"
if "%~1"=="" pause
exit /b %NYAM_CHECK_EXIT%
