import { chromium } from 'playwright';
import { spawn } from 'child_process';
import { promisify } from 'util';

const sleep = promisify(setTimeout);

/**
 * Generate random times throughout a limited time period
 * Uses a more sophisticated distribution to avoid clustering
 * @param {number} count - Number of random times to generate
 * @returns {number[]} Array of timestamps in milliseconds, sorted chronologically
 */
function generateRandomTimes(count) {
  const times = [];
  const now = Date.now();
  
  // Use 5.5 hours (19800000ms) to stay within GitHub Free's 6-hour limit
  // Leaves 30 minutes buffer for script execution time
  const timeWindowMs = process.env.CI === 'true' 
    ? 5.5 * 60 * 60 * 1000  // 5.5 hours for CI
    : 24 * 60 * 60 * 1000;   // 24 hours for local testing
  
  // Minimum gap between executions (15 minutes)
  const minGapMs = 15 * 60 * 1000;
  
  // Generate times with minimum spacing
  for (let i = 0; i < count; i++) {
    let randomOffset;
    let attempts = 0;
    const maxAttempts = 100;
    
    do {
      // Generate random offset within the time window
      randomOffset = Math.random() * timeWindowMs;
      attempts++;
      
      // Check if this time is far enough from existing times
      const tooClose = times.some(existingTime => {
        return Math.abs((now + randomOffset) - existingTime) < minGapMs;
      });
      
      if (!tooClose || attempts >= maxAttempts) {
        times.push(now + randomOffset);
        break;
      }
    } while (attempts < maxAttempts);
  }
  
  // Sort times chronologically
  return times.sort((a, b) => a - b);
}

/**
 * Format timestamp to readable string
 */
function formatTime(timestamp) {
  return new Date(timestamp).toISOString();
}

/**
 * Execute the main automation script
 */
async function runAutomation() {
  return new Promise((resolve, reject) => {
    const child = spawn('node', ['index.js'], {
      stdio: 'inherit',
      cwd: process.cwd()
    });

    child.on('close', (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`Script exited with code ${code}`));
      }
    });

    child.on('error', (error) => {
      reject(error);
    });
  });
}

/**
 * Main function to run automation at random times
 */
async function main() {
  // Read execution count from environment variable, default to 4 for CI (per trigger)
  const executionCount = parseInt(process.env.EXECUTION_COUNT || '4', 10);
  
  console.log(`\n${'='.repeat(60)}`);
  console.log('YouTube Automation - Random Schedule Runner');
  console.log(`${'='.repeat(60)}\n`);
  
  // Generate random execution times
  const executionTimes = generateRandomTimes(executionCount);
  
  console.log(`Generated ${executionCount} random execution times:\n`);
  executionTimes.forEach((time, index) => {
    console.log(`  ${index + 1}. ${formatTime(time)}`);
  });
  console.log(`\n${'='.repeat(60)}\n`);

  // Execute at each scheduled time
  for (let i = 0; i < executionTimes.length; i++) {
    const executionTime = executionTimes[i];
    const now = Date.now();
    const waitTime = executionTime - now;

    if (waitTime > 0) {
      const waitMinutes = Math.floor(waitTime / 60000);
      const waitSeconds = Math.floor((waitTime % 60000) / 1000);
      
      console.log(`\n[${i + 1}/${executionCount}] Waiting ${waitMinutes}m ${waitSeconds}s until ${formatTime(executionTime)}...`);
      await sleep(waitTime);
    }

    console.log(`\n[${i + 1}/${executionCount}] Starting automation at ${formatTime(Date.now())}...`);
    console.log(`${'─'.repeat(60)}\n`);

    try {
      await runAutomation();
      console.log(`\n${'─'.repeat(60)}`);
      console.log(`[${i + 1}/${executionCount}] Completed successfully!`);
    } catch (error) {
      console.error(`\n${'─'.repeat(60)}`);
      console.error(`[${i + 1}/${executionCount}] Error:`, error.message);
      console.error('Continuing to next scheduled run...');
    }
  }

  console.log(`\n${'='.repeat(60)}`);
  console.log('All scheduled runs completed!');
  console.log(`${'='.repeat(60)}\n`);
}

// Run the main function
main().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
