const videoInput = document.getElementById("videoInput");
const videoElement = document.getElementById("videoPreview");
const frameGallery = document.getElementById("frameGallery");
const downloadAllBtn = document.getElementById("downloadAllFramesBtn");

let videoFile;
let zip = new JSZip();
let frameCount = 0;

// ------------------ VIDEO UPLOAD ------------------
videoInput.addEventListener("change", () => {
  if (videoInput.files && videoInput.files[0]) {
    videoFile = videoInput.files[0];
    let url = URL.createObjectURL(videoFile);
    videoElement.src = url;

    document.querySelector("#video .upload-box").style.display="none";
    videoElement.style.display = "block";
    // document.querySelector("#video .upload-label").classList.add("preview-active");

    frameGallery.innerHTML = "";
    zip = new JSZip();
    frameCount = 0;
    downloadAllBtn.style.display = "none";
  }
});

// ------------------ AUTO EXTRACT ------------------
async function extractFramesAuto() {
  if (!videoFile) return alert("Please upload a video first!");

  const duration = videoElement.duration;
  const interval = duration / 10; // take 10 frames

  await extractFrames(interval);

  if(frameCount>0){
    downloadAllBtn.style.display="inline-block";
  }
}

// ------------------ MANUAL MODE ------------------
function extractFramesManual() {
  if (!videoFile) return alert("Please upload a video first!");

  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");

  canvas.width = videoElement.videoWidth;
  canvas.height = videoElement.videoHeight;
  ctx.drawImage(videoElement, 0, 0, canvas.width, canvas.height);

  canvas.toBlob((blob) =>{
    if (!blob) return;

    const img = document.createElement("img");
    img.src= URL.createObjectURL(blob);
    img.style.width="120px";
    img.style.margin="5px";
    frameGallery.appendChild(img);

    let time = videoElement.currentTime.toFixed(2);
    zip.file(`frame-${time}s.png`, blob);

    frameCount++;
      downloadAllBtn.style.display="inline-block";
  }, "image/png");
}

// ------------------ FRAME EXTRACTION (AUTO) ------------------
async function extractFrames(interval) {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");

  let current = 0;
  const duration = videoElement.duration;

  frameGallery.innerHTML = "";
  zip = new JSZip();
  frameCount=0;
  downloadAllBtn.style.display="none";

  while (current < duration) {
    await captureFrameAt(current, canvas, ctx);
    current += interval;
  }

  if(frameCount>0){
    downloadAllBtn.style.display = "inline-block";
  }
}

function captureFrameAt(time, canvas, ctx) {
  return new Promise((resolve) => {
    videoElement.currentTime = time;

    videoElement.onseeked = () => {
      canvas.width = videoElement.videoWidth;
      canvas.height = videoElement.videoHeight;
      ctx.drawImage(videoElement, 0, 0, canvas.width, canvas.height);

      canvas.toBlob((blob) => {
        if(!blob) return resolve();

        const img = document.createElement("img");
        img.src = URL.createObjectURL(blob);
        frameGallery.appendChild(img);
        img.style.width="120px";
        img.style.margin="5px";
        frameGallery.appendChild(img);

        zip.file(`frame-${time.toFixed(2)}s.png`, blob);

        frameCount++;
        resolve();
      }, "image/png");
    };
  });
}

// ------------------ DOWNLOAD ALL FRAMES ------------------
downloadAllBtn.addEventListener("click", () => {
  if(frameCount===0) return alert("No frames to download!");

  zip.generateAsync({ type: "blob" }).then((content) => {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(content);
    link.download = "video-frames.zip";
    link.click();
  });
});