const API_URL = "";

const q = document.getElementById("question");
const count = document.getElementById("count");
const ask = document.getElementById("askButton");
const loading = document.getElementById("loading");
const loadingTitle = document.getElementById("loadingTitle");
const loadingText = document.getElementById("loadingText");
const answerPanel = document.getElementById("answerPanel");
const questionTitle = document.getElementById("questionTitle");
const answer = document.getElementById("answer");
const sources = document.getElementById("sources");
const errorPanel = document.getElementById("errorPanel");
const errorText = document.getElementById("errorText");
const retry = document.getElementById("retry");
const another = document.getElementById("another");
const apiStatus = document.getElementById("apiStatus");

let lastQuestion = "";

q.addEventListener("input", () => {
    count.textContent = `${q.value.length} / 500`;
});

document.querySelectorAll(".examples button").forEach(btn => {
    btn.addEventListener("click", () => {
        q.value = btn.textContent;
        q.dispatchEvent(new Event("input"));
        q.focus();
    });
});

ask.addEventListener("click", submitQuestion);
retry.addEventListener("click", () => {
    if (lastQuestion) {
        q.value = lastQuestion;
        submitQuestion();
    }
});

another.addEventListener("click", () => {
    answerPanel.classList.add("hidden");
    q.value = "";
    count.textContent = "0 / 500";
    q.focus();
});

async function submitQuestion() {
    const question = q.value.trim();
    if (!question) {
        q.focus();
        return;
    }

    lastQuestion = question;
    hideAll();
    loading.classList.remove("hidden");
    ask.disabled = true;

    try {
        setLoading("Understanding your question…",
            "Identifying the main philosophical themes.");
        await wait(500);

        setLoading("Searching Osho-related sources…",
            "Tavily is searching the web for relevant material.");
        await wait(500);

        setLoading("Reading relevant sources…",
            "Comparing the retrieved material before showing the answer.");

        const response = await fetch(`${API_URL}/api/ask`, {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({question})
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || "The server returned an error.");
        }

        setLoading("Preparing your answer…",
            "Formatting the retrieved evidence and source links.");
        await wait(400);

        showAnswer(data);
    } catch (err) {
        errorText.textContent = err.message;
        errorPanel.classList.remove("hidden");
    } finally {
        ask.disabled = false;
    }
}

function showAnswer(data) {
    loading.classList.add("hidden");
    answerPanel.classList.remove("hidden");

    questionTitle.textContent = data.question;
    answer.textContent = data.answer;
    sources.innerHTML = "";

    for (const source of data.sources || []) {
        const a = document.createElement("a");
        a.className = "source";
        a.href = source.url;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.textContent = source.title || "Source";

        const small = document.createElement("small");
        small.textContent = source.url;
        a.appendChild(small);

        sources.appendChild(a);
    }
}

async function checkApi() {
    try {
        const response = await fetch(`${API_URL}/api/health`);
        if (!response.ok) throw new Error();
        apiStatus.textContent = "● API connected";
        apiStatus.style.color = "#7eb37e";
    } catch {
        apiStatus.textContent = "● API offline";
        apiStatus.style.color = "#bd7160";
    }
}

function setLoading(title, message) {
    loadingTitle.textContent = title;
    loadingText.textContent = message;
}

function hideAll() {
    loading.classList.add("hidden");
    answerPanel.classList.add("hidden");
    errorPanel.classList.add("hidden");
}

function wait(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

checkApi();
