/**
 * Number Guessing Game - Frontend JavaScript
 * Handles UI interactions, API calls, game logic, and local storage
 */

// =====================
// STATE MANAGEMENT
// =====================

const gameState = {
    isGameActive: false,
    attempts: 0,
    startTime: null,
    elapsedTime: 0,
    timerInterval: null,
    difficulty: 'medium',
    minRange: 1,
    maxRange: 100,
    guesses: [],
    score: 0
};

// =====================
// DOM ELEMENTS
// =====================

const difficultySection = document.getElementById('difficultySection');
const gameSection = document.getElementById('gameSection');
const guessInput = document.getElementById('guessInput');
const submitBtn = document.getElementById('submitBtn');
const newGameBtn = document.getElementById('newGameBtn');
const resetHighScoreBtn = document.getElementById('resetHighScore');
const themeToggle = document.getElementById('themeToggle');

const attemptsDisplay = document.getElementById('attempts');
const difficultyDisplay = document.getElementById('difficulty');
const timerDisplay = document.getElementById('timer');
const feedbackContainer = document.getElementById('feedbackContainer');
const feedbackMessage = document.getElementById('feedbackMessage');
const guessesList = document.getElementById('guessesList');
const scoreSection = document.getElementById('scoreSection');
const highScoreDisplay = document.getElementById('highScore');

const rangeTextMin = document.getElementById('minRange');
const rangeTextMax = document.getElementById('maxRange');

// =====================
// LOCAL STORAGE HELPER
// =====================

/**
 * Local storage operations for high score persistence
 * Built-in: localStorage API for client-side storage
 */
const Storage = {
    getHighScore() {
        const score = localStorage.getItem('numberGuessingHighScore');
        return score ? parseInt(score) : null;
    },

    setHighScore(score) {
        localStorage.setItem('numberGuessingHighScore', score.toString());
    },

    resetHighScore() {
        localStorage.removeItem('numberGuessingHighScore');
    }
};

// =====================
// THEME MANAGEMENT
// =====================

function initTheme() {
    // Check if user has saved preference
    const savedTheme = localStorage.getItem('theme') || 'light';
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-mode');
        themeToggle.textContent = '☀️';
    }
}

themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('dark-mode');
    const isDarkMode = document.body.classList.contains('dark-mode');
    themeToggle.textContent = isDarkMode ? '☀️' : '🌙';
    localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
});

// =====================
// TIMER FUNCTIONALITY
// =====================

function startTimer() {
    gameState.startTime = Date.now();
    gameState.timerInterval = setInterval(() => {
        gameState.elapsedTime = Math.floor((Date.now() - gameState.startTime) / 1000);
        timerDisplay.textContent = `${gameState.elapsedTime}s`;
    }, 100);
}

function stopTimer() {
    if (gameState.timerInterval) {
        clearInterval(gameState.timerInterval);
    }
}

// =====================
// SCORE CALCULATION
// =====================

/**
 * Calculate score based on attempts and time
 * Built-in: Math.max() for minimum value logic
 */
function calculateScore(attempts, timeInSeconds) {
    // Base score: 1000 points
    let score = 1000;

    // Subtract points for attempts (50 points per attempt)
    score -= attempts * 50;

    // Subtract points for time (1 point per second, capped at 300 seconds)
    const timePenalty = Math.min(timeInSeconds, 300);
    score -= timePenalty;

    // Minimum score of 0
    return Math.max(score, 0);
}

// =====================
// UI UPDATE FUNCTIONS
// =====================

function updateAttemptsDisplay() {
    attemptsDisplay.textContent = gameState.attempts;
}

function updateDifficultyDisplay() {
    difficultyDisplay.textContent = gameState.difficulty.charAt(0).toUpperCase() + gameState.difficulty.slice(1);
}

/**
 * Display feedback message with appropriate styling
 * Built-in: classList for DOM manipulation
 */
function displayFeedback(message, type) {
    feedbackMessage.textContent = message;
    feedbackMessage.className = `feedback-message ${type}`;
    feedbackContainer.style.opacity = '1';

    // Auto-hide after 3 seconds
    setTimeout(() => {
        feedbackContainer.style.opacity = '0';
    }, 3000);
}

/**
 * Update guesses list display
 * Built-in: map() for array transformation
 */
function updateGuessesList() {
    if (gameState.guesses.length === 0) {
        guessesList.innerHTML = '<p class="empty-state">No guesses yet</p>';
        return;
    }

    guessesList.innerHTML = gameState.guesses
        .map((guess, index) => {
            let classType = '';
            // Determine class based on feedback (this would need to be tracked properly in a real app)
            return `<span class="guess-item">${guess}</span>`;
        })
        .join('');
}

/**
 * Enable or disable input based on game state
 * Built-in: disabled attribute manipulation
 */
function setInputDisabled(disabled) {
    guessInput.disabled = disabled;
    submitBtn.disabled = disabled;
}

// =====================
// DIFFICULTY SELECTION
// =====================

document.querySelectorAll('[data-difficulty]').forEach(btn => {
    btn.addEventListener('click', (e) => {
        const difficulty = e.target.closest('[data-difficulty]').dataset.difficulty;
        startNewGame(difficulty);
    });
});

// =====================
// API CALLS
// =====================

/**
 * Fetch API call to start a new game
 * Built-in: fetch() for HTTP requests, async/await for promise handling
 */
async function startNewGame(difficulty) {
    try {
        const response = await fetch('/api/new-game', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ difficulty })
        });

        const data = await response.json();

        if (!response.ok) {
            displayFeedback('Error starting game', 'wrong');
            return;
        }

        // Update game state
        gameState.isGameActive = true;
        gameState.attempts = 0;
        gameState.guesses = [];
        gameState.difficulty = difficulty;
        gameState.minRange = data.min;
        gameState.maxRange = data.max;
        gameState.elapsedTime = 0;

        // Update UI
        difficultySection.style.display = 'none';
        gameSection.style.display = 'block';
        scoreSection.style.display = 'none';
        newGameBtn.style.display = 'none';

        rangeTextMin.textContent = data.min;
        rangeTextMax.textContent = data.max;

        updateAttemptsDisplay();
        updateDifficultyDisplay();
        updateGuessesList();

        setInputDisabled(false);
        guessInput.focus();
        guessInput.value = '';

        // Start timer
        stopTimer();
        startTimer();

        displayFeedback(`Game started! Guess a number between ${data.min} and ${data.max}`, 'correct');
    } catch (error) {
        console.error('Error starting game:', error);
        displayFeedback('Connection error. Please try again.', 'wrong');
    }
}

/**
 * Fetch API call to submit a guess
 * Built-in: fetch() for HTTP requests
 */
async function submitGuess() {
    const guess = guessInput.value.trim();

    if (!guess) {
        displayFeedback('Please enter a number', 'wrong');
        return;
    }

    try {
        const response = await fetch('/api/guess', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ guess: parseInt(guess) })
        });

        const data = await response.json();

        if (!response.ok) {
            displayFeedback(data.error || 'Error submitting guess', 'wrong');
            return;
        }

        // Update game state
        gameState.attempts = data.attempts;
        gameState.guesses = data.previous_guesses;

        // Update UI
        updateAttemptsDisplay();
        updateGuessesList();

        // Display feedback
        const feedbackType = data.result === 'win' ? 'correct' : 'wrong';
        displayFeedback(data.feedback, feedbackType);

        // Play sound
        playSound(feedbackType);

        // Check if game is over
        if (data.game_over) {
            endGame(data.secret_number);
        }

        // Clear input
        guessInput.value = '';
        guessInput.focus();

    } catch (error) {
        console.error('Error submitting guess:', error);
        displayFeedback('Connection error. Please try again.', 'wrong');
    }
}

/**
 * Handle game completion
 * Built-in: calculateScore() custom function
 */
function endGame(secretNumber) {
    stopTimer();
    setInputDisabled(true);

    // Calculate score
    gameState.score = calculateScore(gameState.attempts, gameState.elapsedTime);

    // Check if it's a high score
    const currentHighScore = Storage.getHighScore();
    const isNewHighScore = !currentHighScore || gameState.score > currentHighScore;

    if (isNewHighScore) {
        Storage.setHighScore(gameState.score);
        updateHighScoreDisplay();
    }

    // Display score section
    displayScoreCard(secretNumber, isNewHighScore);

    gameState.isGameActive = false;
    newGameBtn.style.display = 'block';
}

/**
 * Display final game score and stats
 * Built-in: template literals for string formatting
 */
function displayScoreCard(secretNumber, isNewHighScore) {
    scoreSection.style.display = 'block';

    const scoreText = document.getElementById('scoreText');
    scoreText.innerHTML = isNewHighScore 
        ? '🎊 <strong>NEW HIGH SCORE!</strong> 🎊' 
        : '✨ Congratulations! ✨';

    document.getElementById('finalAttempts').textContent = gameState.attempts;
    document.getElementById('finalTime').textContent = `${gameState.elapsedTime}s`;
    document.getElementById('finalScore').textContent = gameState.score;

    const bestScore = Storage.getHighScore();
    document.getElementById('bestScore').textContent = bestScore ? bestScore : '--';
}

/**
 * Update high score display
 * Built-in: textContent for DOM updates
 */
function updateHighScoreDisplay() {
    const highScore = Storage.getHighScore();
    highScoreDisplay.textContent = highScore ? highScore : '--';
}

// =====================
// SOUND EFFECTS
// =====================

/**
 * Play sound effect based on game result
 * Built-in: Audio API for sound playback
 */
function playSound(type) {
    // Note: Using simple beep sounds (generated in HTML)
    // For production, use actual audio files
    if (type === 'correct') {
        const audio = document.getElementById('correctSound');
        audio.play().catch(() => {
            // Audio play failed (common in some browsers without user interaction)
            console.log('Could not play correct sound');
        });
    } else if (type === 'wrong') {
        const audio = document.getElementById('wrongSound');
        audio.play().catch(() => {
            console.log('Could not play wrong sound');
        });
    }
}

// =====================
// EVENT LISTENERS
// =====================

submitBtn.addEventListener('click', submitGuess);

guessInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && gameState.isGameActive && !guessInput.disabled) {
        submitGuess();
    }
});

newGameBtn.addEventListener('click', () => {
    difficultySection.style.display = 'block';
    gameSection.style.display = 'none';
    scoreSection.style.display = 'none';
});

resetHighScoreBtn.addEventListener('click', () => {
    if (confirm('Are you sure you want to reset the high score?')) {
        Storage.resetHighScore();
        updateHighScoreDisplay();
        displayFeedback('High score reset!', 'correct');
    }
});

// =====================
// INITIALIZATION
// =====================

document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    updateHighScoreDisplay();
    console.log('🎮 Number Guessing Game loaded successfully!');
});