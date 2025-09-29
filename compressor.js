// compressor.js
document.addEventListener("DOMContentLoaded", () => {
  const imageInput = document.getElementById("imageInput");
  const uploadPreview = document.getElementById("uploadPreview"); // <img> that will be replaced
  const qualitySlider = document.getElementById("quality");
  const qualityValue = document.getElementById("qualityValue");
  const output = document.getElementById("output");

  // Show slider value
  if (qualitySlider && qualityValue) {
    qualityValue.textContent = qualitySlider.value;
    qualitySlider.addEventListener("input", () => {
      qualityValue.textContent = qualitySlider.value;
    });
  }

  // Replace upload icon with preview (show first selected image)
  imageInput.addEventListener("change", () => {
    if (imageInput.files && imageInput.files[0]){
      const reader = new FileReader();
      reader.onload = function(e) {
        const preview = document.getElementById("uploadPreview");
        preview.src = e.target.result;
        document.querySelector(".upload-box").classList.add("preview-active");
      };
      reader.readAsDataURL(imageInput.files[0]);
    } else {
      // revert to icon if none
      document.querySelector(".upload-box").classList.remove("preview-active");
    }
  });
});

// helpers
function readFileAsDataURL(file) {
    return new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(r.result);
      r.onerror = reject;
      r.readAsDataURL(file);
    });
  }
  function loadImage(dataUrl) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = dataUrl;
    });
  }
  function canvasToBlob(canvas, mime, quality) {
    return new Promise((resolve) => {
      canvas.toBlob((blob) => {
        resolve(blob);
      }, mime, quality);
    });
  }
  function downloadBlob(blob,filename){
    const url = URL.createObjectURL(blob);
    const a= document.createElement("a")
    a.href=url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }
  // Single image ko compress karne ka function
async function compressSingleImage(file, quality) {
  if (!file.type.startsWith("image/")) return null;
  try {
    const dataUrl = await readFileAsDataURL(file);
    const img = await loadImage(dataUrl);
    const canvas = document.createElement("canvas");
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0);
    const blob = await canvasToBlob(canvas, "image/jpeg", quality);

    const output = document.getElementById("output");
    const previewURL = URL.createObjectURL(blob);
    const container = document.createElement("div");
    container.className = "compressed-container";
    container.innerHTML = `
      <img src="${previewURL}" class="compressed-thumb" style="max-width: 160px; margin: 8px;" />
      <small>${file.name} — ${(file.size / 1024).toFixed(1)} KB → ${(blob.size / 1024).toFixed(1)} KB</small>
    `;
    output.style.textAlign='center'
    output.appendChild(container);
    return blob;
  } catch (error) {
    console.error("Error compressing file:", file.name, error);
    showToast(`Error compressing ${file.name}`, "error");
    return null;
  }
}

  // Main compress function (sabse zaroori badlav yahan hai)
window.compressImages = async function () {
  const imageInput = document.getElementById("imageInput");
  const qualitySlider = document.getElementById("quality");
  const output = document.getElementById("output");

  if (imageInput.files.length === 0) {
    return showToast("Please select one or more images.", "error");
  }

  showLoader();
  output.innerHTML = "";
  const quality = parseFloat(qualitySlider.value);
  const files = Array.from(imageInput.files);

  if (files.length === 1) {
    const compressedBlob = await compressSingleImage(files[0], quality);
    if (compressedBlob) {
      downloadBlob(compressedBlob, `${files[0].name.replace(/\.[^/.]+$/, "")}_compressed.jpg`);
    }
    hideLoader();
    return;
  }

  // Promise.all wala logic
  const compressionPromises = files.map(file => compressSingleImage(file, quality));
  const compressedBlobs = await Promise.all(compressionPromises);

  const zip = new JSZip();
  files.forEach((file, index) => {
    const blob = compressedBlobs[index];
    if (blob) {
      const baseName = file.name.replace(/\.[^/.]+$/, "");
      zip.file(`${baseName}_compressed.jpg`, blob);
    }
  });

  const zipContent = await zip.generateAsync({ type: "blob" });
  downloadBlob(zipContent, "compressed_images.zip");
  hideLoader();
};