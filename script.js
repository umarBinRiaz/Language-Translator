
var fromLang = document.getElementById("fromLang");
var toLang = document.getElementById("toLang");
var inputText = document.getElementById("inputText");
var outputText = document.getElementById("outputText");
var translateBtn = document.getElementById("translateBtn");
var message = document.getElementById("message");
var counter = document.getElementById("counter");
var status = document.getElementById("status");

// SPECIAL SECRET CODE DICTIONARY

var secretCode = {
    A: "@",
    B: "#",
    C: "*",
    D: "]",
    E: "€",
    F: "≡",
    G: "&",
    H: "}-{",
    I: ".",
    J: "?",
    K: "+",
    L: "!",
    M: "=",
    N: "—",
    O: "()",
    P: "<",
    Q: "~",
    R: ";",
    S: "$",
    T: "·,",
    U: "V",
    V: "|_|",
    W: "|_|_|",
    X: "><",
    Y: "¥",
    Z: "Z"
};

// Reverse dictionary for decoding

var reverseCode = {};

Object.keys(secretCode).forEach(function (letter) {
    reverseCode[secretCode[letter]] = letter;
});

// ENGLISH TO SPECIAL

function encodeText(text) {

    return text.toUpperCase().split("").map(function (char) {

        return secretCode[char] || char;

    }).join("");

}

// SPECIAL TO ENGLISH

function decodeText(text) {

    var symbols = Object.keys(reverseCode).sort(function (a, b) {
        return b.length - a.length;
    });

    var result = "";
    var i = 0;

    while (i < text.length) {

        var found = false;

        for (var j = 0; j < symbols.length; j++) {

            var symbol = symbols[j];

            if (text.substring(i, i + symbol.length) === symbol) {

                result += reverseCode[symbol];
                i += symbol.length;
                found = true;
                break;

            }
        }

        if (!found) {
            result += text[i];
            i++;
        }
    }

    return result;
}

// API TRANSLATION

async function apiTranslate(text, source, target) {

    var url = "https://api.mymemory.translated.net/get?q=" +
        encodeURIComponent(text) +
        "&langpair=" + source + "|" + target;

    var response = await fetch(url);
    var data = await response.json();

    if (!response.ok || data.responseStatus !== 200) {
        throw new Error(data.responseDetails || "Translation failed.");
    }

    return data.responseData.translatedText;
}

// MAIN TRANSLATION FUNCTION

async function translateText() {

    var text = inputText.value.trim();
    var source = fromLang.value;
    var target = toLang.value;

    if (!text) {
        message.innerText = "Please enter some text first.";
        return;
    }

    if (source === "special" && target === "special") {
        message.innerText = "Select English or another language with Special.";
        return;
    }

    translateBtn.disabled = true;
    translateBtn.innerText = "Translating...";
    status.innerText = "Processing...";
    message.innerText = "";

    try {

        var result = "";

        // SPECIAL TO ENGLISH

        if (source === "special") {

            result = decodeText(text);

            if (target !== "en") {
                result = await apiTranslate(result, "en", target);
            }

        }

        // ENGLISH TO SPECIAL

        else if (target === "special") {

            if (source !== "en" && source !== "auto") {
                throw new Error("Select English as source language for Special Code.");
            }

            result = encodeText(text);

        }

        // NORMAL LANGUAGE TRANSLATION

        else {

            var apiSource = source === "auto" ? "autodetect" : source;

            result = await apiTranslate(text, apiSource, target);

        }

        outputText.value = result;
        message.innerText = "Translation completed successfully!";
        status.innerText = "Translation complete";

    }

    catch (error) {

        message.innerText = error.message || "Something went wrong.";
        status.innerText = "Translation failed";

    }

    finally {

        translateBtn.disabled = false;
        translateBtn.innerText = "Translate Now →";

    }
}

// TRANSLATE BUTTON

translateBtn.addEventListener("click", translateText);

// INPUT CHARACTER COUNTER

inputText.addEventListener("input", function () {

    counter.innerText = inputText.value.length + " / 5000";

});

// SWAP LANGUAGES

document.getElementById("swapBtn").addEventListener("click", function () {

    if (fromLang.value === "auto") {
        message.innerText = "Select a source language before swapping.";
        return;
    }

    var tempLang = fromLang.value;
    fromLang.value = toLang.value;
    toLang.value = tempLang;

    var tempText = inputText.value;
    inputText.value = outputText.value;
    outputText.value = tempText;

    counter.innerText = inputText.value.length + " / 5000";

    message.innerText = "Languages swapped!";

});

// COPY TRANSLATION

document.getElementById("copyBtn").addEventListener("click", async function () {

    if (!outputText.value) {
        message.innerText = "Nothing to copy!";
        return;
    }

    try {

        await navigator.clipboard.writeText(outputText.value);
        message.innerText = "Translation copied!";

    }

    catch (error) {

        outputText.select();
        document.execCommand("copy");
        message.innerText = "Translation copied!";

    }

});

// TEXT TO SPEECH

function speak(text, lang) {

    if (!text.trim()) {
        message.innerText = "No text available to speak.";
        return;
    }

    if (!("speechSynthesis" in window)) {
        message.innerText = "Speech is not supported.";
        return;
    }

    window.speechSynthesis.cancel();

    var speech = new SpeechSynthesisUtterance(text);

    speech.lang = lang === "auto" || lang === "special"
        ? "en-US"
        : lang;

    window.speechSynthesis.speak(speech);

}

document.getElementById("speakInput").addEventListener("click", function () {
    speak(inputText.value, fromLang.value);
});

document.getElementById("speakOutput").addEventListener("click", function () {
    speak(outputText.value, toLang.value);
});

// LIGHT / DARK THEME

var themeToggle = document.getElementById("themeToggle");

// Load saved theme

var savedTheme = localStorage.getItem("ubr-theme");

if (savedTheme === "light") {
    document.body.classList.add("light-theme");
    themeToggle.innerText = "🌙 Dark Mode";
} else {
    themeToggle.innerText = "☀ Light Mode";
}

// Toggle theme

themeToggle.addEventListener("click", function () {

    document.body.classList.toggle("light-theme");

    if (document.body.classList.contains("light-theme")) {

        localStorage.setItem("ubr-theme", "light");
        themeToggle.innerText = "🌙 Dark Mode";

    } else {

        localStorage.setItem("ubr-theme", "dark");
        themeToggle.innerText = "☀ Light Mode";

    }

});
 