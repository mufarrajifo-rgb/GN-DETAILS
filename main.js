/**
 * SMART GN AI 2.0 - CORE CONTROLLER & WIRES
 * Initializes dashboard charts, binds sidebar navigation, renders approval workflows,
 * maps cadastral GIS regions, and handles real-time synchronization with the citizen mobile app.
 */

// Helper logger functions accessible globally
function appendNationalAlert(type, message) {
    const logContainer = document.getElementById("national-alerts-log");
    if (!logContainer) return;

    const now = new Date();
    const timeStr = `[${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}]`;
    
    const log = document.createElement("div");
    log.className = `log-entry ${type.toLowerCase()}`;
    log.innerHTML = `<span class="log-time">${timeStr}</span> <strong>${type}:</strong> ${message}`;
    
    logContainer.prepend(log);
    
    // Cap at 20 logs
    while (logContainer.children.length > 20) {
        logContainer.removeChild(logContainer.lastChild);
    }
}

function triggerEmergencyAlert(message) {
    // Sound visual alarm on main bar
    const bar = document.querySelector(".top-bar");
    bar.style.borderColor = "var(--rose)";
    
    setTimeout(() => {
        bar.style.borderColor = "";
    }, 4000);

    // Update phone super app warning card
    const banner = document.getElementById("phone-emergency-banner");
    const msgEl = document.getElementById("phone-emergency-msg");
    if (banner && msgEl) {
        banner.classList.remove("hidden");
        msgEl.innerText = message;
    }

    appendNationalAlert("DANGER", `DISASTER BROADCAST: ${message}`);
}

function triggerTabChange(tabId) {
    // Deactivate all
    document.querySelectorAll(".nav-item").forEach(item => item.classList.remove("active"));
    document.querySelectorAll(".tab-panel").forEach(panel => panel.classList.remove("active"));

    // Activate selected
    const navItem = document.querySelector(`[data-tab="${tabId}"]`);
    const panelItem = document.getElementById(`panel-${tabId}`);
    if (navItem) navItem.classList.add("active");
    if (panelItem) panelItem.classList.add("active");

    appState.activeTab = tabId;

    // Trigger specific canvas redraws
    if (tabId === "land") {
        renderLandGISMap();
    } else if (tabId === "drones") {
        DroneModule.drawDroneGrid();
    }
}

// Global hook for Voice Assistant navigation
window.triggerTabChange = triggerTabChange;
window.triggerEmergencyAlert = triggerEmergencyAlert;
window.appendNationalAlert = appendNationalAlert;

document.addEventListener("DOMContentLoaded", () => {
    // Initialize tabs
    document.querySelectorAll(".nav-item").forEach(item => {
        item.addEventListener("click", (e) => {
            e.preventDefault();
            const tabId = item.getAttribute("data-tab");
            triggerTabChange(tabId);
        });
    });

    // Time ticker
    setInterval(() => {
        const timeDisplay = document.getElementById("current-time-display");
        const phoneTimeDisplay = document.getElementById("phone-time-display");
        const now = new Date();
        const str = now.toLocaleTimeString();
        if (timeDisplay) timeDisplay.innerText = str;
        if (phoneTimeDisplay) {
            const minutes = String(now.getMinutes()).padStart(2, '0');
            const hours = String(now.getHours() % 12 || 12).padStart(2, '0');
            const ampm = now.getHours() >= 12 ? 'PM' : 'AM';
            phoneTimeDisplay.innerText = `${hours}:${minutes} ${ampm}`;
        }
    }, 1000);

    // Sidebar Collapser
    document.getElementById("btn-toggle-app").addEventListener("click", () => {
        const panel = document.getElementById("citizen-app-panel");
        panel.classList.toggle("collapsed");
    });

    // Initialize all modules
    FaceRecognitionModule.init();
    BlockchainModule.init();
    DigitalTwinModule.init();
    DroneModule.init();
    OCRModule.init();
    VoiceAssistantModule.init();

    // Initialize state metrics
    document.getElementById("count-citizens").innerText = appState.citizens.length.toLocaleString();
    renderWelfareIntelTable();
    renderCitizenWalletSelector();
    renderApprovalsQueue();
    syncCitizenMobileApp();

    // Build Charts
    initCharts();

    // Build Heatmap
    initHeatmapGrid();

    // Active division changer
    document.getElementById("division-select").addEventListener("change", (e) => {
        appState.selectedDivision = e.target.value;
        appendNationalAlert("INFO", `DIVISION: Switched active operator division control context to: ${e.target.options[e.target.selectedIndex].text}`);
    });

    // Sector buttons triggers
    document.getElementById("btn-health-sync").addEventListener("click", () => {
        appendNationalAlert("SUCCESS", "HEALTH-PORTAL: Telehealth patient biosynchronization completed. 0 high criticalities reported.");
    });
    
    document.getElementById("btn-run-pest-scan").addEventListener("click", () => {
        const select = document.getElementById("leaf-scan-select");
        const resultPanel = document.getElementById("pest-scan-result-panel");
        const pestName = document.getElementById("pest-name");
        const pestDesc = document.getElementById("pest-desc");

        resultPanel.classList.remove("hidden");
        
        if (select.value === "diseased-paddy") {
            pestName.innerText = "BROWN PLANTHOPPER PEST IDENTIFIED (CRITICAL)";
            pestName.className = "pest-status red";
            pestDesc.innerText = "Spreading rate high. Immediate chemical containment: apply Neem oil extract or standard organic Azadirachtin pesticide. Crop yield impact: -35% risk.";
            appendNationalAlert("DANGER", "AGRICULTURE: Brown Planthopper outbreak scanned. Pesticide intervention instructions dispatched.");
        } else {
            pestName.innerText = "HEALTHY PADDY LEAF CERTIFIED";
            pestName.className = "pest-status green";
            pestDesc.innerText = "No fungal or planthopper pests identified. Chlorophyll values: 78% (Excellent). Season forecast: standard growth pattern.";
            appendNationalAlert("SUCCESS", "AGRICULTURE: Paddy crop Leaf diagnostic check passed.");
        }
    });

    document.getElementById("btn-edu-risk").addEventListener("click", () => {
        appendNationalAlert("INFO", "EDUCATION: School records synced. 2 dropout threats identified. Counseling workflows initiated.");
    });

    // IoT streetlights toggle
    document.getElementById("btn-toggle-streetlights").addEventListener("click", () => {
        appState.iot.streetlights = appState.iot.streetlights === "ON" ? "OFF" : "ON";
        document.getElementById("iot-streetlights-val").innerText = appState.iot.streetlights;
        appendNationalAlert("INFO", `IoT SENSOR: Streetlights turned ${appState.iot.streetlights} nationwide.`);
    });

    // IoT random fluctuation
    setInterval(() => {
        appState.iot.waterFlow = Math.floor(20 + Math.random() * 5);
        appState.iot.aqi = Math.floor(38 + Math.random() * 6);
        
        document.getElementById("iot-water-val").innerText = `${appState.iot.waterFlow} L/min`;
        document.getElementById("iot-aqi-val").innerText = `${appState.iot.aqi} AQI`;
        
        // Update Chart values if charts initialized
        if (iotChart) {
            const now = new Date();
            const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
            iotChart.data.labels.push(timeStr);
            iotChart.data.datasets[0].data.push(appState.iot.aqi);
            iotChart.data.datasets[1].data.push(appState.iot.waterFlow);
            
            // Limit to 8 records
            if (iotChart.data.labels.length > 8) {
                iotChart.data.labels.shift();
                iotChart.data.datasets[0].data.shift();
                iotChart.data.datasets[1].data.shift();
            }
            iotChart.update();
        }
    }, 4000);

    // Broadcaster emergency dispatch
    document.getElementById("btn-broadcast-alert").addEventListener("click", () => {
        const severity = document.getElementById("alert-severity").value;
        const msg = document.getElementById("alert-message").value || "Caution required near low-lying river areas.";
        triggerEmergencyAlert(`[${severity.toUpperCase()}] ${msg}`);
        document.getElementById("alert-message").value = "";
    });

    // Citizen App buttons binding
    document.getElementById("phone-btn-view-id").addEventListener("click", () => {
        document.getElementById("phone-screen-home").classList.add("hidden");
        document.getElementById("phone-screen-id-details").classList.remove("hidden");
    });
    
    document.getElementById("phone-btn-back-home").addEventListener("click", () => {
        document.getElementById("phone-screen-home").classList.remove("hidden");
        document.getElementById("phone-screen-id-details").classList.add("hidden");
    });

    document.getElementById("phone-home-btn").addEventListener("click", () => {
        document.getElementById("phone-screen-home").classList.remove("hidden");
        document.getElementById("phone-screen-id-details").classList.add("hidden");
    });

    document.getElementById("phone-toggle-offline").addEventListener("click", (e) => {
        const checked = e.target.checked;
        document.getElementById("btn-offline-verify").className = checked ? "btn btn-primary" : "btn btn-secondary";
        appendNationalAlert("INFO", `SECURITY: Citizen offline verification toggle changed to: ${checked ? "ENABLED" : "DISABLED"}`);
    });

    document.getElementById("btn-offline-verify").addEventListener("click", () => {
        const toggle = document.getElementById("phone-toggle-offline");
        toggle.checked = !toggle.checked;
        document.getElementById("btn-offline-verify").className = toggle.checked ? "btn btn-primary" : "btn btn-secondary";
        appendNationalAlert("INFO", `SECURITY: Citizen offline verification toggle changed to: ${toggle.checked ? "ENABLED" : "DISABLED"}`);
    });

    document.getElementById("btn-sync-super-app").addEventListener("click", () => {
        syncCitizenMobileApp();
        appendNationalAlert("SUCCESS", "REGISTRY: Digital ID data pushed successfully to Citizen Super App container.");
    });

    document.getElementById("phone-btn-submit-complaint").addEventListener("click", () => {
        const subject = document.getElementById("phone-complaint-subject").value;
        const body = document.getElementById("phone-complaint-body").value;
        
        if (!subject || !body) return;

        // Push complaint to list
        appState.complaints.push({ id: `CMP-0${appState.complaints.length + 1}`, subject, body, status: "Pending review" });
        
        appendNationalAlert("WARNING", `GRIEVANCE: Citizen submitted new complaint: [${subject}] - "${body}"`);
        
        document.getElementById("phone-complaint-subject").value = "";
        document.getElementById("phone-complaint-body").value = "";
        alert("Grievance filed successfully with your Grama Niladhari Office.");
    });
});

// Welfare Table Renderer
function renderWelfareIntelTable() {
    const tbody = document.getElementById("welfare-records-tbody");
    if (!tbody) return;
    tbody.innerHTML = "";

    appState.citizens.forEach(citizen => {
        const tr = document.createElement("tr");
        
        let riskClass = "low";
        if (citizen.fraudRisk === "Medium") riskClass = "medium";
        if (citizen.fraudRisk === "High") riskClass = "high";
        if (citizen.fraudRisk === "Critical") riskClass = "critical";

        let eligibilityClass = "approved";
        if (citizen.welfareEligibility === "Audited") eligibilityClass = "audited";
        if (citizen.welfareEligibility === "Flagged") eligibilityClass = "flagged";

        tr.innerHTML = `
            <td><strong>${citizen.nic}</strong></td>
            <td>${citizen.name}</td>
            <td>LKR ${citizen.income.toLocaleString()}</td>
            <td>${citizen.povertyScore}%</td>
            <td><span class="welfare-status-tag ${eligibilityClass}">${citizen.welfareEligibility}</span></td>
            <td><span class="risk-tag ${riskClass}">${citizen.fraudRisk}</span></td>
            <td><button class="btn btn-secondary btn-sm" onclick="selectCitizenByNic('${citizen.nic}')">Select ID</button></td>
        `;
        tbody.appendChild(tr);
    });
}

// Select citizen global hook
function selectCitizenByNic(nic) {
    const index = appState.citizens.findIndex(c => c.nic === nic);
    if (index !== -1) {
        appState.activeCitizenIndex = index;
        triggerTabChange("digital-id");
        syncCitizenWalletSelector();
        syncCitizenMobileApp();
    }
}
window.selectCitizenByNic = selectCitizenByNic;

// Citizen Digital Wallet Selector Renders
function renderCitizenWalletSelector() {
    const container = document.getElementById("citizen-wallet-list");
    if (!container) return;
    container.innerHTML = "";

    appState.citizens.forEach((c, index) => {
        const item = document.createElement("div");
        item.className = `citizen-list-item ${index === appState.activeCitizenIndex ? "selected" : ""}`;
        item.dataset.index = index;
        item.innerHTML = `
            <div class="citizen-info">
                <h4>${c.name}</h4>
                <span>NIC: ${c.nic}</span>
            </div>
            <span class="status-pill green">Verified</span>
        `;

        item.addEventListener("click", () => {
            appState.activeCitizenIndex = index;
            syncCitizenWalletSelector();
            syncCitizenMobileApp();
        });

        container.appendChild(item);
    });
}

function syncCitizenWalletSelector() {
    // Select styling update
    const items = document.querySelectorAll(".citizen-list-item");
    items.forEach((item, idx) => {
        if (idx === appState.activeCitizenIndex) {
            item.classList.add("selected");
        } else {
            item.classList.remove("selected");
        }
    });

    const citizen = appState.citizens[appState.activeCitizenIndex];

    // Card UI Update
    document.getElementById("wallet-card-photo").src = citizen.photoUrl || "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop";
    document.getElementById("wallet-nic").innerText = citizen.nic;
    document.getElementById("wallet-name").innerText = citizen.name;
    document.getElementById("wallet-dob").innerText = `${citizen.dob} (${citizen.age} Yrs)`;
    document.getElementById("wallet-address").innerText = citizen.address;

    // QR generate (simulated SVG vector)
    const qrContainer = document.getElementById("wallet-qr");
    qrContainer.innerHTML = `
        <svg viewBox="0 0 100 100" style="width:100%; height:100%;">
            <rect width="100" height="100" fill="#fff"/>
            <rect x="10" y="10" width="20" height="20" fill="#000"/>
            <rect x="70" y="10" width="20" height="20" fill="#000"/>
            <rect x="10" y="70" width="20" height="20" fill="#000"/>
            <!-- random patterns -->
            <rect x="35" y="15" width="10" height="5" fill="#000"/>
            <rect x="40" y="30" width="20" height="20" fill="#000"/>
            <rect x="15" y="45" width="15" height="10" fill="#000"/>
            <rect x="65" y="45" width="25" height="15" fill="#000"/>
            <rect x="45" y="70" width="10" height="20" fill="#000"/>
            <rect x="75" y="75" width="10" height="10" fill="#000"/>
        </svg>
    `;

    // Attached Document Statuses
    updateDocBadge("badge-doc-residence", citizen.certificates.residence.status);
    updateDocBadge("badge-doc-birth", "Approved"); // mocked static
    updateDocBadge("badge-doc-marriage", citizen.age > 25 ? "Approved" : "None");
    updateDocBadge("badge-doc-land", citizen.landParcel ? "Approved" : "None");
}

function updateDocBadge(id, status) {
    const el = document.getElementById(id);
    if (!el) return;

    el.className = "doc-badge";
    if (status === "Approved" || status === "Completed") {
        el.className += " verified";
        el.querySelector(".icon").innerText = "✓";
    } else if (status === "Pending") {
        el.className += " pending";
        el.querySelector(".icon").innerText = "⌛";
    } else {
        el.className += " failed";
        el.querySelector(".icon").innerText = "✗";
    }
}

// Sync with Smartphone app screen
function syncCitizenMobileApp() {
    const citizen = appState.citizens[appState.activeCitizenIndex];

    // Phone wallet view update
    document.getElementById("phone-wallet-photo").src = citizen.photoUrl || "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop";
    document.getElementById("phone-wallet-nic").innerText = citizen.nic;
    document.getElementById("phone-wallet-name").innerText = citizen.name;

    const qrContainer = document.getElementById("phone-wallet-qr");
    qrContainer.innerHTML = `
        <svg viewBox="0 0 100 100" style="width:100%; height:100%;">
            <rect width="100" height="100" fill="#fff"/>
            <rect x="10" y="10" width="20" height="20" fill="#000"/>
            <rect x="70" y="10" width="20" height="20" fill="#000"/>
            <rect x="10" y="70" width="20" height="20" fill="#000"/>
            <rect x="35" y="15" width="10" height="5" fill="#000"/>
            <rect x="40" y="30" width="20" height="20" fill="#000"/>
            <rect x="65" y="45" width="25" height="15" fill="#000"/>
            <rect x="45" y="70" width="10" height="20" fill="#000"/>
        </svg>
    `;

    // Phone certs list update
    const phoneCerts = document.getElementById("phone-certs-list");
    if (phoneCerts) {
        phoneCerts.innerHTML = "";
        
        Object.keys(citizen.certificates).forEach(key => {
            const cert = citizen.certificates[key];
            if (cert.status === "None") return;

            const item = document.createElement("div");
            item.className = `phone-cert-item ${cert.status === 'Approved' ? 'verified' : 'pending'}`;
            item.innerHTML = `
                <span>${key.charAt(0).toUpperCase() + key.slice(1)} Certificate</span>
                <strong>${cert.status}</strong>
            `;
            phoneCerts.appendChild(item);
        });
    }
}

// Render approvals workflow items
function renderApprovalsQueue() {
    const queue = document.getElementById("approvals-queue-container");
    if (!queue) return;
    queue.innerHTML = "";

    appState.approvals.forEach(app => {
        const citizen = appState.citizens.find(c => c.nic === app.citizenNic) || { name: "Unknown" };
        
        const card = document.createElement("div");
        card.className = "approval-item";
        card.innerHTML = `
            <div class="approval-meta">
                <h4>${app.certType} - for ${citizen.name}</h4>
                <p>Status: <strong>${app.status}</strong> | NIC: ${app.citizenNic}</p>
                <p style="margin-top: 4px;">Description: <em>${app.details}</em></p>
                <div class="approval-steps">
                    <div class="step-node ${app.stages.GN === 'Completed' ? 'completed' : app.stages.GN === 'Active' ? 'active' : ''}">GN Officer ${app.stages.GN === 'Completed' ? '✓' : '●'}</div>
                    <div class="step-node ${app.stages.DS === 'Completed' ? 'completed' : app.stages.DS === 'Active' ? 'active' : ''}">DS Secretary ${app.stages.DS === 'Completed' ? '✓' : '●'}</div>
                    <div class="step-node ${app.stages.Ministry === 'Completed' ? 'completed' : app.stages.Ministry === 'Active' ? 'active' : ''}">Ministry Secretariat ${app.stages.Ministry === 'Completed' ? '✓' : '●'}</div>
                </div>
            </div>
            <div class="approval-actions">
                ${app.stages.GN === 'Active' ? `<button class="btn btn-primary btn-sm" onclick="signCertificate('${app.id}', 'GN')">GN Sign Off</button>` : ''}
                ${app.stages.DS === 'Active' ? `<button class="btn btn-primary btn-sm" onclick="signCertificate('${app.id}', 'DS')">DS Endorse</button>` : ''}
                ${app.stages.Ministry === 'Active' ? `<button class="btn btn-primary btn-sm" onclick="signCertificate('${app.id}', 'Ministry')">Ministry Approve</button>` : ''}
                <button class="btn btn-secondary btn-sm" onclick="rejectCertificate('${app.id}')">Reject</button>
            </div>
        `;
        queue.appendChild(card);
    });
}
window.renderApprovalsQueue = renderApprovalsQueue;

function signCertificate(appId, role) {
    const app = appState.approvals.find(a => a.id === appId);
    if (!app) return;

    if (role === "GN") {
        app.stages.GN = "Completed";
        app.stages.DS = "Active";
        app.status = "Pending DS Endorsement";
        appendNationalAlert("SUCCESS", `APPROVAL: Grama Niladhari signed off and forwarded ${app.certType} for NIC ${app.citizenNic}.`);
    } else if (role === "DS") {
        app.stages.DS = "Completed";
        app.stages.Ministry = "Active";
        app.status = "Pending Ministry Approval";
        appendNationalAlert("SUCCESS", `APPROVAL: Divisional Secretariat endorsed certificate ${app.certType} for NIC ${app.citizenNic}.`);
    } else if (role === "Ministry") {
        app.stages.Ministry = "Completed";
        app.status = "Fully Signed & Blockchain Anchored";
        
        // Update citizen's actual certificate state
        const citizen = appState.citizens.find(c => c.nic === app.citizenNic);
        if (citizen) {
            // Find matched certificate key
            const certKey = app.certType.toLowerCase().split(" ")[0];
            if (citizen.certificates[certKey]) {
                citizen.certificates[certKey].status = "Approved";
            }
        }

        appendNationalAlert("SUCCESS", `APPROVAL: Ministry signed off. Document fully finalized and anchors validated.`);
        
        // Mine to blockchain
        BlockchainModule.mineBlock(`Approved ${app.certType} for ${citizen.name}`);
        
        // remove from active approvals list
        appState.approvals = appState.approvals.filter(a => a.id !== appId);
    }

    renderApprovalsQueue();
    syncCitizenWalletSelector();
    syncCitizenMobileApp();
}
window.signCertificate = signCertificate;

function rejectCertificate(appId) {
    const app = appState.approvals.find(a => a.id === appId);
    if (app) {
        app.status = "Rejected by GN Officer";
        appendNationalAlert("DANGER", `APPROVAL: Document rejected for NIC ${app.citizenNic}. Workflow terminated.`);
        appState.approvals = appState.approvals.filter(a => a.id !== appId);
    }
    renderApprovalsQueue();
}
window.rejectCertificate = rejectCertificate;

// GIS Land Cadastral Map Drawer
let activeLandPlot = null;
function renderLandGISMap() {
    const canvas = document.getElementById("land-gis-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Draw mesh background
    ctx.strokeStyle = "rgba(0, 242, 254, 0.05)";
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 25) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
    for (let y = 0; y < h; y += 25) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }

    // Draw parcels
    appState.lands.forEach(land => {
        const [x, y, width, height] = land.coordinates;
        
        const isSelected = activeLandPlot && activeLandPlot.id === land.id;
        const isEncroached = land.encroachmentStatus === "Encroachment Alert";

        ctx.fillStyle = isSelected ? "rgba(0, 242, 254, 0.15)" : "rgba(18, 26, 44, 0.5)";
        ctx.strokeStyle = isSelected ? "var(--teal)" : isEncroached ? "var(--pink)" : "rgba(255, 255, 255, 0.15)";
        ctx.lineWidth = isSelected ? 2.5 : isEncroached ? 2 : 1;

        ctx.fillRect(x, y, width, height);
        ctx.strokeRect(x, y, width, height);

        // Label Owner
        ctx.fillStyle = isSelected ? "var(--teal)" : isEncroached ? "var(--pink)" : "rgba(255, 255, 255, 0.7)";
        ctx.font = "10px Outfit";
        ctx.fillText(`Plot #${land.id}`, x + 10, y + 25);
        ctx.font = "9px Space Grotesk";
        ctx.fillText(land.owner, x + 10, y + 42);
        ctx.fillText(land.size, x + 10, y + 55);

        if (isEncroached) {
            ctx.fillStyle = "var(--pink)";
            ctx.fillText("! ENCROACH ALERT", x + 10, y + 72);
        }
    });

    // Handle map clicks
    canvas.onclick = (e) => {
        const rect = canvas.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;

        // Map scale translation if needed
        const scaleX = w / rect.width;
        const scaleY = h / rect.height;
        const clickX = mouseX * scaleX;
        const clickY = mouseY * scaleY;

        let clickedPlot = null;
        appState.lands.forEach(land => {
            const [x, y, width, height] = land.coordinates;
            if (clickX >= x && clickX <= x + width && clickY >= y && clickY <= y + height) {
                clickedPlot = land;
            }
        });

        if (clickedPlot) {
            activeLandPlot = clickedPlot;
            renderLandGISMap();
            displayLandRecords(clickedPlot);
            appendNationalAlert("INFO", `GIS: Selected land boundary Parcel #${clickedPlot.id} for owner: ${clickedPlot.owner}`);
        }
    };
}

function displayLandRecords(land) {
    const panel = document.getElementById("land-details-panel");
    if (!panel) return;

    let historyHtml = "";
    land.history.forEach(h => {
        historyHtml += `<li><strong>${h.date}</strong> - ${h.type} from ${h.from} to ${h.to}</li>`;
    });

    panel.innerHTML = `
        <div style="animation: fadeIn 0.4s ease;">
            <h4>Parcel Boundary Details: Plot #${land.id}</h4>
            <div style="font-size:0.85rem; display:flex; flex-direction:column; gap:8px;">
                <div><strong>Registered Owner:</strong> <span style="color:var(--teal)">${land.owner}</span></div>
                <div><strong>Total Land Size:</strong> ${land.size}</div>
                <div><strong>Zoning Type:</strong> ${land.type}</div>
                <div><strong>Evolutionary Boundaries:</strong> <p style="font-size:0.75rem; color:var(--text-muted); margin-top:2px;">${land.boundaries}</p></div>
                <div><strong>AI Encroachment Status:</strong> <span class="status-pill ${land.encroachmentStatus === 'Clear' ? 'green' : 'orange'}" style="display:inline-block">${land.encroachmentStatus}</span></div>
                
                <h5 style="margin-top:14px; border-bottom:1px solid var(--border-glass); padding-bottom:4px; font-size:0.85rem;">Ownership Transfer History</h5>
                <ul style="font-size:0.75rem; padding-left:16px; display:flex; flex-direction:column; gap:4px; color:var(--text-muted);">
                    ${historyHtml}
                </ul>
            </div>
        </div>
    `;
}

// Chart.js initialization
let welfareChart = null;
let iotChart = null;

function initCharts() {
    // 1. Welfare Chart
    const ctxWelfare = document.getElementById("welfareRiskChart");
    if (ctxWelfare) {
        welfareChart = new Chart(ctxWelfare, {
            type: 'bar',
            data: {
                labels: ['Low Risk', 'Medium Risk', 'High Risk', 'Critical Risk'],
                datasets: [{
                    label: 'Aswesuma Audits',
                    data: [184019, 42104, 12053, 2192],
                    backgroundColor: [
                        'rgba(16, 185, 129, 0.45)', // Low
                        'rgba(245, 158, 11, 0.45)', // Med
                        'rgba(239, 68, 68, 0.45)',  // High
                        'rgba(255, 0, 127, 0.45)'    // Crit
                    ],
                    borderColor: [
                        '#10b981',
                        '#f59e0b',
                        '#ef4444',
                        '#ff007f'
                    ],
                    borderWidth: 1.5
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: {
                        grid: { color: 'rgba(255,255,255,0.05)' },
                        ticks: { color: '#94a3b8' }
                    },
                    x: {
                        grid: { display: false },
                        ticks: { color: '#94a3b8' }
                    }
                }
            }
        });
    }

    // 2. IoT Line chart
    const ctxIot = document.getElementById("iotAlertsChart");
    if (ctxIot) {
        iotChart = new Chart(ctxIot, {
            type: 'line',
            data: {
                labels: ['08:00', '08:15', '08:30', '08:45', '09:00', '09:15'],
                datasets: [
                    {
                        label: 'Air Quality (AQI)',
                        data: [36, 38, 41, 40, 42, 42],
                        borderColor: '#00f2fe',
                        backgroundColor: 'rgba(0, 242, 254, 0.05)',
                        tension: 0.3,
                        fill: true
                    },
                    {
                        label: 'Water pipeline (L/min)',
                        data: [24, 25, 23, 24, 22, 22],
                        borderColor: '#7f00ff',
                        backgroundColor: 'rgba(127, 0, 255, 0.05)',
                        tension: 0.3,
                        fill: true
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { labels: { color: '#94a3b8' } }
                },
                scales: {
                    y: {
                        grid: { color: 'rgba(255,255,255,0.05)' },
                        ticks: { color: '#94a3b8' }
                    },
                    x: {
                        grid: { display: false },
                        ticks: { color: '#94a3b8' }
                    }
                }
            }
        });
    }
}

// Heatmap generator
function initHeatmapGrid() {
    const container = document.getElementById("colombo-heatmap");
    if (!container) return;
    container.innerHTML = "";

    // Generate 48 grid items
    for (let i = 1; i <= 48; i++) {
        const cell = document.createElement("div");
        cell.className = "heatmap-cell";
        
        // Random coloring weight
        let weight = Math.random();
        let bg = "rgba(0, 242, 254, 0.08)";
        if (weight > 0.8) {
            bg = "rgba(255, 0, 127, 0.8)"; // high risk alert
        } else if (weight > 0.5) {
            bg = "rgba(0, 242, 254, 0.4)";
        } else if (weight > 0.3) {
            bg = "rgba(0, 242, 254, 0.2)";
        }

        cell.style.backgroundColor = bg;
        cell.title = `GN Division Colombo Fort Unit-${i}. Activity density: ${Math.floor(weight*100)}%`;

        cell.addEventListener("click", () => {
            appendNationalAlert("INFO", `HEATMAP: Queried Cadastral Unit-${i}. Activity density ${Math.floor(weight*100)}%. Status: secure.`);
        });

        container.appendChild(cell);
    }
}
