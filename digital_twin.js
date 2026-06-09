/**
 * SMART GN AI 2.0 - 3D VILLAGE DIGITAL TWIN ENGINE
 * Uses HTML5 Canvas to render vectors and run active environmental hazard simulations.
 */

const DigitalTwinModule = {
    canvas: null,
    ctx: null,
    simInterval: null,
    simType: null, // "flood", "fire", "drought", "growth", or null
    simTime: 0,
    
    // Simulation state parameters
    waterLevel: 0,
    fireIntensity: 0,
    droughtFactor: 0,
    growthHousesCount: 0,
    particles: [],

    init() {
        this.canvas = document.getElementById("digital-twin-canvas");
        if (!this.canvas) return;
        this.ctx = this.canvas.getContext("2d");

        // Attach buttons
        document.getElementById("btn-sim-flood").addEventListener("click", () => this.startSimulation("flood"));
        document.getElementById("btn-sim-fire").addEventListener("click", () => this.startSimulation("fire"));
        document.getElementById("btn-sim-drought").addEventListener("click", () => this.startSimulation("drought"));
        document.getElementById("btn-sim-growth").addEventListener("click", () => this.startSimulation("growth"));
        document.getElementById("btn-reset-sim").addEventListener("click", () => this.resetSimulation());

        this.startDrawLoop();
    },

    startDrawLoop() {
        const loop = () => {
            this.drawTwin();
            requestAnimationFrame(loop);
        };
        requestAnimationFrame(loop);
    },

    drawTwin() {
        const ctx = this.ctx;
        const w = this.canvas.width;
        const h = this.canvas.height;
        ctx.clearRect(0, 0, w, h);

        // 1. Draw grid background
        ctx.strokeStyle = "rgba(255, 255, 255, 0.03)";
        ctx.lineWidth = 1;
        const gridSize = 40;
        for (let x = 0; x < w; x += gridSize) {
            ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
        }
        for (let y = 0; y < h; y += gridSize) {
            ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
        }

        // 2. Base Land Color / Division boundary
        ctx.strokeStyle = "rgba(0, 242, 254, 0.15)";
        ctx.lineWidth = 2;
        ctx.strokeRect(20, 20, w - 40, h - 40);

        // 3. Draw farmlands / vegetation (affected by drought)
        let vegColor = "rgba(16, 185, 129, 0.12)";
        if (this.simType === "drought") {
            vegColor = `rgba(${16 + (200 - 16) * this.droughtFactor}, ${185 - (80 * this.droughtFactor)}, ${129 - (100 * this.droughtFactor)}, 0.15)`;
        }
        ctx.fillStyle = vegColor;
        ctx.fillRect(80, 220, 160, 180); // Left farmlands
        ctx.fillStyle = "rgba(255, 255, 255, 0.2)";
        ctx.font = "10px Outfit";
        ctx.fillText("AGRICULTURAL ZONE (PADDY)", 90, 240);

        // Forest cover (affected by fire / drought)
        let forestColor = "rgba(4, 120, 87, 0.2)";
        if (this.simType === "drought") {
            forestColor = `rgba(${4 + (180 - 4) * this.droughtFactor}, ${120 - (40 * this.droughtFactor)}, 87, 0.2)`;
        }
        ctx.fillStyle = forestColor;
        ctx.beginPath();
        ctx.arc(600, 350, 80, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(255, 255, 255, 0.2)";
        ctx.fillText("RESERVED FOREST AREA", 540, 350);

        // 4. Draw Kelani River (affected by flood / drought)
        ctx.fillStyle = "rgba(14, 116, 144, 0.4)";
        let riverWidth = 50;
        if (this.simType === "drought") {
            riverWidth = 50 - 30 * this.droughtFactor;
        } else if (this.simType === "flood") {
            riverWidth = 50 + 120 * this.waterLevel;
        }
        ctx.beginPath();
        ctx.moveTo(w - 20, 40);
        ctx.bezierCurveTo(w / 2, 120, w / 2 - 100, 300, 20, h - 100);
        ctx.lineTo(20, h - 100 + riverWidth);
        ctx.bezierCurveTo(w / 2 - 100 + riverWidth, 300 + riverWidth, w / 2 + riverWidth, 120 + riverWidth, w - 20, 40 + riverWidth);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "rgba(79, 172, 254, 0.6)";
        ctx.fillText("KELANI RIVER", w / 2 - 60, 210);

        // 5. Draw Roads
        ctx.strokeStyle = "rgba(255, 255, 255, 0.15)";
        ctx.lineWidth = 12;
        ctx.beginPath();
        ctx.moveTo(20, 160);
        ctx.lineTo(w - 20, 160); // Main highway
        ctx.moveTo(380, 160);
        ctx.lineTo(380, h - 20); // Sub road
        ctx.stroke();

        // 6. Draw Structures / Houses (from Land Registry)
        appState.lands.forEach(land => {
            const [x, y, width, height] = land.coordinates;
            
            // Check if flooded
            let isFlooded = false;
            if (this.simType === "flood") {
                // simple proximity to Kelani River coordinate mapping
                // Kelani river cuts middle (w/2, h/2). If Y coordinates are high or near river, flag flood
                if (land.id === 1 || land.id === 3 || land.id === 4) {
                    if (this.waterLevel > 0.4) isFlooded = true;
                }
            }

            ctx.fillStyle = isFlooded ? "rgba(239, 68, 68, 0.4)" : "rgba(30, 41, 59, 0.8)";
            ctx.strokeStyle = isFlooded ? "var(--rose)" : "rgba(0, 242, 254, 0.4)";
            ctx.lineWidth = 1.5;

            // Draw block boundary
            ctx.fillRect(x, y, width, height);
            ctx.strokeRect(x, y, width, height);

            // Draw roof structure
            ctx.fillStyle = isFlooded ? "var(--rose)" : "rgba(79, 172, 254, 0.5)";
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x + width / 2, y - 12);
            ctx.lineTo(x + width, y);
            ctx.closePath();
            ctx.fill();

            // Label house owner
            ctx.fillStyle = "#fff";
            ctx.font = "9px Space Grotesk";
            ctx.fillText(land.owner, x + 8, y + 20);
            ctx.fillStyle = "rgba(255, 255, 255, 0.4)";
            ctx.fillText(`P-${land.id}`, x + 8, y + 32);

            // Encroachment warning indicator
            if (land.encroachmentStatus === "Encroachment Alert") {
                ctx.strokeStyle = "var(--pink)";
                ctx.lineWidth = 2;
                ctx.strokeRect(x - 4, y - 4, width + 8, height + 8);
                
                // Draw blinking warning badge
                if (Math.sin(Date.now() / 200) > 0) {
                    ctx.fillStyle = "var(--pink)";
                    ctx.beginPath();
                    ctx.arc(x + width, y, 4, 0, Math.PI*2);
                    ctx.fill();
                }
            }
        });

        // 7. Draw School and Clinic
        // Clinic
        ctx.fillStyle = "rgba(18, 26, 44, 0.9)";
        ctx.strokeStyle = "var(--primary)";
        ctx.fillRect(520, 60, 100, 60);
        ctx.strokeRect(520, 60, 100, 60);
        ctx.fillStyle = "#fff";
        ctx.fillText("VILLAGE CLINIC", 530, 85);
        ctx.fillStyle = "var(--rose)";
        ctx.fillRect(565, 95, 10, 10); // red cross

        // School
        ctx.fillStyle = "rgba(18, 26, 44, 0.9)";
        ctx.strokeStyle = "var(--primary)";
        ctx.fillRect(80, 40, 120, 70);
        ctx.strokeRect(80, 40, 120, 70);
        ctx.fillStyle = "#fff";
        ctx.fillText("PRIMARY SCHOOL", 95, 75);
        ctx.fillStyle = "rgba(255, 255, 255, 0.3)";
        ctx.fillText("Attendance: 94%", 95, 90);

        // 8. Draw Streetlights (Yellow glowing nodes if ON)
        ctx.fillStyle = appState.iot.streetlights === "ON" ? "var(--amber)" : "#475569";
        const lightCoords = [
            [200, 145], [400, 145], [600, 145],
            [365, 250], [365, 380]
        ];
        lightCoords.forEach(coord => {
            ctx.beginPath();
            ctx.arc(coord[0], coord[1], 4, 0, Math.PI * 2);
            ctx.fill();
            if (appState.iot.streetlights === "ON") {
                // Draw glow
                ctx.fillStyle = "rgba(245, 158, 11, 0.25)";
                ctx.beginPath();
                ctx.arc(coord[0], coord[1], 10, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = "var(--amber)";
            }
        });

        // 9. Draw simulated growth houses
        if (this.simType === "growth" && this.growthHousesCount > 0) {
            ctx.fillStyle = "rgba(245, 158, 11, 0.2)";
            ctx.strokeStyle = "var(--amber)";
            ctx.lineWidth = 1.5;
            
            // Plot new houses in agriculture buffer
            const newPlotCoords = [
                [80, 300], [160, 300], [80, 360]
            ];
            for (let i = 0; i < Math.min(this.growthHousesCount, 3); i++) {
                const [nx, ny] = newPlotCoords[i];
                ctx.fillRect(nx, ny, 50, 40);
                ctx.strokeRect(nx, ny, 50, 40);
                ctx.fillStyle = "#fff";
                ctx.fillText("NEW PLOT", nx + 5, ny + 20);
                ctx.fillStyle = "rgba(245, 158, 11, 0.2)";
            }
        }

        // 10. Update and Draw Particles (Fire/Smoke)
        if (this.simType === "fire") {
            this.updateFireParticles();
            this.particles.forEach(p => {
                ctx.fillStyle = p.color;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fill();
            });
        }
    },

    startSimulation(type) {
        this.resetSimulation();
        this.simType = type;
        this.simTime = 0;

        appendNationalAlert("WARNING", `SIMULATOR: Commencing Smart Village simulation for [${type.toUpperCase()}]`);

        this.simInterval = setInterval(() => {
            this.simTime += 0.05;
            if (this.simTime > 1) this.simTime = 1;

            if (type === "flood") {
                this.waterLevel = this.simTime;
                
                // Update impact metrics UI
                document.getElementById("twin-damaged-houses").innerText = this.waterLevel > 0.4 ? "3" : "0";
                document.getElementById("twin-displaced-pop").innerText = this.waterLevel > 0.4 ? "12 Families" : "0";
                document.getElementById("twin-water-contam").innerText = `${Math.floor(this.waterLevel * 85)}%`;
                
                // Trigger disaster alert in sync
                if (this.waterLevel > 0.6) {
                    appendNationalAlert("DANGER", "IoT TELEMETRY: Flood levels exceeding safety limit (1.8m) at Kelani River bank!");
                    document.getElementById("dial-flood-val").innerText = "CRITICAL";
                    document.getElementById("dial-flood-val").className = "dial-val red";
                }
            } else if (type === "fire") {
                this.fireIntensity = this.simTime;
                
                // generate particles in forest
                for (let i = 0; i < 5; i++) {
                    this.particles.push({
                        x: 600 + (Math.random() - 0.5) * 120,
                        y: 350 + (Math.random() - 0.5) * 120,
                        vx: (Math.random() - 0.5) * 1.5,
                        vy: -2 - Math.random() * 2,
                        size: 3 + Math.random() * 5,
                        color: Math.random() > 0.5 ? "rgba(239, 68, 68, 0.7)" : "rgba(245, 158, 11, 0.7)",
                        life: 1
                    });
                }

                document.getElementById("twin-damaged-houses").innerText = "0 (Forest boundary secure)";
                document.getElementById("twin-forest-loss").innerText = `${Math.floor(this.fireIntensity * 42)}%`;
                document.getElementById("twin-water-contam").innerText = `${Math.floor(this.fireIntensity * 20)}% (Smoke soot)`;

                if (this.fireIntensity > 0.6) {
                    document.getElementById("dial-landslide-val").innerText = "MODERATE";
                    document.getElementById("dial-landslide-val").className = "dial-val orange";
                }
            } else if (type === "drought") {
                this.droughtFactor = this.simTime;

                document.getElementById("twin-water-contam").innerText = `${Math.floor(this.droughtFactor * 90)}% (Resource depletion)`;
                document.getElementById("twin-displaced-pop").innerText = this.droughtFactor > 0.7 ? "Agrarian loss active" : "0";

                // Sync with IoT values
                document.getElementById("iot-water-val").innerText = `${Math.max(4, Math.floor(22 - 18 * this.droughtFactor))} L/min`;
                document.getElementById("iot-aqi-val").innerText = `${Math.floor(42 + 80 * this.droughtFactor)} AQI`;
            } else if (type === "growth") {
                this.growthHousesCount = Math.floor(this.simTime * 3.5);
                
                document.getElementById("twin-displaced-pop").innerText = `+${this.growthHousesCount * 12} Citizens Registered`;
                document.getElementById("twin-water-contam").innerText = `${Math.floor(this.simTime * 15)}%`;
            }

            if (this.simTime >= 1) {
                clearInterval(this.simInterval);
                appendNationalAlert("INFO", `SIMULATOR: Simulation for [${type.toUpperCase()}] finished.`);
            }
        }, 100);
    },

    updateFireParticles() {
        this.particles.forEach((p, idx) => {
            p.x += p.vx;
            p.y += p.vy;
            p.life -= 0.02;
            if (p.life <= 0) {
                this.particles.splice(idx, 1);
            }
        });
    },

    resetSimulation() {
        clearInterval(this.simInterval);
        this.simType = null;
        this.simTime = 0;
        this.waterLevel = 0;
        this.fireIntensity = 0;
        this.droughtFactor = 0;
        this.growthHousesCount = 0;
        this.particles = [];

        // Reset metrics
        document.getElementById("twin-damaged-houses").innerText = "0";
        document.getElementById("twin-displaced-pop").innerText = "0";
        document.getElementById("twin-water-contam").innerText = "0%";
        document.getElementById("twin-forest-loss").innerText = "0%";

        // Reset dials
        document.getElementById("dial-flood-val").innerText = "Moderate";
        document.getElementById("dial-flood-val").className = "dial-val orange";
        document.getElementById("dial-landslide-val").innerText = "High";
        document.getElementById("dial-landslide-val").className = "dial-val red";

        // Reset IoT Gauges
        document.getElementById("iot-water-val").innerText = "22 L/min";
        document.getElementById("iot-aqi-val").innerText = "42 AQI";

        appendNationalAlert("INFO", "SIMULATOR: Simulation grids reset by operator.");
    }
};
