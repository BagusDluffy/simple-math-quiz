class MathQuizGame {
    constructor() {
        this.currentLanguage = 'en';
        this.currentDifficulty = 'easy';
        this.score = 0;
        this.correctAnswers = 0;
        this.totalQuestions = 0;
        this.timer = 30;
        this.timerInterval = null;
        this.currentQuestion = null;

        this.initializeEventListeners();
        this.setLanguage('en');
    }

    initializeEventListeners() {
        // Language selection
        document.querySelectorAll('.lang-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const lang = e.target.dataset.lang;
                this.setLanguage(lang);
            });
        });

        // Difficulty selection
        document.querySelectorAll('.difficulty-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.selectDifficulty(e.target);
            });
        });

        // Start game button
        document.getElementById('start-game').addEventListener('click', () => {
            this.startGame();
        });

        // Option buttons - use event delegation for better handling
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('option-btn')) {
                this.checkAnswer(e.target);
            }
        });

        // Back to menu button
        document.getElementById('back-to-menu').addEventListener('click', () => {
            this.showWelcomeScreen();
        });

        // Result screen buttons
        document.getElementById('play-again').addEventListener('click', () => {
            this.startGame();
        });

        document.getElementById('back-to-welcome').addEventListener('click', () => {
            this.showWelcomeScreen();
        });
    }

    setLanguage(lang) {
        this.currentLanguage = lang;
        document.body.setAttribute('data-language', lang);

        // Update active language button
        document.querySelectorAll('.lang-btn').forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.lang === lang) {
                btn.classList.add('active');
            }
        });
    }

    selectDifficulty(button) {
        // Remove previous selection
        document.querySelectorAll('.difficulty-btn').forEach(btn => {
            btn.classList.remove('selected');
        });

        // Add selection to clicked button
        button.classList.add('selected');
        this.currentDifficulty = button.dataset.difficulty;
    }

    showWelcomeScreen() {
        this.resetGame();
        document.getElementById('welcome-screen').classList.add('active');
        document.getElementById('game-screen').classList.remove('active');
        document.getElementById('result-screen').classList.remove('active');
    }

    startGame() {
        if (!this.currentDifficulty) {
            alert(this.currentLanguage === 'en' ? 'Please select a difficulty level!' : 'Silakan pilih tingkat kesulitan!');
            return;
        }

        this.resetGame();
        this.generateQuestion();
        this.startTimer();

        document.getElementById('welcome-screen').classList.remove('active');
        document.getElementById('game-screen').classList.add('active');
        document.getElementById('result-screen').classList.remove('active');
    }

    resetGame() {
        this.score = 0;
        this.correctAnswers = 0;
        this.totalQuestions = 0;
        this.timer = 30;
        this.updateScore();
        this.updateTimer();

        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }

        // Reset option buttons state
        document.querySelectorAll('.option-btn').forEach(btn => {
            btn.style.pointerEvents = 'auto';
            btn.classList.remove('correct', 'incorrect', 'shake');
        });

        // Remove timer warning class
        const timerElement = document.getElementById('timer');
        if (timerElement) {
            timerElement.classList.remove('timer-warning');
        }
    }

    generateQuestion() {
        let num1, num2, operator, answer;

        switch (this.currentDifficulty) {
            case 'easy':
                num1 = Math.floor(Math.random() * 10) + 1;
                num2 = Math.floor(Math.random() * 10) + 1;
                operator = '+';
                answer = num1 + num2;
                break;
            case 'medium':
                num1 = Math.floor(Math.random() * 50) + 10;
                num2 = Math.floor(Math.random() * 50) + 10;
                const operators = ['+', '-', '*'];
                operator = operators[Math.floor(Math.random() * operators.length)];

                switch (operator) {
                    case '+':
                        answer = num1 + num2;
                        break;
                    case '-':
                        answer = num1 - num2;
                        break;
                    case '*':
                        answer = num1 * num2;
                        break;
                }
                break;
            case 'hard':
                num1 = Math.floor(Math.random() * 100) + 20;
                num2 = Math.floor(Math.random() * 50) + 10;
                const hardOperators = ['+', '-', '*', '/'];
                operator = hardOperators[Math.floor(Math.random() * hardOperators.length)];

                switch (operator) {
                    case '+':
                        answer = num1 + num2;
                        break;
                    case '-':
                        answer = num1 - num2;
                        break;
                    case '*':
                        answer = num1 * num2;
                        break;
                    case '/':
                        // Ensure division results in whole numbers
                        answer = num1;
                        num1 = answer * num2;
                        break;
                }
                break;
        }

        this.currentQuestion = {
            num1: num1,
            num2: num2,
            operator: operator,
            answer: answer
        };

        // Generate wrong answers
        const wrongAnswers = this.generateWrongAnswers(answer);
        const allAnswers = [answer, ...wrongAnswers];
        this.shuffleArray(allAnswers);

        // Update question display
        document.getElementById('question-text').textContent = `${num1} ${operator} ${num2} = ?`;

        // Update option buttons
        const optionButtons = document.querySelectorAll('.option-btn');
        optionButtons.forEach((btn, index) => {
            btn.textContent = allAnswers[index];
            btn.dataset.answer = allAnswers[index];
            btn.className = 'option-btn';
        });

        // Re-enable option buttons and reattach event listeners
        this.reattachOptionListeners();
    }

    generateWrongAnswers(correctAnswer) {
        const wrongAnswers = [];
        const range = this.currentDifficulty === 'easy' ? 3 : this.currentDifficulty === 'medium' ? 5 : 10;

        while (wrongAnswers.length < 3) {
            const wrongAnswer = correctAnswer + Math.floor(Math.random() * range * 2) - range;
            if (wrongAnswer !== correctAnswer && !wrongAnswers.includes(wrongAnswer) && wrongAnswer > 0) {
                wrongAnswers.push(wrongAnswer);
            }
        }

        return wrongAnswers;
    }

    reattachOptionListeners() {
        // Re-enable pointer events for all option buttons
        document.querySelectorAll('.option-btn').forEach(btn => {
            btn.style.pointerEvents = 'auto';
            btn.classList.remove('correct', 'incorrect', 'shake');
        });
    }

    shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
    }

    checkAnswer(selectedButton) {
        const selectedAnswer = parseInt(selectedButton.dataset.answer);
        const isCorrect = selectedAnswer === this.currentQuestion.answer;

        // Disable all option buttons
        document.querySelectorAll('.option-btn').forEach(btn => {
            btn.style.pointerEvents = 'none';
        });

        // Show correct/incorrect feedback
        document.querySelectorAll('.option-btn').forEach(btn => {
            const btnAnswer = parseInt(btn.dataset.answer);
            if (btnAnswer === this.currentQuestion.answer) {
                btn.classList.add('correct');
            } else if (btnAnswer === selectedAnswer && !isCorrect) {
                btn.classList.add('incorrect');
                btn.classList.add('shake');
            }
        });

        // Update score
        if (isCorrect) {
            this.score += this.getScoreForDifficulty();
            this.correctAnswers++;
        }
        this.totalQuestions++;
        this.updateScore();

        // Wait a moment then generate next question or end game
        setTimeout(() => {
            if (this.timer > 0) {
                this.generateQuestion();
                // Re-enable option buttons and reattach event listeners
                this.reattachOptionListeners();
            } else {
                this.endGame();
            }
        }, 1500);
    }

    getScoreForDifficulty() {
        switch (this.currentDifficulty) {
            case 'easy': return 10;
            case 'medium': return 20;
            case 'hard': return 30;
            default: return 10;
        }
    }

    startTimer() {
        this.timerInterval = setInterval(() => {
            this.timer--;
            this.updateTimer();

            if (this.timer <= 5) {
                document.getElementById('timer').classList.add('timer-warning');
            }

            if (this.timer <= 0) {
                this.endGame();
            }
        }, 1000);
    }

    updateTimer() {
        document.getElementById('timer').textContent = this.timer;
    }

    updateScore() {
        document.getElementById('score').textContent = this.score;
    }

    endGame() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }

        // Update result screen
        document.getElementById('final-score').textContent = this.score;
        document.getElementById('correct-answers').textContent = this.correctAnswers;
        document.getElementById('total-questions').textContent = this.totalQuestions;

        // Show result screen
        document.getElementById('game-screen').classList.remove('active');
        document.getElementById('result-screen').classList.add('active');
    }
}

// Initialize the game when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new MathQuizGame();
}); 