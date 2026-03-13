@echo off
REM Frontend Testing Suite Runner for Windows

setlocal enabledelayedexpansion

echo.
echo === MLA Frontend Testing Suite ===
echo.

REM Check if we're in the frontend directory
if not exist package.json (
    echo ERROR: package.json not found. Run this from the frontend directory.
    exit /b 1
)

REM Parse command line argument
set TEST_TYPE=%1
if "%TEST_TYPE%"=="" set TEST_TYPE=all

echo Running: %TEST_TYPE%

if "%TEST_TYPE%"=="unit" (
    echo Running Unit Tests...
    call npm test -- --testPathPattern="__tests__|\.test\." --coverage=false --watchAll=false
    echo Unit tests completed
) else if "%TEST_TYPE%"=="coverage" (
    echo Running Tests with Coverage Report...
    call npm run test:coverage
    echo Coverage report generated
) else if "%TEST_TYPE%"=="cypress" (
    if exist cypress (
        echo Running Cypress E2E Tests...
        call npm run cy:run
        echo Cypress tests completed
    ) else (
        echo WARNING: Cypress not configured
    )
) else if "%TEST_TYPE%"=="lint" (
    echo Running Linter...
    call npm run lint:check
    echo Linting completed
) else if "%TEST_TYPE%"=="lint-fix" (
    echo Running Linter with Auto-fix...
    call npm run lint
    echo Linting completed
) else if "%TEST_TYPE%"=="security" (
    echo Running Security Audit...
    call npm audit --audit-level=moderate
    echo Security audit completed
) else if "%TEST_TYPE%"=="ci" (
    echo Running CI Pipeline...
    echo 1. Installing dependencies
    call npm install
    
    echo 2. Running linter
    call npm run lint:check
    
    echo 3. Running unit tests with coverage
    call npm run test:ci
    
    echo 4. Building application
    call npm run build
    
    echo 5. Running security audit
    call npm audit --audit-level=moderate
    
    echo CI pipeline completed
) else if "%TEST_TYPE%"=="watch" (
    echo Running Tests in Watch Mode...
    call npm test
) else if "%TEST_TYPE%"=="all" (
    echo Running Full Test Suite...
    
    echo 1. Linting
    call npm run lint:check
    
    echo 2. Unit Tests with Coverage
    call npm run test:coverage
    
    echo 3. Building
    call npm run build
    
    echo 4. Security Audit
    call npm audit --audit-level=moderate
    
    if exist cypress (
        echo 5. E2E Tests (Cypress)
        call npm run cy:run
    )
    
    echo Full test suite completed!
) else (
    echo Usage: test.bat {unit^|coverage^|cypress^|lint^|lint-fix^|security^|ci^|watch^|all}
    echo.
    echo Commands:
    echo   unit      - Run unit tests only
    echo   coverage  - Run tests with coverage report
    echo   cypress   - Run Cypress E2E tests
    echo   lint      - Check code with linter
    echo   lint-fix  - Fix linting issues automatically
    echo   security  - Run npm audit
    echo   ci        - Run CI pipeline (all checks)
    echo   watch     - Run tests in watch mode
    echo   all       - Run full test suite (default)
    exit /b 1
)

echo.
echo Test suite execution completed!
endlocal
