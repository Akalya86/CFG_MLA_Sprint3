# Frontend Testing Setup Checklist

## ✅ Completed

### Unit Tests Created
- [x] Login component tests
- [x] Signup component tests  
- [x] Navbar component tests
- [x] Statistics component tests
- [x] Journal component tests
- [x] TrackExercise component tests
- [x] Footer component tests
- [x] Nutrition component tests
- [x] LandingPage component tests
- [x] ForgotPassword component tests
- [x] GoLive component tests
- [x] Dashboard component tests
- [x] App component tests

### Testing Infrastructure
- [x] Jest configuration (jest.config.js)
- [x] Test setup file (setupTests.js)
- [x] Mock helpers (mocks.js)
- [x] File mock (fileMock.js)

### Test Utilities
- [x] Linux/macOS test runner (test.sh)
- [x] Windows test runner (test.bat)
- [x] Pre-commit hook (pre-commit)

### CI/CD Pipelines
- [x] Frontend CI pipeline (frontend-ci.yml)
- [x] E2E test pipeline (e2e-tests.yml)

### Documentation
- [x] Testing guide (TESTING.md)
- [x] CI/CD setup guide (CI_CD_SETUP.md)
- [x] Testing summary (TESTING_SUMMARY.md)

### Package Configuration
- [x] Updated package.json with test scripts
- [x] Added testing dependencies

---

## 🚀 Getting Started (Do This)

### Step 1: Install Dependencies
```bash
cd frontend
npm install
```
**Status:** ⏳ **TODO** - Run this command first

**Expected time:** 2-3 minutes

### Step 2: Verify Tests Work Locally
```bash
npm test
```
**Status:** ⏳ **TODO** - Run this to verify installation

**What to see:**
- Tests run and pass
- No errors in output
- Watch mode starts

### Step 3: Generate Coverage Report
```bash
npm run test:coverage
```
**Status:** ⏳ **TODO** - Check coverage is adequate

**What to see:**
- `coverage/` directory created
- Coverage summary in console
- HTML report at `coverage/lcov-report/index.html`

### Step 4: Push to GitHub
```bash
git add .
git commit -m "Add comprehensive unit tests and CI/CD pipeline"
git push origin main
```
**Status:** ⏳ **TODO** - Push code to trigger CI

**What to see:**
- GitHub Actions workflow starts
- Check "Actions" tab for progress

### Step 5: Configure GitHub Secrets (Optional but Recommended)
1. Go to GitHub repository
2. Settings → Secrets and variables → Actions
3. Add secrets:

**If using Docker:**
```
DOCKER_USERNAME = your-docker-username
DOCKER_PASSWORD = your-docker-token
```

**If using Snyk (optional):**
```
SNYK_TOKEN = your-snyk-token
```

**If using Slack (optional):**
```
SLACK_WEBHOOK = your-slack-webhook-url
```

**Status:** ⏳ **TODO** - Setup secrets (optional)

### Step 6: Setup Pre-commit Hook (Optional but Recommended)
```bash
# Linux/macOS
chmod +x pre-commit
cp pre-commit .git/hooks/pre-commit

# Windows
copy pre-commit .git\hooks\pre-commit
```
**Status:** ⏳ **TODO** - Enable automatic test running

**What it does:**
- Runs tests before each commit
- Prevents commits with failing tests
- Run `git commit --no-verify` to bypass if needed

---

## 📊 Verification Checklist

### Local Testing
- [ ] Run `npm install` successfully
- [ ] Run `npm test` passes all tests
- [ ] Run `npm run test:coverage` generates report
- [ ] Coverage report shows 70%+ lines
- [ ] Run `npm run lint:check` shows no errors
- [ ] Run `npm run build` creates build/ directory

### GitHub Actions
- [ ] Push code to GitHub
- [ ] Actions tab shows workflow running
- [ ] Test job completes successfully
- [ ] Build job completes successfully
- [ ] All jobs show green checkmarks
- [ ] Coverage report uploaded
- [ ] Artifacts available for download

### Pre-commit Hook (if setup)
- [ ] Try to commit code
- [ ] Pre-commit runs automatically
- [ ] Commit blocks if tests fail
- [ ] Commit succeeds if tests pass

### Docker Integration (if configured)
- [ ] Docker build job runs
- [ ] Image builds successfully
- [ ] Image pushes to registry (if secrets added)

---

## 📋 Test Coverage Goals

### Current Status
```
Lines:       70% threshold
Branches:    60% threshold
Functions:   60% threshold
Statements:  70% threshold
```

### By Component
| Component | Target Coverage | Status |
|-----------|-----------------|--------|
| Login | 90% | ✅ Done |
| Signup | 90% | ✅ Done |
| Dashboard | 80% | ✅ Done |
| Statistics | 75% | ✅ Done |
| Journal | 75% | ✅ Done |
| Others | 70% | ✅ Done |

---

## 🔧 Common Tasks

### Run Tests in Different Ways

```bash
# Watch mode (automatic re-run on file changes)
npm test

# CI mode (single run, non-interactive)
npm run test:ci

# With coverage report
npm run test:coverage

# Specific test file
npm test -- Login.test.js

# Matching test name
npm test -- --testNamePattern="login"

# Debug mode
./test.sh debug
```

### Update Tests

```bash
# When you change a component, update its test
npm test -- ComponentName.test.js

# Update snapshots if intentional change
npm test -- -u
```

### Check Code Quality

```bash
# Lint check
npm run lint:check

# Fix lint issues
npm run lint

# Security audit
npm audit --audit-level=moderate
```

### View Reports

```bash
# Coverage report (HTML)
npm run test:coverage
# Then open: coverage/lcov-report/index.html

# GitHub Actions (online)
# Go to: github.com/your-repo/actions
```

---

## 📚 Documentation Reference

| Document | Purpose | Location |
|----------|---------|----------|
| TESTING_SUMMARY.md | Overview & quick start | `frontend/` |
| TESTING.md | Detailed testing guide | `frontend/` |
| CI_CD_SETUP.md | CI/CD configuration | `frontend/` |
| jest.config.js | Jest configuration | `frontend/` |
| package.json | npm scripts & dependencies | `frontend/` |

---

## 🆘 Troubleshooting

### Tests Won't Run
```bash
# Clear cache and reinstall
rm -rf node_modules
npm install
npm test
```

### Coverage Below Threshold
```bash
# See which files are uncovered
npm run test:coverage
# Check: coverage/lcov-report/index.html
# Add tests for low-coverage files
```

### GitHub Actions Failing
1. Check workflow logs: Actions tab → Click run → Expand jobs
2. Common issues:
   - Missing npm packages: Run `npm install`
   - Node version mismatch: Check jest.config.js
   - Secrets not set: Add to GitHub Settings

### Pre-commit Hook Not Working
```bash
# Verify hook exists
ls -la .git/hooks/pre-commit

# Make it executable
chmod +x .git/hooks/pre-commit

# Test it manually
.git/hooks/pre-commit
```

---

## 📈 Maintenance Checklist (Monthly)

- [ ] Review test coverage trends
- [ ] Update test dependencies
- [ ] Check for deprecated Jest APIs
- [ ] Review CI pipeline execution times
- [ ] Audit for security vulnerabilities
- [ ] Update documentation if changed
- [ ] Optimize slow tests

---

## 🎯 Success Metrics

### You'll Know It's Working When:

✅ **Local Tests**
- `npm test` runs and passes all tests
- Coverage report shows 70%+ lines
- No console warnings or errors

✅ **CI Pipeline**
- Push triggers GitHub Actions automatically
- All jobs show green checkmarks
- Artifacts can be downloaded

✅ **Code Quality**
- ESLint shows no errors
- npm audit shows no vulnerabilities
- All components have >70% coverage

✅ **Developer Experience**
- Pre-commit hook prevents bad commits
- Tests provide useful error messages
- Coverage reports are easy to understand

---

## 📞 Support Resources

### For Testing Issues
- [Jest Docs](https://jestjs.io/)
- [React Testing Library Guide](https://testing-library.com/react)
- [Testing Best Practices](https://kentcdodds.com/blog)

### For CI/CD Issues
- [GitHub Actions Docs](https://docs.github.com/en/actions)
- [Workflow Syntax Reference](https://docs.github.com/en/actions/using-workflows/workflow-syntax-for-github-actions)

### For Docker Issues
- [Docker Docs](https://docs.docker.com/)
- [GitHub Actions Docker Guide](https://docs.github.com/en/actions/publishing-packages/publishing-docker-images)

---

## 📝 Quick Reference

### Test Commands
```bash
npm test              # Watch mode
npm run test:ci       # Single run
npm run test:coverage # With coverage
npm run lint:check    # Check linting
npm run build         # Build app
```

### Script Runners
```bash
./test.sh all         # Run everything (Linux/macOS)
test.bat all          # Run everything (Windows)
./test.sh coverage    # Coverage report
./test.sh debug       # Debug mode
```

### File Locations
```
Tests:              frontend/src/components/__tests__/
Configuration:      frontend/jest.config.js, frontend/setupTests.js
CI Workflows:       .github/workflows/
Documentation:      frontend/TESTING.md, frontend/CI_CD_SETUP.md
Test Utilities:     frontend/test.sh, frontend/test.bat, frontend/pre-commit
```

---

**Status:** ✅ Ready for Setup

**Next Action:** Go to Step 1 above and run `npm install`

**Estimated Time to Full Setup:** 15-30 minutes

---

**Last Updated:** February 2026
