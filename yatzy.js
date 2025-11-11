        // Game state
        const gameState = {
            dice: [0, 0, 0, 0, 0],
            held: [false, false, false, false, false],
            rollsLeft: 3,
            scores: {
                ones: null,
                twos: null,
                threes: null,
                fours: null,
                fives: null,
                sixes: null,
                threeOfKind: null,
                fourOfKind: null,
                fullHouse: null,
                smallStraight: null,
                largeStraight: null,
                chance: null,
                yatzy: null
            },
            gameOver: false,
        };


const diceEls = document.querySelectorAll('.dice');
const rollBtn = document.getElementById('roll-button');
const endBtn = document.getElementById('end-turn-button');
const scoreBody = document.getElementById('scorecard-body');
const totalScoreEl = document.getElementById('total-score');
const msg = document.getElementById('game-message');
const gameOverEl = document.getElementById('game-over');

function rollDice() {
  if (gameState.rollsLeft <= 0 || gameState.gameOver) return;
  for (let i = 0; i < 5; i++) {
    if (!gameState.held[i]) gameState.dice[i] = Math.ceil(Math.random() * 6);
  }
  gameState.rollsLeft--;
  updateUI();
}

function toggleHold(i) {
  if (gameState.rollsLeft === 3 || gameState.gameOver) return;
  gameState.held[i] = !gameState.held[i];
  diceEls[i].classList.toggle('held');
}

function scoreCategory(cat) {
  if (gameState.scores[cat] != null) return;

  const dice = gameState.dice;
  const counts = dice.reduce((a, d) => (a[d]++, a), [0,0,0,0,0,0]);
  const sum = dice.reduce((a,b) => a+b, 0);

  switch (cat) {
    case 'ones': gameState.scores[cat] = counts[0] * 1; break;
    case 'twos': gameState.scores[cat] = counts[1] * 2; break;
    case 'threes': gameState.scores[cat] = counts[2] * 3; break;
    case 'fours': gameState.scores[cat] = counts[3] * 4; break;
    case 'fives': gameState.scores[cat] = counts[4] * 5; break;
    case 'sixes': gameState.scores[cat] = counts[5] * 6; break;
    case 'threeOfKind': gameState.scores[cat] = counts.some(c => c >= 3) ? sum : 0; break;
    case 'fourOfKind': gameState.scores[cat] = counts.some(c => c >= 4) ? sum : 0; break;
    case 'fullHouse': gameState.scores[cat] = (counts.includes(3) && counts.includes(2)) ? 25 : 0; break;
    case 'smallStraight': gameState.scores[cat] = isStraight(dice, 4) ? 30 : 0; break;
    case 'largeStraight': gameState.scores[cat] = isStraight(dice, 5) ? 40 : 0; break;
    case 'chance': gameState.scores[cat] = sum; break;
    case 'yatzy': gameState.scores[cat] = counts.includes(5) ? 50 : 0; break;
  }

  nextTurn();
}

function isStraight(dice, len) {
  const unique = [...new Set(dice.sort())];
  const joined = unique.join('');
  return (len === 4 && /1234|2345|3456/.test(joined)) ||
         (len === 5 && (joined === '12345' || joined === '23456'));
}

function nextTurn() {
  gameState.dice.fill(0);
  gameState.held.fill(false);
  gameState.rollsLeft = 3;
  updateUI();
  checkGameOver();
}

function checkGameOver() {
  if (Object.keys(gameState.scores).length === 13) {
    gameState.gameOver = true;
    const total = Object.values(gameState.scores).reduce((a,b)=>a+b,0);
    totalScoreEl.textContent = total;
    gameOverEl.style.display = 'block';
  }
}

function updateScorecard() {
  const categories = [
    { id: 'ones', name: 'Ones' },
    { id: 'twos', name: 'Twos' },
    { id: 'threes', name: 'Threes' },
    { id: 'fours', name: 'Fours' },
    { id: 'fives', name: 'Fives' },
    { id: 'sixes', name: 'Sixes' },
    { id: 'threeOfKind', name: 'Three of a Kind' },
    { id: 'fourOfKind', name: 'Four of a Kind' },
    { id: 'fullHouse', name: 'Full House' },
    { id: 'smallStraight', name: 'Small Straight' },
    { id: 'largeStraight', name: 'Large Straight' },
    { id: 'chance', name: 'Chance' },
    { id: 'yatzy', name: 'Yatzy' }
  ];

  scoreBody.innerHTML = categories.map(cat => `
    <tr>
      <td>${cat.name}</td>
      <td class="${gameState.scores[cat.id] === undefined ? 'available' : 'scored'}" 
          onclick="${gameState.scores[cat.id] === undefined ? `scoreCategory('${cat.id}')` : ''}">
        ${gameState.scores[cat.id] !== undefined ? gameState.scores[cat.id] : '-'}
      </td>
    </tr>
  `).join('');

  updateTotalScore();
}

function updateTotalScore() {
  const total = Object.values(gameState.scores).reduce((a, b) => a + b, 0);
  totalScoreEl.textContent = total;
}

function updateUI() {
  diceEls.forEach((d, i) => {
    d.textContent = gameState.dice[i] || '?';
    d.className = gameState.held[i] ? 'dice held' : 'dice';
  });
  msg.textContent = `Rolls left: ${gameState.rollsLeft}`;
  updateScorecard();
}

// Initialize the game
updateUI();

// Event listeners
rollBtn.onclick = rollDice;
endBtn.onclick = nextTurn;
diceEls.forEach((d,i) => d.onclick = () => toggleHold(i));