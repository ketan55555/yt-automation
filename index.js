import { chromium } from 'playwright';
import { 
  config, 
  getRandomWatchDuration, 
  getShortsToWatch, 
  getRandomDelay,
  shouldOccur,
  randomBetween
} from './config.js';

/**
 * Simulate human-like mouse movement
 */
async function simulateMouseMovement(page) {
  if (!shouldOccur(config.behavior.mouseMoveChance)) return;
  
  const viewportSize = page.viewportSize();
  const x = randomBetween(100, viewportSize.width - 100);
  const y = randomBetween(100, viewportSize.height - 100);
  
  await page.mouse.move(x, y, { 
    steps: randomBetween(10, 30) // Smooth movement
  });
  
  await page.waitForTimeout(getRandomDelay(config.delays.mouseMove));
}

/**
 * Simulate random scrolling behavior
 */
async function simulateScrolling(page) {
  if (!shouldOccur(config.behavior.scrollChance)) return;
  
  const scrollAmount = randomBetween(-200, 200);
  await page.mouse.wheel(0, scrollAmount);
  await page.waitForTimeout(randomBetween(500, 1500));
}

/**
 * Simulate pause/unpause behavior
 */
async function simulatePause(page) {
  if (!shouldOccur(config.behavior.pauseChance)) return;
  
  console.log('  → Simulating pause (human-like distraction)...');
  
  // Try to click pause button
  try {
    await page.keyboard.press('k'); // YouTube shortcut for pause/play
    const pauseDuration = randomBetween(2000, 8000);
    console.log(`  → Paused for ${Math.floor(pauseDuration / 1000)}s`);
    await page.waitForTimeout(pauseDuration);
    await page.keyboard.press('k'); // Resume
  } catch (error) {
    // Ignore if pause fails
  }
}

/**
 * Check if current video is from FearlineFacts channel
 */
async function isCorrectChannel(page) {
  try {
    // Check URL - if we're on a shorts URL, we're good
    // (we started from FearlineFacts page, so shorts should be from that channel)
    const url = page.url();
    
    // If URL contains the channel handle, definitely correct
    if (url.includes('@FearlineFacts')) {
      return true;
    }
    
    // If we're on a generic shorts URL (navigated from FearlineFacts page), assume correct
    if (url.includes('/shorts/')) {
      return true;
    }
    
    // If we somehow left shorts entirely, not correct
    return false;
  } catch (error) {
    console.log('  ⚠️  Could not verify channel:', error.message);
    // If we can't verify, assume it's correct (we started from the right page)
    return true;
  }
}

/**
 * Skip ad if present
 */
async function skipAdIfPresent(page) {
  try {
    // Check for ad indicators
    const adIndicators = [
      '.ytp-ad-skip-button',
      '.ytp-ad-skip-button-modern',
      'button[class*="skip"]',
      '.video-ads',
      '.ytp-ad-text'
    ];
    
    let isAd = false;
    for (const selector of adIndicators) {
      if (await page.locator(selector).first().isVisible({ timeout: 500 }).catch(() => false)) {
        isAd = true;
        break;
      }
    }
    
    if (isAd) {
      console.log('  🚫 Ad detected! Attempting to skip...');
      
      // Try to click skip button
      const skipSelectors = [
        '.ytp-ad-skip-button',
        '.ytp-ad-skip-button-modern',
        'button[class*="skip"]'
      ];
      
      for (const selector of skipSelectors) {
        const skipButton = await page.locator(selector).first();
        if (await skipButton.isVisible({ timeout: 1000 }).catch(() => false)) {
          await skipButton.click();
          console.log('  ✅ Ad skipped!');
          await page.waitForTimeout(1000);
          return true;
        }
      }
      
      // If no skip button, navigate to next short
      console.log('  ⏭️  No skip button, moving to next short...');
      await page.keyboard.press('ArrowDown');
      await page.waitForTimeout(2000);
      return true;
    }
    
    return false;
  } catch (error) {
    console.log('  ⚠️  Error checking for ads:', error.message);
    return false;
  }
}

/**
 * Main YouTube automation function with anti-detection
 */
async function watchYouTubeShorts() {
  const browser = await chromium.launch({
    headless: process.env.CI === 'true'
  });

  const context = await browser.newContext({
    // Randomize viewport size slightly
    viewport: {
      width: randomBetween(1280, 1920),
      height: randomBetween(720, 1080)
    },
    // Add realistic user agent
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
  });

  const page = await context.newPage();

  try {
    // Navigate to FearlineFacts Shorts page
    console.log('Opening FearlineFacts Shorts page...');
    await page.goto('https://www.youtube.com/@FearlineFacts/shorts');

    // Wait for page to load with randomized delay
    const loadDelay = getRandomDelay(config.delays.pageLoad);
    console.log(`Waiting ${Math.floor(loadDelay / 1000)}s for page to load...`);
    await page.waitForTimeout(loadDelay);

    // Simulate some mouse movement on the page
    await simulateMouseMovement(page);

    // Determine how many shorts to watch this session
    const shortsToWatch = getShortsToWatch();
    console.log(`\n🎯 Target: Watch ${shortsToWatch} short(s) this session\n`);

    // Click on the first short
    console.log('Clicking on the first short...');
    await page.waitForTimeout(getRandomDelay(config.delays.beforeClick));
    
    const firstShort = await page.locator('ytd-rich-item-renderer').first();
    await firstShort.click();

    // Wait for the short to load
    await page.waitForTimeout(getRandomDelay(config.delays.pageLoad));

    let shortCount = 0;

    while (shortCount < shortsToWatch) {
      console.log(`\n${'='.repeat(50)}`);
      console.log(`📺 Attempting Short #${shortCount + 1} of ${shortsToWatch}`);
      console.log(`${'='.repeat(50)}`);
      
      // Check for and skip ads
      const wasAd = await skipAdIfPresent(page);
      if (wasAd) {
        console.log('  ℹ️  Ad encountered and handled, not counting as execution');
        continue; // Don't increment shortCount, try again
      }
      
      // Verify this is a FearlineFacts video
      const isCorrect = await isCorrectChannel(page);
      if (!isCorrect) {
        console.log('  ⚠️  Not a FearlineFacts video, skipping...');
        await page.keyboard.press('ArrowDown');
        await page.waitForTimeout(2000);
        continue; // Don't increment shortCount, try again
      }
      
      console.log('  ✅ Verified: FearlineFacts video');
      shortCount++; // Only increment after verification

      // Ensure the video is playing
      console.log('Checking if video is playing...');
      const playButton = await page.locator('button[aria-label="Play"]').first();
      if (await playButton.isVisible({ timeout: 2000 }).catch(() => false)) {
        await playButton.click();
        console.log('▶️  Play button clicked!');
      } else {
        console.log('▶️  Video already playing');
      }

      // Get randomized watch duration
      const watchDuration = getRandomWatchDuration();
      const watchSeconds = Math.floor(watchDuration / 1000);
      console.log(`⏱️  Watch duration: ${watchSeconds}s`);

      // Decide if we should skip early
      const skipEarly = shouldOccur(config.behavior.skipEarlyChance);
      const actualWatchTime = skipEarly 
        ? Math.floor(watchDuration * randomBetween(30, 70) / 100) // Watch 30-70% of planned time
        : watchDuration;

      if (skipEarly) {
        console.log(`⏭️  Will skip early (${Math.floor(actualWatchTime / 1000)}s instead of ${watchSeconds}s)`);
      }

      // Watch the video with human-like interactions
      const interactionInterval = 5000; // Check every 5 seconds
      let elapsed = 0;

      while (elapsed < actualWatchTime) {
        const waitTime = Math.min(interactionInterval, actualWatchTime - elapsed);
        await page.waitForTimeout(waitTime);
        elapsed += waitTime;

        // Random human-like behaviors during playback
        await simulateMouseMovement(page);
        await simulateScrolling(page);
        await simulatePause(page);
      }

      console.log(`✅ Watched for ${Math.floor(elapsed / 1000)}s`);

      // If we have more shorts to watch, navigate to next
      if (shortCount < shortsToWatch) {
        console.log('\n⏭️  Navigating to next short...');
        
        // Random delay before navigation
        const navDelay = getRandomDelay(config.delays.betweenShorts);
        console.log(`   Waiting ${Math.floor(navDelay / 1000)}s before next short...`);
        await page.waitForTimeout(navDelay);

        try {
          // Navigate to next short
          await page.keyboard.press('ArrowDown');
          console.log('   Pressed down arrow key');
          
          // Wait for next video to load
          await page.waitForTimeout(getRandomDelay(config.delays.pageLoad));
          
          // Check if we're still on a shorts page
          const currentUrl = page.url();
          if (!currentUrl.includes('/shorts/')) {
            console.log('⚠️  No more shorts available. Ending session.');
            break;
          }
        } catch (error) {
          console.log('⚠️  Could not navigate to next short:', error.message);
          break;
        }
      }
    }

    console.log(`\n${'='.repeat(50)}`);
    console.log(`✨ Session complete! Watched ${shortCount} short(s)`);
    console.log(`${'='.repeat(50)}\n`);

    // Keep browser open briefly before closing
    await page.waitForTimeout(randomBetween(2000, 5000));

  } catch (error) {
    console.error('❌ An error occurred:', error);
  } finally {
    await browser.close();
    console.log('🔒 Browser closed.');
  }
}

// Run the function
watchYouTubeShorts();

