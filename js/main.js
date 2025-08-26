// CONFIG
const WORD_LIST = [
   "APPLE","GRAPE","BRAIN","CHAIR","LIGHT","PLANT","SMILE","STONE","CLOUD","DRIVE",
   "TRACK","MONEY","WATER","EARTH","HEART","FLAME","SWEET","SHINE","CRANE","PRIDE",
   "FRAME","GLASS","BRICK","TRAIL","SOUND","WORLD","POINT","SHARE","SCORE","LEMON",
   "METAL","RIVER","FIELD","NERVE","QUIET","BREAD","PAPER","LABEL","FLUTE","SHARP",
   "ROUTE","CROWN","SHELL","BLADE","SCOPE","ANGEL","DWELL","FROST","GHOST","HONEY"
];
let secretWord = "APPLE"; // will be overridden by random pick
const MAX_GUESSES = 6; // limit of guesses

// DOM refs (form, success message, etc.)
const form = document.getElementById("wordle-form");
const successMessage = document.querySelector(".wordle-success");
const invalidMessage = document.querySelector(".invalid-feedback");
const youLoseMessage = document.querySelector(".wordle-lose");

// STATE (GUESSES)
const guesses = [];
form.elements['guess'].focus();
// Counter element
const guessCounterEl = document.getElementById("guess-counter");

//Pure Helper Functions
   function isCharacterInCorrectPlace(char, index) {
      if (typeof secretWord !== 'string') return false;
      if (typeof char !== 'string' || char.length !== 1) return false;
      return secretWord[index] === char;
      }

   function isCharacterInWord(char) {
      if (typeof secretWord !== 'string') return false;
      if (typeof char !== 'string' || char.length !== 1) return false;
      return secretWord.includes(char);
   }

// Render functions
function renderLetters() {
   // Loop over each stored guess
   guesses.forEach((guess, rowIndex) => {

      //Define Rows
      const row = document.querySelector(`.guess-${rowIndex}`);
      if (!row) return; // safety

      //Define Cells
      const cells = row.querySelectorAll(".guess-character");

      // For each letter in the guess
      guess.split("").forEach((letter, index) => {
         const cell = cells[index];
         if (!cell) return;

         // Always show the letter
         cell.textContent = letter;

         // Clear previous classes so re-render is clean
         cell.classList.remove(
            "correct-letter-placement",
            "incorrect-letter-placement"
         );

         // Use helper functions to decide which class to add
         if (isCharacterInCorrectPlace(letter, index)) {
            cell.classList.add("correct-letter-placement");
         } else if (isCharacterInWord(letter)) {
            cell.classList.add("incorrect-letter-placement");
         }
      });
   });
}

function updateGuessCounter() {
   const remaining = MAX_GUESSES - guesses.length;
   if (!guessCounterEl) return;
   if (remaining <= 0) {
      guessCounterEl.textContent = "Oh no! You ran out of guesses :(";
   } else if (remaining === 1) {
      guessCounterEl.textContent = "1 guess remaining!";
   } else {
      guessCounterEl.textContent = `${remaining} guesses remaining`;
   }
}

function endGame() {
   form.elements["guess"].disabled = true;
}

function addGuess(guess) {
   if (guesses.length >= MAX_GUESSES) return; // guard
   guesses.push(guess);
   renderLetters();
   updateGuessCounter();
   if (guess === secretWord) {
      successMessage.classList.remove("d-none");
      youLoseMessage?.classList.add("d-none");
      endGame();
   } else if (guesses.length >= MAX_GUESSES) {
      youLoseMessage?.classList.remove("d-none");
      successMessage.classList.add("d-none");
      endGame();
   }
}

function chooseRandomSecret() {
   const pick = WORD_LIST[Math.floor(Math.random() * WORD_LIST.length)];
   secretWord = pick.toUpperCase();
   console.log("(Debug) New secret word:", secretWord);
}

function resetGame() {
   guesses.length = 0; // clear array
   // Clear board
   document.querySelectorAll('.guess-character').forEach(cell => {
      cell.textContent = '';
      cell.classList.remove('correct-letter-placement','incorrect-letter-placement');
   });
   // Hide messages
   successMessage.classList.add('d-none');
   youLoseMessage?.classList.add('d-none');
   // Enable input
   form.elements['guess'].disabled = false;
   form.reset();
   chooseRandomSecret();
   updateGuessCounter();
   form.elements['guess'].focus();
}



// Event listeners
form.addEventListener("submit", (event) => {
   event.preventDefault();
   if (guesses.length >= MAX_GUESSES) return; // no more submissions
   const raw = form.elements["guess"].value.trim().toUpperCase();
   if (!/^[A-Z]{5}$/.test(raw)) {
      invalidMessage?.classList.add("d-block");
      return;
   }
    // Prevent duplicate guesses
      if (guesses.includes(raw)) {
         invalidMessage.textContent = "You already tried that word";
         invalidMessage?.classList.add("d-block");
         return;
      }
      // Restore default invalid message if previously changed
      invalidMessage.textContent = "Invalid Guess, Guess needs to be 5 letters";
   invalidMessage?.classList.remove("d-block");
   addGuess(raw);
   form.reset();
   form.elements["guess"].focus();
});

// Init
chooseRandomSecret();
updateGuessCounter();

// Expose reset for console/manual use
window.resetGame = resetGame;

//Reset Game
const resetButton = document.querySelectorAll(".reset");
resetButton.forEach(button => button.addEventListener("click", resetGame));

//New Game Button
const newGameButton = document.getElementById("newGame");

//New Game Confirmation
newGameButton.addEventListener("click", () => {
   const confirmed = confirm("Are you sure you want to start a new game?");
   if (confirmed) {
      resetGame();
   }
});

//Modal Window Button
let closeButton = document.querySelectorAll(".btn-close");
let modal = document.querySelectorAll(".message");

closeButton.forEach(button => {
   button.addEventListener("click", () => {
      modal.forEach(m => m.classList.add("d-none"));
   });
});

//Help / How to Play

const helpButton = document.getElementById("help");
const howToPlay = document.querySelector('.wordle-help');

helpButton.addEventListener("click", () => {
   howToPlay.classList.remove("d-none");
});
// Close help modal when clicking outside
document.addEventListener("click", (event) => {
   if (!helpButton.contains(event.target) && !howToPlay.contains(event.target)) {
      howToPlay.classList.add("d-none");
   }
});