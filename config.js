/**
 * YouTube Automation Configuration
 * Centralized settings for anti-detection and randomization
 */

export const config = {
  // Watch duration settings (in milliseconds) - reduced for efficiency when watching many shorts
  watchDuration: {
    min: 25000,        // 25 seconds minimum
    max: 60000,       // 60 seconds maximum
    optimal: {
      min: 30000,      // 30 seconds (most common human behavior)
      max: 60000,      // 60 seconds
      weight: 0.7      // 70% chance to use optimal range
    }
  },

  // Shorts per session - increased to watch all videos
  shortsPerSession: {
    min: 10,       // Minimum 10 shorts (covers current video count)
    max: 12        // Maximum 12 shorts (allows for growth)
  },

  // Human-like behavior probabilities
  behavior: {
    skipEarlyChance: 0.20,        // 20% chance to skip a short early
    pauseChance: 0.15,            // 15% chance to pause during playback
    scrollChance: 0.25,           // 25% chance to scroll
    mouseMoveChance: 0.80,        // 80% chance to move mouse
    replayChance: 0.05            // 5% chance to replay/rewind
  },

  // Timing settings (in milliseconds)
  delays: {
    betweenShorts: {
      min: 5000,       // 5 seconds
      max: 15000       // 15 seconds
    },
    beforeClick: {
      min: 500,        // 0.5 seconds
      max: 2000        // 2 seconds
    },
    pageLoad: {
      min: 2000,       // 2 seconds
      max: 4000        // 4 seconds
    },
    mouseMove: {
      min: 100,        // 0.1 seconds
      max: 500         // 0.5 seconds
    }
  },

  // Execution scheduling
  scheduling: {
    executionsPerTrigger: 3,      // Fixed 3 executions per trigger
    triggerIntervalHours: 4,      // Trigger every 4 hours
    maxSessionDurationMs: 5.5 * 60 * 60 * 1000  // 5.5 hours (GitHub timeout buffer)
  }
};

/**
 * Get a random number between min and max
 */
export function randomBetween(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Get a weighted random watch duration
 * Favors the optimal range (30-60s) 70% of the time
 */
export function getRandomWatchDuration() {
  const useOptimal = Math.random() < config.watchDuration.optimal.weight;
  
  if (useOptimal) {
    return randomBetween(
      config.watchDuration.optimal.min,
      config.watchDuration.optimal.max
    );
  } else {
    return randomBetween(
      config.watchDuration.min,
      config.watchDuration.max
    );
  }
}

/**
 * Get random number of shorts to watch this session
 */
export function getShortsToWatch() {
  return randomBetween(
    config.shortsPerSession.min,
    config.shortsPerSession.max
  );
}

/**
 * Get random delay from a delay configuration
 */
export function getRandomDelay(delayConfig) {
  return randomBetween(delayConfig.min, delayConfig.max);
}

/**
 * Check if a random event should occur based on probability
 */
export function shouldOccur(probability) {
  return Math.random() < probability;
}
