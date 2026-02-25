#!/bin/bash
# Frontend Testing Suite Runner

set -e

echo "=== MLA Frontend Testing Suite ==="
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_header() {
    echo -e "${BLUE}▶ $1${NC}"
}

print_success() {
    echo -e "${GREEN}✓ $1${NC}"
}

print_error() {
    echo -e "${RED}✗ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠ $1${NC}"
}

# Check if we're in the frontend directory
if [ ! -f "package.json" ]; then
    print_error "package.json not found. Please run this script from the frontend directory."
    exit 1
fi

# Parse command line arguments
TEST_TYPE=${1:-all}
COVERAGE=${2:-false}

case $TEST_TYPE in
    unit)
        print_header "Running Unit Tests"
        npm test -- --testPathPattern="__tests__|\.test\." --coverage=$COVERAGE --watchAll=false
        print_success "Unit tests completed"
        ;;
    
    coverage)
        print_header "Running Tests with Coverage Report"
        npm run test:coverage
        print_success "Coverage report generated"
        
        # Display coverage summary
        if [ -f "coverage/coverage-summary.json" ]; then
            print_header "Coverage Summary:"
            cat coverage/coverage-summary.json | grep -A 4 '"total"'
        fi
        ;;
    
    cypress)
        print_header "Running Cypress E2E Tests"
        if [ -d "cypress" ]; then
            npm run cy:run
            print_success "Cypress tests completed"
        else
            print_warning "Cypress not configured"
        fi
        ;;
    
    lint)
        print_header "Running Linter"
        npm run lint:check || true
        print_success "Linting completed"
        ;;
    
    lint-fix)
        print_header "Running Linter with Auto-fix"
        npm run lint
        print_success "Linting completed and fixed"
        ;;
    
    security)
        print_header "Running Security Audit"
        npm audit --audit-level=moderate || true
        print_warning "Security audit completed (warnings may not be critical)"
        ;;
    
    ci)
        print_header "Running CI Pipeline (all checks)"
        
        print_header "1. Installing dependencies"
        npm install
        
        print_header "2. Running linter"
        npm run lint:check || true
        
        print_header "3. Running unit tests with coverage"
        npm run test:ci
        
        print_header "4. Building application"
        npm run build
        
        print_header "5. Running security audit"
        npm audit --audit-level=moderate || true
        
        print_success "CI pipeline completed"
        ;;
    
    watch)
        print_header "Running Tests in Watch Mode"
        npm test
        ;;
    
    debug)
        print_header "Running Tests in Debug Mode"
        node --inspect-brk node_modules/.bin/jest --runInBand
        ;;
    
    all)
        print_header "Running Full Test Suite"
        
        print_header "1. Linting"
        npm run lint:check || true
        
        print_header "2. Unit Tests with Coverage"
        npm run test:coverage
        
        print_header "3. Building"
        npm run build
        
        print_header "4. Security Audit"
        npm audit --audit-level=moderate || true
        
        if [ -d "cypress" ]; then
            print_header "5. E2E Tests (Cypress)"
            npm run cy:run
        fi
        
        print_success "Full test suite completed!"
        ;;
    
    *)
        echo "Usage: $0 {unit|coverage|cypress|lint|lint-fix|security|ci|watch|debug|all}"
        echo ""
        echo "Commands:"
        echo "  unit       - Run unit tests only"
        echo "  coverage   - Run tests with coverage report"
        echo "  cypress    - Run Cypress E2E tests"
        echo "  lint       - Check code with linter"
        echo "  lint-fix   - Fix linting issues automatically"
        echo "  security   - Run npm audit"
        echo "  ci         - Run CI pipeline (all checks)"
        echo "  watch      - Run tests in watch mode"
        echo "  debug      - Run tests in debug mode"
        echo "  all        - Run full test suite (default)"
        echo ""
        exit 1
        ;;
esac

echo ""
print_success "Test suite execution completed!"
