// Quiz Questions Data
const quizQuestions = [
    {
        question: "متى تم اعتماد العلم الأردني الحالي بشكل رسمي؟",
        options: ["1921", "1928", "1946"],
        correct: 1,
        correctAnswer: "1928"
    },
    {
        question: "إلى ماذا يرمز اللون الأسود في العلم الأردني؟",
        options: ["الدولة العباسية", "الدولة الأموية", "الدولة الفاطمية"],
        correct: 0,
        correctAnswer: "الدولة العباسية"
    },
    {
        question: "كم عدد زوايا النجمة الموجودة في منتصف المثلث الأحمر؟",
        options: ["5 زوايا", "6 زوايا", "7 زوايا"],
        correct: 2,
        correctAnswer: "7 زوايا"
    },
    {
        question: "ما هو اللون الذي يرمز للدولة الأموية؟",
        options: ["الأخضر", "الأبيض", "الأسود"],
        correct: 1,
        correctAnswer: "الأبيض"
    },
    {
        question: "المثلث الأحمر في العلم يرمز إلى:",
        options: ["الأسرة الهاشمية", "دماء الشهداء", "الصحراء العربية"],
        correct: 0,
        correctAnswer: "الأسرة الهاشمية"
    },
    {
        question: "أي من الألوان التالية يرمز للدولة الفاطمية؟",
        options: ["الأبيض", "الأخضر", "الأسود"],
        correct: 1,
        correctAnswer: "الأخضر"
    },
    {
        question: "العلم الأردني مستمد في تصميمه من علم:",
        options: ["الدولة العثمانية", "الثورة العربية الكبرى", "علم الأمم المتحدة"],
        correct: 1,
        correctAnswer: "الثورة العربية الكبرى"
    },
    {
        question: "ما هي السورة القرآنيّة التي ترمز إليها النجمة السباعية؟",
        options: ["البقرة", "الإخلاص", "الفاتحة"],
        correct: 2,
        correctAnswer: "الفاتحة"
    },
    {
        question: "ما هو الترتيب الصحيح للألوان من الأعلى إلى الأسفل؟",
        options: ["أسود، أبيض، أخضر", "أخضر، أبيض، أسود", "أسود، أخضر، أبيض"],
        correct: 0,
        correctAnswer: "أسود، أبيض، أخضر"
    },
    {
        question: "أين تقع النجمة السباعية في العلم؟",
        options: ["في منتصف اللون الأبيض", "في منتصف المثلث الأحمر", "في أعلى اللون الأسود"],
        correct: 1,
        correctAnswer: "في منتصف المثلث الأحمر"
    },
    {
        question: "ما هي نسبة طول العلم إلى عرضه؟",
        options: ["1:2", "1:3", "2:3"],
        correct: 0,
        correctAnswer: "1:2"
    },
    {
        question: "في أي جهة يقع المثلث الأحمر في العلم؟",
        options: ["جهة السارية (اليسار)", "في المنتصف", "جهة اليمين"],
        correct: 0,
        correctAnswer: "جهة السارية (اليسار)"
    },
    {
        question: "ماذا كانت تسمى المنطقة عند اعتماد العلم لأول مرة عام 1928؟",
        options: ["المملكة الأردنية الهاشمية", "إمارة شرق الأردن", "ولاية الأردن"],
        correct: 1,
        correctAnswer: "إمارة شرق الأردن"
    },
    {
        question: "هل كان علم الثورة العربية الكبرى يحتوي على نجمة سباعية؟",
        options: ["نعم", "لا", "كان يحتوي على نجمة خماسية"],
        correct: 1,
        correctAnswer: "لا"
    },
    {
        question: "تحتفل المملكة بيوم العلم الأردني في تاريخ:",
        options: ["25 آيار", "16 نيسان", "14 تشرين الثاني"],
        correct: 1,
        correctAnswer: "16 نيسان"
    }
];

// Quiz State
let currentQuestionIndex = 0;
let score = 0;
let selectedAnswers = [];
let quizStarted = false;
let timerInterval;
let timeLeft = 20;
let answered = false;

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    initializeTheme();
    setupEventListeners();
});

// Theme Toggle
function initializeTheme() {
    const isDarkMode = localStorage.getItem('darkMode') === 'true';
    if (isDarkMode) {
        document.body.classList.add('dark-mode');
        document.getElementById('themeToggle').textContent = '☀️';
    }
}

function setupEventListeners() {
    document.getElementById('themeToggle').addEventListener('click', toggleTheme);
}

function toggleTheme() {
    const isDarkMode = document.body.classList.toggle('dark-mode');
    localStorage.setItem('darkMode', isDarkMode);
    document.getElementById('themeToggle').textContent = isDarkMode ? '☀️' : '🌙';
}

// Sound Functions
function playCorrectSound() {
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = 800;
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.2);
    } catch (e) {
        console.log('Web Audio API not available');
    }
}

function playIncorrectSound() {
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = 400;
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.2);
    } catch (e) {
        console.log('Web Audio API not available');
    }
}

// Quiz Functions
function startQuiz() {
    quizStarted = true;
    currentQuestionIndex = 0;
    score = 0;
    selectedAnswers = [];
    
    document.getElementById('quizStart').style.display = 'none';
    document.getElementById('quizProgress').style.display = 'block';
    document.getElementById('quizQuestion').style.display = 'block';
    
    loadQuestion();
}

function loadQuestion() {
    const question = quizQuestions[currentQuestionIndex];
    answered = false;
    
    // Update progress
    document.getElementById('currentQuestion').textContent = currentQuestionIndex + 1;
    document.getElementById('totalQuestions').textContent = quizQuestions.length;
    
    // Update progress bar
    const progress = ((currentQuestionIndex) / quizQuestions.length) * 100;
    document.getElementById('progressFill').style.width = progress + '%';
    
    // Set question
    document.getElementById('questionText').textContent = question.question;
    
    // Hide feedback message
    document.getElementById('feedbackMessage').style.display = 'none';
    
    // Create options
    const optionsContainer = document.getElementById('optionsContainer');
    optionsContainer.innerHTML = '';
    
    question.options.forEach((option, index) => {
        const optionElement = document.createElement('label');
        optionElement.className = 'option';
        optionElement.innerHTML = `
            <input type="radio" name="answer" value="${index}" onchange="selectAnswer(${index})">
            <span>${option}</span>
        `;
        optionsContainer.appendChild(optionElement);
    });
    
    // Reset timer and next button
    resetTimer();
    document.getElementById('nextBtn').disabled = true;
}

function selectAnswer(index) {
    if (answered) return;
    
    selectedAnswers[currentQuestionIndex] = index;
    
    // Show feedback immediately
    const question = quizQuestions[currentQuestionIndex];
    const isCorrect = index === question.correct;
    
    // Play sound
    if (isCorrect) {
        playCorrectSound();
    } else {
        playIncorrectSound();
    }
    
    // Update score
    if (isCorrect) {
        score++;
    }
    
    // Show feedback message
    const feedbackMessage = document.getElementById('feedbackMessage');
    const feedbackText = document.getElementById('feedbackText');
    
    feedbackMessage.className = 'feedback-message ' + (isCorrect ? 'correct' : 'incorrect');
    
    if (isCorrect) {
        feedbackText.innerHTML = `✅ إجابة صحيحة! الإجابة: <strong>${question.correctAnswer}</strong>`;
    } else {
        feedbackText.innerHTML = `❌ إجابة خاطئة! الإجابة الصحيحة: <strong>${question.correctAnswer}</strong>`;
    }
    
    feedbackMessage.style.display = 'block';
    
    // Highlight selected option
    const options = document.querySelectorAll('.option');
    options.forEach((opt, i) => {
        if (i === index) {
            opt.classList.add(isCorrect ? 'correct' : 'incorrect');
            opt.classList.add('disabled');
        }
        opt.classList.add('disabled');
    });
    
    // Highlight correct answer if user was wrong
    if (!isCorrect) {
        options.forEach((opt, i) => {
            if (i === question.correct) {
                opt.classList.add('correct');
            }
        });
    }
    
    answered = true;
    document.getElementById('nextBtn').disabled = false;
    
    // Stop timer
    clearInterval(timerInterval);
}

function nextQuestion() {
    currentQuestionIndex++;
    
    if (currentQuestionIndex < quizQuestions.length) {
        loadQuestion();
    } else {
        endQuiz();
    }
}

function resetTimer() {
    clearInterval(timerInterval);
    timeLeft = 20;
    updateTimer();
    
    timerInterval = setInterval(() => {
        timeLeft--;
        updateTimer();
        
        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            if (!answered) {
                answered = true;
                document.getElementById('nextBtn').disabled = false;
                playIncorrectSound();
                
                const question = quizQuestions[currentQuestionIndex];
                const feedbackMessage = document.getElementById('feedbackMessage');
                const feedbackText = document.getElementById('feedbackText');
                
                feedbackMessage.className = 'feedback-message incorrect';
                feedbackText.innerHTML = `⏱️ انتهى الوقت! الإجابة الصحيحة: <strong>${question.correctAnswer}</strong>`;
                feedbackMessage.style.display = 'block';
                
                const options = document.querySelectorAll('.option');
                options.forEach((opt, i) => {
                    opt.classList.add('disabled');
                    if (i === question.correct) {
                        opt.classList.add('correct');
                    }
                });
            }
        }
    }, 1000);
}

function updateTimer() {
    document.getElementById('timer').textContent = timeLeft;
    const circumference = 2 * Math.PI * 45;
    const offset = circumference * (1 - (timeLeft / 20));
    document.getElementById('timerProgress').style.strokeDashoffset = offset;
    
    if (timeLeft <= 5) {
        document.getElementById('timer').style.color = '#CE1126';
    } else {
        document.getElementById('timer').style.color = '#007A5E';
    }
}

function endQuiz() {
    clearInterval(timerInterval);
    
    document.getElementById('quizProgress').style.display = 'none';
    document.getElementById('quizQuestion').style.display = 'none';
    document.getElementById('quizResults').style.display = 'block';
    
    // Save high score
    const highScore = localStorage.getItem('highScore') || 0;
    if (score > highScore) {
        localStorage.setItem('highScore', score);
    }
    
    // Display results
    document.getElementById('finalScore').textContent = score;
    
    let message = '';
    if (score === 15) {
        message = "أنت وطني بامتياز ومعلوماتك دقيقة جداً! 🏆";
    } else if (score >= 10) {
        message = "أداء رائع، معلوماتك عن علم بلادك قوية. 🌟";
    } else {
        message = "محاولة جيدة، يمكنك القراءة أكثر في صفحة 'قصة الراية' والعودة للاختبار. 💪";
    }
    
    document.getElementById('resultMessage').textContent = message;
    
    const highScoreText = highScore > 0 ? `أعلى نتيجة: ${highScore}/15` : '';
    document.getElementById('resultDetails').textContent = highScoreText;
}