const video = document.getElementById("webcam");
const canvas = document.getElementById("overlay");
const ctx = canvas.getContext("2d");
const valueEl = document.getElementById("value");
const glyph = document.querySelector(".glyph");

let detector = null;
let amount = 0;
function map(v, a, b, c, d) {
  const t = Math.min(Math.max((v - a) / (b - a), 0), 1);
  return c + t * (d - c);
}

function dist(p, q) {
  return Math.hypot(p.x - q.x, p.y - q.y);
}

const BONES = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [0, 9], [9, 10], [10, 11], [11, 12],
  [0, 13], [13, 14], [14, 15], [15, 16],
  [0, 17], [17, 18], [18, 19], [19, 20],
];

function drawHand(k) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = "#ff7c30";
  ctx.lineWidth = 2 ;
  BONES.forEach(([a, b]) => {
    ctx.beginPath();
    ctx.moveTo(k[a].x, k[a].y);
    ctx.lineTo(k[b].x, k[b].y);
    ctx.stroke();
  });
  ctx.fillStyle = "rgb(252, 164, 239)";
  ctx.font = "10px Helvetica, Arial, sans-serif";
  k.forEach((p, i) => {
    ctx.beginPath();
    ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(-1, 1);
    ctx.fillStyle = "rgb(193, 151, 255)";
    ctx.fillText(i, 5, -5);
    ctx.restore();
  });
 
  ctx.strokeStyle = "rgb(193, 151, 255)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  
  ctx.moveTo(k[4].x, k[4].y);
 
  ctx.lineTo(k[8].x, k[8].y);
  ctx.stroke();
}


async function detect() {

  
  const hands = await detector.estimateHands(video, { flipHorizontal: false });

  if (hands.length > 0) {
    
    const k = hands[0].keypoints;
    const thumbTip = k[4];
    const indexTip = k[8];
    const wrist = k[0];
    const middleBase = k[9];
    const handSize = dist(wrist, middleBase);
    const distance = dist(thumbTip, indexTip) / handSize;
    


    amount = map(distance, 0.15, 1.2, 0, 1);
  
    applyGlyph();

    drawHand(k);

    valueEl.textContent = "Distance: " + distance.toFixed(2);
    
    
  } else {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    valueEl.textContent = "Distance: -";
  }
  requestAnimationFrame(detect);
}

function applyGlyph() {
  const wght = map(amount, 0, 1, 100, 900);
  const myColor255 = map(amount, 0, 1, 0, 255);
  const ital = map(amount, 0, 1, 1, 0);
  const wdth = map (amount, 0,1, 62, 100);
  const minFontSize = 10;
  const maxFontSize = 300;
  glyph.style.fontVariationSettings = `"ital" ${ital}, "wdth" ${wdth}, "wght" ${wght}`;
  glyph.style.fontSize = `${map(wght, 100, 900, minFontSize, maxFontSize)}px`;
  glyph.style.color = `rgba(255,255,255,${ital})`;
}

async function init() {
  try {
    await tf.setBackend("webgl");
    await tf.ready();
    detector = await handPoseDetection.createDetector(
      handPoseDetection.SupportedModels.MediaPipeHands,
      {
        runtime: "mediapipe",
        solutionPath: "https://cdn.jsdelivr.net/npm/@mediapipe/hands",
        modelType: "full",
        maxHands: 1,
      },
    );
    video.srcObject = await navigator.mediaDevices.getUserMedia({
      video: { width: { ideal: 480 }, height: { ideal: 360 }, facingMode: "user" },
    });
    video.addEventListener("loadeddata", () => {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      detect();
    });
  } catch (e) {
    valueEl.textContent = "Error: " + e.message;
  }
}

applyGlyph();
init();