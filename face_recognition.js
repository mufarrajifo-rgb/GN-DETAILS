/**
 * SMART GN AI 2.0 - FACE RECOGNITION & BIOMETRICS SIMULATOR
 * Coordinates actual webcam feed or fallback animation and computes similarity index.
 */

const FaceRecognitionModule = {
    stream: null,
    videoEl: null,
    canvasEl: null,
    placeholderEl: null,
    laserEl: null,
    boxEl: null,
    startBtn: null,
    scanBtn: null,
    uploadBtn: null,
    uploadInput: null,
    removeBtn: null,
    previewEl: null,

    init() {
        this.videoEl = document.getElementById("webcam-feed");
        this.canvasEl = document.getElementById("captured-face-canvas");
        this.placeholderEl = document.getElementById("feed-placeholder-avatar");
        this.laserEl = document.getElementById("face-laser");
        this.boxEl = document.getElementById("face-box");
        this.startBtn = document.getElementById("btn-start-camera");
        this.scanBtn = document.getElementById("btn-scan-face");
        this.uploadBtn = document.getElementById("btn-upload-photo");
        this.uploadInput = document.getElementById("face-upload-input");
        this.removeBtn = document.getElementById("btn-remove-photo");
        this.previewEl = document.getElementById("uploaded-face-preview");

        if (this.startBtn) {
            this.startBtn.addEventListener("click", () => this.startCamera());
        }
        if (this.scanBtn) {
            this.scanBtn.addEventListener("click", () => this.scanFace());
        }
        if (this.uploadBtn && this.uploadInput) {
            this.uploadBtn.addEventListener("click", () => this.uploadInput.click());
            this.uploadInput.addEventListener("change", (e) => this.handlePhotoUpload(e));
        }
        if (this.removeBtn) {
            this.removeBtn.addEventListener("click", () => this.removePhoto());
        }
    },

    async startCamera() {
        this.removePhoto(); // Clear uploaded image if any
        try {
            // Attempt actual camera permission
            this.stream = await navigator.mediaDevices.getUserMedia({ video: { width: 340, height: 260 } });
            this.videoEl.srcObject = this.stream;
            this.videoEl.classList.remove("hidden");
            this.placeholderEl.classList.add("hidden");
            this.scanBtn.disabled = false;
            
            // Log to console
            appendNationalAlert("INFO", "BIOMETRICS: Live camera stream initiated by operator.");
        } catch (err) {
            console.warn("Webcam access denied or unavailable, switching to simulator.", err);
            // Fallback simulation: Show scanning animation directly on placeholder
            this.placeholderEl.classList.remove("hidden");
            this.placeholderEl.querySelector(".placeholder-text").innerText = "Webcam simulated (active)";
            this.placeholderEl.querySelector(".avatar-vector").style.animation = "pulse 1.5s infinite alternate";
            this.scanBtn.disabled = false;
            appendNationalAlert("WARNING", "BIOMETRICS: Camera blocked/unavailable. Fallback simulation active.");
        }
    },

    handlePhotoUpload(e) {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            // Stop webcam if active
            this.stopCamera();

            this.previewEl.src = event.target.result;
            this.previewEl.classList.remove("hidden");
            this.placeholderEl.classList.add("hidden");
            this.videoEl.classList.add("hidden");
            
            if (this.removeBtn) {
                this.removeBtn.classList.remove("hidden");
            }
            this.scanBtn.disabled = false;
            
            appendNationalAlert("SUCCESS", `BIOMETRICS: Custom verification photo [${file.name}] loaded successfully.`);
        };
        reader.readAsDataURL(file);
    },

    stopCamera() {
        if (this.stream) {
            this.stream.getTracks().forEach(track => track.stop());
            this.stream = null;
            this.videoEl.srcObject = null;
        }
    },

    removePhoto() {
        this.uploadInput.value = "";
        this.previewEl.src = "";
        this.previewEl.classList.add("hidden");
        this.placeholderEl.classList.remove("hidden");
        
        if (this.removeBtn) {
            this.removeBtn.classList.add("hidden");
        }

        // Disable scan button if stream is not active
        if (!this.stream) {
            this.scanBtn.disabled = true;
        }

        appendNationalAlert("INFO", "BIOMETRICS: Custom verification photo removed.");
    },

    scanFace() {
        // Show scanning overlays
        this.laserEl.style.display = "block";
        this.boxEl.style.display = "block";
        this.boxEl.style.left = "120px";
        this.boxEl.style.top = "80px";
        this.boxEl.style.width = "100px";
        this.boxEl.style.height = "100px";

        appendNationalAlert("INFO", "BIOMETRICS: Running zero-shot liveness match...");

        // After 2.5 seconds, perform match comparison
        setTimeout(() => {
            this.laserEl.style.display = "none";
            this.boxEl.style.display = "none";

            // Draw current face context
            const ctx = this.canvasEl.getContext("2d");
            this.canvasEl.classList.remove("hidden");
            document.getElementById("live-photo-placeholder").classList.add("hidden");

            // If custom uploaded photo is active, draw it. Else if actual camera is running, capture video frame. Else, draw mock face points.
            if (!this.previewEl.classList.contains("hidden")) {
                ctx.drawImage(this.previewEl, 0, 0, this.canvasEl.width, this.canvasEl.height);
            } else if (this.stream) {
                ctx.drawImage(this.videoEl, 0, 0, this.canvasEl.width, this.canvasEl.height);
            } else {
                // Draw mock facial landmarks on canvas
                ctx.fillStyle = "#020617";
                ctx.fillRect(0, 0, this.canvasEl.width, this.canvasEl.height);
                ctx.strokeStyle = "#00f2fe";
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.arc(this.canvasEl.width / 2, this.canvasEl.height / 2 - 10, 30, 0, Math.PI * 2);
                ctx.stroke();
                // Draw nodes
                ctx.fillStyle = "#ff007f";
                ctx.fillRect(this.canvasEl.width / 2 - 10, this.canvasEl.height / 2 - 15, 4, 4);
                ctx.fillRect(this.canvasEl.width / 2 + 10, this.canvasEl.height / 2 - 15, 4, 4);
                ctx.beginPath();
                ctx.arc(this.canvasEl.width / 2, this.canvasEl.height / 2 + 10, 8, 0, Math.PI);
                ctx.stroke();
            }

            // Get selected citizen details
            const citizen = appState.citizens[appState.activeCitizenIndex];
            
            // Set Database photo display
            const dbPhoto = document.getElementById("match-db-photo");
            const dbPlaceholder = document.getElementById("db-photo-placeholder");
            
            dbPhoto.classList.remove("hidden");
            dbPhoto.src = citizen.photoUrl || "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop";
            dbPlaceholder.classList.add("hidden");

            // Evaluate biometrics based on selected citizen parameters
            this.evaluateMatchResult(citizen);

        }, 2500);
    },

    evaluateMatchResult(citizen) {
        const percentEl = document.getElementById("match-percent");
        const textEl = document.getElementById("match-text");
        const checkFake = document.getElementById("check-fake-id");
        const checkFraud = document.getElementById("check-welfare-fraud");
        const checkSenior = document.getElementById("check-senior-verify");
        const checkMissing = document.getElementById("check-missing-person");

        let percent = 98.4;
        let liveness = "Pass";
        let fraudVal = "No Anomaly";
        let seniorVal = citizen.seniorCitizen ? "Verified (Senior Citizen)" : "No (Adult)";
        let missingVal = "No Match";

        // Reset check item classes
        [checkFake, checkFraud, checkSenior, checkMissing].forEach(el => {
            el.className = "check-item";
            el.querySelector(".val").style.color = "";
        });

        if (citizen.nic === "198087654321") { // Kamal Fernando
            percent = 45.2;
            liveness = "Pass";
            fraudVal = "FLAGGED - Duplicate biometric file found in Divisional Secretariat Kelaniya!";
            checkFraud.classList.add("failed");
            checkFraud.querySelector(".val").style.color = "var(--rose)";
            checkFake.classList.add("success");
            checkSenior.classList.add("success");
            checkMissing.classList.add("success");

            textEl.innerHTML = `Biometrics Mismatch! High fraud risk detected for <strong>${citizen.name}</strong>.`;
            percentEl.style.color = "var(--rose)";
            appendNationalAlert("DANGER", `BIOMETRICS: Duplicate citizen biometric audit flagged for NIC ${citizen.nic}.`);
        } else {
            // Success Verification
            percent = (95 + Math.random() * 4).toFixed(1);
            checkFake.classList.add("success");
            checkFraud.classList.add("success");
            
            if (citizen.seniorCitizen) {
                checkSenior.classList.add("success");
                checkSenior.querySelector(".val").style.color = "var(--emerald)";
                appendNationalAlert("SUCCESS", `BIOMETRICS: Senior Citizen Verification Successful for ${citizen.name}.`);
            } else {
                checkSenior.classList.add("success");
            }
            checkMissing.classList.add("success");

            textEl.innerHTML = `Biometrics Verified for <strong>${citizen.name}</strong>. Accuracy matching database: ${percent}%.`;
            percentEl.style.color = "var(--emerald)";
            appendNationalAlert("SUCCESS", `BIOMETRICS: Biometric profile verified for NIC ${citizen.nic}.`);
        }

        percentEl.innerText = `${percent}%`;
        checkFake.querySelector(".val").innerText = liveness;
        checkFraud.querySelector(".val").innerText = fraudVal;
        checkSenior.querySelector(".val").innerText = seniorVal;
        checkMissing.querySelector(".val").innerText = missingVal;
    }
};
