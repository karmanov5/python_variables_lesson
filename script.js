const GOOGLE_APP_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwpFnJ-0RrT8mNpai_ijH6O6GiWr_9tmb2eEmnQZKS0GF2baxdoJn3o89GvpfDmhFcj/exec"; // The teacher will add the link here

const rawQuestions = [
    {
        question: "Как обозначается оператор присваивания в Python?",
        correct: "=",
        wrong: ["==", "=>", "<-"]
    },
    {
        question: "Какое имя переменной является ПРАВИЛЬНЫМ?",
        correct: "score_1",
        wrong: ["1_score", "моя переменная", "player 1", "True"]
    },
    {
        question: "Что делает оператор присваивания (=)?",
        correct: "Сохраняет значение справа в переменную слева",
        wrong: [
            "Проверяет, равны ли два числа",
            "Умножает числа друг на друга",
            "Выводит текст на экран"
        ]
    },
    {
        question: "Какая операция присвоит переменной name текст Анна?",
        correct: "name = \"Анна\"",
        wrong: [
            "name = Анна",
            "\"Анна\" = name",
            "name == \"Анна\""
        ]
    },
    {
        question: "Можно ли использовать побелы в имени переменной?",
        correct: "Нет, пробелы использовать нельзя",
        wrong: [
            "Да, можно в любом месте",
            "Да, но только в начале",
            "Да, но только один пробел"
        ]
    },
    {
        question: "Если выполнить код a = 5, а затем a = 10, чему будет равно a?",
        correct: "10",
        wrong: ["5", "15", "Ничему, будет ошибка"]
    }
];

let questions = [];
let currentQuestionIndex = 0;
let correctAnswersCount = 0;
let studentInfo = {
    lastName: '',
    firstName: ''
};

function shuffleArray(array) {
    let cloned = [...array];
    for (let i = cloned.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [cloned[i], cloned[j]] = [cloned[j], cloned[i]];
    }
    return cloned;
}

function startTest(e) {
    e.preventDefault();
    const lName = document.getElementById('lastName').value.trim();
    const fName = document.getElementById('firstName').value.trim();
    
    if(!lName || !fName) return;

    studentInfo.lastName = lName;
    studentInfo.firstName = fName;

    // Pick 5 random questions
    questions = shuffleArray(rawQuestions).slice(0, 5);
    
    // Hide form, show test
    document.querySelector('.theory').classList.add('hidden');
    document.getElementById('test-registration').classList.add('hidden');
    document.getElementById('test-container').classList.remove('hidden');

    showQuestion();
}

function showQuestion() {
    const qData = questions[currentQuestionIndex];
    
    document.getElementById('question-header').innerText = `Вопрос ${currentQuestionIndex + 1} из 5`;
    document.getElementById('question-text').innerText = qData.question;

    let allAnswers = [qData.correct, ...qData.wrong];
    allAnswers = shuffleArray(allAnswers);

    const answersContainer = document.getElementById('answers-container');
    answersContainer.innerHTML = '';

    allAnswers.forEach(answer => {
        const btn = document.createElement('button');
        btn.className = 'answer-btn';
        btn.innerText = answer;
        btn.onclick = () => handleAnswer(answer === qData.correct);
        answersContainer.appendChild(btn);
    });
}

function handleAnswer(isCorrect) {
    if(isCorrect) {
        correctAnswersCount++;
    }

    currentQuestionIndex++;
    
    if(currentQuestionIndex < 5) {
        showQuestion();
    } else {
        finishTest();
    }
}

function getGrade(score) {
    if(score === 5) return 5;
    if(score === 4) return 4;
    if(score === 3) return 3;
    return 2;
}

function finishTest() {
    document.getElementById('test-container').classList.add('hidden');
    document.getElementById('result-container').classList.remove('hidden');

    const grade = getGrade(correctAnswersCount);
    
    document.getElementById('display-name').innerText = `${studentInfo.lastName} ${studentInfo.firstName}`;
    document.getElementById('correct-count').innerText = correctAnswersCount;
    document.getElementById('final-grade').innerText = grade;

    sendResultsToGoogleSheets(grade);
}

function sendResultsToGoogleSheets(grade) {
    const statusBar = document.getElementById('status-bar');

    if(GOOGLE_APP_SCRIPT_URL.includes("СЮДА_ВСТАВИТЬ_ССЫЛКУ")) {
        statusBar.className = 'status-bar error';
        statusBar.innerHTML = '<span>Ошибка: Учитель не добавил ссылку на скрипт!</span>';
        return;
    }

    const formData = new FormData();
    formData.append("lastName", studentInfo.lastName);
    formData.append("firstName", studentInfo.firstName);
    formData.append("score", correctAnswersCount);
    formData.append("grade", grade);
    formData.append("timestamp", new Date().toLocaleString("ru-RU"));

    fetch(GOOGLE_APP_SCRIPT_URL, {
        method: "POST",
        mode: "no-cors", /* Crucial for skipping CORS */
        body: formData
    }).then(() => {
        // Since no-cors doesn't return readable status we just assume success if promise resolves
        statusBar.className = 'status-bar success';
        statusBar.innerHTML = '<span>✅ Результаты успешно отправлены!</span>';
    }).catch((error) => {
        statusBar.className = 'status-bar error';
        statusBar.innerHTML = '<span>Ошибка сети при отправке. Пожалуйста, сделай скриншот.</span>';
        console.error("Fetch error:", error);
    });
}
