
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { network } from "hardhat";

const { viem } = await network.connect();

const [admin, issuer, anotherIssuer, verifier] =
  await viem.getWalletClients();

const publicClient = await viem.getPublicClient();

// Test data
const certificateId =
  ("0x" + "11".repeat(32)) as `0x${string}`;

const certificateHash =
  ("0x" + "aa".repeat(32)) as `0x${string}`;

const wrongHash =
  ("0x" + "bb".repeat(32)) as `0x${string}`;

const secondCertificateId =
  ("0x" + "22".repeat(32)) as `0x${string}`;

const zeroBytes32 =
  ("0x" + "00".repeat(32)) as `0x${string}`;

const zeroAddress =
  "0x0000000000000000000000000000000000000000" as const;

// Deploy a fresh contract for each test
async function deployRegistry() {
  return await viem.deployContract("AcademicCertificateRegistry");
}

async function authorizeIssuer(
  registry: Awaited<ReturnType<typeof deployRegistry>>,
  issuerAddress: `0x${string}`,
) {
  await registry.write.addIssuer([issuerAddress], {
    account: admin.account,
  });
}

async function issueTestCertificate(
  registry: Awaited<ReturnType<typeof deployRegistry>>,
  id: `0x${string}` = certificateId,
  hash: `0x${string}` = certificateHash,
) {
  await registry.write.issueCertificate([id, hash], {
    account: issuer.account,
  });
}

describe("AcademicCertificateRegistry", () => {
  // 1. Administrator and issuer management

  describe("Issuer Management", () => {

    it("should allow the administrator to add an issuer", async () => {
      const registry = await deployRegistry();

      await authorizeIssuer(registry, issuer.account.address);

      const isAuthorized = await registry.read.authorizedIssuers([
        issuer.account.address,
      ]);

      assert.equal(isAuthorized, true);
    });

    it("should emit IssuerAdded when an issuer is added", async () => {
      const registry = await deployRegistry();

      const hash = await registry.write.addIssuer([
        issuer.account.address,
      ], {
        account: admin.account,
      });

      const receipt = await publicClient.waitForTransactionReceipt({
        hash,
      });

      assert.equal(receipt.logs.length, 1);
    });

    it("should reject adding an issuer from a non-administrator", async () => {
      const registry = await deployRegistry();

      await assert.rejects(async () => {
        await registry.write.addIssuer(
          [issuer.account.address],
          { account: issuer.account },
        );
      });
    });

    it("should reject adding the zero address", async () => {
      const registry = await deployRegistry();

      await assert.rejects(async () => {
        await registry.write.addIssuer([zeroAddress], {
          account: admin.account,
        });
      });
    });

    it("should reject adding an already authorized issuer", async () => {
      const registry = await deployRegistry();

      await authorizeIssuer(registry, issuer.account.address);

      await assert.rejects(async () => {
        await authorizeIssuer(registry, issuer.account.address);
      });
    });

    it("should allow the administrator to remove an issuer", async () => {
      const registry = await deployRegistry();

      await authorizeIssuer(registry, issuer.account.address);

      await registry.write.removeIssuer(
        [issuer.account.address],
        { account: admin.account },
      );

      const isAuthorized = await registry.read.authorizedIssuers([
        issuer.account.address,
      ]);

      assert.equal(isAuthorized, false);
    });

    it("should reject removing an issuer from a non-administrator", async () => {
      const registry = await deployRegistry();

      await authorizeIssuer(registry, issuer.account.address);

      await assert.rejects(async () => {
        await registry.write.removeIssuer(
          [issuer.account.address],
          { account: issuer.account },
        );
      });
    });

    it("should reject removing an issuer that is not authorized", async () => {
      const registry = await deployRegistry();

      await assert.rejects(async () => {
        await registry.write.removeIssuer(
          [issuer.account.address],
          { account: admin.account },
        );
      });
    });
  });

  // 2. Certificate issuance
  describe("Certificate Issuance", () => {

    it("should allow an authorized issuer to issue a certificate", async () => {
      const registry = await deployRegistry();

      await authorizeIssuer(registry, issuer.account.address);

      await issueTestCertificate(registry);

      const certificate = await registry.read.getCertificate([
        certificateId,
      ]);

      assert.equal(certificate.certificateHash, certificateHash);
      assert.equal(
        certificate.issuer.toLowerCase(),
        issuer.account.address.toLowerCase(),
      );
      assert.equal(certificate.status, 1);
      assert.ok(certificate.issuedAt > 0n);
      assert.equal(certificate.revokedAt, 0n);
    });

    it("should emit CertificateIssued when a certificate is issued", async () => {
      const registry = await deployRegistry();

      await authorizeIssuer(registry, issuer.account.address);

      const hash = await registry.write.issueCertificate(
        [certificateId, certificateHash],
        { account: issuer.account },
      );

      const receipt = await publicClient.waitForTransactionReceipt({
        hash,
      });

      assert.equal(receipt.logs.length, 1);
    });

    it("should reject issuance by an unauthorized issuer", async () => {
      const registry = await deployRegistry();

      await assert.rejects(async () => {
        await registry.write.issueCertificate(
          [certificateId, certificateHash],
          { account: issuer.account },
        );
      });
    });

    it("should reject a zero certificate ID", async () => {
      const registry = await deployRegistry();

      await authorizeIssuer(registry, issuer.account.address);

      await assert.rejects(async () => {
        await registry.write.issueCertificate(
          [zeroBytes32, certificateHash],
          { account: issuer.account },
        );
      });
    });

    it("should reject a zero certificate hash", async () => {
      const registry = await deployRegistry();

      await authorizeIssuer(registry, issuer.account.address);

      await assert.rejects(async () => {
        await registry.write.issueCertificate(
          [certificateId, zeroBytes32],
          { account: issuer.account },
        );
      });
    });

    it("should reject duplicate certificate IDs", async () => {
      const registry = await deployRegistry();

      await authorizeIssuer(registry, issuer.account.address);

      await issueTestCertificate(registry);

      await assert.rejects(async () => {
        await issueTestCertificate(registry);
      });
    });

    it("should reject issuance after the issuer is removed", async () => {
      const registry = await deployRegistry();

      await authorizeIssuer(registry, issuer.account.address);

      await registry.write.removeIssuer(
        [issuer.account.address],
        { account: admin.account },
      );

      await assert.rejects(async () => {
        await registry.write.issueCertificate(
          [certificateId, certificateHash],
          { account: issuer.account },
        );
      });
    });
  });

  // 3. Certificate retrieval and verification

  describe("Certificate Verification", () => {

    it("should return Valid for a correct certificate hash", async () => {
      const registry = await deployRegistry();

      await authorizeIssuer(registry, issuer.account.address);
      await issueTestCertificate(registry);

      const result = await registry.read.verifyCertificate([
        certificateId,
        certificateHash,
      ]);

      assert.equal(result, 2);
    });

    it("should return HashMismatch for an incorrect hash", async () => {
      const registry = await deployRegistry();

      await authorizeIssuer(registry, issuer.account.address);
      await issueTestCertificate(registry);

      const result = await registry.read.verifyCertificate([
        certificateId,
        wrongHash,
      ]);

      assert.equal(result, 3);
    });

    it("should return NotFound for a non-existent certificate", async () => {
      const registry = await deployRegistry();

      const result = await registry.read.verifyCertificate([
        certificateId,
        certificateHash,
      ]);

      assert.equal(result, 0);
    });

    it("should reject retrieving a non-existent certificate", async () => {
      const registry = await deployRegistry();

      await assert.rejects(async () => {
        await registry.read.getCertificate([certificateId]);
      });
    });

    it("should allow any account to verify a certificate", async () => {
      const registry = await deployRegistry();

      await authorizeIssuer(registry, issuer.account.address);
      await issueTestCertificate(registry);

      const result = await registry.read.verifyCertificate(
        [certificateId, certificateHash],
        { account: verifier.account },
      );

      assert.equal(result, 2);
    });
  });

  // 4. Certificate revocation

  describe("Certificate Revocation", () => {

    it("should allow the original issuer to revoke a certificate", async () => {
      const registry = await deployRegistry();

      await authorizeIssuer(registry, issuer.account.address);
      await issueTestCertificate(registry);

      await registry.write.revokeCertificate([certificateId], {
        account: issuer.account,
      });

      const certificate = await registry.read.getCertificate([
        certificateId,
      ]);

      assert.equal(certificate.status, 2);
      assert.ok(certificate.revokedAt > 0n);
    });

    it("should emit CertificateRevoked when a certificate is revoked", async () => {
      const registry = await deployRegistry();

      await authorizeIssuer(registry, issuer.account.address);
      await issueTestCertificate(registry);

      const hash = await registry.write.revokeCertificate(
        [certificateId],
        { account: issuer.account },
      );

      const receipt = await publicClient.waitForTransactionReceipt({
        hash,
      });

      assert.equal(receipt.logs.length, 1);
    });

    it("should reject revocation by an account other than the original issuer", async () => {
      const registry = await deployRegistry();

      await authorizeIssuer(registry, issuer.account.address);
      await issueTestCertificate(registry);

      await assert.rejects(async () => {
        await registry.write.revokeCertificate(
          [certificateId],
          { account: anotherIssuer.account },
        );
      });
    });

    it("should reject revoking a non-existent certificate", async () => {
      const registry = await deployRegistry();

      await assert.rejects(async () => {
        await registry.write.revokeCertificate(
          [certificateId],
          { account: issuer.account },
        );
      });
    });

    it("should reject revoking an already revoked certificate", async () => {
      const registry = await deployRegistry();

      await authorizeIssuer(registry, issuer.account.address);
      await issueTestCertificate(registry);

      await registry.write.revokeCertificate(
        [certificateId],
        { account: issuer.account },
      );

      await assert.rejects(async () => {
        await registry.write.revokeCertificate(
          [certificateId],
          { account: issuer.account },
        );
      });
    });

    it("should return Revoked when verifying a revoked certificate", async () => {
      const registry = await deployRegistry();

      await authorizeIssuer(registry, issuer.account.address);
      await issueTestCertificate(registry);

      await registry.write.revokeCertificate(
        [certificateId],
        { account: issuer.account },
      );

      const result = await registry.read.verifyCertificate([
        certificateId,
        certificateHash,
      ]);

      assert.equal(result, 1);
    });

    it("should allow the original issuer to revoke after authorization is removed", async () => {
      const registry = await deployRegistry();

      await authorizeIssuer(registry, issuer.account.address);
      await issueTestCertificate(registry);

      await registry.write.removeIssuer(
        [issuer.account.address],
        { account: admin.account },
      );

      await registry.write.revokeCertificate(
        [certificateId],
        { account: issuer.account },
      );

      const certificate = await registry.read.getCertificate([
        certificateId,
      ]);

      assert.equal(certificate.status, 2);
    });

    it("should not allow a revoked certificate to become valid again", async () => {
      const registry = await deployRegistry();

      await authorizeIssuer(registry, issuer.account.address);
      await issueTestCertificate(registry);

      await registry.write.revokeCertificate(
        [certificateId],
        { account: issuer.account },
      );

      const result = await registry.read.verifyCertificate([
        certificateId,
        certificateHash,
      ]);

      assert.equal(result, 1);
    });
  });
});
