@echo off
REM Build script for QAgents VS Code Extension (Windows)

echo Building QAgents Helper Extension...

REM Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo Node.js is not installed. Please install Node.js first.
    exit /b 1
)

REM Check if npm is installed
where npm >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo npm is not installed. Please install npm first.
    exit /b 1
)

REM Install dependencies
echo Installing dependencies...
call npm install

REM Compile TypeScript
echo Compiling TypeScript...
call npm run compile

if %ERRORLEVEL% NEQ 0 (
    echo Compilation failed!
    exit /b 1
)

REM Package extension
echo Packaging extension...
call npm run package

if %ERRORLEVEL% EQU 0 (
    echo Extension built successfully!
    echo.
    echo VSIX file created:
    dir /b *.vsix
    echo.
    echo To install:
    echo   1. Open VS Code
    echo   2. Go to Extensions (Ctrl+Shift+X^)
    echo   3. Click '...' menu -^> 'Install from VSIX...'
    echo   4. Select the .vsix file
    echo.
    echo Or install via command line:
    echo   code --install-extension qagents-helper-1.0.0.vsix
) else (
    echo Packaging failed!
    exit /b 1
)