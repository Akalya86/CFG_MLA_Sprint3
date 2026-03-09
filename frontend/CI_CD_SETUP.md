# Frontend CI/CD Pipeline Setup

## Quick Start

### 1. GitHub Actions Setup

The CI/CD pipeline is already configured in `.github/workflows/`. To enable it:

#### For Docker Integration:

1. Go to your GitHub repository settings
2. Navigate to "Secrets and variables" → "Actions"
3. Add the following secrets:

```
DOCKER_USERNAME      = Your Docker Hub username
DOCKER_PASSWORD      = Your Docker Hub token/password
```

To generate Docker Hub token:
1. Log in to [Docker Hub](https://hub.docker.com/)
2. Go to Account Settings → Security
3. Click "New Access Token"
4. Copy the token

#### For Snyk Security Scanning (optional):

```
SNYK_TOKEN = Your Snyk API token
```

Get from [Snyk Dashboard](https://app.snyk.io/account/api-token)

#### For Slack Notifications (optional):

```
SLACK_WEBHOOK = Your Slack webhook URL
```

Create webhook in Slack app settings.

### 2. Run Tests Locally

```bash
cd frontend

# Install dependencies
npm install

# Run all tests
npm test

# Run tests with coverage
npm run test:coverage

# Run in CI mode (non-interactive)
npm run test:ci

# Run specific test file
npm test -- Login.test.js
```

## Pipeline Overview

### frontend-ci.yml

**Triggers:** Push to main/develop, PRs

**Jobs:**

1. **Test** (matrix: Node 14.x, 16.x, 18.x)
   - Install dependencies
   - Run linter
   - Run unit tests with coverage
   - Upload coverage to Codecov
   - Upload coverage artifacts
   - Generate test report

2. **Build** (depends on: test)
   - Install dependencies
   - Build production bundle
   - Upload build artifacts

3. **Docker Build** (depends on: build, only on push)
   - Set up Docker buildx
   - Log in to Docker registry
   - Build and push Docker image
   - Uses GitHub's cache for faster builds

4. **Security Scan** (depends on: build)
   - Run npm audit
   - Run Snyk vulnerability scan
   - Continue on error (warnings don't fail build)

5. **Quality Gate** (depends on: test)
   - Check if coverage meets 70% threshold
   - Fails if below threshold

6. **Summary** (depends on: all jobs)
   - Reports overall status
   - Sends Slack notification on failure

### e2e-tests.yml

**Triggers:** Push, PRs, Daily 2 AM UTC

**Jobs:**

1. **Cypress** - Runs Cypress E2E tests
2. **Browser Compatibility** - Tests with Chromium, Firefox, WebKit

## Local Pre-commit Hook Setup

Run tests automatically before each commit:

### Linux/macOS:

```bash
cd frontend
chmod +x pre-commit
cp pre-commit .git/hooks/pre-commit
```

### Windows:

```cmd
copy pre-commit .git\hooks\pre-commit
```

### Test the hook:

```bash
# This will run pre-commit checks
git add .
git commit -m "test message"
```

### Bypass pre-commit (if needed):

```bash
git commit --no-verify
```

## Test Coverage

### View Coverage Reports

After running tests:

```bash
npm run test:coverage

# Open the HTML report
# frontend/coverage/lcov-report/index.html
```

### Upload to Codecov

Coverage is automatically uploaded to Codecov in CI. View at:
```
https://codecov.io/gh/your-username/your-repo
```

### Coverage Badge

Add to README:
```markdown
[![codecov](https://codecov.io/gh/username/repo/branch/main/graph/badge.svg)](https://codecov.io/gh/username/repo)
```

## Docker Build

### Local Docker Build

```bash
cd frontend

# Build image
docker build -t frontend:latest .

# Run container
docker run -p 80:80 frontend:latest

# Access at http://localhost
```

### Pushing to Docker Hub

Configured in CI, but you can do manually:

```bash
# Log in
docker login

# Build and tag
docker build -t your-username/frontend:latest .

# Push
docker push your-username/frontend:latest
```

## Debugging CI Pipeline

### View Workflow Logs

1. Go to GitHub Actions tab
2. Click on workflow run
3. Expand job sections to see detailed logs

### Run Specific Job Only

```bash
# Force re-run of failed jobs
# Go to Actions → Select run → Re-run failed jobs
```

### Local Workflow Testing

Use [act](https://github.com/nektos/act) to run workflows locally:

```bash
# Install act
brew install act  # macOS
# or download from GitHub

# Run specific workflow
act -j test -W .github/workflows/frontend-ci.yml
```

## Artifact Management

### Retention Policies

- **Frontend build**: 30 days
- **Coverage reports**: 30 days
- **Test reports**: 30 days

Modify in workflow YAML:
```yaml
retention-days: 30
```

### Download Artifacts

1. Go to workflow run
2. Scroll to "Artifacts" section
3. Click artifact to download

## Test Report Integration

### GitHub

Test results appear in:
- PR checks
- Workflow summary
- Commit status

### Codecov

Coverage badges and reports at: https://codecov.io

### External Services

- **npm audit** - Runs on every build
- **Snyk** - Provides vulnerability reports (if token set)

## Performance Tuning

### Cache Dependencies

Already configured for `npm install`:

```yaml
- uses: actions/setup-node@v3
  with:
    cache: 'npm'
    cache-dependency-path: 'frontend/package-lock.json'
```

### Matrix Strategy

Tests on multiple Node versions in parallel:
```yaml
matrix:
  node-version: [14.x, 16.x, 18.x]
```

Adjust as needed for your requirements.

## Secrets Management

### Best Practices

1. **Never commit secrets** to repository
2. Use GitHub Secrets for all sensitive data
3. Rotate tokens regularly
4. Use least-privilege access

### Available Secret Variables

```bash
# In workflow, access with:
${{ secrets.DOCKER_USERNAME }}
${{ secrets.DOCKER_PASSWORD }}
${{ secrets.SNYK_TOKEN }}
${{ secrets.SLACK_WEBHOOK }}
```

## Troubleshooting

### Tests failing in CI but passing locally

**Causes:**
- Different Node versions
- Environment variables not set
- Missing dependencies

**Solutions:**
```bash
# Use same Node version as CI
nvm use 18

# Check .env files aren't in .gitignore
# Set environment variables in workflow if needed
```

### Docker build failing

**Check:**
- Dockerfile exists in frontend/
- Docker Hub credentials are set
- Image name is correct

**Debug:**
```bash
# Build locally
docker build -t test . --progress=plain

# Check logs in GitHub Actions
```

### Coverage below threshold

```bash
# Run coverage locally
npm run test:coverage

# Check which files are untested
cat coverage/lcov-report/index.html

# Add tests to improve coverage
```

## Continuous Improvement

### Metrics to Track

- Test coverage percentage
- Build success rate
- Average build time
- Security vulnerabilities

### Regular Reviews

1. Review CI logs weekly
2. Update dependencies monthly
3. Analyze coverage gaps
4. Optimize build times

## Additional Resources

- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [Jest Documentation](https://jestjs.io/)
- [React Testing Library](https://testing-library.com/react)
- [Docker Best Practices](https://docs.docker.com/develop/develop-images/dockerfile_best-practices/)

## Support

For issues:
1. Check GitHub Actions logs
2. Review error messages in workflow
3. Run tests locally to reproduce
4. Consult documentation links above

---

**Last Updated:** February 2026
