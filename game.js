class ChickenBatBatter {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        
        // Sound manager
        this.soundManager = new SoundManager();
        
        // Game state
        this.gameStarted = false;
        this.gameRunning = false;
        this.gamePaused = false;
        this.score = 0;
        this.lives = 5;
        this.level = 1;
        this.hitsThisLevel = 0;
        this.totalHits = 0;
        this.batDifficultyLevel = 0;
        this.highScore = localStorage.getItem('chickenBatBatterHighScore') || 0;
        
        // Player
        this.player = {
            x: 150,
            y: 280,
            width: 40,
            height: 60,
            baseY: 280,
            jumpHeight: 100,
            duckHeight: 30,
            isJumping: false,
            isDucking: false,
            isSwinging: false,
            isChicken: false,
            swingTimer: 0,
            chickenTimer: 0,
            velocityY: 0,
            jumpPower: -15,
            gravity: 0.8
        };
        
        // Game objects
        this.baseballs = [];
        this.bats = [];
        this.lizards = [];
        this.particles = [];
        
        // Timers
        this.baseballSpawnTimer = 0;
        this.batSpawnTimer = 0;
        this.lizardSpawnTimer = 0;
        this.gameTime = 0;
        
        // Input
        this.keys = {};
        
        this.init();
    }
    
    isChromeDinosaurLevel() {
        return this.level >= 3; // Level 3+ uses Chrome dinosaur graphics
    }
    
    init() {
        this.updateUI();
        this.setupEventListeners();
        this.showStartScreen();
        this.gameLoop();
    }
    
    showStartScreen() {
        // Hide game interface elements
        document.querySelector('.game-header').style.display = 'none';
        document.querySelector('.game-controls').style.display = 'none';
        document.getElementById('gameCanvas').style.display = 'none';
        
        // Show start screen
        document.getElementById('startScreen').style.display = 'block';
    }
    
    setupEventListeners() {
        // Keyboard controls
        document.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;
            
            // Handle start screen - any key starts the game
            if (!this.gameStarted) {
                e.preventDefault();
                this.showGameInterface();
                return;
            }
            
            // Handle game over screen - Enter restarts
            if (!this.gameRunning && this.gameStarted && e.code === 'Enter') {
                e.preventDefault();
                this.restartGame();
                return;
            }
            
            // Handle level complete screen - Space continues
            if (!this.gameRunning && this.gameStarted && e.code === 'Space') {
                const levelComplete = document.getElementById('levelComplete');
                if (levelComplete.style.display !== 'none') {
                    e.preventDefault();
                    this.continueToNextLevel();
                    return;
                }
            }
            
            if (this.gameRunning && !this.gamePaused) {
                switch(e.code) {
                    case 'ArrowUp':
                        e.preventDefault();
                        this.jump();
                        break;
                    case 'ArrowDown':
                        e.preventDefault();
                        this.duck();
                        break;
                    case 'Space':
                        e.preventDefault();
                        this.swing();
                        break;
                }
            }
        });
        
        document.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
            
            if (e.code === 'ArrowDown') {
                this.player.isDucking = false;
            }
        });
        
        // Button controls
        document.getElementById('startBtn').addEventListener('click', () => this.startGame());
        document.getElementById('pauseBtn').addEventListener('click', () => this.togglePause());
        document.getElementById('restartBtn').addEventListener('click', () => this.restartGame());
        document.getElementById('continueBtn').addEventListener('click', () => this.continueToNextLevel());
        document.getElementById('soundBtn').addEventListener('click', () => this.toggleSound());
    }
    
    showGameInterface() {
        this.gameStarted = true;
        
        // Hide start screen
        document.getElementById('startScreen').style.display = 'none';
        
        // Show game interface elements
        document.querySelector('.game-header').style.display = 'block';
        document.querySelector('.game-controls').style.display = 'flex';
        document.getElementById('gameCanvas').style.display = 'block';
    }
    
    startGame() {
        // Make sure interface is shown first
        if (!this.gameStarted) {
            this.showGameInterface();
        }
        
        this.gameRunning = true;
        this.gamePaused = false;
        this.resetGame();
        this.soundManager.playBackgroundMusic(this.level);
        document.getElementById('startBtn').style.display = 'none';
        document.getElementById('pauseBtn').style.display = 'inline-block';
    }
    
    togglePause() {
        this.gamePaused = !this.gamePaused;
        document.getElementById('pauseBtn').textContent = this.gamePaused ? 'RESUME' : 'PAUSE';
    }
    
    restartGame() {
        document.getElementById('gameOver').style.display = 'none';
        this.startGame();
    }
    
    toggleSound() {
        const soundEnabled = this.soundManager.toggleSound();
        const soundBtn = document.getElementById('soundBtn');
        soundBtn.textContent = soundEnabled ? '🔊 SOUND ON' : '🔇 SOUND OFF';
    }
    
    resetGame() {
        this.score = 0;
        this.lives = 5;
        this.level = 1;
        this.hitsThisLevel = 0;
        this.totalHits = 0;
        this.batDifficultyLevel = 0;
        this.player.x = 150;
        this.player.y = this.player.baseY;
        this.player.isJumping = false;
        this.player.isDucking = false;
        this.player.isSwinging = false;
        this.player.isChicken = false;
        this.player.velocityY = 0;
        this.baseballs = [];
        this.bats = [];
        this.lizards = [];
        this.particles = [];
        this.baseballSpawnTimer = 0;
        this.batSpawnTimer = 0;
        this.lizardSpawnTimer = 0;
        this.gameTime = 0;
        this.updateUI();
    }
    
    continueToNextLevel() {
        // Hide level complete screen
        document.getElementById('levelComplete').style.display = 'none';
        
        // Reset for next level but keep progress
        this.hitsThisLevel = 0;
        this.lives = Math.min(this.lives + 1, 5); // Bonus life, max 5
        this.player.x = 150;
        this.player.y = this.player.baseY;
        this.player.isJumping = false;
        this.player.isDucking = false;
        this.player.isSwinging = false;
        this.player.isChicken = false;
        this.player.velocityY = 0;
        this.baseballs = [];
        this.bats = [];
        this.lizards = [];
        this.particles = [];
        this.baseballSpawnTimer = 0;
        this.batSpawnTimer = 0;
        this.lizardSpawnTimer = 0;
        this.gameTime = 0;
        
        // Start next level
        this.gameRunning = true;
        this.soundManager.playBackgroundMusic(this.level);
        this.updateUI();
    }
    
    jump() {
        if (!this.player.isJumping && !this.player.isDucking && !this.player.isChicken) {
            this.player.isJumping = true;
            this.player.velocityY = this.player.jumpPower;
            this.soundManager.playSound('jump');
        }
    }
    
    duck() {
        if (!this.player.isJumping && !this.player.isChicken) {
            this.player.isDucking = true;
        }
    }
    
    swing() {
        if (!this.player.isSwinging && !this.player.isChicken) {
            this.player.isSwinging = true;
            this.player.swingTimer = 15; // Swing duration
            this.soundManager.playSound('swing');
        }
    }
    
    update() {
        if (!this.gameRunning || this.gamePaused) return;
        
        this.gameTime++;
        this.updatePlayer();
        this.updateBaseballs();
        this.updateBats();
        this.updateLizards();
        this.updateParticles();
        this.spawnObjects();
        this.checkCollisions();
        
        if (this.lives <= 0) {
            this.gameOver();
        }
    }
    
    updatePlayer() {
        // Handle chicken transformation
        if (this.player.isChicken) {
            this.player.chickenTimer--;
            this.player.x += 3; // Run off screen
            
            if (this.player.chickenTimer <= 0 || this.player.x > this.canvas.width) {
                this.respawnPlayer();
            }
            return;
        }
        
        // Handle swing animation
        if (this.player.isSwinging) {
            this.player.swingTimer--;
            if (this.player.swingTimer <= 0) {
                this.player.isSwinging = false;
            }
        }
        
        // Handle jumping
        if (this.player.isJumping) {
            this.player.velocityY += this.player.gravity;
            this.player.y += this.player.velocityY;
            
            if (this.player.y >= this.player.baseY) {
                this.player.y = this.player.baseY;
                this.player.isJumping = false;
                this.player.velocityY = 0;
            }
        }
        
        // Handle ducking
        if (this.player.isDucking && !this.player.isJumping) {
            this.player.y = this.player.baseY + this.player.duckHeight;
        } else if (!this.player.isJumping) {
            this.player.y = this.player.baseY;
        }
    }
    
    updateBaseballs() {
        for (let i = this.baseballs.length - 1; i >= 0; i--) {
            let ball = this.baseballs[i];
            ball.x -= ball.speed;
            
            // Remove if off screen
            if (ball.x + ball.width < 0) {
                this.baseballs.splice(i, 1);
            }
        }
    }
    
    updateBats() {
        for (let i = this.bats.length - 1; i >= 0; i--) {
            let bat = this.bats[i];
            bat.x -= bat.speed;
            bat.wingFlap += 0.3;
            
            // Remove if off screen
            if (bat.x + bat.width < 0) {
                this.bats.splice(i, 1);
            }
        }
    }
    
    updateLizards() {
        for (let i = this.lizards.length - 1; i >= 0; i--) {
            let lizard = this.lizards[i];
            lizard.x -= lizard.speed;
            lizard.crawlFrame += 0.2; // Animation speed
            
            // Remove if off screen
            if (lizard.x + lizard.width < 0) {
                this.lizards.splice(i, 1);
            }
        }
    }
    
    updateParticles() {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            let particle = this.particles[i];
            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.life--;
            
            if (particle.life <= 0) {
                this.particles.splice(i, 1);
            }
        }
    }
    
    spawnObjects() {
        // Spawn baseballs
        this.baseballSpawnTimer--;
        if (this.baseballSpawnTimer <= 0) {
            this.spawnBaseball();
            let difficulty = Math.min(this.score / 10, 2);
            this.baseballSpawnTimer = Math.random() * (60 - difficulty * 10) + (60 - difficulty * 10); // Spawn faster as score increases
        }
        
        // Spawn bats (frequency increases with difficulty)
        this.batSpawnTimer--;
        if (this.batSpawnTimer <= 0) {
            this.spawnBat();
            // Decrease spawn time based on difficulty (more bats = faster spawning)
            let baseBatSpawnTime = 300; // Base 5 seconds
            let difficultyReduction = this.batDifficultyLevel * 50; // Reduce by 50 frames per difficulty level
            let minSpawnTime = 120; // Minimum 2 seconds
            this.batSpawnTimer = Math.random() * (baseBatSpawnTime - difficultyReduction) + Math.max(minSpawnTime, baseBatSpawnTime - difficultyReduction);
        }
        
        // Spawn lizards (only in level 3+, starts at level 4 difficulty)
        if (this.level >= 3) {
            this.lizardSpawnTimer--;
            if (this.lizardSpawnTimer <= 0) {
                this.spawnLizard();
                // Lizards start spawning more frequently from level 4
                let baseLizardSpawnTime = this.level >= 4 ? 400 : 800; // Level 4+ more frequent
                this.lizardSpawnTimer = Math.random() * baseLizardSpawnTime + baseLizardSpawnTime;
            }
        }
    }
    
    spawnBaseball() {
        let heights = [200, 250, 300]; // Different heights
        let difficulty = Math.min(this.score / 10, 3); // Increase difficulty every 10 points
        this.baseballs.push({
            x: this.canvas.width,
            y: heights[Math.floor(Math.random() * heights.length)],
            width: 20,
            height: 20,
            speed: 4 + Math.random() * 2 + difficulty
        });
    }
    
    spawnBat() {
        this.bats.push({
            x: this.canvas.width,
            y: 150 + Math.random() * 100,
            width: 30,
            height: 20,
            speed: 3 + Math.random(),
            wingFlap: 0
        });
    }
    
    spawnLizard() {
        this.lizards.push({
            x: this.canvas.width,
            y: 320, // Ground level
            width: 25,
            height: 12,
            speed: 2 + Math.random() * 1.5,
            crawlFrame: 0
        });
    }
    
    checkCollisions() {
        // Check baseball collisions
        for (let i = this.baseballs.length - 1; i >= 0; i--) {
            let ball = this.baseballs[i];
            
            if (this.player.isSwinging && this.checkCollision(this.getPlayerBounds(), ball)) {
                // Hit the ball!
                this.score++;
                this.hitsThisLevel++;
                this.totalHits++;
                this.soundManager.playSound('hit');
                this.soundManager.playSound('point');
                this.createHitParticles(ball.x, ball.y);
                this.baseballs.splice(i, 1);
                
                // Check for difficulty increase every 2 hits
                if (this.totalHits % 2 === 0) {
                    this.batDifficultyLevel++;
                }
                
                // Check for level completion every 5 hits this level
                if (this.hitsThisLevel >= 5) {
                    this.completeLevel();
                }
                
                this.updateUI();
                continue;
            }
            
            // Ball hits player without swinging
            if (this.checkCollision(this.getPlayerBounds(), ball)) {
                this.lives--;
                this.soundManager.playSound('hurt');
                this.createHitParticles(ball.x, ball.y);
                this.baseballs.splice(i, 1);
                this.updateUI();
            }
        }
        
        // Check bat collisions
        for (let i = this.bats.length - 1; i >= 0; i--) {
            let bat = this.bats[i];
            
            if (this.checkCollision(this.getPlayerBounds(), bat)) {
                // Turn into chicken!
                this.turnIntoChicken();
                this.soundManager.playSound('chicken');
                this.bats.splice(i, 1);
                this.lives--;
                this.updateUI();
            }
        }
        
        // Check lizard collisions (level 3+)
        if (this.level >= 3) {
            for (let i = this.lizards.length - 1; i >= 0; i--) {
                let lizard = this.lizards[i];
                
                if (this.checkCollision(this.getPlayerBounds(), lizard)) {
                    // Turn into chicken!
                    this.turnIntoChicken();
                    this.soundManager.playSound('chicken');
                    this.lizards.splice(i, 1);
                    this.lives--;
                    this.updateUI();
                }
            }
        }
    }
    
    checkCollision(rect1, rect2) {
        return rect1.x < rect2.x + rect2.width &&
               rect1.x + rect1.width > rect2.x &&
               rect1.y < rect2.y + rect2.height &&
               rect1.y + rect1.height > rect2.y;
    }
    
    getPlayerBounds() {
        let height = this.player.isDucking ? this.player.height / 2 : this.player.height;
        return {
            x: this.player.x,
            y: this.player.y,
            width: this.player.width,
            height: height
        };
    }
    
    turnIntoChicken() {
        this.player.isChicken = true;
        this.player.chickenTimer = 120; // 2 seconds at 60fps
    }
    
    respawnPlayer() {
        this.player.isChicken = false;
        this.player.x = 150;
        this.player.y = this.player.baseY;
        this.player.isJumping = false;
        this.player.isDucking = false;
        this.player.isSwinging = false;
        this.player.velocityY = 0;
    }
    
    createHitParticles(x, y) {
        for (let i = 0; i < 10; i++) {
            this.particles.push({
                x: x,
                y: y,
                vx: (Math.random() - 0.5) * 10,
                vy: (Math.random() - 0.5) * 10,
                life: 30,
                color: `hsl(${Math.random() * 60 + 15}, 100%, 50%)`
            });
        }
    }
    
    draw() {
        // Clear canvas with appropriate background
        if (this.isChromeDinosaurLevel()) {
            this.ctx.fillStyle = '#f7f7f7'; // Light gray like Chrome dinosaur
        } else {
            this.ctx.fillStyle = '#87CEEB'; // Original blue sky
        }
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw field
        this.drawField();
        
        // Draw game objects
        this.drawPlayer();
        this.drawBaseballs();
        this.drawBats();
        if (this.level >= 3) {
            this.drawLizards();
        }
        this.drawParticles();
        
        // Draw pause overlay
        if (this.gamePaused) {
            this.drawPauseOverlay();
        }
    }
    
    drawField() {
        if (this.isChromeDinosaurLevel()) {
            // Chrome dinosaur style - simple ground line
            this.ctx.strokeStyle = '#535353';
            this.ctx.lineWidth = 2;
            this.ctx.beginPath();
            this.ctx.moveTo(0, 340);
            this.ctx.lineTo(this.canvas.width, 340);
            this.ctx.stroke();
            
            // Simple ground texture lines
            this.ctx.strokeStyle = '#ababab';
            this.ctx.lineWidth = 1;
            for (let x = 0; x < this.canvas.width; x += 50) {
                this.ctx.beginPath();
                this.ctx.moveTo(x, 341);
                this.ctx.lineTo(x + 20, 341);
                this.ctx.stroke();
            }
        } else {
            // Original colorful field
            let gradient = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
            gradient.addColorStop(0, '#87CEEB');
            gradient.addColorStop(0.7, '#98FB98');
            gradient.addColorStop(1, '#8B4513');
            this.ctx.fillStyle = gradient;
            this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
            
            // Baseball field lines
            this.ctx.strokeStyle = '#fff';
            this.ctx.lineWidth = 2;
            this.ctx.beginPath();
            this.ctx.moveTo(0, 340);
            this.ctx.lineTo(this.canvas.width, 340);
            this.ctx.stroke();
            
            // Home plate
            this.ctx.fillStyle = '#fff';
            this.ctx.fillRect(140, 335, 20, 10);
        }
    }
    
    drawPlayer() {
        if (this.player.isChicken) {
            // Draw chicken
            let chickenColor = this.isChromeDinosaurLevel() ? '#535353' : '#FFD700';
            let chickenAccent = this.isChromeDinosaurLevel() ? '#2c2c2c' : '#FFA500';
            let chickenBeak = this.isChromeDinosaurLevel() ? '#000' : '#FF4500';
            
            this.ctx.fillStyle = chickenColor;
            this.ctx.fillRect(this.player.x, this.player.y + 20, 30, 25);
            
            // Chicken head
            this.ctx.fillStyle = chickenAccent;
            this.ctx.fillRect(this.player.x + 25, this.player.y + 15, 15, 15);
            
            // Beak
            this.ctx.fillStyle = chickenBeak;
            this.ctx.fillRect(this.player.x + 35, this.player.y + 20, 5, 3);
            
            // Legs (running animation)
            this.ctx.fillStyle = chickenAccent;
            let legOffset = Math.sin(this.gameTime * 0.5) * 3;
            this.ctx.fillRect(this.player.x + 5, this.player.y + 40, 3, 10 + legOffset);
            this.ctx.fillRect(this.player.x + 15, this.player.y + 40, 3, 10 - legOffset);
            
        } else {
            // Draw normal player with Chrome dinosaur colors if level 3+
            let bodyColor = this.isChromeDinosaurLevel() ? '#535353' : '#4169E1';
            let skinColor = this.isChromeDinosaurLevel() ? '#8a8a8a' : '#FDBCB4';
            let capColor = this.isChromeDinosaurLevel() ? '#2c2c2c' : '#FF0000';
            let pantsColor = this.isChromeDinosaurLevel() ? '#2c2c2c' : '#000080';
            let batColor = this.isChromeDinosaurLevel() ? '#3d3d3d' : '#8B4513';
            
            // Body
            this.ctx.fillStyle = bodyColor;
            this.ctx.fillRect(this.player.x, this.player.y + 20, 30, 35);
            
            // Head
            this.ctx.fillStyle = skinColor;
            this.ctx.fillRect(this.player.x + 5, this.player.y, 20, 25);
            
            // Eyes
            this.ctx.fillStyle = '#000000';
            this.ctx.fillRect(this.player.x + 9, this.player.y + 12, 2, 2); // Left eye
            this.ctx.fillRect(this.player.x + 17, this.player.y + 12, 2, 2); // Right eye
            
            // Mouth (changes based on state)
            this.ctx.fillStyle = '#000000';
            if (this.player.isSwinging) {
                // Determined/focused mouth when swinging
                this.ctx.fillRect(this.player.x + 12, this.player.y + 18, 4, 1);
            } else if (this.player.isJumping) {
                // Open mouth when jumping (surprised/excited)
                this.ctx.fillRect(this.player.x + 13, this.player.y + 18, 2, 3);
            } else if (this.player.isDucking) {
                // Small worried mouth when ducking
                this.ctx.fillRect(this.player.x + 14, this.player.y + 19, 2, 1);
            } else {
                // Normal slight smile
                this.ctx.fillRect(this.player.x + 12, this.player.y + 18, 4, 1);
                this.ctx.fillRect(this.player.x + 11, this.player.y + 19, 2, 1);
                this.ctx.fillRect(this.player.x + 15, this.player.y + 19, 2, 1);
            }
            
            // Cap
            this.ctx.fillStyle = capColor;
            this.ctx.fillRect(this.player.x + 2, this.player.y, 26, 10);
            this.ctx.fillRect(this.player.x + 25, this.player.y + 5, 8, 3);
            
            // Arms
            this.ctx.fillStyle = skinColor;
            this.ctx.fillRect(this.player.x - 10, this.player.y + 25, 15, 8);
            this.ctx.fillRect(this.player.x + 25, this.player.y + 25, 15, 8);
            
            // Legs
            this.ctx.fillStyle = pantsColor;
            this.ctx.fillRect(this.player.x + 5, this.player.y + 50, 8, 15);
            this.ctx.fillRect(this.player.x + 17, this.player.y + 50, 8, 15);
            
            // Bat
            if (this.player.isSwinging) {
                this.ctx.fillStyle = batColor;
                this.ctx.save();
                this.ctx.translate(this.player.x + 35, this.player.y + 30);
                this.ctx.rotate(Math.PI / 4);
                this.ctx.fillRect(0, 0, 4, 40);
                this.ctx.restore();
            } else {
                this.ctx.fillStyle = batColor;
                this.ctx.fillRect(this.player.x + 35, this.player.y + 15, 4, 35);
            }
        }
    }
    
    drawBaseballs() {
        let ballColor = this.isChromeDinosaurLevel() ? '#d3d3d3' : '#fff';
        let stitchColor = this.isChromeDinosaurLevel() ? '#535353' : '#FF0000';
        
        this.ctx.fillStyle = ballColor;
        this.baseballs.forEach(ball => {
            this.ctx.fillRect(ball.x, ball.y, ball.width, ball.height);
            
            // Baseball stitching
            this.ctx.strokeStyle = stitchColor;
            this.ctx.lineWidth = 1;
            this.ctx.beginPath();
            this.ctx.arc(ball.x + 10, ball.y + 10, 8, 0, Math.PI * 2);
            this.ctx.stroke();
        });
    }
    
    drawBats() {
        this.bats.forEach(bat => {
            this.ctx.save();
            
            let centerX = bat.x + bat.width / 2;
            let centerY = bat.y + bat.height / 2;
            let wingFlap = Math.sin(bat.wingFlap) * 0.3;
            
            // Bat colors based on level
            let batBodyColor = this.isChromeDinosaurLevel() ? '#535353' : '#2B1810';
            let batHeadColor = this.isChromeDinosaurLevel() ? '#2c2c2c' : '#1A0F08';
            
            // Bat body
            this.ctx.fillStyle = batBodyColor;
            this.ctx.beginPath();
            this.ctx.ellipse(centerX, centerY, 6, 4, 0, 0, Math.PI * 2);
            this.ctx.fill();
            
            // Bat head
            this.ctx.fillStyle = batHeadColor;
            this.ctx.beginPath();
            this.ctx.ellipse(centerX + 6, centerY - 1, 4, 3, 0, 0, Math.PI * 2);
            this.ctx.fill();
            
            // Bat ears (pointed triangles)
            this.ctx.fillStyle = batHeadColor;
            this.ctx.beginPath();
            // Left ear
            this.ctx.moveTo(centerX + 3, centerY - 4);
            this.ctx.lineTo(centerX + 6, centerY - 8);
            this.ctx.lineTo(centerX + 9, centerY - 4);
            this.ctx.fill();
            // Right ear
            this.ctx.beginPath();
            this.ctx.moveTo(centerX + 7, centerY - 4);
            this.ctx.lineTo(centerX + 10, centerY - 8);
            this.ctx.lineTo(centerX + 13, centerY - 4);
            this.ctx.fill();
            
            // Eyes
            let batEyeColor = this.isChromeDinosaurLevel() ? '#000' : '#FF4444';
            this.ctx.fillStyle = batEyeColor;
            this.ctx.fillRect(centerX + 5, centerY - 2, 1, 1);
            this.ctx.fillRect(centerX + 8, centerY - 2, 1, 1);
            
            // Left wing
            let batWingColor = this.isChromeDinosaurLevel() ? '#3d3d3d' : '#3D2817';
            this.ctx.fillStyle = batWingColor;
            this.ctx.save();
            this.ctx.translate(centerX - 6, centerY);
            this.ctx.rotate(-0.5 + wingFlap);
            this.ctx.beginPath();
            // Wing membrane shape
            this.ctx.moveTo(0, 0);
            this.ctx.quadraticCurveTo(-8, -6, -12, -2);
            this.ctx.quadraticCurveTo(-10, 4, -6, 6);
            this.ctx.quadraticCurveTo(-2, 2, 0, 0);
            this.ctx.fill();
            
            // Wing finger lines
            let batFingerColor = this.isChromeDinosaurLevel() ? '#2c2c2c' : '#2B1810';
            this.ctx.strokeStyle = batFingerColor;
            this.ctx.lineWidth = 1;
            this.ctx.beginPath();
            this.ctx.moveTo(0, 0);
            this.ctx.lineTo(-8, -4);
            this.ctx.moveTo(0, 0);
            this.ctx.lineTo(-6, 2);
            this.ctx.stroke();
            this.ctx.restore();
            
            // Right wing
            this.ctx.fillStyle = batWingColor;
            this.ctx.save();
            this.ctx.translate(centerX + 6, centerY);
            this.ctx.rotate(0.5 - wingFlap);
            this.ctx.beginPath();
            // Wing membrane shape (mirrored)
            this.ctx.moveTo(0, 0);
            this.ctx.quadraticCurveTo(8, -6, 12, -2);
            this.ctx.quadraticCurveTo(10, 4, 6, 6);
            this.ctx.quadraticCurveTo(2, 2, 0, 0);
            this.ctx.fill();
            
            // Wing finger lines
            this.ctx.strokeStyle = batFingerColor;
            this.ctx.lineWidth = 1;
            this.ctx.beginPath();
            this.ctx.moveTo(0, 0);
            this.ctx.lineTo(8, -4);
            this.ctx.moveTo(0, 0);
            this.ctx.lineTo(6, 2);
            this.ctx.stroke();
            this.ctx.restore();
            
            this.ctx.restore();
        });
    }
    
    drawLizards() {
        this.lizards.forEach(lizard => {
            let centerX = lizard.x + lizard.width / 2;
            let centerY = lizard.y + lizard.height / 2;
            let crawlOffset = Math.sin(lizard.crawlFrame) * 2;
            
            // Choose colors based on level (Chrome dinosaur style for level 3+)
            let bodyColor = this.isChromeDinosaurLevel() ? '#535353' : '#228B22';
            let accentColor = this.isChromeDinosaurLevel() ? '#2c2c2c' : '#006400';
            let eyeColor = this.isChromeDinosaurLevel() ? '#000' : '#FF0000';
            
            // Lizard body (elongated oval)
            this.ctx.fillStyle = bodyColor;
            this.ctx.beginPath();
            this.ctx.ellipse(centerX, centerY, 12, 5, 0, 0, Math.PI * 2);
            this.ctx.fill();
            
            // Lizard head
            this.ctx.fillStyle = accentColor;
            this.ctx.beginPath();
            this.ctx.ellipse(centerX - 8, centerY, 5, 4, 0, 0, Math.PI * 2);
            this.ctx.fill();
            
            // Eyes
            this.ctx.fillStyle = eyeColor;
            this.ctx.fillRect(centerX - 10, centerY - 2, 1, 1);
            this.ctx.fillRect(centerX - 7, centerY - 2, 1, 1);
            
            // Tail
            this.ctx.fillStyle = accentColor;
            this.ctx.beginPath();
            this.ctx.ellipse(centerX + 10, centerY + crawlOffset, 3, 2, 0, 0, Math.PI * 2);
            this.ctx.fill();
            
            // Legs (animated crawling)
            this.ctx.fillStyle = accentColor;
            let legAnimation = Math.sin(lizard.crawlFrame * 2);
            
            // Front legs
            this.ctx.fillRect(centerX - 5, centerY + 4 + legAnimation, 2, 3);
            this.ctx.fillRect(centerX - 2, centerY + 4 - legAnimation, 2, 3);
            
            // Back legs  
            this.ctx.fillRect(centerX + 3, centerY + 4 - legAnimation, 2, 3);
            this.ctx.fillRect(centerX + 6, centerY + 4 + legAnimation, 2, 3);
        });
    }
    
    drawParticles() {
        this.particles.forEach(particle => {
            this.ctx.fillStyle = particle.color;
            this.ctx.fillRect(particle.x, particle.y, 3, 3);
        });
    }
    
    drawPauseOverlay() {
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.ctx.fillStyle = '#fff';
        this.ctx.font = '24px "Press Start 2P"';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('PAUSED', this.canvas.width / 2, this.canvas.height / 2);
        this.ctx.textAlign = 'left';
    }
    
    updateUI() {
        document.getElementById('score').textContent = this.score;
        document.getElementById('lives').textContent = this.lives;
        document.getElementById('highScore').textContent = this.highScore;
    }
    
    completeLevel() {
        // Stop the game
        this.gameRunning = false;
        this.soundManager.stopMusic();
        
        // Play celebration sound
        this.soundManager.playSound('levelComplete');
        
        // Update level
        this.level++;
        
        // Show level complete screen
        document.getElementById('currentLevel').textContent = this.level - 1; // Show completed level
        document.getElementById('levelScore').textContent = this.score;
        document.getElementById('levelComplete').style.display = 'block';
    }
    
    gameOver() {
        this.gameRunning = false;
        this.soundManager.stopMusic();
        this.soundManager.playSound('gameOver');
        
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('chickenBatBatterHighScore', this.highScore);
            this.updateUI();
        }
        
        document.getElementById('finalScore').textContent = this.score;
        document.getElementById('gameOver').style.display = 'block';
        document.getElementById('pauseBtn').style.display = 'none';
        document.getElementById('startBtn').style.display = 'inline-block';
    }
    
    gameLoop() {
        this.update();
        this.draw();
        requestAnimationFrame(() => this.gameLoop());
    }
}

// Initialize game when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new ChickenBatBatter();
});