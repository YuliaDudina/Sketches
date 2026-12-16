const video = document.getElementById("webcam");
const canvas = document.getElementById("overlay");
const ctx = canvas.getContext("2d");
const glyph = document.querySelector(".glyph");
const weightEl = document.getElementById("weightValue");
const italEl = document.getElementById("italValue");

let detector;

function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function map(value, a, b, c, d) {
  const t = Math.min(Math.max((value - a) / (b - a), 0), 1);
  return c + t * (d - c);
}


function drawFace(points) {
  ctx.fillStyle = "black";
  for (const p of points) {
    ctx.beginPath();
    ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = "blue";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(points[13].x, points[13].y);
  ctx.lineTo(points[14].x, points[14].y);
  ctx.stroke();
}

async function detect() {
  const faces = await detector.estimateFaces(video, { flipHorizontal: false });

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  weightEl.textContent = "Weight: no face";

  for (const face of faces) {
    const points = face.keypoints;

   
    const faceSize = distance(points[10], points[152]);
    const open = distance(points[13], points[14]) / faceSize;
    const weight = map(open, 0, 0.15, 100, 900);
    const ital = map(open, 0, 0.15, 0, 1);
    glyph.style.fontVariationSettings = `"ital" ${ital}, "wdth" 0, "wght" ${weight}`;
    weightEl.textContent = "Weight: " + Math.round(weight) + " (" + open.toFixed(2) + ")";
    italEl.textContent = "Italic: " + Math.round(ital) + " (" + open.toFixed(2) + ")";

    drawFace(points);
  }

  requestAnimationFrame(detect);
}

async function start() {
  try {
    await tf.setBackend("webgl");
    await tf.ready();

    detector = await faceLandmarksDetection.createDetector(
      faceLandmarksDetection.SupportedModels.MediaPipeFaceMesh,
      {
        runtime: "mediapipe",
        solutionPath: "https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh",
        maxFaces: 1,
      },
    );

    video.srcObject = await navigator.mediaDevices.getUserMedia({ video: true });
    video.addEventListener("loadeddata", () => {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      detect();
    });
  } catch (error) {
    weightEl.textContent = "Error: " + error.message;
  }
}

start();
