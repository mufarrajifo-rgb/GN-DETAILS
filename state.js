/**
 * SMART GN AI 2.0 - LOCAL DATABASE AND UTILITY STATE
 * Provides mock citizens, blockchain ledger, drone flight coordinates, and sensor histories.
 */

// Citizen Registry Data
const mockCitizens = [
    {
        nic: "199512345678",
        name: "Aruni Perera",
        dob: "1995-04-12",
        age: 31,
        gender: "Female",
        address: "45, Galle Road, Colombo 03",
        income: 45000,
        povertyScore: 72, // 72% poverty probability index
        welfareEligibility: "Approved",
        fraudRisk: "Low", // Low, Medium, High, Critical
        fraudReasons: [],
        seniorCitizen: false,
        missingStatus: false,
        avatarSeed: "female_avatar1",
        photoUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop", // placeholder or simple canvas drawing
        certificates: {
            residence: { status: "Pending", certId: "GN-RES-950412", hash: "0x8a92fb93ab1612df88e993419ee854bb6f8f1a2380f2d3419eae68c4a169b81f" },
            income: { status: "Approved", certId: "GN-INC-950412", hash: "0x3fb42a87c12d4faef9e8cb49ee1c8d356f98f12a38ab20d2d341b5a2cf1f721d" },
            character: { status: "Approved", certId: "GN-CHR-950412", hash: "0x78ab12fd8c1d4faeb9a8db49ee1d3c356e98f12b38ec20d2d341c5f2ce1f93ef" }
        },
        landParcel: 1
    },
    {
        nic: "198087654321",
        name: "Kamal Fernando",
        dob: "1980-09-22",
        age: 46,
        gender: "Male",
        address: "12/A, Lotus Lane, Colombo Fort",
        income: 250000,
        povertyScore: 12,
        welfareEligibility: "Flagged",
        fraudRisk: "High",
        fraudReasons: ["Declared income conflicts with corporate registry assets", "Duplicate application detected in Kelaniya Division"],
        seniorCitizen: false,
        missingStatus: false,
        avatarSeed: "male_avatar1",
        photoUrl: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop",
        certificates: {
            residence: { status: "Approved", certId: "GN-RES-800922", hash: "0x4ab12fb83ab1612df88e9c49ee854bb6f8f1a2380f2d3419eae68c4a169b82fd" },
            income: { status: "Pending", certId: "GN-INC-800922", hash: "0xfab34287c12d4faef9e8cb49ee1c8d356f98f12a38ab20d2d341b5a2cf1f7253a" }, // will simulate forged verification
            character: { status: "None", certId: "", hash: "" }
        },
        landParcel: 2
    },
    {
        nic: "199923456789",
        name: "Nimmi Perera",
        dob: "1999-11-05",
        age: 27,
        gender: "Female",
        address: "78, Main Street, Colombo 11",
        income: 32000,
        povertyScore: 84,
        welfareEligibility: "Approved",
        fraudRisk: "Low",
        fraudReasons: [],
        seniorCitizen: false,
        missingStatus: false,
        avatarSeed: "female_avatar2",
        photoUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop",
        certificates: {
            residence: { status: "Approved", certId: "GN-RES-991105", hash: "0x12fa9b93ab1612df88e993419ee854bb6f8f1a2380f2d3419eae68c4a169b9af2" },
            income: { status: "Approved", certId: "GN-INC-991105", hash: "0x98cf2387c12d4faef9e8cb49ee1c8d356f98f12a38ab20d2d341b5a2cf1f7532a" },
            character: { status: "Approved", certId: "GN-CHR-991105", hash: "0xbc237fd8c1d4faeb9a8db49ee1d3c356e98f12b38ec20d2d341c5f2ce1f94ea3" }
        },
        landParcel: 3
    },
    {
        nic: "194812345678", // 481234567V old NIC style
        name: "S. Pathirana",
        dob: "1948-07-15",
        age: 78,
        gender: "Male",
        address: "102/3, Temple Road, Colombo Fort",
        income: 12000,
        povertyScore: 95,
        welfareEligibility: "Approved",
        fraudRisk: "Low",
        fraudReasons: [],
        seniorCitizen: true,
        missingStatus: false,
        avatarSeed: "male_avatar2",
        photoUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop",
        certificates: {
            residence: { status: "Approved", certId: "GN-RES-480715", hash: "0xbcde2a93ab1612df88e993419ee854bb6f8f1a2380f2d3419eae68c4a169b82fa" },
            income: { status: "None", certId: "", hash: "" },
            character: { status: "None", certId: "", hash: "" }
        },
        landParcel: null
    },
    {
        nic: "200632145678",
        name: "Dilhan Silva",
        dob: "2006-02-18",
        age: 20,
        gender: "Male",
        address: "34/1, Hospital Road, Colombo Fort",
        income: 18000,
        povertyScore: 78,
        welfareEligibility: "Audited",
        fraudRisk: "Medium",
        fraudReasons: ["School dropout risk flagged (Attendance 72%)", "Family unit has unrecorded assets"],
        seniorCitizen: false,
        missingStatus: false,
        avatarSeed: "male_avatar3",
        photoUrl: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop",
        certificates: {
            residence: { status: "Pending", certId: "GN-RES-060218", hash: "0xdef39a93ab1612df88e993419ee854bb6f8f1a2380f2d3419eae68c4a169b83ab" },
            income: { status: "None", certId: "", hash: "" },
            character: { status: "None", certId: "", hash: "" }
        },
        landParcel: null
    },
    {
        nic: "199056478329",
        name: "Fathima Riza",
        dob: "1990-11-20",
        age: 36,
        gender: "Female",
        address: "89/2, Mosque Road, Colombo Fort",
        income: 38000,
        povertyScore: 68,
        welfareEligibility: "Approved",
        fraudRisk: "Low",
        fraudReasons: [],
        seniorCitizen: false,
        missingStatus: false,
        avatarSeed: "female_avatar3",
        photoUrl: "https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?w=150&auto=format&fit=crop",
        certificates: {
            residence: { status: "Approved", certId: "GN-RES-901120", hash: "0x89abfa93ab1612df88e993419ee854bb6f8f1a2380f2d3419eae68c4a169b8fda" },
            income: { status: "Approved", certId: "GN-INC-901120", hash: "0x3ab2ea87c12d4faef9e8cb49ee1c8d356f98f12a38ab20d2d341b5a2cf1f72ab1" },
            character: { status: "None", certId: "", hash: "" }
        },
        landParcel: 4
    }
];

// Land Cadastral Map Registry
const mockLandRegistry = [
    {
        id: 1,
        owner: "Aruni Perera",
        boundaries: "North: Parcel #2, South: Kelani River, East: Main Road, West: Farmland",
        size: "12.5 Perches",
        type: "Residential",
        encroachmentStatus: "Clear",
        history: [
            { date: "2020-05-10", type: "Purchase", from: "Municipal Board", to: "Aruni Perera" }
        ],
        coordinates: [150, 100, 120, 80] // X, Y, Width, Height inside GIS canvas
    },
    {
        id: 2,
        owner: "Kamal Fernando",
        boundaries: "North: Road, South: Parcel #1, East: Parcel #3, West: Unregistered Forest",
        size: "24 Perches",
        type: "Commercial",
        encroachmentStatus: "Encroachment Alert", // illegal structure detected by drone
        history: [
            { date: "2015-08-12", type: "Inheritance", from: "G. Fernando", to: "Kamal Fernando" }
        ],
        coordinates: [280, 100, 140, 90]
    },
    {
        id: 3,
        owner: "Nimmi Perera",
        boundaries: "North: Road, South: Kelani River, East: Canal, West: Parcel #2",
        size: "18.2 Perches",
        type: "Residential",
        encroachmentStatus: "Clear",
        history: [
            { date: "2022-11-20", type: "Purchase", from: "S. Pathirana", to: "Nimmi Perera" }
        ],
        coordinates: [430, 110, 100, 120]
    },
    {
        id: 4,
        owner: "Fathima Riza",
        boundaries: "North: Parcel #2, South: Kelani River, East: Canal, West: Road",
        size: "15 Perches",
        type: "Agricultural",
        encroachmentStatus: "Clear",
        history: [
            { date: "2018-03-04", type: "Gift deed", from: "M. Riza", to: "Fathima Riza" }
        ],
        coordinates: [280, 200, 140, 100]
    }
];

// Blockchain Ledger simulation
const initialBlockchain = [
    {
        height: 840190,
        hash: "0x892afb93ab1612df88e993419ee854bb6f8f1a2380f2d3419eae68c4a169b81f",
        prevHash: "0x002bcdef84a0d9e8c4b2a8d7e6f0b4c2a5d7e6f8a2b0c3d4e5f6a7b8c9d0e1f2",
        txs: ["Issued Character Certificate to Nimmi Perera", "Registered Land Parcel #3"],
        time: "2026-06-09 08:32:00",
        miner: "Colombo GN Node #4"
    },
    {
        height: 840191,
        hash: "0x3fb42a87c12d4faef9e8cb49ee1c8d356f98f12a38ab20d2d341b5a2cf1f721d",
        prevHash: "0x892afb93ab1612df88e993419ee854bb6f8f1a2380f2d3419eae68c4a169b81f",
        txs: ["Issued Income Certificate to Aruni Perera"],
        time: "2026-06-09 08:44:12",
        miner: "Nallur GN Node #2"
    },
    {
        height: 840192,
        hash: "0x93abfa93ab1612df88e993419ee854bb6f8f1a2380f2d3419eae68c4a169b8f1a",
        prevHash: "0x3fb42a87c12d4faef9e8cb49ee1c8d356f98f12a38ab20d2d341b5a2cf1f721d",
        txs: ["Issued Residence Certificate to Aruni Perera"],
        time: "2026-06-09 09:12:04",
        miner: "Colombo GN Node #1"
    }
];

// Active State Cache
const appState = {
    citizens: [...mockCitizens],
    lands: [...mockLandRegistry],
    blockchain: [...initialBlockchain],
    activeCitizenIndex: 0,
    selectedDivision: "Col-01",
    activeTab: "dashboard",
    
    // IoT Telemetry Live Streams
    iot: {
        waterFlow: 22,
        aqi: 42,
        riverLevel: 1.2,
        streetlights: "ON"
    },

    // Drone flight path status
    drone: {
        active: false,
        alt: 0,
        bat: 0,
        x: 50,
        y: 350,
        pathIndex: 0,
        hudText: "STANDBY",
        foundAnomalies: false
    },
    
    // E-signature workflow queue
    approvals: [
        {
            id: "APP-01",
            citizenNic: "199512345678",
            certType: "Residence Certificate",
            details: "Required for passport issuance.",
            status: "Pending GN",
            stages: { GN: "Active", DS: "Pending", Ministry: "Pending" }
        },
        {
            id: "APP-02",
            citizenNic: "198087654321",
            certType: "Income Certificate",
            details: "Requested for bank housing loan.",
            status: "Flagged DS",
            stages: { GN: "Completed", DS: "Active", Ministry: "Pending" }
        },
        {
            id: "APP-03",
            citizenNic: "199923456789",
            certType: "Character Certificate",
            details: "Requested for foreign education visa application.",
            status: "Pending Ministry",
            stages: { GN: "Completed", DS: "Completed", Ministry: "Active" }
        }
    ],

    // Client Mobile App grievances
    complaints: [
        { id: "CMP-01", subject: "Streetlight Malfunction", body: "Lotus Lane streetlights are not working since last Tuesday.", status: "Resolved" }
    ]
};

// SHA-256 Mock Generator
function generateMockHash() {
    const chars = "0123456789abcdef";
    let hash = "0x";
    for (let i = 0; i < 64; i++) {
        hash += chars[Math.floor(Math.random() * 16)];
    }
    return hash;
}
