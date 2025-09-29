// Input selector
const exifInput = document.getElementById("exifInput");
const preview = document.getElementById("exifPreview");
const exifOutput = document.getElementById("exifOutput");
const dowloadBtn = document.getElementById("downloadExifFree");

// Preview handler
exifInput.addEventListener("change", () => {
  if (exifInput.files && exifInput.files[0]) {
    const reader = new FileReader();
    reader.onload = function(e) {
      const preview = document.getElementById("exifPreview");
      preview.src = e.target.result;
      document.querySelector("#exif .upload-box").classList.add("preview-active");
    };
    reader.readAsDataURL(exifInput.files[0]);
  } else {
    document.querySelector("#exif .upload-box").classList.remove("preview-active");
    preview.src="";
    exifOutput.innerHTML="";
    dowloadBtn.style.display="none";
  }
});

// Function to read EXIF Data
function viewExif() {
  const file = exifInput.files[0];
  if (!file) {
    showToast("Please upload an image first!","error");
    return;
  }

  exifOutput.innerHTML= "<h3>EXIF Data:</h3>";
  try{
    EXIF.getData(file,function(){
      let allMetaData = EXIF.getAllTags(this);
      if(Object.keys(allMetaData).length===0){
        showMessage("No EXIF Data found in this image.","warning");
        return;
      }
      let container = document.createElement("div");
      container.classList.add("exif-grid");
      for(let tag in allMetaData){
        const item=document.createElement("div");
        item.classList.add("exif-item");
        const key= document.createElement("div");
        key.classList.add("exif-key");
        key.textContent= tag;
        const value= document.createElement("div");
        value.classList.add("exif-value");
        value.textContent=allMetaData[tag];

        item.appendChild(key);
        item.appendChild(value);
        container.appendChild(item);
      }
      exifOutput.appendChild(container);
    })
  }catch(err){
    showMessage("Error reading EXIF data.","error");
    console.error(err);
  }
}

// Function to remove EXIF and download clean image
function removeExif() {
  const file = exifInput.files[0];
  if (!file) {
    alert("Please upload an image first!");
    return;
  }

  const reader = new FileReader();
  reader.onload = function(e) {
    const img = new Image();
    img.onload = function() {
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0);

      canvas.toBlob(
        (blob) => {
          const url = URL.createObjectURL(blob);
          document.getElementById("exifPreview").src=url;
          const output=document.getElementById("exifOutput");
          output.innerHTML=`
          <p style="color:green; font-weight:bold;">EXIF Data removed successfully!</p>
          <button id="dowloadExifFree" style="
          padding:10px 15px;
          margin-top:10px;
          background:#4CAF50;
          color:white;
          border:none;
          border-radius:5px;
          cursor:pointer;
          font-size:14px;
          ">Download EXIF-Free Image</button>
          `;
          const dowloadBtn=document.getElementById("dowloadExifFree");
          dowloadBtn.onclick = () =>{
            const a= document.createElement("a");
            a.href=url;
            a.download="exif-free.jpg";
            a.click();
          };
        },
        "image/jpeg",
        0.9
      );
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

window.viewExif=viewExif;
window.removeExif=removeExif;