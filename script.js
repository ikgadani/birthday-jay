// ===== GAME VARIABLES =====
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

let gameActive = false;
let gameTime = 60;
let score = 0;
let pieces = [];
let mouseX = canvas.width / 2;
let mouseY = canvas.height - 50;

const PIECE_SIZE = 20;
const PIECE_RADIUS = 15;
const PIECE_SPEED = 3;

// Chess pieces to collect
const CHESS_PIECES = ['♔', '♕', '♖', '♗', '♘', '♙'];

// ===== CANVAS SETUP ===== 
function resizeCanvas() {
    const container = canvas.parentElement;
    const size = container.clientWidth;
    canvas.width = size;
    canvas.height = size;
}

resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// ===== CHESS PIECE CLASS =====
class ChessPiece {
    constructor() {
        this.x = Math.random() * (canvas.width - PIECE_SIZE);
        this.y = -PIECE_SIZE;
        this.vx = (Math.random() - 0.5) * 2;
        this.vy = Math.random() * 1 + PIECE_SPEED;
        this.rotation = Math.random() * Math.PI * 2;
        this.rotationSpeed = (Math.random() - 0.5) * 0.1;
        this.piece = CHESS_PIECES[Math.floor(Math.random() * CHESS_PIECES.length)];
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.rotation += this.rotationSpeed;
    }

    draw() {
        ctx.save();
        ctx.translate(this.x + PIECE_SIZE / 2, this.y + PIECE_SIZE / 2);
        ctx.rotate(this.rotation);
        ctx.fillStyle = '#2d5a8c';
        ctx.font = '24px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.piece, 0, 0);
        ctx.restore();
    }

    isOffScreen() {
        return this.y > canvas.height;
    }

    isColliding(mouseX, mouseY) {
        const dx = this.x + PIECE_SIZE / 2 - mouseX;
        const dy = this.y + PIECE_SIZE / 2 - mouseY;
        const distance = Math.sqrt(dx * dx + dy * dy);
        return distance < PIECE_SIZE;
    }
}

// ===== DRAW PLAYER =====
function drawPlayer() {
    // Cursor chess piece
    ctx.save();
    ctx.font = '20px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('♔', mouseX, mouseY);
    ctx.restore();
}

// ===== SPAWN PIECE =====
function spawnPiece() {
    if (gameActive && pieces.length < 8) {
        pieces.push(new ChessPiece());
    }
}

// ===== CREATE SPARKLE EFFECT =====
function createSparkles(x, y) {
    for (let i = 0; i < 8; i++) {
        const angle = (i / 8) * Math.PI * 2;
        const tx = Math.cos(angle) * 50;
        const ty = Math.sin(angle) * 50;
        
        const sparkle = document.createElement('div');
        sparkle.className = 'sparkle-dot';
        sparkle.textContent = '✨';
        sparkle.style.left = x + 'px';
        sparkle.style.top = y + 'px';
        sparkle.style.setProperty('--tx', tx + 'px');
        sparkle.style.setProperty('--ty', ty + 'px');
        
        document.body.appendChild(sparkle);
        
        setTimeout(() => sparkle.remove(), 600);
    }
}

// ===== GAME LOOP =====
function gameLoop() {
    // Clear canvas with chess board pattern
    ctx.fillStyle = 'rgba(240, 217, 181, 0.5)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (gameActive) {
        // Update pieces
        pieces.forEach((piece, index) => {
            piece.update();
            piece.draw();

            if (piece.isOffScreen()) {
                pieces.splice(index, 1);
            }
        });

        // Draw player
        drawPlayer();
    } else {
        // Draw idle state
        ctx.fillStyle = '#666';
        ctx.font = '16px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('Click "Start Game" to begin!', canvas.width / 2, canvas.height / 2);
    }

    requestAnimationFrame(gameLoop);
}

// ===== MOUSE TRACKING =====
document.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouseX = e.clientX - rect.left;
    mouseY = e.clientY - rect.top;
});

// ===== TOUCH SUPPORT =====
if (window.ontouchstart !== undefined) {
    canvas.addEventListener('touchmove', (e) => {
        const touch = e.touches[0];
        const rect = canvas.getBoundingClientRect();
        mouseX = touch.clientX - rect.left;
        mouseY = touch.clientY - rect.top;
        e.preventDefault();
    });
}

// ===== CANVAS CLICK/TAP =====
canvas.addEventListener('click', (e) => {
    if (!gameActive) return;

    const rect = canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    pieces.forEach((piece, index) => {
        if (piece.isColliding(clickX, clickY)) {
            score++;
            document.getElementById('score').textContent = score;
            pieces.splice(index, 1);
            createSparkles(clickX, clickY);

            // Sound effect (optional visual feedback)
            // Play a beep sound if available
        }
    });
});

// ===== GAME START =====
function startGame() {
    gameActive = true;
    gameTime = 60;
    score = 0;
    pieces = [];
    document.getElementById('score').textContent = '0';
    document.getElementById('timer').textContent = '60';
    document.getElementById('startBtn').style.display = 'none';
    document.getElementById('restartBtn').style.display = 'none';

    // Spawn pieces periodically
    const spawnInterval = setInterval(() => {
        if (gameActive) {
            spawnPiece();
        } else {
            clearInterval(spawnInterval);
        }
    }, 400);

    // Timer countdown
    const timerInterval = setInterval(() => {
        gameTime--;
        document.getElementById('timer').textContent = gameTime;

        if (gameTime <= 0) {
            clearInterval(timerInterval);
            endGame();
        }
    }, 1000);
}

// ===== GAME END =====
function endGame() {
    gameActive = false;
    document.getElementById('restartBtn').style.display = 'inline-block';
    document.getElementById('startBtn').style.display = 'none';
    
    showGameOverModal();
}

// ===== GAME OVER MODAL =====
function showGameOverModal() {
    const overlay = document.createElement('div');
    overlay.className = 'game-over-overlay active';
    overlay.innerHTML = `
        <div class="game-over-modal">
            <h2>🎉 Game Over! 🎉</h2>
            <p>Final Score: ${score}</p>
            <p style="font-size: 1rem; color: #666;">Thanks for celebrating with me! ❤️</p>
        </div>
    `;
    
    document.body.appendChild(overlay);
    
    overlay.addEventListener('click', () => {
        overlay.remove();
    });
    
    setTimeout(() => {
        overlay.remove();
    }, 3000);
}

// ===== BUTTON EVENT LISTENERS =====
document.getElementById('startBtn').addEventListener('click', startGame);
document.getElementById('restartBtn').addEventListener('click', () => {
    startGame();
    document.getElementById('startBtn').style.display = 'none';
});

// ===== SURPRISE CARDS REVEAL =====
document.querySelectorAll('.surprise-card').forEach(card => {
    card.addEventListener('click', function() {
        this.classList.toggle('revealed');
    });
});

// ===== CREATE FLOATING BACKGROUND PIECES =====
function createBackgroundPieces() {
    const container = document.querySelector('.background-hearts');
    const pieceCount = 15;

    for (let i = 0; i < pieceCount; i++) {
        const piece = document.createElement('div');
        piece.className = 'floating-piece';
        piece.textContent = CHESS_PIECES[Math.floor(Math.random() * CHESS_PIECES.length)];
        
        const left = Math.random() * 100;
        const delay = Math.random() * 2;
        const duration = 4 + Math.random() * 3;
        
        piece.style.left = left + '%';
        piece.style.bottom = '-50px';
        piece.style.animationDelay = delay + 's';
        piece.style.animationDuration = duration + 's';
        
        container.appendChild(piece);
    }
}

// ===== START GAME LOOP & INIT =====
gameLoop();
createBackgroundPieces();

// ===== PRELOAD & POLISH =====
document.addEventListener('DOMContentLoaded', () => {
    // Ensure all animations are ready
    document.body.style.opacity = '1';
});
