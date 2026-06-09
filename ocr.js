/**
 * SMART GN AI 2.0 - SMART DOCUMENT AI & OCR SCANNER
 * Animates OCR scans and parses Sri Lankan National Identity Cards (NIC).
 */

const OCRModule = {
    selectDoc: null,
    runBtn: null,
    populateBtn: null,
    dragDropZone: null,
    scanScreen: null,
    scanningImg: null,
    fraudBanner: null,

    // Extracted field elements
    fieldNic: null,
    fieldName: null,
    fieldDob: null,
    fieldGender: null,
    fieldAddress: null,

    // Temp storage for extracted citizen
    extractedData: null,

    init() {
        this.selectDoc = document.getElementById("ocr-select-doc");
        this.runBtn = document.getElementById("btn-run-ocr");
        this.populateBtn = document.getElementById("btn-ocr-populate");
        this.dragDropZone = document.getElementById("ocr-drag-drop-zone");
        this.scanScreen = document.getElementById("ocr-scan-screen");
        this.scanningImg = document.getElementById("ocr-scanning-img");
        this.fraudBanner = document.getElementById("ocr-fraud-banner");

        this.fieldNic = document.getElementById("ocr-field-nic");
        this.fieldName = document.getElementById("ocr-field-name");
        this.fieldDob = document.getElementById("ocr-field-dob");
        this.fieldGender = document.getElementById("ocr-field-gender");
        this.fieldAddress = document.getElementById("ocr-field-address");

        if (this.runBtn) {
            this.runBtn.addEventListener("click", () => this.executeOCR());
        }
        if (this.populateBtn) {
            this.populateBtn.addEventListener("click", () => this.populateCitizenProfile());
        }
    },

    executeOCR() {
        const docVal = this.selectDoc.value;

        // Reset inputs and overlays
        this.resetFields();
        this.fraudBanner.classList.add("hidden");
        this.populateBtn.classList.add("hidden");
        this.dragDropZone.classList.add("hidden");
        this.scanScreen.classList.remove("hidden");

        // Map mockup image URLs
        if (docVal === "nic-aruni") {
            this.scanningImg.src = "https://images.unsplash.com/photo-1554774853-719586f82d77?w=300&auto=format&fit=crop"; // clean document icon/image
        } else if (docVal === "nic-kamal") {
            this.scanningImg.src = "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=300&auto=format&fit=crop";
        } else {
            this.scanningImg.src = "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=300&auto=format&fit=crop"; // red document warning context
        }

        appendNationalAlert("INFO", "OCR-ENGINE: Initiating spectral neural OCR analysis on raw image...");

        // Simulate laser movement and scanning loader (3 seconds)
        setTimeout(() => {
            this.scanScreen.classList.add("hidden");
            this.dragDropZone.classList.remove("hidden");

            if (docVal === "nic-aruni") {
                this.extractedData = {
                    nic: "199512345678",
                    name: "Aruni Perera",
                    dob: "1995-04-12",
                    gender: "Female",
                    address: "45, Galle Road, Colombo 03"
                };
                this.fillForm();
                this.populateBtn.classList.remove("hidden");
                this.populateBtn.disabled = false;
                appendNationalAlert("SUCCESS", "OCR-ENGINE: Character mapping successful. Confidence index: 98.7%.");
            } else if (docVal === "nic-kamal") {
                this.extractedData = {
                    nic: "198087654321",
                    name: "Kamal Fernando",
                    dob: "1980-09-22",
                    gender: "Male",
                    address: "12/A, Lotus Lane, Colombo Fort"
                };
                this.fillForm();
                this.populateBtn.classList.remove("hidden");
                this.populateBtn.disabled = false;
                appendNationalAlert("SUCCESS", "OCR-ENGINE: Character mapping successful. Confidence index: 96.2%.");
            } else {
                // Fake Identity NIC
                this.extractedData = {
                    nic: "199049283749",
                    name: "MOCK FRAUD PROFILE",
                    dob: "1990-01-01",
                    gender: "Unknown",
                    address: "Suspicious Location, Colombo"
                };
                this.fillForm();
                this.fraudBanner.classList.remove("hidden");
                appendNationalAlert("DANGER", "OCR-ENGINE: Security warning! Holographic signature checksum mismatch. Form rejected.");
            }
        }, 3000);
    },

    fillForm() {
        this.fieldNic.value = this.extractedData.nic;
        this.fieldName.value = this.extractedData.name;
        this.fieldDob.value = this.extractedData.dob;
        this.fieldGender.value = this.extractedData.gender;
        this.fieldAddress.value = this.extractedData.address;
    },

    resetFields() {
        this.fieldNic.value = "";
        this.fieldName.value = "";
        this.fieldDob.value = "";
        this.fieldGender.value = "";
        this.fieldAddress.value = "";
        this.extractedData = null;
    },

    populateCitizenProfile() {
        if (!this.extractedData) return;

        // Check if citizen exists
        const exists = appState.citizens.some(c => c.nic === this.extractedData.nic);
        
        if (exists) {
            appendNationalAlert("WARNING", `REGISTRY: Citizen with NIC ${this.extractedData.nic} already exists in division database.`);
        } else {
            // Add a new citizen entry into state
            appState.citizens.push({
                nic: this.extractedData.nic,
                name: this.extractedData.name,
                dob: this.extractedData.dob,
                age: 30, // calculated mock
                gender: this.extractedData.gender,
                address: this.extractedData.address,
                income: 40000,
                povertyScore: 50,
                welfareEligibility: "Audited",
                fraudRisk: "Low",
                fraudReasons: [],
                seniorCitizen: false,
                missingStatus: false,
                avatarSeed: "female_avatar1",
                photoUrl: "",
                certificates: {
                    residence: { status: "Pending", certId: "", hash: "" },
                    income: { status: "None", certId: "", hash: "" },
                    character: { status: "None", certId: "", hash: "" }
                },
                landParcel: null
            });

            // Refresh dashboards
            if (typeof renderWelfareIntelTable === "function") renderWelfareIntelTable();
            if (typeof renderCitizenWalletSelector === "function") renderCitizenWalletSelector();

            appendNationalAlert("SUCCESS", `REGISTRY: Successfully synchronized OCR file into database for citizen: ${this.extractedData.name}.`);
            
            // Mine this transaction onto the blockchain simulated ledger!
            if (typeof BlockchainModule.mineBlock === "function") {
                BlockchainModule.mineBlock(`Registered OCR ID for ${this.extractedData.name}`);
            }
        }

        this.resetFields();
        this.populateBtn.classList.add("hidden");
    }
};
