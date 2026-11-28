import { createPublicClient, createWalletClient, http, keccak256, toBytes } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { sepolia } from "viem/chains";
import { artifacts } from "hardhat";
import "dotenv/config";

const RPC_URL = process.env.RPC_URL;
const OWNER_PRIVATE_KEY = process.env.OWNER_PRIVATE_KEY;
const ISSUER_PRIVATE_KEY = process.env.ISSUER_PRIVATE_KEY;
const CONTRACT_ADDRESS = "0x8d83e728582E20821dD4C8Bc53265228CB347c49";

const artifact = await artifacts.readArtifact(
    "AcademicCertificateRegistry"
);

const ABI = artifact.abi;

const publicClient = createPublicClient({
    chain: sepolia,
    transport: http(RPC_URL)
});


const owner = privateKeyToAccount(OWNER_PRIVATE_KEY);
const issuer = privateKeyToAccount(ISSUER_PRIVATE_KEY);

const ownerClient = createWalletClient({
    account: owner,
    chain: sepolia,
    transport: http(RPC_URL)
});

const issuerClient = createWalletClient({
    account: issuer,
    chain: sepolia,
    transport: http(RPC_URL)
});

function printSection(title) {
    console.log(title);
}

function formatStatus(status) {
    const statuses = ["NonExistent", "Valid", "Revoked"];
    return statuses[Number(status)] ?? "Unknown";
}

function formatVerification(result) {
    const results = ["NotFound", "Revoked", "Valid", "HashMismatch"];
    return results[Number(result)] ?? "Unknown";
}

async function waitForTransaction(hash) {
    console.log("Transaction hash:", hash);

    const receipt = await publicClient.waitForTransactionReceipt({ hash });

    console.log("Transaction status:", receipt.status);
    console.log("Block number:", receipt.blockNumber.toString());

    if (receipt.status !== "success") {
        throw new Error("Transaction failed.");
    }

    return receipt;
}

async function main() {

    console.log("Academic Certificate Verification System");
    console.log("Network: Sepolia");
    console.log("Contract:", CONTRACT_ADDRESS);
    console.log("Owner:", owner.address);
    console.log("Issuer:", issuer.address);

    printSection("Step 1: Check Contract Owner");

    const contractOwner = await publicClient.readContract({
        address: CONTRACT_ADDRESS,
        abi: ABI,
        functionName: "owner"
    });

    console.log("Contract owner:", contractOwner);
    console.log(
        "Owner matches configured account:",
        contractOwner.toLowerCase() === owner.address.toLowerCase()
    );

    if (contractOwner.toLowerCase() !== owner.address.toLowerCase()) {
        throw new Error("Configured owner private key does not match contract owner.");
    }

    printSection("Step 2: Authorize Issuer");

    const alreadyAuthorized = await publicClient.readContract({
        address: CONTRACT_ADDRESS,
        abi: ABI,
        functionName: "authorizedIssuers",
        args: [issuer.address]
    });

    if (!alreadyAuthorized) {
        const hash = await ownerClient.writeContract({
            address: CONTRACT_ADDRESS,
            abi: ABI,
            functionName: "addIssuer",
            args: [issuer.address]
        });

        await waitForTransaction(hash);
    } else {
        console.log("Issuer is already authorized. Skipping addIssuer.");
    }

    const issuerAuthorized = await publicClient.readContract({
        address: CONTRACT_ADDRESS,
        abi: ABI,
        functionName: "authorizedIssuers",
        args: [issuer.address]
    });

    console.log("Issuer authorized:", issuerAuthorized);

    printSection("Step 3: Prepare Certificate");

    // Generate a unique certificate ID for this demonstration
    const certificateId = keccak256(
        toBytes(`HKUST-Certificate-${Date.now()}`)
    );

    // Simulate the hash of an academic certificate file
    const originalDocument = "HKUST Academic Certificate - Student 21317937";
    const certificateHash = keccak256(toBytes(originalDocument));

    const incorrectHash = keccak256(toBytes("Incorrect Academic Certificate"));

    console.log("Certificate ID:", certificateId);
    console.log("Certificate Hash:", certificateHash);
    console.log("Incorrect Hash:", incorrectHash);

    printSection("Step 4: Issue Academic Certificate");

    const issueHash = await issuerClient.writeContract({
        address: CONTRACT_ADDRESS,
        abi: ABI,
        functionName: "issueCertificate",
        args: [certificateId, certificateHash]
    });

    await waitForTransaction(issueHash);

    console.log("Certificate issued successfully.");

    printSection("Step 5: Retrieve Certificate");

    const certificate = await publicClient.readContract({
        address: CONTRACT_ADDRESS,
        abi: ABI,
        functionName: "getCertificate",
        args: [certificateId]
    });

    console.log("Certificate ID:", certificateId);
    console.log("Certificate Hash:", certificate.certificateHash);
    console.log("Issuer:", certificate.issuer);
    console.log("Issued At:", new Date(Number(certificate.issuedAt) * 1000).toISOString());
    console.log("Revoked At:", certificate.revokedAt.toString());
    console.log("Status:", formatStatus(certificate.status));

    printSection("Step 6: Verify Correct Certificate");

    const validResult = await publicClient.readContract({
        address: CONTRACT_ADDRESS,
        abi: ABI,
        functionName: "verifyCertificate",
        args: [certificateId, certificateHash]
    });

    console.log("Verification result:", formatVerification(validResult));

    printSection("Step 7: Verify Incorrect Certificate");

    const mismatchResult = await publicClient.readContract({
        address: CONTRACT_ADDRESS,
        abi: ABI,
        functionName: "verifyCertificate",
        args: [certificateId, incorrectHash]
    });

    console.log("Verification result:", formatVerification(mismatchResult));

    printSection("Step 8: Revoke Academic Certificate");

    const revokeHash = await issuerClient.writeContract({
        address: CONTRACT_ADDRESS,
        abi: ABI,
        functionName: "revokeCertificate",
        args: [certificateId]
    });

    await waitForTransaction(revokeHash);

    console.log("Certificate revoked successfully.");

    printSection("Step 9: Verify Revoked Certificate");

    const revokedResult = await publicClient.readContract({
        address: CONTRACT_ADDRESS,
        abi: ABI,
        functionName: "verifyCertificate",
        args: [certificateId, certificateHash]
    });

    console.log("Verification result:", formatVerification(revokedResult));

    printSection("Step 10: Check Final Certificate Status");

    const finalCertificate = await publicClient.readContract({
        address: CONTRACT_ADDRESS,
        abi: ABI,
        functionName: "getCertificate",
        args: [certificateId]
    });

    console.log("Certificate ID:", certificateId);
    console.log("Status:", formatStatus(finalCertificate.status));
    console.log("Revoked At:", new Date(Number(finalCertificate.revokedAt) * 1000).toISOString());

    console.log("Demonstration Completed Successfully");
}

main().catch((error) => {
    console.error("\nDemonstration failed:");
    console.error(error);
    process.exitCode = 1;
});
