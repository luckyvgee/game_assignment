$(document).ready(function(){
  var currentQuestion;
  var interval;
  var timeLeft = 10;
  var score = 0;
  var maxLimit = 10;

  // High score (session)
  var highScore = Number(sessionStorage.getItem('tensec_high')) || 0;
  $('#high-score').text(highScore);
  var updateHighScore = function (value) {
    if (value > highScore) {
      highScore = value;
      sessionStorage.setItem('tensec_high', String(highScore));
      $('#high-score').text(highScore);
      $('#status').text('New high score!');
    }
  };

  var updateTimeLeft = function (amount) {
    timeLeft += amount;
    if (timeLeft < 0) timeLeft = 0;
    $('#time-left').text(timeLeft);
    $('#time-left').toggleClass('low', timeLeft <= 3);
  };

  var updateScore = function (amount) {
    score += amount;
    $('#score').text(score);
  };

  var getSelectedOps = function () {
    var ops = $('.op:checked').map(function(){ return $(this).val(); }).get();
    return ops.length ? ops : ['+']; // fallback to + (minimum requirement)
  };

  var randomNumberGenerator = function (size) {
    return Math.ceil(Math.random() * size);
  };

  var questionGenerator = function () {
    var question = {};
    var ops = getSelectedOps();
    var op = ops[Math.floor(Math.random() * ops.length)];
    var a, b;

    if (op === '+') {
      a = randomNumberGenerator(maxLimit);
      b = randomNumberGenerator(maxLimit);
      question.answer = a + b;
      question.equation = a + " + " + b;

    } else if (op === '-') {
      a = randomNumberGenerator(maxLimit);
      b = randomNumberGenerator(maxLimit);
      if (b > a) { var t = a; a = b; b = t; } // ensure non-negative
      question.answer = a - b;
      question.equation = a + " - " + b;

    } else if (op === '*') {
      a = randomNumberGenerator(Math.min(maxLimit, 12));
      b = randomNumberGenerator(Math.min(maxLimit, 12));
      question.answer = a * b;
      question.equation = a + " × " + b;

    } else if (op === '/') {
      var divisor = randomNumberGenerator(Math.min(maxLimit, 12));
      var maxQ = Math.max(1, Math.floor(maxLimit / divisor));
      var quotient = randomNumberGenerator(Math.max(1, maxQ));
      a = divisor * quotient; b = divisor;
      question.answer = quotient;
      question.equation = a + " ÷ " + b;
    }

    return question;
  };

  var renderNewQuestion = function () {
    currentQuestion = questionGenerator();
    $('#equation').text(currentQuestion.equation);
  };

  var startGame = function () {
    if (!interval) {
      if (timeLeft === 0) {
        updateTimeLeft(10 - timeLeft); // reset to 10
        updateScore(-score);           // reset score
        $('#status').text('New round!');
      } else {
        $('#status').text('Go!');
      }
      interval = setInterval(function () {
        updateTimeLeft(-1);
        if (timeLeft === 0) {
          clearInterval(interval);
          interval = undefined;
          $('#status').text(\"Time's up!\");
          updateHighScore(score);
        }
      }, 1000);
    }
  };

  var checkAnswer = function (userInput, answer) {
    if (userInput === answer) {
      renderNewQuestion();
      $('#user-input').val('');
      updateTimeLeft(+1);
      updateScore(+1);
      $('#status').text('Correct! +1s');
    }
  };

  $('#user-input').on('keyup', function (e) {
    if (!interval) startGame();
    var val = $(this).val();
    // Let user press Enter to submit or allow real-time check
    if (e.key === 'Enter') {
      checkAnswer(Number(val), currentQuestion.answer);
    } else {
      // optional: live check as they type
      checkAnswer(Number(val), currentQuestion.answer);
    }
  });

  // Buttons
  $('#start-btn').on('click', function () { startGame(); $('#user-input').focus(); });
  $('#restart-btn').on('click', function () {
    if (interval) { clearInterval(interval); interval = undefined; }
    updateTimeLeft(10 - timeLeft);
    updateScore(-score);
    $('#user-input').val('').focus();
    $('#status').text('Restarted. Press Start or type to begin.');
    renderNewQuestion();
  });

  // Options
  $('#max-num').on('input change', function () {
    maxLimit = Number($(this).val()) || 10;
    $('#max-num-label').text(maxLimit);
  });

  // First render
  renderNewQuestion();
  $('#user-input').focus();
});