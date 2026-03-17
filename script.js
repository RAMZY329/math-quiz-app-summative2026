const QUIZ_TOPICS = ['fractions', 'integers', 'exponents', 'equations', 'monomials', 'simple', 'percentage'];

const TOPIC_LABELS = {
    fractions: 'Operations on Fractions',
    integers: 'Operations on Integers',
    exponents: 'Exponents',
    equations: 'Equations with One Variable',
    monomials: 'Operations on Monomials',
    simple: 'Simple Equations',
    percentage: 'Percentage',
    mixed: 'Mixed Quiz (All Topics)',
};

function shuffleInPlace(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

function topicTitle(topic) {
    if (TOPIC_LABELS[topic]) return TOPIC_LABELS[topic];
    return topic.charAt(0).toUpperCase() + topic.slice(1) + ' Quiz';
}

function tryParseFractionString(text) {
    const match = /^(-?\d+)\s*\/\s*(-?\d+)$/.exec(String(text).trim());
    if (!match) return null;
    return { numerator: match[1], denominator: match[2] };
}

function createFractionNode(numerator, denominator) {
    const frac = document.createElement('span');
    frac.className = 'fraction';

    const top = document.createElement('span');
    top.className = 'numerator';
    top.textContent = numerator;

    const bottom = document.createElement('span');
    bottom.className = 'denominator';
    bottom.textContent = denominator;

    frac.appendChild(top);
    frac.appendChild(bottom);
    return frac;
}

function fractionHTML(numerator, denominator) {
    return `<span class="fraction"><span class="numerator">${String(numerator)}</span><span class="denominator">${String(denominator)}</span></span>`;
}

function exponentHTML(base, exp) {
    return `${String(base)}<sup>${String(exp)}</sup>`;
}

function setOptionContent(container, option) {
    container.innerHTML = '';

    const frac = tryParseFractionString(option);
    if (frac) {
        container.appendChild(createFractionNode(frac.numerator, frac.denominator));
        return;
    }

    container.textContent = String(option);
}

function setQuestionContent(container, question) {
    container.innerHTML = '';

    if (question.topic === 'fractions') {
        const match = /^What is (\d+)\/(\d+)\s*\+\s*(\d+)\/(\d+)\?$/.exec(question.question);
        if (match) {
            container.append('What is ');
            container.appendChild(createFractionNode(match[1], match[2]));
            container.append(' + ');
            container.appendChild(createFractionNode(match[3], match[4]));
            container.append('?');
            return;
        }
    }

    if (question.topic === 'exponents') {
        const match = /^What is (\d+)\^(\d+)\?$/.exec(question.question);
        if (match) {
            container.append('What is ');
            container.append(match[1]);
            const sup = document.createElement('sup');
            sup.textContent = match[2];
            container.appendChild(sup);
            container.append('?');
            return;
        }
    }

    container.textContent = question.question;
}

function generateQuestions(topic) {
    const questions = [];
    const topics = QUIZ_TOPICS;
    if (topic === 'mixed') {
        // Build a balanced set, then shuffle so it feels truly "mixed".
        const perTopicCount = 5;
        const extraCount = 5;

        const leftovers = [];
        topics.forEach(t => {
            const pool = generateQuestions(t);
            shuffleInPlace(pool);
            questions.push(...pool.slice(0, perTopicCount));
            leftovers.push(...pool.slice(perTopicCount));
        });

        shuffleInPlace(leftovers);
        questions.push(...leftovers.slice(0, extraCount));
        shuffleInPlace(questions);
        return questions;
    }
    if (topic === 'integers') {
        for (let i = 0; i < 40; i++) {
            const a = Math.floor(Math.random() * 20) + 1;
            const b = Math.floor(Math.random() * 20) + 1;
            const ops = ['+', '-', '*'];
            const op = ops[Math.floor(Math.random() * ops.length)];
            let result;
            if (op === '+') result = a + b;
            else if (op === '-') result = a - b;
            else result = a * b;
            const question = `What is ${a} ${op} ${b}?`;
            const options = [result, result + Math.floor(Math.random() * 10) + 1, result - Math.floor(Math.random() * 10) - 1, result + Math.floor(Math.random() * 5) + 2].sort(() => Math.random() - 0.5);
            const explanation = `<p>Compute: ${a} ${op} ${b} = ${result}.</p>`;
            questions.push({ topic, question, options: options.map(String), answer: options.indexOf(result), explanation });
        }
    } else if (topic === 'exponents') {
        for (let i = 0; i < 40; i++) {
            const base = Math.floor(Math.random() * 10) + 2;
            const exp = Math.floor(Math.random() * 4) + 1;
            const result = Math.pow(base, exp);
            const question = `What is ${base}^${exp}?`;
            const options = [result, result + Math.floor(Math.random() * 10) + 1, result - Math.floor(Math.random() * 10) - 1, result * 2].sort(() => Math.random() - 0.5);
            let explanation = `<p>${exponentHTML(base, exp)} = ${result}.</p>`;
            if (exp > 1) {
                const factors = Array(exp).fill(base).join(' * ');
                explanation = `<p>${exponentHTML(base, exp)} means ${factors} = ${result}.</p>`;
            }
            questions.push({ topic, question, options: options.map(String), answer: options.indexOf(result), explanation });
        }
    } else if (topic === 'equations') {
        for (let i = 0; i < 40; i++) {
            const coeff = Math.floor(Math.random() * 5) + 1;
            const constant = Math.floor(Math.random() * 10) + 1;
            const result = Math.floor(Math.random() * 10) + 5;
            const rhs = coeff * result + constant;
            const question = `Solve: ${coeff}x + ${constant} = ${rhs}`;
            const correct = result;
            const options = [correct, correct + Math.floor(Math.random() * 5) + 1, correct - Math.floor(Math.random() * 5) - 1, correct + Math.floor(Math.random() * 3) + 2].sort(() => Math.random() - 0.5);
            const afterSubtract = rhs - constant;
            const explanation = `
                <p>${coeff}x + ${constant} = ${rhs}</p>
                <p>Subtract ${constant} from both sides: ${coeff}x = ${afterSubtract}</p>
                <p>Divide both sides by ${coeff}: x = ${correct}</p>
            `;
            questions.push({ topic, question, options: options.map(x => `x = ${x}`), answer: options.indexOf(correct), explanation });
        }
    } else if (topic === 'fractions') {
        for (let i = 0; i < 40; i++) {
            const a = Math.floor(Math.random() * 5) + 1;
            const b = Math.floor(Math.random() * 5) + 2;
            const c = Math.floor(Math.random() * 5) + 1;
            const d = Math.floor(Math.random() * 5) + 2;
            const num = a * d + c * b;
            const den = b * d;
            const gcd = (x, y) => y === 0 ? x : gcd(y, x % y);
            const g = gcd(num, den);
            const simplifiedNum = num / g;
            const simplifiedDen = den / g;
            const result = `${simplifiedNum}/${simplifiedDen}`;
            const question = `What is ${a}/${b} + ${c}/${d}?`;
            const options = [result, `${num + 1}/${den}`, `${num}/${den + 1}`, `${num - 1}/${den}`].sort(() => Math.random() - 0.5);
            const leftNum = a * d;
            const rightNum = c * b;
            const explanation = `
                <p>Common denominator: ${b} * ${d} = ${den}</p>
                <p>Convert: ${fractionHTML(a, b)} = ${fractionHTML(leftNum, den)}, ${fractionHTML(c, d)} = ${fractionHTML(rightNum, den)}</p>
                <p>Add: ${fractionHTML(leftNum, den)} + ${fractionHTML(rightNum, den)} = ${fractionHTML(num, den)}</p>
                <p>Simplify: ${fractionHTML(num, den)} = ${fractionHTML(simplifiedNum, simplifiedDen)}</p>
            `;
            questions.push({ topic, question, options, answer: options.indexOf(result), explanation });
        }
    } else if (topic === 'monomials') {
        for (let i = 0; i < 40; i++) {
            const a = Math.floor(Math.random() * 5) + 1;
            const b = Math.floor(Math.random() * 5) + 1;
            const var1 = 'x';
            const var2 = 'y';
            const result = `${a * b}${var1}${var2}`;
            const question = `Multiply: ${a}${var1} * ${b}${var2}`;
            const options = [result, `${a + b}${var1}${var2}`, `${a * b}${var1}`, `${a}${var1}${var2}`].sort(() => Math.random() - 0.5);
            const explanation = `
                <p>Multiply coefficients: ${a} * ${b} = ${a * b}</p>
                <p>Multiply variables: ${var1} * ${var2} = ${var1}${var2}</p>
                <p>So ${a}${var1} * ${b}${var2} = ${result}</p>
            `;
            questions.push({ topic, question, options, answer: options.indexOf(result), explanation });
        }
    } else if (topic === 'simple') {
        for (let i = 0; i < 40; i++) {
            const coeff = Math.floor(Math.random() * 5) + 1;
            const result = Math.floor(Math.random() * 10) + 1;
            const rhs = coeff * result;
            const question = `Solve: ${coeff}x = ${rhs}`;
            const correct = result;
            const options = [correct, correct + 1, correct - 1, correct + 2].sort(() => Math.random() - 0.5);
            const explanation = `
                <p>${coeff}x = ${rhs}</p>
                <p>Divide both sides by ${coeff}: x = ${rhs} / ${coeff} = ${correct}</p>
            `;
            questions.push({ topic, question, options: options.map(x => `x = ${x}`), answer: options.indexOf(correct), explanation });
        }
    } else if (topic === 'percentage') {
        for (let i = 0; i < 40; i++) {
            const percent = Math.floor(Math.random() * 50) + 10;
            const number = Math.floor(Math.random() * 100) + 10;
            const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
            const result = round2((percent / 100) * number);
            const question = `What is ${percent}% of ${number}?`;
            const options = [
                result,
                round2(result + Math.floor(Math.random() * 10) + 1),
                round2(result - Math.floor(Math.random() * 10) - 1),
                round2(result * 2),
            ].sort(() => Math.random() - 0.5);
            const explanation = `
                <p>${percent}% = ${percent} / 100</p>
                <p>${percent}% of ${number} = (${percent} / 100) * ${number} = ${result}</p>
            `;
            questions.push({ topic, question, options: options.map(String), answer: options.indexOf(result), explanation });
        }
    }
    return questions;
}

const questions = {}; // will be populated per topic

let currentTopic = '';
let currentQuestionIndex = 0;
let score = 0;
let selectedAnswer = null;
let topicStats = null;
let autoNextTimeoutId = null;

function resetExplanationUI() {
    const explainBtn = document.getElementById('explain-btn');
    const explanation = document.getElementById('explanation');

    explainBtn.style.display = 'none';
    explainBtn.textContent = 'Show Explanation';
    explanation.style.display = 'none';
    explanation.innerHTML = '';
}

function toggleExplanation() {
    if (selectedAnswer === null) return;

    const explainBtn = document.getElementById('explain-btn');
    const explanation = document.getElementById('explanation');
    const question = questions[currentTopic][currentQuestionIndex];

    if (autoNextTimeoutId !== null) {
        clearTimeout(autoNextTimeoutId);
        autoNextTimeoutId = null;
    }

    if (explanation.style.display === 'block') {
        explanation.style.display = 'none';
        explainBtn.textContent = 'Show Explanation';
        return;
    }

    explanation.innerHTML = question.explanation || '<p>No explanation available for this question.</p>';
    explanation.style.display = 'block';
    explainBtn.textContent = 'Hide Explanation';
}

function startQuiz(topic) {
    currentTopic = topic;
    questions[topic] = generateQuestions(topic);
    currentQuestionIndex = 0;
    score = 0;
    selectedAnswer = null;
    topicStats = null;
    if (autoNextTimeoutId !== null) {
        clearTimeout(autoNextTimeoutId);
        autoNextTimeoutId = null;
    }

    if (topic === 'mixed') {
        topicStats = {};
        QUIZ_TOPICS.forEach(t => {
            topicStats[t] = { correct: 0, total: 0 };
        });
        questions[topic].forEach(q => {
            if (q.topic && topicStats[q.topic]) {
                topicStats[q.topic].total++;
            }
        });
    }

    document.getElementById('menu').style.display = 'none';
    document.getElementById('quiz').style.display = 'block';
    document.getElementById('results').style.display = 'none';
    document.getElementById('topic-title').textContent = topicTitle(topic);
    document.getElementById('breakdown').style.display = 'none';
    document.getElementById('breakdown').innerHTML = '';
    resetExplanationUI();
    showQuestion();
}

function showQuestion() {
    const question = questions[currentTopic][currentQuestionIndex];
    resetExplanationUI();
    setQuestionContent(document.getElementById('question-text'), question);
    document.getElementById('progress').textContent = `Question ${currentQuestionIndex + 1} of ${questions[currentTopic].length}`;

    const topicBadge = document.getElementById('question-topic');
    if (currentTopic === 'mixed' && question.topic) {
        topicBadge.textContent = TOPIC_LABELS[question.topic] || question.topic;
        topicBadge.style.display = 'inline-block';
    } else {
        topicBadge.textContent = '';
        topicBadge.style.display = 'none';
    }

    if (autoNextTimeoutId !== null) {
        clearTimeout(autoNextTimeoutId);
        autoNextTimeoutId = null;
    }
    const optionsDiv = document.getElementById('options');
    optionsDiv.innerHTML = '';
    question.options.forEach((option, index) => {
        const optionDiv = document.createElement('div');
        optionDiv.className = 'option';
        setOptionContent(optionDiv, option);
        optionDiv.onclick = () => selectAnswer(index);
        optionsDiv.appendChild(optionDiv);
    });
    document.getElementById('next-btn').style.display = 'none';
    selectedAnswer = null;
}

function selectAnswer(index) {
    if (selectedAnswer !== null) return;
    selectedAnswer = index;
    const question = questions[currentTopic][currentQuestionIndex];
    const isCorrect = index === question.answer;

    if (isCorrect) {
        score++;
        if (currentTopic === 'mixed' && topicStats && question.topic && topicStats[question.topic]) {
            topicStats[question.topic].correct++;
        }
    }

    const options = document.querySelectorAll('.option');
    options.forEach((opt, i) => {
        opt.classList.remove('selected');
        opt.classList.remove('correct');
        opt.classList.remove('wrong');
        if (i === index) {
            opt.classList.add('selected');
        }
        if (i === question.answer) {
            opt.classList.add('correct');
        }
        if (i === index && !isCorrect) {
            opt.classList.add('wrong');
        }
        opt.style.pointerEvents = 'none'; // Disable further clicks
    });

    document.getElementById('next-btn').style.display = 'inline-block';
    const explainBtn = document.getElementById('explain-btn');
    explainBtn.style.display = 'inline-block';
    explainBtn.textContent = 'Show Explanation';
}

function nextQuestion() {
    if (selectedAnswer === null) return;

    if (autoNextTimeoutId !== null) {
        clearTimeout(autoNextTimeoutId);
        autoNextTimeoutId = null;
    }
    document.getElementById('next-btn').style.display = 'none';

    currentQuestionIndex++;
    if (currentQuestionIndex < questions[currentTopic].length) {
        showQuestion();
    } else {
        showResults();
    }
}

function showResults() {
    if (autoNextTimeoutId !== null) {
        clearTimeout(autoNextTimeoutId);
        autoNextTimeoutId = null;
    }
    document.getElementById('quiz').style.display = 'none';
    document.getElementById('results').style.display = 'block';
    document.getElementById('score').textContent = `You scored ${score} out of ${questions[currentTopic].length}`;

    const breakdown = document.getElementById('breakdown');
    if (currentTopic === 'mixed' && topicStats) {
        const entries = QUIZ_TOPICS
            .map(t => {
                const stats = topicStats[t];
                const total = stats ? stats.total : 0;
                const correct = stats ? stats.correct : 0;
                const accuracy = total > 0 ? correct / total : 0;
                return { topic: t, correct, total, accuracy };
            })
            .filter(e => e.total > 0);

        const weakest = [...entries]
            .sort((a, b) => a.accuracy - b.accuracy)
            .slice(0, 2)
            .map(e => TOPIC_LABELS[e.topic] || e.topic);

        const focusHtml = weakest.length
            ? `<p style="margin: 0 0 10px 0;"><strong>Focus next:</strong> ${weakest.join(', ')}</p>`
            : '';

        const rowsHtml = entries
            .map(e => {
                const percent = Math.round(e.accuracy * 100);
                return `<tr><td>${TOPIC_LABELS[e.topic] || e.topic}</td><td>${e.correct} / ${e.total}</td><td>${percent}%</td></tr>`;
            })
            .join('');

        breakdown.innerHTML = `
            <h3 style="margin: 0;">Mixed Topic Breakdown</h3>
            ${focusHtml}
            <table>
                <thead>
                    <tr>
                        <th>Topic</th>
                        <th>Score</th>
                        <th>Accuracy</th>
                    </tr>
                </thead>
                <tbody>
                    ${rowsHtml}
                </tbody>
            </table>
        `;
        breakdown.style.display = 'block';
    } else {
        breakdown.style.display = 'none';
        breakdown.innerHTML = '';
    }
}

function restart() {
    document.getElementById('menu').style.display = 'block';
    document.getElementById('results').style.display = 'none';
    document.getElementById('quiz').style.display = 'none';
    document.getElementById('breakdown').style.display = 'none';
    document.getElementById('breakdown').innerHTML = '';
    resetExplanationUI();
}
