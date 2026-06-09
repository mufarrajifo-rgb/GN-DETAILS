/**
 * SMART GN AI 2.0 - DECENTRALIZED LEDGER & CERTIFICATE SIMULATOR
 * Coordinates block confirmations, mining animations, and SHA-256 validation.
 */

const BlockchainModule = {
    nodesContainer: null,
    verifyBtn: null,
    certSelect: null,
    resultPanel: null,
    blockCountEl: null,

    init() {
        this.nodesContainer = document.getElementById("blockchain-nodes-container");
        this.verifyBtn = document.getElementById("btn-blockchain-validate");
        this.certSelect = document.getElementById("verify-cert-select");
        this.resultPanel = document.getElementById("blockchain-verify-result");
        this.blockCountEl = document.getElementById("bc-height-counter");

        if (this.verifyBtn) {
            this.verifyBtn.addEventListener("click", () => this.validateSelectedCertificate());
        }

        this.renderBlocks();
    },

    renderBlocks() {
        if (!this.nodesContainer) return;
        this.nodesContainer.innerHTML = "";

        // Render from newest to oldest
        const sortedBlocks = [...appState.blockchain].reverse();
        sortedBlocks.forEach(block => {
            const blockEl = document.createElement("div");
            blockEl.className = "bc-block";
            blockEl.innerHTML = `
                <div class="bc-header">
                    <span>Block Height: #${block.height}</span>
                    <span style="color:var(--teal)">Confirmed</span>
                </div>
                <div class="bc-body">
                    <div><span class="lbl">Hash:</span> <span class="hash">${block.hash.substring(0, 18)}...</span></div>
                    <div><span class="lbl">Parent:</span> <span>${block.prevHash.substring(0, 12)}...</span></div>
                    <div><span class="lbl">Tx Payload:</span> <strong style="color:#fff">${block.txs.join(" | ")}</strong></div>
                    <div><span class="lbl">Miner Node:</span> <span>${block.miner}</span></div>
                    <div><span class="lbl">Timestamp:</span> <span>${block.time}</span></div>
                </div>
            `;
            this.nodesContainer.appendChild(blockEl);
        });

        if (this.blockCountEl) {
            const newestBlock = appState.blockchain[appState.blockchain.length - 1];
            this.blockCountEl.innerText = newestBlock.height;
        }
    },

    validateSelectedCertificate() {
        const certVal = this.certSelect.value;
        this.resultPanel.classList.remove("hidden");
        this.resultPanel.style.opacity = "0.5";
        this.resultPanel.style.borderColor = "var(--border-glass)";
        this.resultPanel.style.background = "rgba(0,0,0,0.2)";
        document.getElementById("blockchain-result-status").innerText = "VERIFYING CRYPTOGRAPHIC LEDGER...";
        document.getElementById("blockchain-result-status").style.color = "var(--primary)";

        appendNationalAlert("INFO", "BLOCKCHAIN: Querying decentralized nodes for certificate key validation...");

        // Simulate 2 seconds decryption verification
        setTimeout(() => {
            this.resultPanel.style.opacity = "1";
            
            if (certVal === "residence-aruni") {
                // Aruni Valid Residence Cert
                this.resultPanel.style.borderColor = "rgba(16, 185, 129, 0.3)";
                this.resultPanel.style.background = "rgba(16, 185, 129, 0.05)";
                document.getElementById("blockchain-result-status").innerText = "VALID CRYPTOGRAPHIC CERTIFICATE";
                document.getElementById("blockchain-result-status").style.color = "var(--emerald)";
                
                document.getElementById("bc-res-id").innerText = "GN-RES-950412";
                document.getElementById("bc-res-hash").innerText = "0x93abfa93ab1612df88e993419ee854bb6f8f1a2380f2d3419eae68c4a169b8f1a";
                document.getElementById("bc-res-height").innerText = "840,192";
                document.getElementById("bc-res-time").innerText = "2026-06-09 09:12:04";
                
                appendNationalAlert("SUCCESS", "BLOCKCHAIN: Residence Certificate for Aruni Perera VERIFIED successfully.");
            } else if (certVal === "character-nimmi") {
                // Nimmi Valid Character Cert
                this.resultPanel.style.borderColor = "rgba(16, 185, 129, 0.3)";
                this.resultPanel.style.background = "rgba(16, 185, 129, 0.05)";
                document.getElementById("blockchain-result-status").innerText = "VALID CRYPTOGRAPHIC CERTIFICATE";
                document.getElementById("blockchain-result-status").style.color = "var(--emerald)";
                
                document.getElementById("bc-res-id").innerText = "GN-CHR-991105";
                document.getElementById("bc-res-hash").innerText = "0xbc237fd8c1d4faeb9a8db49ee1d3c356e98f12b38ec20d2d341c5f2ce1f94ea3";
                document.getElementById("bc-res-height").innerText = "840,190";
                document.getElementById("bc-res-time").innerText = "2026-06-09 08:32:00";
                
                appendNationalAlert("SUCCESS", "BLOCKCHAIN: Character Certificate for Nimmi Perera VERIFIED successfully.");
            } else if (certVal === "income-kamal") {
                // Kamal Tampered Income Cert
                this.resultPanel.style.borderColor = "rgba(239, 68, 68, 0.3)";
                this.resultPanel.style.background = "rgba(239, 68, 68, 0.05)";
                document.getElementById("blockchain-result-status").innerText = "TAMPERED / SIGNATURE MISMATCH";
                document.getElementById("blockchain-result-status").style.color = "var(--rose)";
                
                document.getElementById("bc-res-id").innerText = "GN-INC-800922";
                document.getElementById("bc-res-hash").innerText = "0xfab34287c12d4faef9e8cb49ee1c8d356f98f12a38ab20d2d341b5a2cf1f7253a (MODIFIED)";
                document.getElementById("bc-res-height").innerText = "UNCONFIRMED - NOT ON CHAIN";
                document.getElementById("bc-res-time").innerText = "Unknown (Modified)";
                
                appendNationalAlert("DANGER", "BLOCKCHAIN: Fraud attempt! Signature validation failed for Income Certificate (Kamal Fernando).");
            }
        }, 2000);
    },

    mineBlock(txData) {
        // Create block mining animation in logs
        appendNationalAlert("INFO", `BLOCKCHAIN: Starting mining puzzle for Block #${appState.blockchain[appState.blockchain.length - 1].height + 1}...`);
        
        // Mine block after 3 seconds
        setTimeout(() => {
            const lastBlock = appState.blockchain[appState.blockchain.length - 1];
            const newHeight = lastBlock.height + 1;
            const newHash = generateMockHash();
            
            const newBlock = {
                height: newHeight,
                hash: newHash,
                prevHash: lastBlock.hash,
                txs: [txData],
                time: new Date().toISOString().replace('T', ' ').substring(0, 19),
                miner: "Colombo GN Node #1"
            };

            appState.blockchain.push(newBlock);
            this.renderBlocks();
            
            // Increment UI stats count
            const blockchainCountEl = document.getElementById("count-blockchain");
            if (blockchainCountEl) {
                const currentCount = parseInt(blockchainCountEl.innerText.replace(/,/g, ""));
                blockchainCountEl.innerText = (currentCount + 1).toLocaleString();
            }

            appendNationalAlert("SUCCESS", `BLOCKCHAIN: Mined Block #${newHeight} (Hash: ${newHash.substring(0,12)}...) carrying transaction [${txData}]`);
        }, 3000);
    }
};
