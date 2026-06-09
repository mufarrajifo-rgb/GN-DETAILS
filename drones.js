/**
 * SMART GN AI 2.0 - AI DRONE SURVEY INTEGRATION
 * Visualizes autonomous drone flight paths and executes illegal construction GIS audits.
 */

const DroneModule = {
    canvas: null,
    ctx: null,
    animationFrame: null,
    
    // Flight configuration
    flightPath: [
        { x: 50, y: 350 },
        { x: 100, y: 180 },
        { x: 250, y: 80 },
        { x: 400, y: 120 },
        { x: 450, y: 300 },
        { x: 300, y: 320 },
        { x: 150, y: 280 }
    ],

    init() {
        this.canvas = document.getElementById("drone-grid-canvas");
        if (!this.canvas) return;
        this.ctx = this.canvas.getContext("2d");

        document.getElementById("btn-drone-launch").addEventListener("click", () => this.launchDrone());
        document.getElementById("btn-drone-construction").addEventListener("click", () => this.analyzeConstruction());
        document.getElementById("btn-drone-escalate").addEventListener("click", () => this.escalateDispute());

        this.drawDroneGrid();
    },

    drawDroneGrid() {
        const ctx = this.ctx;
        const w = this.canvas.width;
        const h = this.canvas.height;
        ctx.clearRect(0, 0, w, h);

        // Radar background grid
        ctx.strokeStyle = "rgba(0, 242, 254, 0.05)";
        ctx.lineWidth = 1;
        for (let i = 0; i < w; i += 30) {
            ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke();
        }
        for (let j = 0; j < h; j += 30) {
            ctx.beginPath(); ctx.moveTo(0, j); ctx.lineTo(w, j); ctx.stroke();
        }

        // Radar circles
        ctx.strokeStyle = "rgba(0, 242, 254, 0.08)";
        ctx.beginPath(); ctx.arc(w / 2, h / 2, 80, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(w / 2, h / 2, 160, 0, Math.PI * 2); ctx.stroke();

        // Draw Flight path
        ctx.strokeStyle = "rgba(0, 242, 254, 0.3)";
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(this.flightPath[0].x, this.flightPath[0].y);
        for (let i = 1; i < this.flightPath.length; i++) {
            ctx.lineTo(this.flightPath[i].x, this.flightPath[i].y);
        }
        ctx.closePath();
        ctx.stroke();
        ctx.setLineDash([]);

        // Render flight path nodes
        ctx.fillStyle = "rgba(0, 242, 254, 0.5)";
        this.flightPath.forEach((pt, index) => {
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, 3, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "rgba(255, 255, 255, 0.2)";
            ctx.font = "8px Space Grotesk";
            ctx.fillText(`WP-0${index+1}`, pt.x + 6, pt.y + 3);
            ctx.fillStyle = "rgba(0, 242, 254, 0.5)";
        });

        // Draw Drone Position (glowing green circle with crosshairs)
        const drone = appState.drone;
        ctx.fillStyle = drone.active ? "var(--emerald)" : "var(--primary)";
        ctx.beginPath();
        ctx.arc(drone.x, drone.y, 6, 0, Math.PI * 2);
        ctx.fill();

        // Crosshairs / rotors indicator
        ctx.strokeStyle = drone.active ? "rgba(16, 185, 129, 0.4)" : "rgba(79, 172, 254, 0.4)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(drone.x, drone.y, 14, 0, Math.PI * 2);
        ctx.stroke();

        // Draw rotor blades rotation (spin lines)
        if (drone.active) {
            const angle = (Date.now() / 80) % (Math.PI * 2);
            ctx.strokeStyle = "var(--emerald)";
            ctx.beginPath();
            ctx.moveTo(drone.x - Math.cos(angle) * 12, drone.y - Math.sin(angle) * 12);
            ctx.lineTo(drone.x + Math.cos(angle) * 12, drone.y + Math.sin(angle) * 12);
            ctx.moveTo(drone.x - Math.sin(angle) * 12, drone.y + Math.cos(angle) * 12);
            ctx.lineTo(drone.x + Math.sin(angle) * 12, drone.y - Math.cos(angle) * 12);
            ctx.stroke();
        }

        // Draw illegal construction outline overlay if analyzed
        if (drone.foundAnomalies) {
            ctx.strokeStyle = "var(--pink)";
            ctx.lineWidth = 2;
            // Draw scanning target at Parcel #2 equivalent region on drone scale
            ctx.strokeRect(180, 110, 110, 80);
            
            ctx.fillStyle = "rgba(255, 0, 127, 0.15)";
            ctx.fillRect(180, 110, 110, 80);

            // Warning text on screen
            ctx.fillStyle = "var(--pink)";
            ctx.font = "9px Space Grotesk";
            ctx.fillText("ANOMALY: UNREGISTERED ROOF FRAME", 185, 128);
        }
    },

    launchDrone() {
        if (appState.drone.active) return;
        
        appState.drone.active = true;
        appState.drone.hudText = "AUTOPILOT SURVEY";
        document.getElementById("btn-drone-launch").disabled = true;

        appendNationalAlert("INFO", "DRONE SURVEY: Telemetry connection established. Commencing autopilot path...");
        this.addDroneLog("DRONE-HUD: Connection locked. Battery 85%, Alt 120m.");
        
        let pathIndex = 0;
        
        const animateFlight = () => {
            if (!appState.drone.active) return;

            const target = this.flightPath[pathIndex];
            const dx = target.x - appState.drone.x;
            const dy = target.y - appState.drone.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < 4) {
                // Arrived at waypoint
                pathIndex = (pathIndex + 1) % this.flightPath.length;
                this.addDroneLog(`DRONE-AI: Reached waypoint WP-0${pathIndex + 1}. Carrying out 360 spectral GIS scan.`);
            } else {
                // Move towards waypoint
                appState.drone.x += (dx / dist) * 2;
                appState.drone.y += (dy / dist) * 2;
            }

            // Random HUD updates
            document.getElementById("drone-hud-alt").innerText = `${Math.floor(118 + Math.random() * 5)}m`;
            document.getElementById("drone-hud-bat").innerText = `${Math.max(10, Math.floor(85 - pathIndex * 2.5))}%`;

            this.drawDroneGrid();
            this.animationFrame = requestAnimationFrame(animateFlight);
        };

        this.animationFrame = requestAnimationFrame(animateFlight);
    },

    analyzeConstruction() {
        if (!appState.drone.active) {
            appendNationalAlert("WARNING", "DRONE SURVEY: Please launch the drone flight autopilot first.");
            return;
        }

        this.addDroneLog("DRONE-AI: Overlapping current land survey maps with GIS cadastral registries...");
        appendNationalAlert("INFO", "DRONE SURVEY: Cross-referencing building outlines with Land Registry deeds...");

        setTimeout(() => {
            appState.drone.foundAnomalies = true;
            this.drawDroneGrid();
            
            document.getElementById("drone-anomaly-alert").classList.remove("hidden");
            document.getElementById("drone-no-anomaly").classList.add("hidden");
            
            this.addDroneLog("DRONE-AI: CRITICAL anomaly identified! Structural outline detected at Parcel #2 boundary. Owner: Kamal Fernando. No corresponding permit found.");
            appendNationalAlert("DANGER", "DRONE SURVEY: Illegal encroachment structural frame discovered at Parcel #2 (Kamal Fernando). Case initiated.");
        }, 2000);
    },

    escalateDispute() {
        appendNationalAlert("INFO", "DRONE SURVEY: Escalation file dispatched. E-signature dispute package prepared for DS approval.");
        
        // Add a pending task in approvals workflow
        appState.approvals.push({
            id: `APP-0${appState.approvals.length + 1}`,
            citizenNic: "198087654321",
            certType: "Encroachment Land Audit",
            details: "Autoprepared case file: drone spectral scan flags unauthorized 110sqm rooftop construction at boundary.",
            status: "Pending GN",
            stages: { GN: "Active", DS: "Pending", Ministry: "Pending" }
        });
        
        // Reload approvals UI if exists
        if (typeof renderApprovalsQueue === "function") {
            renderApprovalsQueue();
        }

        // Hide alert box
        document.getElementById("drone-anomaly-alert").classList.add("hidden");
        document.getElementById("drone-no-anomaly").classList.remove("hidden");
        document.getElementById("drone-no-anomaly").innerText = "Case successfully escalated. Pending GN signoff.";
    },

    addDroneLog(text) {
        const logsContainer = document.getElementById("drone-logs");
        if (!logsContainer) return;

        const now = new Date();
        const timeStr = `[${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}]`;
        
        const log = document.createElement("div");
        log.className = "log-entry info";
        if (text.includes("CRITICAL")) log.className = "log-entry danger";
        
        log.innerHTML = `<span class="log-time">${timeStr}</span> ${text}`;
        logsContainer.appendChild(log);
        logsContainer.scrollTop = logsContainer.scrollHeight;
    }
};
