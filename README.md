# Academic Certificate Verification System

## 1. Project Overview
The Academic Certificate Verification System is a blockchain-based application developed using Solidity. It provides a decentralized mechanism for issuing, verifying, and revoking academic certificates on the Ethereum blockchain.

The system is designed to improve the authenticity, integrity, and traceability of academic credentials. Authorized educational institutions can issue certificates by registering certificate identifiers and cryptographic hashes on-chain. Anyone can subsequently verify whether a certificate is authentic by comparing the hash of the submitted document with the hash stored on the blockchain.

The smart contract also supports issuer authorization management and certificate revocation. This ensures that only authorized institutions can issue certificates and that certificate status changes can be publicly audited.

## 2. Student Information
| Field | Information |
|---|---|
| Student Name | BAO, Yiting |
| Student ID | 21317937 |
| Course | CSIT5760 – Blockchain and Smart Contracts |
| Project Title | Academic Certificate Verification System |
|

## 3. Software Prerequisites
The following software and tools are required to build and run this project:

| Software | Version / Requirement |
|---|---|
| Node.js | Version 24.18.0 |
| npm | Version 11.16.0 |
| Hardhat | Hardhat 3.20.0 |
| Solidity | 0.8.34 |
| Python | 3.10.9 |
| Slither | 0.11.6 |
|

## 4. Installation
Install the project dependencies using npm:
```bash
npm ci
```

This command installs the exact dependency versions specified in package-lock.json.

If package-lock.json is unavailable, use:

```bash
npm install
```

## 5. Compilation
Compile the Solidity smart contract using Hardhat:
```bash
npx hardhat compile
```
The main smart contract is:
```text
contracts/AcademicCertificateRegistry.sol
```
The contract uses Solidity ^0.8.34 and OpenZeppelin's Ownable implementation for ownership-based access control.

## 6. Testing
The project includes tests for the smart contract's main functionalities, including issuer management, certificate issuance, certificate verification, and certificate revocation.

### 6.1 Run Unit Tests
Execute:
```bash
npx hardhat test
```

The test file is:
```text
test/AcademicCertificateRegistry.ts
```

The tests cover:
- Successful issuer authorization and removal.
- Rejection of unauthorized issuer operations.
- Successful certificate issuance.
- Rejection of zero certificate identifiers and hashes.
- Prevention of duplicate certificate registration.
- Successful certificate retrieval.
- Verification of valid certificates.
- Detection of nonexistent certificates.
- Detection of incorrect certificate hashes.
- Detection of revoked certificates.
- Prevention of unauthorized certificate revocation.
- Prevention of repeated certificate revocation.

### 6.2 Measure Code Coverage
Run the Hardhat coverage command:
```bash
npx hardhat test --coverage
```

The coverage report provides information about the proportion of the contract code exercised by the automated tests. The data is shown in the table below.

| Contract | Line | Statement | Total tests | Passed |
| --- | --- | --- | --- | --- |
| AcademicCertificateRegistry.sol | 98.31% | 96.61% | 28 | 28|
|

## 7. Deployment
The smart contract is deployed on the Ethereum Sepolia Testnet.

### 7.1 Configure the Environment
Before deployment, configure the Sepolia RPC endpoint and deployment account credentials.

The required configuration includes:
- Sepolia RPC URL.
- Deployment account private key.
- Etherscan API key for source-code verification.

### 7.2 Deploy Using Hardhat Ignition
Run the following command from the project root directory:

```bash
npx hardhat ignition deploy ignition/modules/AcademicCertificateRegistry.ts --network sepolia
```

After successful deployment, Hardhat Ignition records the deployment information under:

```text
ignition/deployments/chain-11155111/
```

The deployed contract address can be retrieved from:
```text
ignition/deployments/chain-11155111/deployed_addresses.json
```

### 7.3 Network Information
| Field | Value |
|---|---|
| Blockchain | Ethereum |
| Network | Sepolia Testnet |
| Chain ID | 11155111 |
| Contract Name | AcademicCertificateRegistry |
| Solidity Compiler | 0.8.34 |
| Deployment Tool | Hardhat Ignition |
| Deployment Date | 25-11-2026 |
| Deployer Address | 0x38c6fb4a999a444f741a9dc2bba326afd7665e84 |
| Contract Address | 0x8d83e728582E20821dD4C8Bc53265228CB347c49 |
| Deployment Transaction Hash | 0xa582df87c3c9d57a832e32b0995b87f6259fe7fc965a4064188e1aedac6a7b82 |
| Deployment Block | 12196777 |
| Optimizer Runs | 200 |
| Deployment Tool | Hardhat 3 Ignition|
| Direct Etherscan URL | https://sepolia.etherscan.io/address/0x8d83e728582E20821dD4C8Bc53265228CB347c49 |


### 7.4 Deployed Contract Address
Sepolia Contract Address:
```text
0x8d83e728582E20821dD4C8Bc53265228CB347c49
```

### 7.5 Etherscan Source-Code Verification
The deployed contract source code has been submitted for verification on Etherscan.

Verified contract page:
```text
https://sepolia.etherscan.io/address/0x8d83e728582E20821dD4C8Bc53265228CB347c49#code
```

## 8. External Libraries and Dependencies
The project uses the following main development tools and external libraries:

| Library / Tool | Version |
|---|---|
| Hardhat | 3.20.0 |
| Solidity | 0.8.34 |
| @openzeppelin/contracts | 5.4.0 |
| @nomicfoundation/hardhat-toolbox-viem | 5.0.7 |
| viem | 2.58.4 |
| TypeScript | 6.0.3 |
|

## 9. Roles and Account Assumptions
### 9.1 Contract Owner (Administrator)
The account that deploys the contract becomes the initial owner. The owner is responsible for:

- Authorizing new certificate issuers through addIssuer().
- Removing issuer authorization through removeIssuer().

Only the contract owner can execute these administrative operations.

### 9.2 Authorized Issuer
An authorized issuer represents an educational institution permitted to issue academic certificates. An authorized issuer can:

- Register a new certificate through issueCertificate().
- Retrieve certificate information through getCertificate().
- Revoke certificates originally issued by that issuer through revokeCertificate().

Removing an issuer prevents it from issuing new certificates. It does not automatically revoke certificates previously issued by that institution. The original issuer can still revoke its own previously issued certificates.

### 9.3 Public Verifier
Any blockchain account can verify a certificate using verifyCertificate(). Public verification does not require issuer authorization or contract ownership.

### 9.4 Example Account Arrangement
For demonstration purposes, the following account arrangement can be used:

| Account | Role |
|---|---|
| Account 1 | Contract Owner / Administrator |
| Account 2 | Authorized Issuer |
| Account 3 | Public Verifier |

These are example roles. The actual account addresses depend on the accounts used during deployment and interaction.

## 10. Interacting with the Smart Contract

The project provides a JavaScript interaction script (interact.js). It demonstrates the main functionalities of the deployed AcademicCertificateRegistry contract on the Ethereum Sepolia Testnet.

Instead of requiring users to manually execute each contract function, the script automates the complete certificate lifecycle, including issuer authorization, certificate issuance, retrieval, verification, and revocation.

### 10.1 Configure the Interaction Script
The script is named:
```text
scripts/interact.js
```

It requires the following configuration values:
- RPC_URL: Sepolia RPC endpoint.
- CONTRACT_ADDRESS: Address of the deployed AcademicCertificateRegistry contract.
- OWNER_PRIVATE_KEY: Private key of the contract owner.
- ISSUER_PRIVATE_KEY: Private key of an authorized issuer.

The contract ABI is loaded automatically from the Hardhat compilation artifacts:

```javascript
const artifact = await artifacts.readArtifact(
    "AcademicCertificateRegistry"
);

const ABI = artifact.abi;
```
The script creates a public client for reading contract data and two wallet clients for submitting transactions on behalf of the owner and issuer.

### 10.2 Run the Interaction Script
From the project root directory, execute:
```bash
npx hardhat run scripts/interact.js --network sepolia
```
The script automatically performs the following operations.

### 10.3 Complete Interaction Workflow and Results
The interaction script was successfully executed on the Ethereum Sepolia Testnet.

**Execution Information**
| Field | Actual Result |
|---|---|
| Network | Sepolia Testnet |
| Contract Address | 0x8d83e728582E20821dD4C8Bc53265228CB347c49 |
| Owner Address | 0x38C6Fb4a999A444f741A9DC2bba326AFD7665e84 |
| Issuer Address | 0xD0e945a9022c0F8d800b97624be71C90C2838c57 |
| Execution Result | Successfully Completed |
|

The following steps summarize the actual execution results.

**Step 1: Check Contract Owner**
The script retrieved the contract owner and compared it with the configured owner account.

- Retrieved contract owner: 0x38C6Fb4a999A444f741A9DC2bba326AFD7665e84
- Owner account matched: true

The ownership check passed, confirming that the configured administrator account corresponds to the actual contract owner.

**Step 2: Authorize an Issuer**
The script checked the authorization status of the issuer account.

- Issuer address: 0xD0e945a9022c0F8d800b97624be71C90C2838c57
- Existing authorization: true
- Execution result: The issuer was already authorized, so the script skipped the addIssuer() transaction.

This confirms that the issuer account had permission to issue certificates.

**Step 3: Prepare Certificate Data**
The script generated a unique certificate identifier and two document hashes for demonstration.

| Field | Generated Value |
|---|---|
| Certificate ID |0x1453d4b76b79e7707b07e75628db901c05bbc5542b4952f549649f5ec52fec4b |
| Original Certificate Hash | 0x40c84c821020b86675f0e42b97315842288dbefc151f08e634b331cc7d2bc2df |
| Incorrect Certificate Hash | 0xcc41bf7a9fda999af8ce9643934fe954ae1cd12482bbbc9cdfb59dd8dfbc131e |

The original and incorrect hashes were generated separately to demonstrate both successful verification and hash-mismatch detection.

**Step 4: Issue an Academic Certificate**
The authorized issuer successfully submitted a certificate issuance transaction.

- Transaction status: success
- Block number: 12223565
- Transaction hash:
0xc24272dee367f43bbb7b808c5887f556178ddf153c7102224ff23972044369b2

The certificate was successfully registered on-chain with an initial status of Valid.

**Step 5: Retrieve Certificate Information**
The script retrieved the newly registered certificate.

| Field | Actual Result |
|---|---|
| Certificate ID | 0x1453d4b76b79e7707b07e75628db901c05bbc5542b4952f549649f5ec52fec4b |
| Certificate Hash | 0x40c84c821020b86675f0e42b97315842288dbefc151f08e634b331cc7d2bc2df |
| Issuer | 0xD0e945a9022c0F8d800b97624be71C90C2838c57 |
| Issued At | 2026-11-27 13:18:36 UTC |
| Revoked At | 0 |
| Certificate Status | Valid |

The returned information matched the certificate data submitted during issuance.

**Step 6: Verify the Correct Certificate**
The script submitted the original certificate hash for verification.

- Verification result: Valid

This confirms that the certificate exists, has not been revoked, and its stored hash matches the provided hash.

**Step 7: Verify an Incorrect Certificate**
The script submitted the incorrect document hash.

- Verification result: HashMismatch

This demonstrates that the contract can detect a mismatch between the registered certificate hash and the submitted document hash.

**Step 8: Revoke the Academic Certificate**
The original issuer successfully revoked the certificate.

- Transaction status: success
- Block number: 12223566
- Transaction hash: 0x93f629cba82b7f64041930e1435fc3240ab5a3b91ea75cae5342bce381d23fe9

The certificate status was changed from Valid to Revoked, and the revocation timestamp was recorded.

**Step 9: Verify the Revoked Certificate**
The script submitted the original certificate hash again after revocation.

- Verification result: Revoked

Although the submitted hash still matched the original registered hash, the contract correctly identified the certificate as revoked.

**Step 10: Check the Final Certificate Status**
The script retrieved the certificate information again to confirm its final state.

| Field | Actual Result |
|---|---|
| Certificate ID | 0x1453d4b76b79e7707b07e75628db901c05bbc5542b4952f549649f5ec52fec4b |
| Final Status | Revoked |
| Revoked At | 2026-11-27 13:19:00 UTC |

The final status confirmed that the revocation operation was successfully recorded on-chain.

### 10.4 Summary of Demonstration Results
The following table summarizes the actual outcomes of the ten-step interaction workflow.

| Step | Operation | Actual Result |
|---|---|---|
| 1 | Check contract owner | Address matched |
| 2 | Check issuer authorization | Already authorized |
| 3 | Generate certificate data | Successfully generated |
| 4 | Issue certificate | Transaction successful |
| 5 | Retrieve certificate | Certificate retrieved successfully |
| 6 | Verify correct hash | Valid |
| 7 | Verify incorrect hash | HashMismatch |
| 8 | Revoke certificate | Transaction successful |
| 9 | Verify revoked certificate | Revoked |
| 10 | Check final certificate status | Revoked |

The script completed with the following terminal message:

```text
Demonstration Completed Successfully
```

### 10.5 Transaction Verification

The two state-changing transactions can be independently inspected on Sepolia Etherscan:

- **Certificate Issuance:** https://sepolia.etherscan.io/tx/0xc24272dee367f43bbb7b808c5887f556178ddf153c7102224ff23972044369b2
- **Certificate Revocation:** https://sepolia.etherscan.io/tx/0x93f629cba82b7f64041930e1435fc3240ab5a3b91ea75cae5342bce381d23fe9

These transaction records provide public evidence of the successful on-chain issuance and revocation operations.

## 11. Known Limitations

The current implementation has the following limitations:

1. **Single Administrative Owner:** Issuer authorization is controlled by one contract owner. The current implementation does not provide multi-signature administration or decentralized governance.

2. **Permanent Revocation:** Certificate revocation is irreversible. There is no function to reactivate a revoked certificate.

3. **Network Dependency:** Certificate operations and verification require access to the Ethereum network. Testnet availability and transaction confirmation times may vary.
   
## 12. Security Considerations
Security has been considered throughout the smart contract design and implementation.

### 12.1 Access Control
The contract uses OpenZeppelin's Ownable mechanism to restrict administrative operations to the contract owner. Issuer permissions are separately managed through the authorizedIssuers mapping.

### 12.2 Input Validation
The contract validates important inputs, including:

- Zero issuer addresses.
- Zero certificate identifiers.
- Zero certificate hashes.
- Duplicate certificate identifiers.
- Unauthorized issuer operations.

Custom errors are used to provide clear failure conditions.

### 12.3 Certificate State Management
Certificates follow a controlled lifecycle:

```text
NonExistent → Valid → Revoked
```

A certificate cannot be registered more than once using the same identifier, and a revoked certificate cannot be revoked again or reactivated.

### 12.4 Event Logging
The contract emits events for issuer authorization changes, certificate issuance, and certificate revocation. These events provide an auditable record of important contract operations.

### 12.5 Timestamp Usage
The contract uses block.timestamp to record certificate issuance and revocation times. These timestamps are used for record-keeping rather than security-critical deadline comparisons or certificate-validity decisions.

