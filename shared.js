/* ===== SHARED FUNCTIONALITY ===== */

// Music functionality
let bgMusic;
let isMusicPlaying = false;

function initMusic() {
    bgMusic = new Audio();
    bgMusic.loop = true;
    bgMusic.volume = 0.4;
    // Using royalty-free music URL (Pixabay)
    bgMusic.src = 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3';
    
    const musicBtn = document.querySelector('.music-toggle');
    if (musicBtn) {
        musicBtn.addEventListener('click', toggleMusic);
    }
}

function toggleMusic() {
    const musicBtn = document.querySelector('.music-toggle');
    if (isMusicPlaying) {
        bgMusic.pause();
        musicBtn.textContent = '🔇';
        isMusicPlaying = false;
    } else {
        bgMusic.play();
        musicBtn.textContent = '🎵';
        isMusicPlaying = true;
    }
}

// Confetti effect
function createConfetti(count = 50) {
    const colors = ['#2d5a8c', '#87CEEB', '#B0E0E6', '#f0d9b5'];
    
    for (let i = 0; i < count; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti';
        confetti.style.left = Math.random() * 100 + '%';
        confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.width = (Math.random() * 8 + 4) + 'px';
        confetti.style.height = confetti.style.width;
        confetti.style.animationDelay = Math.random() * 0.5 + 's';
        
        document.body.appendChild(confetti);
        
        setTimeout(() => confetti.remove(), 3500);
    }
}

// Page navigation with fade
function navigateToPage(page) {
    document.body.style.opacity = '0';
    document.body.style.transition = 'opacity 0.5s ease';
    
    setTimeout(() => {
        window.location.href = page;
    }, 500);
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    initMusic();
    
    // Auto-start music
    setTimeout(() => {
        if (!isMusicPlaying) {
            bgMusic.play().catch(e => console.log('Auto-play prevented by browser'));
            isMusicPlaying = true;
            const musicBtn = document.querySelector('.music-toggle');
            if (musicBtn) musicBtn.textContent = '🎵';
        }
    }, 1000);
});
