/**
 * SMART GN AI 2.0 - MULTILINGUAL VOICE ASSISTANT
 * Integrates Web Speech Recognition & Synthesis APIs for hands-free admin operations.
 */

const VoiceAssistantModule = {
    recognition: null,
    statusEl: null,
    inputEl: null,
    micBtn: null,
    isListening: false,

    init() {
        this.statusEl = document.getElementById("voice-status");
        this.inputEl = document.getElementById("voice-text-input");
        this.micBtn = document.getElementById("voice-mic-btn");

        if (this.micBtn) {
            this.micBtn.addEventListener("click", () => this.toggleListening());
        }
        if (this.inputEl) {
            this.inputEl.addEventListener("keydown", (e) => {
                if (e.key === "Enter") {
                    this.processCommand(this.inputEl.value);
                    this.inputEl.value = "";
                }
            });
        }

        this.setupSpeechRecognition();
    },

    setupSpeechRecognition() {
        const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRec) {
            console.log("Speech recognition not supported in this browser. Fallback input active.");
            return;
        }

        this.recognition = new SpeechRec();
        this.recognition.continuous = false;
        this.recognition.interimResults = false;
        this.recognition.lang = "en-US"; // default, can process commands

        this.recognition.onstart = () => {
            this.isListening = true;
            this.statusEl.querySelector(".pulse-dot").classList.add("listening");
            this.statusEl.querySelector(".status-txt").innerText = "AI Assistant Listening...";
            this.micBtn.classList.add("active");
        };

        this.recognition.onend = () => {
            this.isListening = false;
            this.statusEl.querySelector(".pulse-dot").classList.remove("listening");
            this.statusEl.querySelector(".status-txt").innerText = "AI Assistant Idle";
            this.micBtn.classList.remove("active");
        };

        this.recognition.onresult = (event) => {
            const resultText = event.results[0][0].transcript;
            this.inputEl.value = resultText;
            this.processCommand(resultText);
        };

        this.recognition.onerror = (err) => {
            console.error("Speech Recognition Error: ", err);
            this.statusEl.querySelector(".status-txt").innerText = "Error listening";
        };
    },

    toggleListening() {
        if (!this.recognition) {
            alert("Speech recognition is not fully supported in this browser. Please type commands in the text bar and hit Enter!");
            return;
        }

        if (this.isListening) {
            this.recognition.stop();
        } else {
            this.recognition.start();
        }
    },

    processCommand(text) {
        if (!text || text.trim() === "") return;
        
        const cleanText = text.toLowerCase().trim();
        appendNationalAlert("INFO", `VOICE AGENT: Parsing operator query: "${text}"`);
        
        let reply = "I'm sorry, I couldn't understand that command. Please try typing 'Find citizen by NIC 199512345678V' or 'Show welfare beneficiaries'.";

        if (cleanText.includes("find citizen") || cleanText.includes("nic")) {
            // Find citizen by NIC
            const matches = cleanText.match(/\d+[vx]?/g);
            if (matches && matches.length > 0) {
                const searchNic = matches[0];
                const citizenIndex = appState.citizens.findIndex(c => c.nic.toLowerCase().includes(searchNic) || searchNic.includes(c.nic.toLowerCase()));
                if (citizenIndex !== -1) {
                    appState.activeCitizenIndex = citizenIndex;
                    // Trigger tab switch
                    triggerTabChange("digital-id");
                    // Update selectors
                    if (typeof syncCitizenWalletSelector === "function") syncCitizenWalletSelector();
                    
                    const citizen = appState.citizens[citizenIndex];
                    reply = `Found citizen profile for ${citizen.name}. Showing National Digital ID Card.`;
                } else {
                    reply = `Citizen with NIC number ${searchNic} was not found in the division database.`;
                }
            } else {
                reply = "Please specify a National Identity Card NIC number to search.";
            }
        } else if (cleanText.includes("welfare") || cleanText.includes("aswesuma") || cleanText.includes("beneficiar")) {
            triggerTabChange("welfare");
            reply = "Displaying the Aswesuma welfare intelligence dashboard and fraud risk logs.";
        } else if (cleanText.includes("disaster") || cleanText.includes("flood") || cleanText.includes("landslide") || cleanText.includes("hazard")) {
            triggerTabChange("disaster");
            reply = "Showing current hazard warnings, shelter occupancy and active evacuation maps.";
        } else if (cleanText.includes("drone") || cleanText.includes("aerial") || cleanText.includes("survey")) {
            triggerTabChange("drones");
            reply = "Displaying drone survey maps. Hovering autonomous quadrotor coordinates.";
        } else if (cleanText.includes("land") || cleanText.includes("deed") || cleanText.includes("registry") || cleanText.includes("gis")) {
            triggerTabChange("land");
            reply = "Showing cadastral GIS land registry mapping boundaries.";
        } else if (cleanText.includes("certificate") || cleanText.includes("create") || cleanText.includes("approval")) {
            triggerTabChange("approvals");
            reply = "Opening digital approvals workflow. Grama Niladhari signature queue displayed.";
        } else if (cleanText.includes("scan") || cleanText.includes("ocr") || cleanText.includes("document")) {
            triggerTabChange("ocr");
            reply = "Opening smart document OCR reader. Laser alignment ready.";
        } else if (cleanText.includes("twin") || cleanText.includes("model") || cleanText.includes("village")) {
            triggerTabChange("digital-twin");
            reply = "Displaying the 3D Village Digital Twin modeling canvas.";
        } else if (cleanText.includes("emergency warning") || cleanText.includes("evacuate")) {
            // Trigger emergency broadcast automatically
            triggerEmergencyAlert("CRITICAL evacuation warning broadcasted via AI Voice Agent.");
            reply = "Evacuation alarm triggered. Broad-scale critical push notifications sent to all citizen app instances.";
        }

        // Speak back
        this.speakText(reply);
        appendNationalAlert("SUCCESS", `VOICE AGENT: ${reply}`);
    },

    speakText(text) {
        if (!window.speechSynthesis) return;

        // Cancel any pending speak actions
        window.speechSynthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 1.0;
        utterance.pitch = 1.05;
        
        // Select a pleasant voice (if English available)
        const voices = window.speechSynthesis.getVoices();
        const preferredVoice = voices.find(v => v.lang.includes("en-US") && v.name.includes("Google")) || voices.find(v => v.lang.includes("en"));
        if (preferredVoice) {
            utterance.voice = preferredVoice;
        }

        window.speechSynthesis.speak(utterance);
    }
};
