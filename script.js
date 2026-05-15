// variables for the quiz
var map;
var questionNumber = 0;
var correct = 0;
var wrong = 0;
var answered = false;

// timer stuff
var startTime;
var timerInterval;
var totalSeconds = 0;

// the 5 locations the user has to find
// each one has a name and the boundaries of where the correct area is
var locations = [
    {
        name: "Sierra Tower",
        north: 34.2402,
        south: 34.2395,
        east: -118.5275,
        west: -118.5286
    },
    {
        name: "the Oviatt Library",
        north: 34.2408,
        south: 34.2395,
        east: -118.5290,
        west: -118.5305
    },
    {
        name: "the University Student Union",
        north: 34.2398,
        south: 34.2388,
        east: -118.5260,
        west: -118.5273
    },
    {
        name: "the Matador Bookstore Complex",
        north: 34.2395,
        south: 34.2385,
        east: -118.5275,
        west: -118.5288
    },
    {
        name: "Manzanita Hall",
        north: 34.2378,
        south: 34.2370,
        east: -118.5295,
        west: -118.5306
    }
];


// this runs once google maps is loaded
function initMap() {
    // make the map centered on CSUN
    map = new google.maps.Map(document.getElementById("map"), {
        center: { lat: 34.2390, lng: -118.5283 },
        zoom: 16,
        // turn off all the zooming and panning
        disableDefaultUI: true,
        zoomControl: false,
        scrollwheel: false,
        draggable: false,
        disableDoubleClickZoom: true,
        gestureHandling: "none"
    });

    // when user double clicks the map, run the check function
    map.addListener("dblclick", function(event) {
        checkAnswer(event.latLng);
    });

    // show the first question
    showQuestion();

    // start the timer
    startTime = new Date().getTime();
    timerInterval = setInterval(updateTimer, 1000);

    // show the best time if there is one saved
    showBestTime();
}


// adds the current question to the sidebar
function showQuestion() {
    var log = document.getElementById("quiz-log");
    var newLine = document.createElement("div");
    newLine.className = "question-line";
    newLine.innerHTML = "Where is " + locations[questionNumber].name + "?";
    log.appendChild(newLine);
    answered = false;
}


// runs when the user double clicks the map
function checkAnswer(latLng) {
    // dont let them answer again until they move to the next question
    if (answered == true) {
        return;
    }

    var clickLat = latLng.lat();
    var clickLng = latLng.lng();

    var currentLocation = locations[questionNumber];

    // check if the click is inside the rectangle
    var isCorrect = false;
    if (clickLat <= currentLocation.north && clickLat >= currentLocation.south) {
        if (clickLng <= currentLocation.east && clickLng >= currentLocation.west) {
            isCorrect = true;
        }
    }

    // make the result line for the sidebar
    var log = document.getElementById("quiz-log");
    var resultLine = document.createElement("div");

    if (isCorrect == true) {
        resultLine.className = "correct-line";
        resultLine.innerHTML = "Your answer is correct!!";
        correct = correct + 1;
        // draw a green rectangle on the correct area
        drawRectangle(currentLocation, "green");
    } else {
        resultLine.className = "wrong-line";
        resultLine.innerHTML = "Sorry wrong location.";
        wrong = wrong + 1;
        // draw a red rectangle on the correct area so user knows where it was
        drawRectangle(currentLocation, "red");
    }

    log.appendChild(resultLine);
    answered = true;

    // wait a second and a half then go to the next question
    setTimeout(nextQuestion, 1500);
}


// goes to the next question or ends the quiz
function nextQuestion() {
    questionNumber = questionNumber + 1;
    if (questionNumber < locations.length) {
        showQuestion();
    } else {
        endQuiz();
    }
}


// draws a colored box on the map
function drawRectangle(loc, color) {
    new google.maps.Rectangle({
        strokeColor: color,
        strokeOpacity: 0.8,
        strokeWeight: 2,
        fillColor: color,
        fillOpacity: 0.35,
        map: map,
        bounds: {
            north: loc.north,
            south: loc.south,
            east: loc.east,
            west: loc.west
        }
    });
}


// runs after all 5 questions are done
function endQuiz() {
    // stop the timer
    clearInterval(timerInterval);

    // show the final score
    var scoreDiv = document.getElementById("final-score");
    scoreDiv.innerHTML = correct + " Correct, " + wrong + " Incorrect";

    // save best time if they got at least one right
    if (correct > 0) {
        saveBestTime();
    }

    // show the play again button
    document.getElementById("restart-button").style.display = "inline-block";
}


// timer that updates the seconds counter
function updateTimer() {
    var now = new Date().getTime();
    totalSeconds = Math.floor((now - startTime) / 1000);

    var minutes = Math.floor(totalSeconds / 60);
    var seconds = totalSeconds % 60;

    // add a zero in front if the number is less than 10
    var minStr;
    if (minutes < 10) {
        minStr = "0" + minutes;
    } else {
        minStr = "" + minutes;
    }

    var secStr;
    if (seconds < 10) {
        secStr = "0" + seconds;
    } else {
        secStr = "" + seconds;
    }

    document.getElementById("timer").innerHTML = minStr + ":" + secStr;
}


// saves the best time to local storage if its better than before
function saveBestTime() {
    var oldBest = localStorage.getItem("bestTime");

    if (oldBest == null) {
        // no best time yet so save this one
        localStorage.setItem("bestTime", totalSeconds);
    } else {
        // only save if the new time is faster
        if (totalSeconds < parseInt(oldBest)) {
            localStorage.setItem("bestTime", totalSeconds);
        }
    }

    showBestTime();
}


// shows the best time on the page
function showBestTime() {
    var bestTime = localStorage.getItem("bestTime");

    if (bestTime != null) {
        var totalSecs = parseInt(bestTime);
        var minutes = Math.floor(totalSecs / 60);
        var seconds = totalSecs % 60;

        var minStr;
        if (minutes < 10) {
            minStr = "0" + minutes;
        } else {
            minStr = "" + minutes;
        }

        var secStr;
        if (seconds < 10) {
            secStr = "0" + seconds;
        } else {
            secStr = "" + seconds;
        }

        document.getElementById("best-time").innerHTML = minStr + ":" + secStr;
    }
}


// restart button just reloads the page
document.getElementById("restart-button").addEventListener("click", function() {
    location.reload();
});
