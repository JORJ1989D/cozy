@echo off
title Cozy
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0hub\serve.ps1"
if errorlevel 1 pause
