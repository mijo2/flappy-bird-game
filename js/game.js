/**
 * FLAPPY BIRD GAME
 * Vanilla JavaScript Implementation
 */

class FlappyBirdGame {
    constructor() {
        // Canvas setup
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.canvas.width = GAME_CONFIG.CANVAS_WIDTH;
        this.canvas.height = GAME_CONFIG.CANVAS_HEIGHT;

        // Game state
        this.gameState = 'start'; // 'start', 'playing', 'win', 'lose'
        this.score = 0;
        this.obstaclesPassed = 0;
        this.nitroActive = false;
        this.nitroEndTime = 0;
        this.lastNitroTime = 0;

        // Bird properties
        this.bird = {
            x: GAME_CONFIG.BIRD_START_X,
            y: this.canvas.height / 2,
            width: GAME_CONFIG.BIRD_WIDTH,
            height: GAME_CONFIG.BIRD_HEIGHT,
            velocity: 0,
            rotation: 0
        };

        // Obstacles array
        this.obstacles = [];
        this.obstacleTimer = 0;

        // Finish line
        this.finishLine = null;
        this.finishLineSpawned = false;

        // Assets
        this.images = {
            bird: null,
            obstacle: null,
            lose: null,
            win: null
        };
        this.imagesLoaded = {
            bird: false,
            obstacle: false,
            lose: false,
            win: false
        };

        // Audio elements
        this.backgroundMusic = document.getElementById('background-music');
        this.loseSound = document.getElementById('lose-sound');
        this.winSound = document.getElementById('win-sound');

        // UI elements
        this.startScreen = document.getElementById('start-screen');
        this.loseScreen = document.getElementById('lose-screen');
        this.winScreen = document.getElementById('win-screen');
        this.scoreDisplay = document.getElementById('score');
        this.obstaclesLeftDisplay = document.getElementById('obstacles-left');
        this.loseImage = document.getElementById('lose-image');
        this.winImage = document.getElementById('win-image');

        // Background elements (clouds, ground)
        this.clouds = [];
        this.groundOffset = 0;

        // Initialize
        this.loadAssets();
        this.setupEventListeners();
        this.initClouds();
        this.updateObstaclesLeft();
        
        // Start render loop
        this.lastTime = 0;
        this.animate = this.animate.bind(this);
        requestAnimationFrame(this.animate);
    }

    loadAssets() {
        // Load bird image
        this.loadImage('bird', GAME_CONFIG.BIRD_IMAGE);
        
        // Load obstacle image
        this.loadImage('obstacle', GAME_CONFIG.OBSTACLE_IMAGE);
        
        // Load lose screen image
        this.loadImage('lose', GAME_CONFIG.LOSE_IMAGE);
        
        // Load win screen image
        this.loadImage('win', GAME_CONFIG.WIN_IMAGE);

        // Load audio
        this.loadAudio(this.backgroundMusic, GAME_CONFIG.BACKGROUND_MUSIC);
        this.loadAudio(this.loseSound, GAME_CONFIG.LOSE_SOUND);
        this.loadAudio(this.winSound, GAME_CONFIG.WIN_SOUND);

        // Set screen images
        if (GAME_CONFIG.LOSE_IMAGE) {
            this.loseImage.src = GAME_CONFIG.LOSE_IMAGE;
        }
        if (GAME_CONFIG.WIN_IMAGE) {
            this.winImage.src = GAME_CONFIG.WIN_IMAGE;
        }
    }

    loadImage(key, src) {
        if (!src) {
            this.imagesLoaded[key] = false;
            return;
        }

        const img = new Image();
        img.onload = () => {
            this.images[key] = img;
            this.imagesLoaded[key] = true;
        };
        img.onerror = () => {
            console.warn(`Failed to load image: ${src}. Using default graphics.`);
            this.imagesLoaded[key] = false;
        };
        img.src = src;
    }

    loadAudio(element, src) {
        if (!src) return;
        
        element.src = src;
        element.onerror = () => {
            console.warn(`Failed to load audio: ${src}. Sound will be silent.`);
        };
    }

    setupEventListeners() {
        // Keyboard controls
        document.addEventListener('keydown', (e) => {
            if (e.code === 'Space') {
                e.preventDefault();
                this.handleInput();
            } else if (e.code === 'ArrowRight') {
                e.preventDefault();
                this.activateNitro();
            }
        });

        // Mouse/Touch controls
        this.canvas.addEventListener('click', () => this.handleInput());
        this.canvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            this.handleInput();
        });

        // Start button
        document.getElementById('start-btn').addEventListener('click', () => this.startGame());

        // Retry buttons
        document.getElementById('retry-btn-lose').addEventListener('click', () => this.resetGame());
        document.getElementById('retry-btn-win').addEventListener('click', () => this.resetGame());
    }

    handleInput() {
        if (this.gameState === 'start') {
            this.startGame();
        } else if (this.gameState === 'playing') {
            this.jump();
        }
    }

    startGame() {
        this.gameState = 'playing';
        this.startScreen.classList.add('hidden');
        this.loseScreen.classList.add('hidden');
        this.winScreen.classList.add('hidden');

        // Start background music
        this.playBackgroundMusic();
    }

    resetGame() {
        // Reset bird
        this.bird.x = GAME_CONFIG.BIRD_START_X;
        this.bird.y = this.canvas.height / 2;
        this.bird.velocity = 0;
        this.bird.rotation = 0;

        // Reset game state
        this.score = 0;
        this.obstaclesPassed = 0;
        this.nitroActive = false;
        this.nitroEndTime = 0;
        this.lastNitroTime = 0;
        this.obstacles = [];
        this.obstacleTimer = 0;
        this.finishLine = null;
        this.finishLineSpawned = false;

        // Update UI
        this.scoreDisplay.textContent = '0';
        this.updateObstaclesLeft();

        // Stop all sounds
        this.stopAllSounds();

        // Start game
        this.startGame();
    }

    jump() {
        this.bird.velocity = GAME_CONFIG.JUMP_STRENGTH;
    }

    activateNitro() {
        if (this.gameState !== 'playing' || this.nitroActive) return;
        
        const now = Date.now();
        if (now - this.lastNitroTime < GAME_CONFIG.NITRO_COOLDOWN) return; // Cooldown check
        
        this.nitroActive = true;
        this.nitroEndTime = now + GAME_CONFIG.NITRO_DURATION;
        this.lastNitroTime = now;
        this.bird.velocity = 0; // Stabilize bird
    }

    initClouds() {
        for (let i = 0; i < 5; i++) {
            this.clouds.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * (this.canvas.height / 2),
                width: 60 + Math.random() * 40,
                speed: 0.5 + Math.random() * 0.5
            });
        }
    }

    updateObstaclesLeft() {
        const remaining = GAME_CONFIG.TOTAL_OBSTACLES - this.obstaclesPassed;
        this.obstaclesLeftDisplay.textContent = Math.max(0, remaining);
    }

    spawnObstacle() {
        const gap = GAME_CONFIG.OBSTACLE_GAP;
        const minHeight = GAME_CONFIG.MIN_OBSTACLE_HEIGHT;
        const groundY = this.canvas.height - 50;
        const playableHeight = groundY - gap - minHeight * 2;
        const variation = Math.min(100, playableHeight / 2);
        const baseTop = minHeight + (playableHeight - variation) / 2 + Math.random() * variation;
        const topHeight = Math.max(minHeight, Math.min(baseTop, groundY - gap - minHeight));

        this.obstacles.push({
            x: this.canvas.width,
            topHeight: topHeight,
            bottomY: topHeight + gap,
            width: GAME_CONFIG.OBSTACLE_WIDTH,
            passed: false
        });
    }

    spawnFinishLine() {
        this.finishLine = {
            x: this.canvas.width + 100,
            width: 20
        };
        this.finishLineSpawned = true;
    }

    update(deltaTime) {
        if (this.gameState !== 'playing') return;

        // Check nitro status
        if (this.nitroActive && Date.now() > this.nitroEndTime) {
            this.nitroActive = false;
        }

        // Update bird physics
        if (!this.nitroActive) {
            this.bird.velocity += GAME_CONFIG.GRAVITY;
            this.bird.y += this.bird.velocity;

            // Bird rotation based on velocity
            this.bird.rotation = Math.min(Math.max(this.bird.velocity * 3, -30), 90);
        } else {
            this.bird.velocity = 0;
            this.bird.rotation = 0; // Straight flight
            // Optional: slight forward boost or horizontal movement
        }

        // Check boundaries
        if (this.bird.y < 0) {
            this.bird.y = 0;
            this.bird.velocity = 0;
        }

        const groundY = this.canvas.height - 50;
        if (this.bird.y + this.bird.height > groundY) {
            this.gameOver();
            return;
        }

        // Update ground offset for animation
        this.groundOffset = (this.groundOffset + GAME_CONFIG.OBSTACLE_SPEED * (this.nitroActive ? 2 : 1)) % 40;

        // Update clouds
        this.clouds.forEach(cloud => {
            cloud.x -= cloud.speed * (this.nitroActive ? 1.5 : 1);
            if (cloud.x + cloud.width < 0) {
                cloud.x = this.canvas.width;
                cloud.y = Math.random() * (this.canvas.height / 2);
            }
        });

        // Spawn obstacles
        if (!this.finishLineSpawned) {
            this.obstacleTimer += deltaTime * (this.nitroActive ? 0.5 : 1);
            if (this.obstacleTimer > GAME_CONFIG.OBSTACLE_SPACING / GAME_CONFIG.OBSTACLE_SPEED * 16) {
                if (this.obstacles.length < GAME_CONFIG.TOTAL_OBSTACLES) {
                    this.spawnObstacle();
                } else if (!this.finishLineSpawned) {
                    this.spawnFinishLine();
                }
                this.obstacleTimer = 0;
            }
        }

        // Update obstacles
        this.obstacles.forEach((obstacle, index) => {
            obstacle.x -= GAME_CONFIG.OBSTACLE_SPEED * (this.nitroActive ? 2 : 1);

            // Check if passed
            if (!obstacle.passed && obstacle.x + obstacle.width < this.bird.x) {
                obstacle.passed = true;
                this.score += 10;
                this.obstaclesPassed++;
                this.scoreDisplay.textContent = this.score;
                this.updateObstaclesLeft();
            }

            // Check collision (skip during nitro)
            if (!this.nitroActive && this.checkCollision(obstacle)) {
                this.gameOver();
                return;
            }
        });

        // Remove off-screen obstacles
        this.obstacles = this.obstacles.filter(obs => obs.x + obs.width > -50);

        // Update finish line
        if (this.finishLine) {
            this.finishLine.x -= GAME_CONFIG.OBSTACLE_SPEED * (this.nitroActive ? 2 : 1);

            // Check if bird reached finish line
            if (this.bird.x + this.bird.width > this.finishLine.x) {
                this.gameWin();
            }
        }
    }

    checkCollision(obstacle) {
        const bird = this.bird;
        const padding = 10; // More forgiving collision detection

        // Bird bounding box
        const birdLeft = bird.x + padding;
        const birdRight = bird.x + bird.width - padding;
        const birdTop = bird.y + padding;
        const birdBottom = bird.y + bird.height - padding;

        // Obstacle bounding boxes
        const obsLeft = obstacle.x;
        const obsRight = obstacle.x + obstacle.width;

        // Check horizontal overlap first
        if (birdRight > obsLeft && birdLeft < obsRight) {
            // Check top obstacle collision
            if (birdTop < obstacle.topHeight) {
                return true;
            }
            // Check bottom obstacle collision
            if (birdBottom > obstacle.bottomY) {
                return true;
            }
        }

        return false;
    }

    gameOver() {
        this.gameState = 'lose';
        this.stopAllSounds();
        
        // Play lose sound
        this.playSound(this.loseSound);

        // Show lose screen
        document.getElementById('final-score-lose').textContent = this.score;
        this.loseScreen.classList.remove('hidden');
    }

    gameWin() {
        this.gameState = 'win';
        this.stopAllSounds();
        
        // Play win sound
        this.playSound(this.winSound);

        // Bonus score for winning
        this.score += 100;

        // Show win screen
        document.getElementById('final-score-win').textContent = this.score;
        this.winScreen.classList.remove('hidden');
    }

    playBackgroundMusic() {
        if (this.backgroundMusic.src) {
            this.backgroundMusic.volume = 0.5;
            this.backgroundMusic.play().catch(e => {
                console.warn('Could not play background music:', e);
            });
        }
    }

    playSound(audioElement) {
        if (audioElement && audioElement.src) {
            audioElement.currentTime = 0;
            audioElement.volume = 0.7;
            audioElement.play().catch(e => {
                console.warn('Could not play sound:', e);
            });
        }
    }

    stopAllSounds() {
        this.backgroundMusic.pause();
        this.backgroundMusic.currentTime = 0;
        this.loseSound.pause();
        this.loseSound.currentTime = 0;
        this.winSound.pause();
        this.winSound.currentTime = 0;
    }

    draw() {
        // Clear canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw background gradient
        this.drawBackground();

        // Draw clouds
        this.drawClouds();

        // Draw obstacles
        this.obstacles.forEach(obstacle => this.drawObstacle(obstacle));

        // Draw finish line
        if (this.finishLine) {
            this.drawFinishLine();
        }

        // Draw ground
        this.drawGround();

        // Draw bird
        this.drawBird();
    }

    drawBackground() {
        const gradient = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
        gradient.addColorStop(0, '#87CEEB');
        gradient.addColorStop(0.7, '#E0F6FF');
        gradient.addColorStop(1, '#98D8AA');
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }

    drawClouds() {
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        this.clouds.forEach(cloud => {
            this.ctx.beginPath();
            this.ctx.arc(cloud.x, cloud.y, cloud.width / 3, 0, Math.PI * 2);
            this.ctx.arc(cloud.x + cloud.width / 3, cloud.y - 10, cloud.width / 4, 0, Math.PI * 2);
            this.ctx.arc(cloud.x + cloud.width / 2, cloud.y, cloud.width / 3, 0, Math.PI * 2);
            this.ctx.fill();
        });
    }

    drawGround() {
        const groundY = this.canvas.height - 50;
        
        // Ground base
        this.ctx.fillStyle = '#8B4513';
        this.ctx.fillRect(0, groundY, this.canvas.width, 50);

        // Grass
        this.ctx.fillStyle = '#228B22';
        this.ctx.fillRect(0, groundY, this.canvas.width, 15);

        // Grass pattern
        this.ctx.fillStyle = '#32CD32';
        for (let x = -this.groundOffset; x < this.canvas.width; x += 40) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, groundY + 15);
            this.ctx.lineTo(x + 20, groundY);
            this.ctx.lineTo(x + 40, groundY + 15);
            this.ctx.fill();
        }
    }

    drawBird() {
        this.ctx.save();
        
        // Translate to bird center for rotation
        const centerX = this.bird.x + this.bird.width / 2;
        const centerY = this.bird.y + this.bird.height / 2;
        this.ctx.translate(centerX, centerY);
        this.ctx.rotate(this.bird.rotation * Math.PI / 180);
        this.ctx.translate(-centerX, -centerY);

        if (this.imagesLoaded.bird && this.images.bird) {
            // Draw custom bird image
            this.ctx.drawImage(
                this.images.bird,
                this.bird.x,
                this.bird.y,
                this.bird.width,
                this.bird.height
            );
        } else {
            // Draw default bird
            this.drawDefaultBird();
        }

        this.ctx.restore();

        // Nitro effect
        if (this.nitroActive) {
            this.ctx.save();
            this.ctx.globalAlpha = 0.3;
            this.ctx.fillStyle = '#00FFFF';
            this.ctx.beginPath();
            this.ctx.arc(this.bird.x + this.bird.width / 2, this.bird.y + this.bird.height / 2, this.bird.width, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.restore();
        }
    }

    drawDefaultBird() {
        const { x, y, width, height } = this.bird;

        // Body
        this.ctx.fillStyle = GAME_CONFIG.DEFAULT_BIRD_COLOR;
        this.ctx.beginPath();
        this.ctx.ellipse(x + width / 2, y + height / 2, width / 2, height / 2, 0, 0, Math.PI * 2);
        this.ctx.fill();

        // Wing
        this.ctx.fillStyle = '#FFA500';
        this.ctx.beginPath();
        this.ctx.ellipse(x + width / 2 - 5, y + height / 2, width / 4, height / 3, 0, 0, Math.PI * 2);
        this.ctx.fill();

        // Eye
        this.ctx.fillStyle = 'white';
        this.ctx.beginPath();
        this.ctx.arc(x + width / 2 + 8, y + height / 2 - 5, 6, 0, Math.PI * 2);
        this.ctx.fill();

        this.ctx.fillStyle = 'black';
        this.ctx.beginPath();
        this.ctx.arc(x + width / 2 + 10, y + height / 2 - 5, 3, 0, Math.PI * 2);
        this.ctx.fill();

        // Beak
        this.ctx.fillStyle = '#FF6B35';
        this.ctx.beginPath();
        this.ctx.moveTo(x + width, y + height / 2);
        this.ctx.lineTo(x + width + 10, y + height / 2 + 3);
        this.ctx.lineTo(x + width, y + height / 2 + 6);
        this.ctx.closePath();
        this.ctx.fill();
    }

    drawObstacle(obstacle) {
        if (this.imagesLoaded.obstacle && this.images.obstacle) {
            // Draw custom obstacle images
            // Top obstacle (flipped)
            this.ctx.save();
            this.ctx.translate(obstacle.x + obstacle.width / 2, obstacle.topHeight / 2);
            this.ctx.scale(1, -1);
            this.ctx.drawImage(
                this.images.obstacle,
                -obstacle.width / 2,
                -obstacle.topHeight / 2,
                obstacle.width,
                obstacle.topHeight
            );
            this.ctx.restore();

            // Bottom obstacle
            const bottomHeight = this.canvas.height - 50 - obstacle.bottomY;
            this.ctx.drawImage(
                this.images.obstacle,
                obstacle.x,
                obstacle.bottomY,
                obstacle.width,
                bottomHeight
            );
        } else {
            // Draw default pipe obstacles
            this.drawDefaultObstacle(obstacle);
        }
    }

    drawDefaultObstacle(obstacle) {
        const groundY = this.canvas.height - 50;

        // Top pipe
        this.ctx.fillStyle = GAME_CONFIG.DEFAULT_OBSTACLE_COLOR;
        this.ctx.fillRect(obstacle.x, 0, obstacle.width, obstacle.topHeight);

        // Top pipe cap
        this.ctx.fillStyle = '#1B5E20';
        this.ctx.fillRect(obstacle.x - 5, obstacle.topHeight - 25, obstacle.width + 10, 25);

        // Bottom pipe
        this.ctx.fillStyle = GAME_CONFIG.DEFAULT_OBSTACLE_COLOR;
        this.ctx.fillRect(obstacle.x, obstacle.bottomY, obstacle.width, groundY - obstacle.bottomY);

        // Bottom pipe cap
        this.ctx.fillStyle = '#1B5E20';
        this.ctx.fillRect(obstacle.x - 5, obstacle.bottomY, obstacle.width + 10, 25);

        // Pipe highlights
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
        this.ctx.fillRect(obstacle.x + 5, 0, 10, obstacle.topHeight);
        this.ctx.fillRect(obstacle.x + 5, obstacle.bottomY, 10, groundY - obstacle.bottomY);
    }

    drawFinishLine() {
        const groundY = this.canvas.height - 50;
        const squareSize = 20;

        // Checkered pattern
        for (let y = 0; y < groundY; y += squareSize) {
            for (let x = 0; x < this.finishLine.width; x += squareSize) {
                const isWhite = ((x / squareSize) + (y / squareSize)) % 2 === 0;
                this.ctx.fillStyle = isWhite ? 'white' : 'black';
                this.ctx.fillRect(
                    this.finishLine.x + x,
                    y,
                    squareSize,
                    squareSize
                );
            }
        }

        // Finish text
        this.ctx.save();
        this.ctx.fillStyle = GAME_CONFIG.DEFAULT_FINISH_LINE_COLOR;
        this.ctx.font = 'bold 24px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.translate(this.finishLine.x + 50, groundY / 2);
        this.ctx.rotate(-Math.PI / 2);
        this.ctx.fillText('FINISH', 0, 0);
        this.ctx.restore();
    }

    animate(currentTime) {
        const deltaTime = currentTime - this.lastTime;
        this.lastTime = currentTime;

        this.update(deltaTime);
        this.draw();

        requestAnimationFrame(this.animate);
    }
}

// Initialize game when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new FlappyBirdGame();
});
