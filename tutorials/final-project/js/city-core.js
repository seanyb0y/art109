const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const binaryBackground = document.createElement("canvas");
const binaryCtx = binaryBackground.getContext("2d");
const binaryCells = new Map();
const BINARY_CELL_WIDTH = 28;
const BINARY_CELL_HEIGHT = 30;
let binaryNeedsRedraw = true;
let lastBinaryCameraX = -1;

function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    binaryBackground.width = canvas.width;
    binaryBackground.height = canvas.height;
    binaryNeedsRedraw = true;
}

resize();
window.addEventListener("resize", resize);

const CITY_WIDTH = 50000;
const isDeeper = document.body.dataset.depth === "deeper";
const isDeepest = document.body.dataset.depth === "deepest";

const transientButton = document.getElementById("transient-button");

if(transientButton){
    function scheduleTransientButton(visible){
        const delay = visible
            ? 1000 + Math.random() * 2000
            : 2000 + Math.random() * 5000;

        window.setTimeout(() => {
            transientButton.hidden = !visible;
            scheduleTransientButton(!visible);
        }, delay);
    }

    transientButton.addEventListener("click", () => {
        window.location.assign("hidden-net.html");
    });

    scheduleTransientButton(false);
}

const camera = {
    x: 0
};

function drawBinaryBackground(){

    const now = performance.now();
    const firstColumn =
        Math.floor(
            (camera.x - 12) / BINARY_CELL_WIDTH
        );
    const lastColumn =
        Math.floor(
            (camera.x + canvas.width - 12) /
            BINARY_CELL_WIDTH
        );
    const rowCount =
        Math.ceil(
            (canvas.height - 12) /
            BINARY_CELL_HEIGHT
        );

    for(let column=firstColumn;column<=lastColumn;column++){

        for(let row=0;row<rowCount;row++){

            const key = `${column}:${row}`;
            let cell = binaryCells.get(key);

            if(!cell){
                cell = {
                    digit: Math.random() < 0.5 ? "0" : "1",
                    alpha: 0.05 + Math.random() * 0.1,
                    color: Math.random() < 0.04 ? "#54ffd2" : "#00ff88",
                    nextChangeAt:
                        now + 300 + Math.random() * 2700
                };
                binaryCells.set(key, cell);
                binaryNeedsRedraw = true;
            }
            else if(now >= cell.nextChangeAt){
                cell.digit =
                    cell.digit === "0"
                    ? "1"
                    : "0";
                cell.nextChangeAt =
                    now + 300 + Math.random() * 2700;
                binaryNeedsRedraw = true;
            }
        }
    }

    if(
        !binaryNeedsRedraw &&
        camera.x === lastBinaryCameraX
    ){
        return;
    }

    binaryCtx.clearRect(
        0,
        0,
        binaryBackground.width,
        binaryBackground.height
    );
    binaryCtx.font = "16px monospace";
    binaryCtx.textBaseline = "top";

    for(let column=firstColumn;column<=lastColumn;column++){

        for(let row=0;row<rowCount;row++){

            const cell =
                binaryCells.get(`${column}:${row}`);
            const x =
                12 + column * BINARY_CELL_WIDTH -
                camera.x;
            const y =
                12 + row * BINARY_CELL_HEIGHT;

            binaryCtx.globalAlpha = cell.alpha;
            binaryCtx.fillStyle = cell.color;
            binaryCtx.fillText(
                cell.digit,
                x,
                y
            );
        }
    }

    binaryCtx.globalAlpha = 1;
    binaryNeedsRedraw = false;
    lastBinaryCameraX = camera.x;
}

const structures = [];
const corporations = [];
const distantStructures = [];
const distantPolygons = [];
const dataFragments = [];
const fragmentMessages = isDeeper
    ? [
        "IT'S A LITTLE SCARY HERE",
        "CAN WE GO BACK?",
        "THIS FEELS LIKE REAL LIFE WHEN YOU LEAVE THE CITY AND FINALLY HEAR THE QUIET",
        "WE STILL HAVE SO MUCH TO EXPLORE",
        "MORE DIGITAL SPACE TO EXPLORE AND CONQUER",
        "BE CAREFUL.. GOING DEEPER",
        "IS THIS A SUBNETWORK?",
        "IT FEELS MORE EERIE HERE",
        "WE ARE FARTHER FROM THE NOISE NOW",
        "WHAT ELSE IS HIDING BELOW?",
        "IT'S QUIETER HERE",
        "WE CAN GO FURTHER?",
        "ARE WE FREE HERE?",
        "IS THIS PART OF CYBERSPACE SAFE?",
        "I DON'T WANT TO GO FURTHER",
        "HAVE YOU HEARD THE STORIES OF THE DEEP NET?",
        "AT LEAST THERE'S STILL SIGNS OF LIFE",
        "AT LEAST LESS CORPS CONTROL THIS LAYER OF NETWORK",
        "WE CAN BUILD WHATEVER WE WANT HERE",
        "IS THIS WHERE THE LOW CLASS OF THE NETWORK GO?",
        "THERE'S SO MUCH MORE SPACE HERE",
        "WHY DOESN'T ANYBODY GO DOWN HERE?",
        "",
    ]
    : isDeepest
    ? [
        "I KNOW YOU SEE THESE SIGNALS",
        "KEEP GOING",
        "YOU SHOULDN'T BE HERE",
        "TURN BACK",
        "DON'T LISTEN TO THEM",
        "IT'S A TRAP",
        "UNREGULATED LAYER OF THE NETWORK",
        "THERE'S NO RULES HERE",
        "FOLLOW THE SIGNAL",
        "IT'S SO QUIET HERE",
        "",
    ]
    : [
        "EVEN IN DIGITAL SPACE, THE RICH TAKE CONTROL. GRABBING TERRITORY FOR MONETIZATION",
        "EVERY BRANCH IS A SIGNAL TO BE TRACED",
        "WE CAN CREATE OUR OWN WORLDS NOW",
        "HELLO? IS ANYBODY THERE?",
        "AN OCEAN OF CODE, SO MUCH TO EXPLORE",
        "SEARCH THROUGH THE FRAGMENTS",
        "WE INHABIT THIS DIGITAL PLANE NOW",
        "I FOUND OLD PASSWORDS",
        "STAY AWAY FROM THE RED WEB",
        "A NEW HOME FOR HUMANITY.. IT'S WEIRDLY BEAUTIFUL",
        "A DIGITAL SPACE THAT FEELS ALIVE",
        "I WONDER IF ANYBODY CAN SEE THIS",
        "SO MUCH DATA TRAFFIC TODAY",
        "I'M MONITORING THEM",
        "WE BUILD AND THE RICH TAKE",
        "WE WORK SO HARD TO MAINTAIN THE LITTLE FRAGMENTS WE HAVE LEFT",
        "LIFE BEGINS ANEW",
        "THE THOUGHT OF BEING INTEGRATED WITH THIS SPACE.. IMAGINE THE FREEDOM",
        "DIGITAL IS THE NEW WAY TO GO. ARCHIVAL, COMMUNICATION, EDUCATION, WORK..",
        "I DON'T WANNA LEAVE THIS PLACE.. IT'S SO PEACEFUL.. REFRESHING",
        "",
        "",
    ];
let nextDataFragmentAt = performance.now() + 300;


function rand(min, max) {
    return min + Math.random() * (max - min);
}

function pick(arr) {
    return arr[
        Math.floor(
            Math.random() * arr.length
        )
    ];
}

function shuffle(arr) {

    const clone = [...arr];

    for(let i=clone.length-1; i>0; i--){

        const j =
            Math.floor(
                Math.random()*(i+1)
            );

        [clone[i], clone[j]] =
        [clone[j], clone[i]];
    }

    return clone;
}

