
# 🎮 Number Guessing Game

A fun and interactive web-based number guessing game built with **Flask** (Python backend), **HTML/CSS**, and **JavaScript**. Players attempt to guess a randomly generated number within a specified range across multiple difficulty levels.

## ✨ Features

- 🎯 **Multiple Difficulty Levels**: Easy, Medium, and Hard modes with varying ranges
  - Easy: 1-50
  - Medium: 1-100
  - Hard: 1-500
- 🎮 **Interactive Gameplay**: Real-time feedback on guesses (too high/too low)
- 📊 **Attempt Tracking**: Monitor how many attempts you've used
- 💾 **Guess History**: View all previous guesses in the current game
- 🎨 **Responsive UI**: Beautiful, user-friendly interface
- ⚡ **Session Management**: Game state persists across page refreshes
- 🔐 **Secure Sessions**: Uses secure session tokens for game state management

## 🏗️ Project Structure

```
Guess no Game/
├── guess_no_game.py          # Flask backend (main application)
├── templates/
│   └── index.html            # HTML template for the game UI
├── static/
│   ├── guess_no_game.css     # Styling for the game interface
│   └── guess_no_game.js      # Frontend JavaScript logic
└── README.md                 # This file
```

## 🛠️ Tech Stack

| Component | Technology |
|-----------|-----------|
| **Backend** | Python 3 with Flask |
| **Frontend** | HTML5, CSS3, JavaScript |
| **Session Management** | Flask Sessions |
| **Security** | Python Secrets Module |

### Language Composition
- JavaScript: 34.8%
- CSS: 33.9%
- Python: 15.7%
- HTML: 15.6%

## 📋 Prerequisites

Before running the game, ensure you have the following installed:

- **Python 3.7+** - [Download Python](https://www.python.org/downloads/)
- **pip** - Python package manager (usually comes with Python)

## 🚀 Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/AbuBakar-Sadiq-ai/Number-Guessing-Game.git
cd Number-Guessing-Game
```

### 2. Navigate to the Game Directory

```bash
cd "Guess no Game"
```

### 3. Create a Virtual Environment (Optional but Recommended)

```bash
# On Windows
python -m venv venv
venv\Scripts\activate

# On macOS/Linux
python3 -m venv venv
source venv/bin/activate
```

### 4. Install Dependencies

```bash
pip install flask
```

### 5. Run the Application

```bash
python guess_no_game.py
```

You should see output like:
```
🎮 Number Guessing Game Server Starting...
📍 Visit http://127.0.0.1:5000 in your browser
```

### 6. Open in Browser

Navigate to **http://127.0.0.1:5000** in your web browser and start playing!

## 🎯 How to Play

1. **Select Difficulty Level**: Choose between Easy, Medium, or Hard
2. **Start New Game**: Click the "New Game" button
3. **Make a Guess**: Enter a number within the specified range
4. **Read Feedback**: The game will tell you if your guess is:
   - ✅ **Correct** - You found the number and win!
   - 📈 **Too High** - Try a lower number
   - 📉 **Too Low** - Try a higher number
5. **Track Progress**: View your attempt count and guess history
6. **Win**: Guess the correct number to complete the game
7. **Play Again**: Start a new game with a different difficulty level

## 📊 Game Mechanics

### Difficulty Levels

| Difficulty | Range | Strategy |
|-----------|-------|----------|
| Easy | 1-50 | Great for beginners |
| Medium | 1-100 | Balanced gameplay |
| Hard | 1-500 | Challenge yourself |

### Feedback System

- **Too Low**: Your guess is below the secret number
- **Too High**: Your guess is above the secret number
- **Correct**: You've guessed the exact number!

### Attempt Limit

- There is no attempt limit - you can keep guessing until you find the number
- Track your attempts to see how efficient you are

## 🔧 Backend API Endpoints

The Flask application provides the following API endpoints:

### 1. Get Main Page
```
GET /
```
Returns the main HTML page of the game.

### 2. Start New Game
```
POST /api/new-game
Content-Type: application/json

Request Body:
{
  "difficulty": "easy|medium|hard"
}

Response:
{
  "success": true,
  "message": "New medium game started!",
  "min": 1,
  "max": 100
}
```

### 3. Make a Guess
```
POST /api/guess
Content-Type: application/json

Request Body:
{
  "guess": 42
}

Response:
{
  "feedback": "Too Low|Too High|Correct",
  "attempts": 3,
  "game_over": false,
  "result": "low|high|win",
  "previous_guesses": [25, 50, 42],
  "secret_number": 75,  // Only if correct
  "message": "You won! The number was 75."  // Only if correct
}
```

### 4. Get Current Game State
```
GET /api/game-state

Response:
{
  "game_active": true,
  "attempts": 3,
  "difficulty": "medium",
  "guesses": [25, 50, 42],
  "min": 1,
  "max": 100
}
```

## 💻 Frontend Features

### HTML (`index.html`)
- Semantic HTML5 structure
- Responsive layout
- Difficulty selector buttons
- Input field for guesses
- Game feedback display area
- Guess history section

### CSS (`guess_no_game.css`)
- Modern, clean design
- Responsive grid layout
- Smooth animations and transitions
- Color-coded feedback (green for correct, orange for prompts)
- Mobile-friendly interface
- Interactive button states

### JavaScript (`guess_no_game.js`)
- Handles all user interactions
- Fetches from Flask API endpoints
- Manages UI state and updates
- Input validation
- Real-time feedback display
- Guess history management
- Session persistence

## 🎮 Example Gameplay

### Successful Round

```
Difficulty: Medium (1-100)

Attempt 1: Guess: 50
Feedback: Too Low
Attempts: 1
Previous Guesses: [50]

Attempt 2: Guess: 75
Feedback: Too High
Attempts: 2
Previous Guesses: [50, 75]

Attempt 3: Guess: 62
Feedback: Correct 
