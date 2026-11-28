
import { ethers } from "ethers";
import artifact from "./abi/AcademicCertificateRegistry.json";
import "./style.css";

// ==========================================
// 1. Contract Configuration
// ==========================================

const CONTRACT_ADDRESS =
    "0x8d83e728582E20821dD4C8Bc53265228CB347c49";

const CONTRACT_ABI = artifact.abi;

const SEPOLIA_CHAIN_ID = 11155111;

const SEPOLIA_CHAIN_HEX = "0xaa36a7";

// ==========================================
// 2. Global Variables
// ==========================================

let provider = null;
let signer = null;
let contract = null;
let currentAccount = null;


// ==========================================
// 3. Common Helper Functions
// ==========================================

// Display messages on the page
function showMessage(elementId, message) {
    const element = document.getElementById(elementId);

    if (element) {
        element.innerText = message;
    }
}

// Display errors
function handleError(error, elementId = null) {
    console.error(error);

    const message =
        error.shortMessage ||
        error.reason ||
        error.message ||
        "An unexpected error occurred.";

    if (elementId) {
        showMessage(elementId, "Error: " + message);
    } else {
        alert("Error: " + message);
    }
}

// Check whether a wallet is connected
function checkConnection() {
    if (!contract || !signer) {
        alert("Please connect your MetaMask wallet first.");
        return false;
    }

    return true;
}

// Validate Ethereum address
function validateAddress(address) {
    if (!ethers.isAddress(address)) {
        throw new Error("Invalid Ethereum address.");
    }

    return ethers.getAddress(address);
}

// Generate a unique bytes32 certificate ID
function generateCertificateId(id) {
    if (!id || !id.trim()) {
        throw new Error("Certificate ID cannot be empty.");
    }

    return ethers.keccak256(
        ethers.toUtf8Bytes(id.trim())
    );
}

// Calculate SHA-256 hash of an uploaded certificate file
async function calculateFileHash(file) {
    if (!file) {
        throw new Error("Please upload a certificate file.");
    }

    const buffer = await file.arrayBuffer();

    const hashBuffer = await crypto.subtle.digest(
        "SHA-256",
        buffer
    );

    const hashArray = Array.from(
        new Uint8Array(hashBuffer)
    );

    const hashHex = hashArray
        .map(byte => byte.toString(16).padStart(2, "0"))
        .join("");

    return "0x" + hashHex;
}

// Submit a transaction and wait for confirmation
async function executeTransaction(tx, description) {
    showMessage(
        "transactionResult",
        description + "\nTransaction Hash: " + tx.hash +
        "\nStatus: Pending..."
    );

    const receipt = await tx.wait();

    if (!receipt || receipt.status !== 1) {
        throw new Error("Transaction failed.");
    }

    const message =
        description + "\n" +
        "Transaction Hash: " + tx.hash + "\n" +
        "Block Number: " + receipt.blockNumber + "\n" +
        "Status: Confirmed";

    showMessage("transactionResult", message);

    alert(description + "\nTransaction confirmed!");

    return receipt;
}


// ==========================================
// 4. Connect MetaMask Wallet
// ==========================================

async function connectWallet() {
    try {
        if (!window.ethereum) {
            throw new Error(
                "MetaMask is not installed. Please install MetaMask."
            );
        }

        // Request wallet connection
        await window.ethereum.request({
            method: "eth_requestAccounts"
        });

        provider = new ethers.BrowserProvider(
            window.ethereum
        );

        // Check network
        let network = await provider.getNetwork();

        if (Number(network.chainId) !== SEPOLIA_CHAIN_ID) {

            await window.ethereum.request({
                method: "wallet_switchEthereumChain",
                params: [
                    { chainId: SEPOLIA_CHAIN_HEX }
                ]
            });

            // Refresh provider after switching network
            provider = new ethers.BrowserProvider(
                window.ethereum
            );

            network = await provider.getNetwork();

            if (Number(network.chainId) !== SEPOLIA_CHAIN_ID) {
                throw new Error(
                    "Please switch to the Sepolia network."
                );
            }
        }

        signer = await provider.getSigner();

        currentAccount = await signer.getAddress();

        // Initialize smart contract
        contract = new ethers.Contract(
            CONTRACT_ADDRESS,
            CONTRACT_ABI,
            signer
        );

        showMessage(
            "walletAddress",
            "Connected Wallet: " + currentAccount
        );

        const connectButton =
            document.getElementById("connectBtn");

        if (connectButton) {
            connectButton.innerText = "Wallet Connected";
        }

        alert("Wallet connected successfully!");

    } catch (error) {
        handleError(error);
    }
}


// ==========================================
// 5. Issuer Management
// ==========================================

// Add an authorized issuer
async function addIssuer() {
    try {
        if (!checkConnection()) return;

        const input =
            document.getElementById("issuerAddress").value.trim();

        const issuer = validateAddress(input);

        const tx = await contract.addIssuer(issuer);

        await executeTransaction(
            tx,
            "Issuer added successfully."
        );

        showMessage("issuerResult", "Issuer authorized: " + issuer);

    } catch (error) {
        handleError(error, "issuerResult");
    }
}


// Remove an authorized issuer
async function removeIssuer() {
    try {
        if (!checkConnection()) return;

        const input =
            document.getElementById("issuerAddress").value.trim();

        const issuer = validateAddress(input);

        const tx = await contract.removeIssuer(issuer);

        await executeTransaction(
            tx,
            "Issuer removed successfully."
        );

        showMessage(
            "issuerResult",
            "Issuer authorization removed: " + issuer
        );

    } catch (error) {
        handleError(error, "issuerResult");
    }
}


// Check issuer authorization status
async function checkIssuer() {
    try {
        if (!checkConnection()) return;

        const input =
            document.getElementById("issuerAddress").value.trim();

        const issuer = validateAddress(input);

        const authorized =
            await contract.authorizedIssuers(issuer);

        showMessage(
            "issuerResult",
            authorized
                ? "This issuer is authorized."
                : "This issuer is not authorized."
        );

    } catch (error) {
        handleError(error, "issuerResult");
    }
}


// ==========================================
// 6. Issue Academic Certificate
// ==========================================

async function issueCertificate() {
    try {
        if (!checkConnection()) return;

        const id =
            document.getElementById("certificateId").value.trim();

        const file =
            document.getElementById("certificateFile").files[0];

        if (!id || !file) {
            throw new Error(
                "Please enter Certificate ID and upload a file."
            );
        }

        // Generate certificate ID
        const certificateId = generateCertificateId(id);

        // Calculate SHA-256 file hash
        const certificateHash =
            await calculateFileHash(file);

        // Call smart contract
        const tx = await contract.issueCertificate(
            certificateId,
            certificateHash
        );

        await executeTransaction(
            tx,
            "Certificate issued successfully."
        );

        showMessage(
            "certificateResult",
            "Certificate ID: " + id + "\n" +
            "Certificate Hash: " + certificateHash
        );

    } catch (error) {
        handleError(error, "transactionResult");
    }
}


// ==========================================
// 7. Retrieve Certificate Information
// ==========================================

async function getCertificate() {
    try {
        if (!checkConnection()) return;

        const id =
            document.getElementById("searchId").value.trim();

        if (!id) {
            throw new Error("Please enter Certificate ID.");
        }

        const certificateId =
            generateCertificateId(id);

        // Read certificate information
        const result =
            await contract.getCertificate(certificateId);

        const statusMap = [
            "Non-Existent",
            "Valid",
            "Revoked"
        ];

        const issuedAt = new Date(
            Number(result.issuedAt) * 1000
        ).toLocaleString();

        const revokedAt =
            Number(result.revokedAt) === 0
                ? "Not Revoked"
                : new Date(
                    Number(result.revokedAt) * 1000
                ).toLocaleString();

        const information =
            "Certificate ID: " + id + "\n" +
            "Certificate Hash: " + result.certificateHash + "\n" +
            "Issuer: " + result.issuer + "\n" +
            "Issued At: " + issuedAt + "\n" +
            "Revoked At: " + revokedAt + "\n" +
            "Status: " + statusMap[Number(result.status)];

        showMessage("certificateResult", information);

    } catch (error) {
        handleError(error, "certificateResult");
    }
}


// ==========================================
// 8. Verify Academic Certificate
// ==========================================

async function verifyCertificate() {
    try {
        if (!checkConnection()) return;

        const id =
            document.getElementById("verifyId").value.trim();

        const file =
            document.getElementById("verifyFile").files[0];

        if (!id || !file) {
            throw new Error(
                "Please enter Certificate ID and upload a file."
            );
        }

        // Generate certificate ID
        const certificateId =
            generateCertificateId(id);

        // Calculate uploaded file hash
        const fileHash =
            await calculateFileHash(file);

        // Verify through smart contract
        const result =
            await contract.verifyCertificate(
                certificateId,
                fileHash
            );

        const results = [
            "Certificate Not Found",
            "Certificate Has Been Revoked",
            "Certificate Is Valid",
            "Certificate Hash Mismatch"
        ];

        const messages = [
            "The certificate does not exist on the blockchain.",
            "This certificate has been revoked.",
            "The certificate is authentic and valid.",
            "The uploaded file does not match the registered certificate."
        ];

        const index = Number(result);

        showMessage(
            "verificationResult",
            results[index] + "\n" + messages[index]
        );

    } catch (error) {
        handleError(error, "verificationResult");
    }
}


// ==========================================
// 9. Revoke Academic Certificate
// ==========================================

async function revokeCertificate() {
    try {
        if (!checkConnection()) return;

        const id =
            document.getElementById("revokeId").value.trim();

        if (!id) {
            throw new Error("Please enter Certificate ID.");
        }

        const certificateId =
            generateCertificateId(id);

        // Call revokeCertificate()
        const tx = await contract.revokeCertificate(
            certificateId
        );

        await executeTransaction(
            tx,
            "Certificate revoked successfully."
        );

    } catch (error) {
        handleError(error, "transactionResult");
    }
}


// ==========================================
// 10. Wallet Account and Network Events
// ==========================================

if (window.ethereum) {

    // Detect account changes
    window.ethereum.on("accountsChanged", (accounts) => {

        if (accounts.length === 0) {
            provider = null;
            signer = null;
            contract = null;
            currentAccount = null;

            showMessage(
                "walletAddress",
                "Wallet not connected."
            );

            return;
        }

        // Require reconnecting to refresh signer and contract
        provider = null;
        signer = null;
        contract = null;
        currentAccount = null;

        showMessage(
            "walletAddress",
            "Account changed. Please reconnect your wallet."
        );

        const button =
            document.getElementById("connectBtn");

        if (button) {
            button.innerText = "Connect MetaMask";
        }
    });

    // Detect network changes
    window.ethereum.on("chainChanged", () => {
        window.location.reload();
    });
}


// ==========================================
// 11. Bind HTML Buttons to Functions
// ==========================================

document.addEventListener("DOMContentLoaded", () => {

    const bindButton = (id, callback) => {
        const button = document.getElementById(id);

        if (button) {
            button.addEventListener("click", callback);
        } else {
            console.warn(
                "Button not found in HTML: " + id
            );
        }
    };

    bindButton("connectBtn", connectWallet);

    bindButton("addIssuerBtn", addIssuer);

    bindButton("removeIssuerBtn", removeIssuer);

    bindButton("checkIssuerBtn", checkIssuer);

    bindButton("issueBtn", issueCertificate);

    bindButton("verifyBtn", verifyCertificate);

    bindButton("searchBtn", getCertificate);

    bindButton("revokeBtn", revokeCertificate);

});
