@echo off
REM Gameplay TikTok/Reels/Shorts Publisher v2.0 - Windows wrapper

REM Check for Node.js
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo Error: Node.js is required but not installed.
    echo Please install Node.js 18+ from https://nodejs.org/
    exit /b 1
)

REM Run the CLI
node "%~dp0src\index.js" %*