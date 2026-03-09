# Frontend Unit Testing Guide

## Overview

This guide covers the comprehensive unit testing setup for the MLA Frontend microservice. The testing infrastructure includes:

- **Jest** - Testing framework
- **React Testing Library** - Component testing utilities
- **Cypress** - E2E testing (optional)
- **GitHub Actions** - CI/CD pipeline
- **Code Coverage** - Coverage reporting and tracking

## Test Structure

```
frontend/
├── src/
│   ├── components/
│   │   ├── __tests__/           # Component tests
│   │   │   ├── Login.test.js
│   │   │   ├── Signup.test.js
│   │   │   ├── Navbar.test.js
│   │   │   └── ...
│   │   └── *.js                 # Components
│   ├── __tests__/               # App-level tests
│   │   ├── App.test.js
│   │   └── mocks.js
│   └── setupTests.js            # Test configuration
├── jest.config.js               # Jest configuration
├── test.sh                       # Test runner script
├── test.bat                      # Windows test runner
└── pre-commit                    # Pre-commit hook
```

## Installation

### 1. Install Dependencies

```bash
cd frontend
npm install
```

### 2. Install Pre-commit Hook (optional)

```bash
# Copy the pre-commit hook
cp pre-commit .git/hooks/pre-commit
chmod +x .git/hooks/pre-commit
```

## Running Tests

### Quick Test Commands

```bash
# Run all tests in watch mode
npm test

# Run all tests (CI mode)
npm run test:ci

# Run tests with coverage report
npm run test:coverage

# Run specific test file
npm test -- Login.test.js

# Run tests matching pattern
npm test -- --testNamePattern="login"
```

### Using Test Runner Scripts

#### Linux/macOS

```bash
chmod +x test.sh

# Run all tests
./test.sh all

# Run unit tests only
./test.sh unit

# Run with coverage
./test.sh coverage

# Run linter
./test.sh lint

# Run full CI pipeline
./test.sh ci

# Run in watch mode
./test.sh watch
```

#### Windows

```cmd
# Run all tests
test.bat all

# Run unit tests only
test.bat unit

# Run with coverage
test.bat coverage

# Run full CI pipeline
test.bat ci
```

## Test Files

### Component Tests

#### Login Component (`Login.test.js`)

Tests login functionality including:
- Form rendering
- Input value changes
- Form submission
- Error handling
- Successful login flow
- localStorage persistence

```bash
npm test -- Login.test.js
```

#### Signup Component (`Signup.test.js`)

Tests signup functionality including:
- Form rendering
- Input validation
- Account creation
- Error handling

#### Dashboard Component (`Dashboard.test.js`)

Tests dashboard features including:
- User data display
- Widget rendering
- Navigation

#### Other Components

- `Navbar.test.js` - Navigation bar functionality
- `Statistics.test.js` - Statistics display
- `Journal.test.js` - Journal entry management
- `Nutrition.test.js` - Nutrition tracking
- `GoLive.test.js` - Live streaming features
- `Footer.test.js` - Footer component
- `LandingPage.test.js` - Landing page
- `ForgotPassword.test.js` - Password reset

### App-Level Tests

#### App.test.js

Tests overall application behavior:
- Component rendering
- Authentication state
- localStorage persistence
- Navigation flows

## Writing Tests

### Basic Component Test Template

```javascript
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import MyComponent from './MyComponent';

describe('MyComponent', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    localStorage.clear();
  });

  const renderComponent = () => {
    return render(
      <BrowserRouter>
        <MyComponent />
      </BrowserRouter>
    );
  };

  test('renders component', () => {
    renderComponent();
    expect(screen.getByRole('document')).toBeInTheDocument();
  });

  test('handles user interaction', async () => {
    const user = userEvent.setup();
    renderComponent();
    
    const button = screen.getByRole('button', { name: /submit/i });
    await user.click(button);
    
    expect(button).toBeInTheDocument();
  });
});
```

### Testing Best Practices

1. **Use `screen` queries** instead of `getByTestId`
   ```javascript
   // Good
   screen.getByRole('button', { name: /login/i })
   
   // Avoid
   screen.getByTestId('login-button')
   ```

2. **Mock external dependencies**
   ```javascript
   jest.mock('axios');
   jest.mock('react-router-dom', () => ({...}));
   ```

3. **Test user behavior, not implementation**
   ```javascript
   // Good
   await user.type(input, 'test');
   
   // Avoid
   fireEvent.change(input, { target: { value: 'test' } });
   ```

4. **Wait for async operations**
   ```javascript
   await waitFor(() => {
     expect(mockFunction).toHaveBeenCalled();
   });
   ```

5. **Clean up after tests**
   ```javascript
   beforeEach(() => {
     jest.clearAllMocks();
     localStorage.clear();
   });
   ```

## Code Coverage

### Viewing Coverage Reports

After running tests with coverage:

```bash
npm run test:coverage

# Open HTML report
open coverage/lcov-report/index.html  # macOS
xdg-open coverage/lcov-report/index.html  # Linux
start coverage/lcov-report/index.html  # Windows
```

### Coverage Thresholds

Current thresholds (in `jest.config.js`):

```javascript
coverageThreshold: {
  global: {
    branches: 60,
    functions: 60,
    lines: 70,
    statements: 70,
  },
}
```

To update thresholds:

1. Edit `jest.config.js`
2. Modify the `coverageThreshold` values
3. Re-run tests

### Improving Coverage

```bash
# Find untested files
npm run test:coverage

# Check coverage/lcov-report/index.html for files below threshold

# Add tests for low-coverage files
# Re-run coverage check
```

## Debugging Tests

### Debug Mode

```bash
# Run tests in Node debugger
./test.sh debug

# Or manually
node --inspect-brk node_modules/.bin/jest --runInBand
```

Then open `chrome://inspect` in Chrome.

### Console Output

```javascript
// Print debugging info
console.log('Debug info:', value);
screen.debug(); // Print DOM
```

### Watch Mode

```bash
npm test

# Type 'a' to run all tests
# Type 'p' to filter by filename
# Type 't' to filter by test name
```

## GitHub Actions CI/CD

### Pipeline Stages

1. **Test** - Run unit tests on multiple Node versions (14, 16, 18)
2. **Build** - Build the application
3. **Docker Build** - Build Docker image (on push to main/develop)
4. **Security Scan** - Run npm audit and Snyk
5. **Quality Gate** - Check coverage thresholds
6. **E2E Tests** - Run Cypress tests (optional)

### Workflow Files

- `.github/workflows/frontend-ci.yml` - Main CI pipeline
- `.github/workflows/e2e-tests.yml` - E2E tests

### Setting Up Secrets

For CI/CD to work with Docker and external services:

```bash
# In GitHub repository settings, add secrets:
DOCKER_USERNAME      # Docker Hub username
DOCKER_PASSWORD      # Docker Hub token
SNYK_TOKEN          # Snyk security token (optional)
SLACK_WEBHOOK       # Slack webhook for notifications (optional)
```

### Viewing CI Results

1. Go to GitHub repository
2. Click "Actions" tab
3. Select workflow run
4. View test results, coverage, artifacts

## Common Issues & Solutions

### Tests Timing Out

```javascript
jest.setTimeout(10000); // Increase timeout
```

### Module Not Found

```javascript
jest.mock('module-name', () => ({
  default: jest.fn(),
}));
```

### localStorage Not Working

Already mocked in `setupTests.js`, but verify:

```javascript
expect(localStorage.getItem('key')).toBe('value');
```

### Async Tests Failing

```javascript
// Always wait for async operations
await waitFor(() => {
  expect(element).toBeInTheDocument();
});

// Or use async/await
test('async test', async () => {
  await userEvent.click(button);
  // ... assertions
});
```

## Performance

### Parallel Execution

Tests run in parallel by default. Control with:

```javascript
// Force serial execution if needed
jest --runInBand
```

### Skip Tests

```javascript
test.skip('slow test', () => {
  // ... won't run
});

describe.skip('slow suite', () => {
  // ... won't run
});
```

## Pre-commit Hooks

Automatically run tests before committing:

```bash
# Setup hook
chmod +x pre-commit
cp pre-commit .git/hooks/pre-commit

# Now tests run before each commit
git commit -m "message"
```

To bypass pre-commit:

```bash
git commit --no-verify
```

## Integration with IDE

### VS Code

Install extensions:
- Jest Extension
- Test Explorer UI

### WebStorm/IntelliJ

Built-in Jest support - just right-click test file and "Run Tests"

## Resources

- [Jest Documentation](https://jestjs.io/)
- [React Testing Library](https://testing-library.com/react)
- [Testing Best Practices](https://kentcdodds.com/blog/common-mistakes-with-react-testing-library)
- [Async Testing](https://testing-library.com/docs/dom-testing-library/async-queries)

## CI Pipeline Status

Check current build status: [![Frontend CI/CD](https://github.com/your-repo/actions/workflows/frontend-ci.yml/badge.svg)](https://github.com/your-repo/actions)

## Support

For issues with tests:
1. Check test output for error messages
2. Review test file for similar tests
3. Check GitHub Actions logs
4. Consult testing documentation

---

**Last Updated:** February 2026
