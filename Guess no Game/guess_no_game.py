"""
Number Guessing Game - Flask Backend
Handles game logic, session management, and API endpoints for guesses.
"""

from flask import Flask, render_template, request, jsonify, session
import random
import secrets

app = Flask(__name__)
# Built-in function: secrets.token_hex() generates secure random session key
app.secret_key = secrets.token_hex(32)

# =====================
# GAME STATE MANAGEMENT
# =====================

def initialize_game(difficulty):
    """
    Initialize a new game with selected difficulty level.
    Built-in functions used: random.randint()
    """
    difficulty_ranges = {
        'easy': (1, 50),
        'medium': (1, 100),
        'hard': (1, 500)
    }
    
    # Get range based on difficulty, default to medium
    min_num, max_num = difficulty_ranges.get(difficulty, (1, 100))
    
    # Built-in: random.randint() generates random integer between min and max
    secret_number = random.randint(min_num, max_num)
    
    # Store game state in session (server-side)
    session['secret_number'] = secret_number
    session['attempts'] = 0
    session['difficulty'] = difficulty
    session['range'] = (min_num, max_num)
    session['guesses'] = []
    session['game_active'] = True
    
    return {
        'min': min_num,
        'max': max_num,
        'difficulty': difficulty
    }


# ==================
# FLASK ROUTES
# ==================

@app.route('/')
def index():
    """Render the main game page."""
    return render_template('index.html')


@app.route('/api/new-game', methods=['POST'])
def new_game():
    """
    API endpoint to start a new game.
    Expects JSON: {"difficulty": "easy|medium|hard"}
    """
    try:
        data = request.get_json()
        difficulty = data.get('difficulty', 'medium')
        
        # Validate difficulty level
        if difficulty not in ['easy', 'medium', 'hard']:
            return jsonify({'error': 'Invalid difficulty level'}), 400
        
        # Initialize game and return settings
        game_settings = initialize_game(difficulty)
        
        return jsonify({
            'success': True,
            'message': f'New {difficulty} game started!',
            'min': game_settings['min'],
            'max': game_settings['max']
        }), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/guess', methods=['POST'])
def make_guess():
    """
    API endpoint to process a guess.
    Expects JSON: {"guess": <number>}
    Returns: feedback, attempts, game status
    """
    try:
        # Check if game is active
        if not session.get('game_active', False):
            return jsonify({
                'error': 'Game not active. Start a new game first.',
                'game_active': False
            }), 400
        
        data = request.get_json()
        
        # Input validation
        try:
            guess = int(data.get('guess', ''))
        except (ValueError, TypeError):
            return jsonify({'error': 'Please enter a valid number'}), 400
        
        # Get game state from session
        secret_number = session.get('secret_number')
        min_num, max_num = session.get('range', (1, 100))
        
        # Validate guess is within range
        if guess < min_num or guess > max_num:
            return jsonify({
                'error': f'Number must be between {min_num} and {max_num}',
                'attempts': session.get('attempts', 0)
            }), 400
        
        # Increment attempts
        session['attempts'] = session.get('attempts', 0) + 1
        
        # Add guess to history
        guesses = session.get('guesses', [])
        guesses.append(guess)
        session['guesses'] = guesses
        
        # Determine feedback
        if guess == secret_number:
            session['game_active'] = False
            feedback = 'Correct'
            game_over = True
            result = 'win'
        elif guess < secret_number:
            feedback = 'Too Low'
            game_over = False
            result = 'low'
        else:
            feedback = 'Too High'
            game_over = False
            result = 'high'
        
        response = {
            'feedback': feedback,
            'attempts': session['attempts'],
            'game_over': game_over,
            'result': result,
            'previous_guesses': guesses
        }
        
        # If correct, send the secret number and game stats
        if game_over:
            response['secret_number'] = secret_number
            response['message'] = f'You won! The number was {secret_number}.'
        
        session.modified = True
        return jsonify(response), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/game-state', methods=['GET'])
def get_game_state():
    """Get current game state (for page refresh handling)."""
    return jsonify({
        'game_active': session.get('game_active', False),
        'attempts': session.get('attempts', 0),
        'difficulty': session.get('difficulty', 'medium'),
        'guesses': session.get('guesses', []),
        'min': session.get('range', (1, 100))[0],
        'max': session.get('range', (1, 100))[1]
    }), 200


if __name__ == '__main__':
    # Run Flask development server
    # Built-in: print() for console output
    print("🎮 Number Guessing Game Server Starting...")
    print("📍 Visit http://127.0.0.1:5000 in your browser")
    app.run(debug=True, host='127.0.0.1', port=5000)