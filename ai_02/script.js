const video = document.getElementById("webcam");
const canvas = document.getElementById("overlay");
const ctx = canvas.getContext("2d");
const glyph = document.querySelector(".glyph");
const italEl = document.getElementById("italValue");
const letterEl = document.getElementById("letterValue");

const LETTERS = "abcdefghijklmnopqrstuvwxyz";

const ITAL_HAND = "Right"; 
const LETTER_HAND = "Left"; 

const BONES = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [0, 9], [9, 10], [10, 11], [11, 12],
  [0, 13], [13, 14], [14, 15], [15, 16],
  [0, 17], [17, 18], [18, 19], [19, 20],
];

let detector;
function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function map(value, a, b, c, d) {
  const t = Math.min(Math.max((value - a) / (b - a), 0), 1);
  return c + t * (d - c);
}

function drawHand(points) {
  ctx.strokeStyle = "cyan";
  ctx.lineWidth = 2;
  for (const bone of BONES) {
    const start = points[bone[0]];
    const end = points[bone[1]];
    ctx.beginPath();
    ctx.moveTo(start.x, start.y);
    ctx.lineTo(end.x, end.y);
    ctx.stroke();
  }

  for (let i = 0; i < points.length; i++) {
    const p = points[i];
    ctx.fillStyle = "yellow";
    ctx.beginPath();
    ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
    ctx.fill();

   
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(-1, 1);
    ctx.fillStyle = "magenta";
    ctx.font = "10px Helvetica";
    ctx.fillText(i, 5, -5);
    ctx.restore();
  }

  ctx.strokeStyle = "magenta";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(points[4].x, points[4].y); 
  ctx.lineTo(points[8].x, points[8].y); 
  ctx.stroke();
}

async function detect() {
  const hands = await detector.estimateHands(video, { flipHorizontal: false });

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  italEl.textContent = "Italic: -";
  letterEl.textContent = "Letter: -";

  for (const hand of hands) {
    const points = hand.keypoints;

    
    const handSize = distance(points[0], points[9]);

    
    const open = distance(points[4], points[8]) / handSize;

    if (hand.handedness === "Right") {
      
      const ital = map(open, 0.15, 1.2, 0, 1);
      glyph.style.fontVariationSettings = `"ital" ${ital}, "wdth" 0, "wght" 0`;
      italEl.textContent = "Ital: " + Math.round(ital) + " (" + open.toFixed(2) + ")";
    }

    if (hand.handedness === "Left") {
      
      const position = Math.round(map(open, 0.15, 1.2, 0, 25));
      glyph.textContent = LETTERS[position];
      letterEl.textContent = "Letter: " + LETTERS[position] + " (" + open.toFixed(2) + ")";
    }

    drawHand(points);
  }

  requestAnimationFrame(detect);
}

async function start() {
  try {
    await tf.setBackend("webgl");
    await tf.ready();

    detector = await handPoseDetection.createDetector(
      handPoseDetection.SupportedModels.MediaPipeHands,
      {
        runtime: "mediapipe",
        solutionPath: "https://cdn.jsdelivr.net/npm/@mediapipe/hands",
        modelType: "full",
        maxHands: 2,
      },
    );

    video.srcObject = await navigator.mediaDevices.getUserMedia({ video: true });
    video.addEventListener("loadeddata", () => {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      detect();
    });
  } catch (error) {
    italEl.textContent = "Error: " + error.message;
  }
}

start();
