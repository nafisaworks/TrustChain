
const CONTRACT_ADDRESS = "0x8825FbD9c803B4106f786250bFe6b6C3B04Eb76A";

const ABI = [
    "function registerUser()",
    "function registerAsManufacturer()",
    "function registeredUsers(address) view returns (bool)",
    "function registeredManufacturers(address) view returns (bool)",
    "function registerProduct(string,string,string,uint256)",
    "function verifyProduct(string) view returns (string,string,string,address,uint256,uint256,bool)",
    "function transferOwnership(string,address)",
    "function isWarrantyValid(string) view returns (bool)",
    "function getProductsByManufacturer(address) view returns (string[])",
    "function getProductsOwnedBy(address) view returns (string[])",
    "event UserRegistered(address indexed user)",
    "event ManufacturerRegistered(address indexed manufacturer)",
    "event ProductRegistered(string productId,string productName,address indexed manufacturer,address indexed owner)",
    "event OwnershipTransferred(string productId,address indexed previousOwner,address indexed newOwner)"
];

let provider;
let signer;
let contract;
let connectedAddress;

const $ = (id) => document.getElementById(id);

function setStatus(id, message, success = false) {
    const element = $(id);
    if (!element) return;
    element.textContent = message;
    element.style.color = success ? "#15803d" : "#b91c1c";
}

async function connectWallet() {
    try {
        if (!window.ethereum) {
            throw new Error("Please install MetaMask first.");
        }

        provider = new ethers.BrowserProvider(window.ethereum);

        const network = await provider.getNetwork();
        if (network.chainId !== 11155111n) {
            throw new Error("Please switch MetaMask to the Sepolia network.");
        }

        await provider.send("eth_requestAccounts", []);
        signer = await provider.getSigner();
        connectedAddress = await signer.getAddress();

        contract = new ethers.Contract(
            CONTRACT_ADDRESS,
            ABI,
            signer
        );

        $("walletAddress").textContent =
            `Connected: ${connectedAddress}`;

        setStatus("connectionStatus", "Wallet connected.", true);
        await refreshDashboard();
    } catch (error) {
        console.error(error);
        setStatus("connectionStatus", error.shortMessage || error.message);
    }
}

function requireConnection() {
    if (!contract || !connectedAddress) {
        throw new Error("Connect your MetaMask wallet first.");
    }
}

async function registerUser() {
    try {
        requireConnection();

        const registered = await contract.registeredUsers(connectedAddress);
        if (registered) {
            setStatus("userStatus", "This wallet is already registered.", true);
            return;
        }

        setStatus("userStatus", "Waiting for transaction confirmation...");
        const tx = await contract.registerUser();
        await tx.wait();

        setStatus("userStatus", "User registration successful!", true);
        await refreshDashboard();
    } catch (error) {
        console.error(error);
        setStatus("userStatus", error.shortMessage || error.reason || error.message);
    }
}

async function registerManufacturer() {
    try {
        requireConnection();

        const userRegistered =
            await contract.registeredUsers(connectedAddress);

        if (!userRegistered) {
            throw new Error("Register as a TrustChain user first.");
        }

        const manufacturerRegistered =
            await contract.registeredManufacturers(connectedAddress);

        if (manufacturerRegistered) {
            setStatus(
                "manufacturerStatus",
                "This wallet is already registered as a manufacturer.",
                true
            );
            return;
        }

        setStatus("manufacturerStatus", "Waiting for transaction confirmation...");
        const tx = await contract.registerAsManufacturer();
        await tx.wait();

        setStatus(
            "manufacturerStatus",
            "Manufacturer registration successful!",
            true
        );
        await refreshDashboard();
    } catch (error) {
        console.error(error);
        setStatus(
            "manufacturerStatus",
            error.shortMessage || error.reason || error.message
        );
    }
}

async function registerProduct() {
    try {
        requireConnection();

        const id = $("productId").value.trim();
        const name = $("productName").value.trim();
        const manufacturerName = $("manufacturerName").value.trim();
        const months = Number($("warrantyMonths").value);

        if (!id || !name || !manufacturerName) {
            throw new Error("Please fill in all product fields.");
        }

        if (!Number.isInteger(months) || months < 0) {
            throw new Error("Warranty months must be a non-negative integer.");
        }

        const isManufacturer =
            await contract.registeredManufacturers(connectedAddress);

        if (!isManufacturer) {
            throw new Error("Register as a manufacturer first.");
        }

        setStatus("registerStatus", "Waiting for transaction confirmation...");
        const tx = await contract.registerProduct(
            id, name, manufacturerName, months
        );
        await tx.wait();

        setStatus("registerStatus", "Product registered successfully!", true);
        $("productId").value = "";
        $("productName").value = "";
        $("manufacturerName").value = "";
        $("warrantyMonths").value = "";

        await refreshDashboard();
    } catch (error) {
        console.error(error);
        setStatus(
            "registerStatus",
            error.shortMessage || error.reason || error.message
        );
    }
}

async function verifyProduct() {
    try {
        requireConnection();

        const id = $("verifyId").value.trim();
        if (!id) throw new Error("Enter a product ID.");

        const p = await contract.verifyProduct(id);

        $("productDetails").textContent = [
            `Product ID: ${p[0]}`,
            `Product Name: ${p[1]}`,
            `Manufacturer: ${p[2]}`,

            `Registered: ${new Date(Number(p[4]) * 1000).toLocaleString()}`,
            `Warranty: ${p[5]} months`,
            `Authenticity: ${p[6] ? "Verified" : "Not verified"}`
        ].join("\n");

        $("productDetails").style.whiteSpace = "pre-line";
    } catch (error) {
        console.error(error);
        $("productDetails").textContent =
            error.shortMessage || error.reason || error.message;
    }
}

async function transferOwnership() {
    try {
        requireConnection();

        const id = $("transferId").value.trim();
        const recipient = $("newOwner").value.trim();

        if (!id || !recipient) {
            throw new Error("Enter a product ID and recipient address.");
        }

        if (!ethers.isAddress(recipient)) {
            throw new Error("Enter a valid wallet address.");
        }

        const isRegistered = await contract.registeredUsers(recipient);
        if (!isRegistered) {
            throw new Error("Recipient must register in TrustChain first.");
        }

        setStatus("transferStatus", "Waiting for transaction confirmation...");
        const product = await contract.verifyProduct(id);
const currentOwner = product[3];

if (currentOwner.toLowerCase() !== connectedAddress.toLowerCase()) {
    throw new Error(
        "NOT_CURRENT_OWNER: Only the current owner can transfer this product."
    );
}
        const tx = await contract.transferOwnership(id, recipient);
        await tx.wait();

        setStatus("transferStatus", "Ownership transferred successfully!", true);
        $("transferId").value = "";
        $("newOwner").value = "";

        await refreshDashboard();

} catch (error) {
    console.error("Ownership transfer error:", error);

    const message = [
        error.reason,
        error.shortMessage,
        error.info?.error?.message,
        error.error?.message,
        error.message
    ].filter(Boolean).join(" ").toLowerCase();

    let friendlyMessage;

    if (message.includes("not_current_owner")) {
        friendlyMessage =
            "Ownership transfer rejected: You are not the current owner of this product.";
    } else if (
        message.includes("only current owner") ||
        message.includes("not the owner")
    ) {
        friendlyMessage =
            "Ownership transfer rejected: Only the current owner can transfer this product.";
    } else if (
        message.includes("recipient must register") ||
        message.includes("register first")
    ) {
        friendlyMessage =
            "Ownership transfer failed: The recipient must register as a TrustChain user first.";
    } else if (message.includes("product not found")) {
        friendlyMessage =
            "Ownership transfer failed: This product ID is not registered on TrustChain.";
    } else {
        friendlyMessage =
            "Ownership transfer failed. Please check the current owner, recipient registration, and network connection.";
    }

    setStatus("transferStatus", friendlyMessage);
}
}

async function checkWarranty() {
    try {
        requireConnection();

        const id = $("warrantyId").value.trim();
        if (!id) throw new Error("Enter a product ID.");

        const valid = await contract.isWarrantyValid(id);
        setStatus(
            "warrantyResult",
            valid ? "Warranty is valid." : "Warranty has expired.",
            valid
        );
    } catch (error) {
        console.error(error);
        setStatus(
            "warrantyResult",
            error.shortMessage || error.reason || error.message
        );
    }
}

async function loadProductList(elementId, ids) {
    const container = $(elementId);
    if (!container) return;

    container.replaceChildren();

    if (!ids.length) {
        container.textContent = "No products to display.";
        return;
    }

    for (const id of ids) {
        const row = document.createElement("div");
        row.style.padding = "10px 0";
        row.style.borderBottom = "1px solid #e5e7eb";

        try {
            const p = await contract.verifyProduct(id);
            const title = document.createElement("strong");
            title.textContent = `${p[1]} (${p[0]})`;

            const details = document.createElement("p");
            details.textContent =
                `Manufacturer: ${p[2]} | Current owner: ${p[3]}`;

            row.append(title, details);
        } catch {
            row.textContent = id;
        }

        container.appendChild(row);
    }
}

async function refreshDashboard() {
    try {
        requireConnection();

        const userRegistered =
            await contract.registeredUsers(connectedAddress);
        const manufacturerRegistered =
            await contract.registeredManufacturers(connectedAddress);

        setStatus(
            "accountRole",
            `User: ${userRegistered ? "Registered" : "Not registered"} | ` +
            `Manufacturer: ${manufacturerRegistered ? "Registered" : "Not registered"}`,
            true
        );

        const manufacturerIds = manufacturerRegistered
            ? await contract.getProductsByManufacturer(connectedAddress)
            : [];

        const ownedIds =
            await contract.getProductsOwnedBy(connectedAddress);

        await loadProductList("manufacturerProducts", manufacturerIds);
        await loadProductList("ownedProducts", ownedIds);
        await loadHistory();
    } catch (error) {
        console.error(error);
        setStatus("dashboardStatus", error.shortMessage || error.message);
    }
}

async function loadHistory() {
    const container = $("ownershipHistory");
    if (!container || !contract || !provider) return;

    container.textContent = "Loading history...";

    try {
        const registeredFilter = contract.filters.ProductRegistered();
        const transferFilter = contract.filters.OwnershipTransferred();

        const [registeredEvents, transferEvents] = await Promise.all([
            contract.queryFilter(registeredFilter, 0, "latest"),
            contract.queryFilter(transferFilter, 0, "latest")
        ]);

        const events = [
            ...registeredEvents.map(e => ({
                blockNumber: e.blockNumber,
                text: `Product ${e.args.productId} registered by ${e.args.manufacturer}`
            })),
            ...transferEvents.map(e => ({
                blockNumber: e.blockNumber,
                text: `Product ${e.args.productId} transferred from ${e.args.previousOwner} to ${e.args.newOwner}`
            }))
        ].sort((a, b) => a.blockNumber - b.blockNumber);

        container.replaceChildren();

        if (!events.length) {
            container.textContent = "No history events found.";
            return;
        }

        for (const event of events) {
            const item = document.createElement("p");
            item.textContent = `Block ${event.blockNumber}: ${event.text}`;
            container.appendChild(item);
        }
    } catch (error) {
        console.error(error);
        container.textContent =
            "History could not be loaded. Check the network and contract address.";
    }
}

function bind(id, event, handler) {
    const element = $(id);
    if (element) element.addEventListener(event, handler);
}

bind("connectWallet", "click", connectWallet);
bind("registerUser", "click", registerUser);
bind("registerManufacturer", "click", registerManufacturer);
bind("registerProduct", "click", registerProduct);
bind("verifyProduct", "click", verifyProduct);
bind("transferOwnership", "click", transferOwnership);
bind("checkWarranty", "click", checkWarranty);
bind("refreshDashboard", "click", refreshDashboard);

if (window.ethereum) {
    window.ethereum.on("accountsChanged", async () => {
        if (!connectedAddress) return;

        signer = null;
        contract = null;
        connectedAddress = null;

        $("walletAddress").textContent = "";
        setStatus("connectionStatus", "Wallet changed. Please reconnect.");
    });

    window.ethereum.on("chainChanged", () => {
        window.location.reload();
    });
}
