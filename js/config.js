/**
 * FLAPPY BIRD GAME CONFIGURATION
 * ==============================
 * 
 * Customize your game by changing the paths below!
 * 
 * IMAGES:
 * - image1 (LOSE_IMAGE): Shown on the "You Lose" screen
 * - image2 (BIRD_IMAGE): The bird/player sprite
 * - image3 (OBSTACLE_IMAGE): The obstacle/pipe sprite
 * - image4 (WIN_IMAGE): Shown on the "You Win" screen
 * 
 * SOUNDS:
 * - music1 (BACKGROUND_MUSIC): Loops while playing
 * - music2 (LOSE_SOUND): Plays once when you lose
 * - music3 (WIN_SOUND): Plays once when you win
 * 
 * Set any path to null or empty string to use default graphics/silence
 */

const GAME_CONFIG = {
    // ==================
    // IMAGE CONFIGURATION
    // ==================
    
    // image1 - Lose screen image (shown when bird hits obstacle)
    LOSE_IMAGE: "assets/images/image1.png",
    
    // image2 - Bird/player image
    BIRD_IMAGE: "assets/images/image2.png",
    
    // image3 - Obstacle/pipe image
    OBSTACLE_IMAGE: "assets/images/image3.png",
    
    // image4 - Win screen image (shown when bird reaches finish)
    WIN_IMAGE: "assets/images/image4.png",

    // ==================
    // SOUND CONFIGURATION
    // ==================
    
    // music1 - Background music (loops during gameplay)
    BACKGROUND_MUSIC: "assets/sounds/music1.mp3",
    
    // music2 - Lose sound (plays once on collision)
    LOSE_SOUND: "assets/sounds/music2.mp3",
    
    // music3 - Win sound (plays once on reaching finish)
    WIN_SOUND: "assets/sounds/music3.mp3",

    // ==================
    // GAME SETTINGS
    // ==================
    
    // Number of obstacles before finish line appears
    TOTAL_OBSTACLES: 3,
    
    // Game difficulty settings
    GRAVITY: 0.3,
    JUMP_STRENGTH: -12,
    OBSTACLE_SPEED: 1.5,
    OBSTACLE_GAP: 250,  // Gap between top and bottom obstacles
    OBSTACLE_SPACING: 300,  // Horizontal spacing between obstacles
    
    // Bird settings
    BIRD_WIDTH: 50,
    BIRD_HEIGHT: 40,
    BIRD_START_X: 80,
    
    // Obstacle settings
    OBSTACLE_WIDTH: 60,
    MIN_OBSTACLE_HEIGHT: 50,
    
    // Nitro settings
    NITRO_DURATION: 5000, // ms
    NITRO_COOLDOWN: 10000, // ms, optional cooldown
    
    // Visual settings (used for default graphics when images fail to load)
    DEFAULT_BIRD_COLOR: "#FFD700",
    DEFAULT_OBSTACLE_COLOR: "#228B22",
    DEFAULT_FINISH_LINE_COLOR: "#FFD700",
    
    // Canvas settings
    CANVAS_WIDTH: 480,
    CANVAS_HEIGHT: 640
};

// Export for use in game.js
if (typeof module !== 'undefined' && module.exports) {
    module.exports = GAME_CONFIG;
}
