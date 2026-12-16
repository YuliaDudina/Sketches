const glyph = document.querySelector(".glyph");
const info = document.getElementById("weightValue");


function map(value, a, b, c, d) {
  const t = Math.min(Math.max((value - a) / (b - a), 0), 1);
  return c + t * (d - c);
}

async function start() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const audio = new AudioContext();
    const analyser = audio.createAnalyser();
    audio.createMediaStreamSource(stream).connect(analyser);
    const data = new Uint8Array(analyser.fftSize);

    function loop() {
      
      analyser.getByteTimeDomainData(data);

      
      let sum = 0;
      for (const v of data) sum += Math.abs(v - 128) / 128;
      const volume = sum / data.length;

      
      const weight = map(volume, 0, 0.2, 100, 900);
      const width = map(volume, 0, 0.2, 100, 62);

      glyph.style.fontVariationSettings = `"ital" 0, "wdth" ${width}, "wght" ${weight}`;
      info.textContent = "Volume: " + volume.toFixed(2) + " / Weight: " + Math.round(weight)+ " / Width: " + Math.round(width);

      requestAnimationFrame(loop);
    }
    loop();
  } catch (error) {
    info.textContent = "Error: " + error.message;
  }
}

start();
