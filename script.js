// ---------- getting all the elements we need ----------

// tab buttons and sections
const scanTabBtn = document.getElementById("scanTabBtn");
const createTabBtn = document.getElementById("createTabBtn");
const scanSection = document.getElementById("scanSection");
const createSection = document.getElementById("createSection");

// scan section elements
const startScanBtn = document.getElementById("startScanBtn");
const stopScanBtn = document.getElementById("stopScanBtn");
const scanResultBox = document.getElementById("scanResultBox");
const scanResultText = document.getElementById("scanResultText");

// create section elements
const qrTextInput = document.getElementById("qrTextInput");
const generateBtn = document.getElementById("generateBtn");
const qrcodeBox = document.getElementById("qrcodeBox");
const downloadBtn = document.getElementById("downloadBtn");

// this will hold our camera scanner once it starts
let html5QrCode = null;


// ---------- switching between the two tabs ----------

scanTabBtn.addEventListener("click", function () {
  // show the scan section, hide the create section
  scanSection.classList.remove("hidden");
  createSection.classList.add("hidden");

  scanTabBtn.classList.add("active");
  createTabBtn.classList.remove("active");
});

createTabBtn.addEventListener("click", function () {
  // show the create section, hide the scan section
  createSection.classList.remove("hidden");
  scanSection.classList.add("hidden");

  createTabBtn.classList.add("active");
  scanTabBtn.classList.remove("active");

  // if the camera is still running, stop it when we leave the scan tab
  if (html5QrCode) {
    stopScanning();
  }
});


// ---------- scanning a qr code with the camera ----------

startScanBtn.addEventListener("click", function () {
  // create a scanner that uses the "reader" div on the page
  html5QrCode = new Html5Qrcode("reader");

  // this function runs automatically when a qr code is found
  function onScanSuccess(decodedText) {
    scanResultText.textContent = decodedText;
    scanResultBox.classList.remove("hidden");

    // stop the camera once we find something, no need to keep scanning
    stopScanning();
  }

  // start the back camera ("environment") with a simple square scan box
  html5QrCode.start(
    { facingMode: "environment" },
    { fps: 10, qrbox: 220 },
    onScanSuccess
  ).then(function () {
    // camera started fine, so swap the button visibility
    startScanBtn.classList.add("hidden");
    stopScanBtn.classList.remove("hidden");
  }).catch(function (error) {
    alert("Could not start the camera. Please allow camera access and try again.");
    console.log(error);
  });
});

stopScanBtn.addEventListener("click", stopScanning);

// stops the camera and resets the buttons
function stopScanning() {
  if (html5QrCode) {
    html5QrCode.stop().then(function () {
      html5QrCode.clear();
      html5QrCode = null;

      startScanBtn.classList.remove("hidden");
      stopScanBtn.classList.add("hidden");
    }).catch(function (error) {
      console.log(error);
    });
  }
}


// ---------- creating a new qr code ----------

generateBtn.addEventListener("click", function () {
  const text = qrTextInput.value.trim();

  // don't generate an empty qr code
  if (text === "") {
    alert("Please type something first.");
    return;
  }

  // clear out any qr code that was made before
  qrcodeBox.innerHTML = "";

  // make the new qr code inside the qrcodeBox div
  new QRCode(qrcodeBox, {
    text: text,
    width: 200,
    height: 200
  });

  // show the download button now that we have a qr code
  downloadBtn.classList.remove("hidden");
});

// downloading the generated qr code as an image
downloadBtn.addEventListener("click", function () {
  // the qrcode library draws either a <canvas> or an <img>, so we check both
  const canvas = qrcodeBox.querySelector("canvas");
  const img = qrcodeBox.querySelector("img");

  const link = document.createElement("a");
  link.download = "qrcode.png";

  if (canvas) {
    link.href = canvas.toDataURL("image/png");
  } else if (img) {
    link.href = img.src;
  } else {
    return;
  }

  link.click();
});