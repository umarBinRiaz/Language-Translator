
var fromLang = document.getElementById("fromLang");
var toLang = document.getElementById("toLang");
var inputText = document.getElementById("inputText");
var outputText = document.getElementById("outputText");
var translateBtn = document.getElementById("translateBtn");
var message = document.getElementById("message");
var counter = document.getElementById("counter");
var status = document.getElementById("status");

inputText.addEventListener("input", function () {
    counter.innerText = inputText.value.length + " / 5000";
});

translateBtn.addEventListener("click", translateText);

async function translateText() {

    var text = inputText.value.trim();

    if (!text) {
        message.innerText = "Please enter some text first.";
        return;
    }

    if (fromLang.value !== "auto" && fromLang.value === toLang.value) {
        message.innerText = "Please select two different languages.";
        return;
    }

    translateBtn.disabled = true;
    translateBtn.innerText = "Translating...";
    message.innerText = "Please wait...";
    status.innerText = "Translating";

    try {

        var source = fromLang.value === "auto" ? "autodetect" : fromLang.value;

        var url = "https://api.mymemory.translated.net/get?q=" +
            encodeURIComponent(text) +
            "&langpair=" +
            source + "|" + toLang.value;

        var response = await fetch(url);
        var data = await response.json();

        if (!response.ok || data.responseStatus !== 200) {
            throw new Error(data.responseDetails || "Translation failed.");
        }

        outputText.value = data.responseData.translatedText;
        message.innerText = "Translation completed successfully!";
        status.innerText = "Translation complete";

    } catch (error) {

        message.innerText = error.message || "Something went wrong. Try again.";
        status.innerText = "Translation failed";

    } finally {

        translateBtn.disabled = false;
        translateBtn.innerText = "Translate Now →";

    }
}

// Swap languages
document.getElementById("swapBtn").addEventListener("click", function () {

    if (fromLang.value === "auto") {
        message.innerText = "Select a source language before swapping.";
        return;
    }

    var temp = fromLang.value;
    fromLang.value = toLang.value;
    toLang.value = temp;

    var tempText = inputText.value;
    inputText.value = outputText.value;
    outputText.value = tempText;

});

// Copy translation
document.getElementById("copyBtn").addEventListener("click", async function () {

    if (!outputText.value) {
        message.innerText = "Nothing to copy!";
        return;
    }

    try {
        await navigator.clipboard.writeText(outputText.value);
        message.innerText = "Translation copied!";
    } catch (error) {
        outputText.select();
        document.execCommand("copy");
        message.innerText = "Translation copied!";
    }

});

// Text to speech
function speak(text, lang) {

    if (!text.trim()) {
        message.innerText = "No text available to speak.";
        return;
    }

    if (!("speechSynthesis" in window)) {
        message.innerText = "Speech is not supported in this browser.";
        return;
    }

    window.speechSynthesis.cancel();

    var speech = new SpeechSynthesisUtterance(text);
    speech.lang = lang === "auto" ? "en-US" : lang;

    window.speechSynthesis.speak(speech);
}

document.getElementById("speakInput").addEventListener("click", function () {
    speak(inputText.value, fromLang.value);
});

document.getElementById("speakOutput").addEventListener("click", function () {
    speak(outputText.value, toLang.value);
});
