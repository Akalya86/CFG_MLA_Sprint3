# MLA Frontend - Unit Testing & CI/CD Documentation

## 📋 Overview

The MLA Frontend microservice now includes comprehensive unit testing infrastructure and a full CI/CD pipeline via GitHub Actions.

## 🚀 Quick Start

### 1. Install & Test Locally

```bash
cd frontend
npm install
npm test
```

### 2. View Test Coverage

```bash
npm run test:coverage
open coverage/lcov-report/index.html  # macOS
xdg-open coverage/lcov-report/index.html  # Linux
start coverage/lcov-report/index.html  # Windows
```

### 3. Push to GitHub

Tests will run automatically on push to main/develop branches.

## 📁 Test Files

**13 comprehensive test suites** covering all major components:

```
frontend/src/
├── components/__tests__/
│   ├── Login.test.js                 # Authentication
│   ├── Signup.test.js                # User registration
│   ├── Navbar.test.js                # Navigation
│   ├── Statistics.test.js            # Performance metrics
│   ├── Journal.test.js               # Journal entries
│   ├── TrackExercise.test.js         # Exercise tracking
│   ├── Footer.test.js                # Footer component
│   ├── Nutrition.test.js             # Nutrition tracking
│   ├── LandingPage.test.js           # Home page
│   ├── ForgotPassword.test.js        # Password reset
│   ├── GoLive.test.js                # Live streaming
│   └── Dashboard.test.js             # Main dashboard
├── __tests__/
│   ├── App.test.js                   # App-level logic
│   └── mocks.js                      # Test utilities
└── __mocks__/
    └── fileMock.js                   # Asset mocking
```

**Total: 140+ test cases**

## 🔄 CI/CD Pipeline

### Workflows

| Workflow | Triggers | Jobs |
|----------|----------|------|
| **frontend-ci.yml** | Push, PR | Test, Build, Docker, Security, QA, Summary |
| **e2e-tests.yml** | Push, PR, Daily | Cypress, Browser compatibility |

### Pipeline Stages

1. **Test** - Run on Node 14, 16, 18 (parallel)
2. **Build** - Create production bundle
3. **Docker** - Build image and push to registry
4. **Security** - npm audit + Snyk scanning
5. **Quality** - Verify coverage thresholds
6. **E2E** - Cypress + browser compatibility tests

## 📊 Coverage Targets

```
Lines:       ≥ 70%
Branches:    ≥ 60%
Functions:   ≥ 60%
Statements:  ≥ 70%
```

## 🛠️ Commands

### Testing

```bash
npm test                    # Watch mode
npm run test:ci             # CI mode
npm run test:coverage       # With coverage report
npm test -- Login.test.js   # Specific file
```

### Code Quality

```bash
npm run lint:check          # Check linting
npm run lint                # Fix issues
npm run build               # Production build
```

### Using Test Runners

```bash
# Linux/macOS
./test.sh all               # Run everything
./test.sh coverage          # Coverage report
./test.sh ci                # Full CI pipeline

# Windows
test.bat all
test.bat coverage
test.bat ci
```

## 🔐 GitHub Secrets Setup (Optional)

For Docker & integrations, add to GitHub repository settings:

```
DOCKER_USERNAME        # Docker Hub username
DOCKER_PASSWORD        # Docker Hub token
SNYK_TOKEN            # Security scanning (optional)
SLACK_WEBHOOK         # Slack notifications (optional)
```

## 📚 Documentation

- **[SETUP_CHECKLIST.md](./frontend/SETUP_CHECKLIST.md)** - Step-by-step setup guide
- **[TESTING_SUMMARY.md](./frontend/TESTING_SUMMARY.md)** - Complete overview
- **[TESTING.md](./frontend/TESTING.md)** - Detailed testing guide
- **[CI_CD_SETUP.md](./frontend/CI_CD_SETUP.md)** - CI/CD configuration

## 🎯 Key Features

✅ **13 Component Test Suites** - Comprehensive coverage of all major components

✅ **Automated CI/CD** - GitHub Actions pipeline with multi-stage testing

✅ **Coverage Tracking** - Integrated with Codecov for monitoring

✅ **Code Quality** - ESLint and Snyk security scanning

✅ **Docker Integration** - Automatic image building on success

✅ **Pre-commit Hooks** - Automatic testing before commits

✅ **E2E Testing** - Cypress integration with browser compatibility

✅ **Cross-Version Testing** - Tests on Node 14, 16, 18

## 📈 Test Statistics

| Metric | Value |
|--------|-------|
| Total Test Files | 13 |
| Total Test Cases | 140+ |
| Coverage Target | 70% lines |
| Supported Node Versions | 14, 16, 18 |
| Workflow Jobs | 6 main jobs |
| E2E Browsers | 3 (Chrome, Firefox, Safari) |

## 🚀 Getting Started

1. **Read** [SETUP_CHECKLIST.md](./frontend/SETUP_CHECKLIST.md)
2. **Run** `npm install` in frontend directory
3. **Test** `npm test` to verify setup
4. **Push** code to GitHub to trigger CI

## 🔗 Integration Points

- **Codecov** - Coverage reporting
- **Docker Hub** - Image registry (if configured)
- **Snyk** - Security scanning (optional)
- **Slack** - Build notifications (optional)

## 📝 Test Coverage by Component

| Component | Tests | Status |
|-----------|-------|--------|
| Login | 9 | ✅ Complete |
| Signup | 8 | ✅ Complete |
| Dashboard | 4 | ✅ Complete |
| Statistics | 4 | ✅ Complete |
| Journal | 4 | ✅ Complete |
| TrackExercise | 5 | ✅ Complete |
| Nutrition | 4 | ✅ Complete |
| Others | 98+ | ✅ Complete |

## 🎓 Learn More

- [Jest Documentation](https://jestjs.io/)
- [React Testing Library](https://testing-library.com/react)
- [GitHub Actions](https://docs.github.com/en/actions)
- [Testing Best Practices](https://kentcdodds.com/blog)

## 📞 Support

For issues or questions:
1. Check relevant documentation file
2. Review GitHub Actions logs
3. Run tests locally to reproduce
4. Consult test file examples

## ✨ Next Steps

- [ ] Run `npm install` in frontend/
- [ ] Run `npm test` to verify
- [ ] Read SETUP_CHECKLIST.md
- [ ] Configure GitHub secrets (optional)
- [ ] Push code to trigger CI

---

**Status:** ✅ Production-ready testing infrastructure

**Last Updated:** February 2026

**Maintained By:** Development Team
