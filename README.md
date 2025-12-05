# YouTube Automation

Automated YouTube Shorts viewer for the FearlineFacts channel using Playwright.

## Features

- Automatically opens YouTube Shorts from FearlineFacts channel
- Plays each short for 1 minute
- Navigates through all available shorts using keyboard navigation
- Supports both local (visible browser) and CI (headless) execution
- Random scheduling for natural viewing patterns

## Installation

```bash
npm install
npx playwright install chromium
```

## Usage

### Run Once (Local)
```bash
npm start
```

### Run with Random Times (10 executions over 24 hours)
```bash
npm run random
```

## GitHub Actions

The workflow runs automatically **4 times daily** to stay within GitHub Free's 6-hour timeout limit:

- **00:00 UTC (5:30 AM IST)** - 3 executions over ~5.5 hours
- **06:00 UTC (11:30 AM IST)** - 3 executions over ~5.5 hours  
- **12:00 UTC (5:30 PM IST)** - 2 executions over ~5.5 hours
- **18:00 UTC (11:30 PM IST)** - 2 executions over ~5.5 hours

**Total: 10 executions per day** at randomized times within each window.

### Manual Trigger
You can manually trigger the workflow from the GitHub Actions tab.

## Files

- `index.js` - Main automation script
- `run-with-random-times.js` - Wrapper script for randomized execution
- `.github/workflows/youtube-automation.yml` - GitHub Actions workflow

## Environment

- **Local**: Runs with visible browser window
- **CI (GitHub Actions)**: Runs in headless mode automatically
