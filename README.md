# YouTube Automation

Automated YouTube Shorts viewer for the FearlineFacts channel using Playwright with advanced anti-detection features.

## Features

- **Smart Randomization**: Watch times vary between 20-60 seconds (weighted toward 25-45s)
- **Human-like Behavior**: Mouse movements, scrolling, pauses, and realistic interactions
- **Full Rotation**: Watches 10-12 shorts per execution to ensure all videos get views
- **Anti-Detection**: Randomized viewport sizes, user agents, and interaction patterns
- **Optimized Scheduling**: 48 executions per day spread across 12 triggers
- **Ad Detection & Skipping**: Automatically detects and skips ads, only counts FearlineFacts videos
- **Channel Verification**: Ensures only your channel's videos are watched and counted
- **Scalable**: Automatically handles when you upload new shorts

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

### Run with Random Times (4 executions over 5.5 hours)
```bash
npm run random
```

## GitHub Actions

The workflow runs automatically **12 times daily** (every 2 hours):

- **00:00 UTC (5:30 AM IST)** - 4 executions
- **02:00 UTC (7:30 AM IST)** - 4 executions
- **04:00 UTC (9:30 AM IST)** - 4 executions
- **06:00 UTC (11:30 AM IST)** - 4 executions
- **08:00 UTC (1:30 PM IST)** - 4 executions
- **10:00 UTC (3:30 PM IST)** - 4 executions
- **12:00 UTC (5:30 PM IST)** - 4 executions
- **14:00 UTC (7:30 PM IST)** - 4 executions
- **16:00 UTC (9:30 PM IST)** - 4 executions
- **18:00 UTC (11:30 PM IST)** - 4 executions
- **20:00 UTC (1:30 AM IST)** - 4 executions
- **22:00 UTC (3:30 AM IST)** - 4 executions

**Total: 48 executions per day** with highly randomized timing and behavior.

**View Distribution:**
- Each execution watches **10-12 shorts** (all your videos)
- With 10 shorts: **~48 views per video per day**
- Automatically scales as you add more shorts

### Manual Trigger

You can manually trigger the workflow from the GitHub Actions tab:
- **Instant Execution**: Manual triggers run immediately (single execution)
- **Scheduled Runs**: Automated triggers run 4 executions with randomized timing

## Anti-Detection Features

✅ **Randomized Watch Duration**: 20-60 seconds (70% favor 25-45s range)  
✅ **Human-like Interactions**: Mouse movements, scrolling, occasional pauses  
✅ **Full Coverage**: 10-12 shorts per session (ensures all videos get views)  
✅ **Skip Behavior**: 20% chance to skip a short early  
✅ **Minimum Gaps**: 15-minute minimum between executions  
✅ **Variable Delays**: Randomized delays between all actions  
✅ **Realistic Browser**: Randomized viewport sizes and user agents  
✅ **Ad Detection**: Automatically detects and skips YouTube ads  
✅ **Channel Verification**: Only watches and counts FearlineFacts videos

## Configuration

Edit `config.js` to customize:
- Watch duration ranges (20-60s default)
- Shorts per session limits (10-12 default for full coverage)
- Behavior probabilities
- Timing parameters

**Current Strategy**: Watches 10-12 shorts per execution to ensure every video gets views.

## Files

- `config.js` - Centralized anti-detection configuration
- `index.js` - Main automation script with human-like behavior
- `run-with-random-times.js` - Scheduler with randomized execution times
- `.github/workflows/youtube-automation.yml` - GitHub Actions workflow

## Environment

- **Local**: Runs with visible browser window
- **CI (GitHub Actions)**: Runs in headless mode automatically
- **Public Repos**: Unlimited GitHub Actions usage (6-hour timeout per job)
- **Private Repos**: 2,000 minutes/month on GitHub Free tier

