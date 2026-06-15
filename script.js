const letters = document.querySelectorAll('.scoreboard-letter')
const ANSWER_LENGTH = 5
const GET_WORDOFTHEDAY_URL = 'https://words.dev-apis.com/word-of-the-day'
const POST_CHECK_GUESS_WORD = 'https://words.dev-apis.com/validate-word'

const overlay = document.createElement("div");
overlay.id = "loading-overlay";
async function init(){

    let currentGuess = ''
    let count = 0;
    let loadingState = false;

    const promise = await fetch(GET_WORDOFTHEDAY_URL)
    const processedResponse = await  promise.json()
    let WORD_OF_THE_DAY = processedResponse.word.toLocaleLowerCase()
    console.log(WORD_OF_THE_DAY)

    function putLetterInDiv(userPressValue){

        if(currentGuess.length < ANSWER_LENGTH){
            currentGuess += userPressValue
        } else {
            currentGuess = currentGuess.substring(0, currentGuess.length -1) + userPressValue;
        }

        letters[currentGuess.length - 1  + count * ANSWER_LENGTH].innerText = userPressValue


    }

    function setLoadingState(loadingState) {
        if (loadingState) {
            if (!overlay.isConnected) {
                overlay.innerHTML = `
                <h1>Loading...</h1>
            `;

                document.body.appendChild(overlay);
            }
        } else {
            overlay.remove();
        }
    }

    function getRidOf() {
        if (currentGuess.length === 0) return;

        letters[currentGuess.length - 1 + count * ANSWER_LENGTH].innerText = "";
        currentGuess = currentGuess.substring(0, currentGuess.length - 1);
    }

    async function validateWord(userGuess) {
        const res = await fetch(POST_CHECK_GUESS_WORD, {
            method: "POST",
            body: JSON.stringify({ word: userGuess }),
        });

        const response = await res.json();
        return response.validWord;
    }

    async function checkCorrectAnswer() {
        setLoadingState(true);
        const isValid = await validateWord(currentGuess);
        setLoadingState(false);

        if (!isValid) {
            alert("the answer is wrong");
            for (let i = 0; i < ANSWER_LENGTH; i++) {
                const guessedLetter = currentGuess[i];
                const tile = letters[i + count * ANSWER_LENGTH];

                if (guessedLetter === WORD_OF_THE_DAY[i]) {
                    tile.style.backgroundColor = "green";
                } else {
                    tile.style.backgroundColor = "gray";
                }
            }
            return false; // ← invalid word
        }

        for (let i = 0; i < ANSWER_LENGTH; i++) {
            const guessedLetter = currentGuess[i];
            const tile = letters[i + count * ANSWER_LENGTH];

            if (guessedLetter === WORD_OF_THE_DAY[i]) {
                tile.style.backgroundColor = "green";
            } else {
                tile.style.backgroundColor = "gray";
            }
        }

        const remainingLetters = {};
        for (let i = 0; i < ANSWER_LENGTH; i++) {
            if (currentGuess[i] !== WORD_OF_THE_DAY[i]) {
                const ch = WORD_OF_THE_DAY[i];
                remainingLetters[ch] = (remainingLetters[ch] || 0) + 1;
            }
        }

        for (let i = 0; i < ANSWER_LENGTH; i++) {
            const guessedLetter = currentGuess[i];
            const tile = letters[i + count * ANSWER_LENGTH];

            if (guessedLetter !== WORD_OF_THE_DAY[i] && remainingLetters[guessedLetter] > 0) {
                tile.style.backgroundColor = "yellow";
                remainingLetters[guessedLetter]--;
            }
        }

        if (currentGuess === WORD_OF_THE_DAY) {
            alert("Congrats you are right")
            return true; // ← correct guess
        }

        return false; // ← valid word but wrong guess
    }
    async function commit() {
        if (currentGuess.length !== ANSWER_LENGTH) return;

        let isCorrect = await checkCorrectAnswer(); // 🔥 IMPORTANT FIX
        if(isCorrect){

            count++;
            currentGuess = "";
        }
        count++;
        currentGuess = "";
    }

    document.addEventListener('keydown', (e)=>{

        if(isLetter(e.key)){
            putLetterInDiv(e.key)
        }else if (e.key.toLocaleLowerCase() === 'enter'){
            commit();
        }else if (e.key.toLocaleLowerCase() === 'backspace'){
            getRidOf();
        }else {
            //do nothing
        }
    })
}


function isLetter(letter) {
    return /^[a-zA-Z]$/.test(letter);
}

init()