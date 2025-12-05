import { chromium } from 'playwright';

async function watchYouTubeShorts() {
  // Launch browser
  const browser = await chromium.launch({
    headless: process.env.CI === 'true' // Auto-detect CI environment and use headless mode
  });

  const context = await browser.newContext();
  const page = await context.newPage();

  try {
    // Navigate to FearlineFacts Shorts page
    console.log('Opening FearlineFacts Shorts page...');
    await page.goto('https://www.youtube.com/@FearlineFacts/shorts');

    // Wait for the page to load
    console.log('Waiting for page to load...');
    await page.waitForTimeout(3000);

    // Click on the first short
    console.log('Clicking on the first short...');
    const firstShort = await page.locator('ytd-rich-item-renderer').first();
    await firstShort.click();

    // Wait for the short to load
    await page.waitForTimeout(2000);

    let shortCount = 0;
    let hasMoreShorts = true;

    while (hasMoreShorts) {
      shortCount++;
      console.log(`\n--- Playing Short #${shortCount} ---`);

      // Ensure the video is playing
      console.log('Checking if video is playing...');
      const playButton = await page.locator('button[aria-label="Play"]').first();
      if (await playButton.isVisible({ timeout: 2000 }).catch(() => false)) {
        await playButton.click();
        console.log('Play button clicked!');
      } else {
        console.log('Video is already playing or play button not found.');
      }

      // Play for 1 minute (60000 milliseconds)
      console.log('Playing video for 1 minute...');
      await page.waitForTimeout(60000);

      // Try to click the down arrow to go to the next short
      console.log('Looking for down arrow button...');
      
      // YouTube Shorts uses ArrowDown key or a button to navigate
      try {
        // Try pressing the down arrow key
        await page.keyboard.press('ArrowDown');
        console.log('Pressed down arrow key to navigate to next short.');
        
        // Wait for the next video to load
        await page.waitForTimeout(2000);
        
        // Check if we're still on a shorts page
        const currentUrl = page.url();
        if (!currentUrl.includes('/shorts/')) {
          console.log('No more shorts available. Exiting loop.');
          hasMoreShorts = false;
        }
      } catch (error) {
        console.log('Could not navigate to next short:', error.message);
        hasMoreShorts = false;
      }
    }

    console.log(`\nFinished watching ${shortCount} shorts!`);

    // Keep the browser open for a few seconds
    await page.waitForTimeout(5000);

  } catch (error) {
    console.error('An error occurred:', error);
  } finally {
    // Close the browser
    await browser.close();
    console.log('Browser closed.');
  }
}

// Run the function
watchYouTubeShorts();
