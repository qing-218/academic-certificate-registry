
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.34;

import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title AcademicCertificateRegistry
 * @dev A smart contract for issuing, verifying and revoking academic certificates.
 */
contract AcademicCertificateRegistry is Ownable {


    enum CertificateStatus {
        NonExistent,
        Valid,
        Revoked
    }

    enum VerificationResult {
        NotFound,
        Revoked,
        Valid,
        HashMismatch
    }

    struct Certificate {
        bytes32 certificateHash;
        address issuer;
        uint256 issuedAt;
        uint256 revokedAt;
        CertificateStatus status;
    }


    mapping(address => bool) public authorizedIssuers;

    mapping(bytes32 => Certificate) private certificates;

    // Custom errors
    error ZeroAddress();
    error ZeroCertificateId();
    error ZeroCertificateHash();
    error IssuerAlreadyAuthorized();
    error IssuerNotAuthorized();
    error CertificateAlreadyExists();
    error CertificateNotFound();
    error NotCertificateIssuer();
    error CertificateAlreadyRevoked();

    event IssuerAdded(address indexed issuer);
    event IssuerRemoved(address indexed issuer);

    event CertificateIssued(
        bytes32 indexed certificateId,
        bytes32 certificateHash,
        address indexed issuer,
        uint256 issuedAt
    );

    event CertificateRevoked(
        bytes32 indexed certificateId,
        address indexed issuer,
        uint256 revokedAt
    );

    constructor() Ownable(msg.sender) {}

    /**
     * @notice Authorize a new certificate issuer.
     * @param issuer Address of the institution to authorize.
     */
    function addIssuer(address issuer) external onlyOwner {
        if (issuer == address(0)) {
            revert ZeroAddress();
        }

        if (authorizedIssuers[issuer]) {
            revert IssuerAlreadyAuthorized();
        }

        authorizedIssuers[issuer] = true;

        emit IssuerAdded(issuer);
    }

    /**
     * @notice Remove an issuer's authorization.
     * @param issuer Address of the institution to remove.
     */

    function removeIssuer(address issuer) external onlyOwner {
        if (issuer == address(0)) {
            revert ZeroAddress();
        }

        if (!authorizedIssuers[issuer]) {
            revert IssuerNotAuthorized();
        }

        authorizedIssuers[issuer] = false;

        emit IssuerRemoved(issuer);
    }

    function issueCertificate(
        bytes32 certificateId,
        bytes32 certificateHash
    ) external {
        if (!authorizedIssuers[msg.sender]) {
            revert IssuerNotAuthorized();
        }

        if (certificateId == bytes32(0)) {
            revert ZeroCertificateId();
        }

        if (certificateHash == bytes32(0)) {
            revert ZeroCertificateHash();
        }

        if (certificates[certificateId].issuer != address(0)) {
            revert CertificateAlreadyExists();
        }

        certificates[certificateId] = Certificate({
            certificateHash: certificateHash,
            issuer: msg.sender,
            issuedAt: block.timestamp,
            revokedAt: 0,
            status: CertificateStatus.Valid
        });

        emit CertificateIssued(
            certificateId,
            certificateHash,
            msg.sender,
            block.timestamp
        );
    }

    /**
     * @notice Retrieve the information of a registered certificate.
     * @param certificateId Unique identifier of the certificate.
     */
    function getCertificate(
        bytes32 certificateId
    ) external view returns (Certificate memory) {
        Certificate memory certificate = certificates[certificateId];

        if (certificate.issuer == address(0)) {
            revert CertificateNotFound();
        }

        return certificate;
    }

    /**
     * @notice Verify a certificate using its ID and file hash.
     * @dev Anyone can call this function.
     * @param certificateId Unique identifier of the certificate.
     * @param providedHash Hash calculated from the submitted certificate file.
     */
    function verifyCertificate(
        bytes32 certificateId,
        bytes32 providedHash
    ) external view returns (VerificationResult) {
        Certificate storage certificate = certificates[certificateId];

        if (certificate.issuer == address(0)) {
            return VerificationResult.NotFound;
        }

        if (certificate.status == CertificateStatus.Revoked) {
            return VerificationResult.Revoked;
        }

        if (certificate.certificateHash != providedHash) {
            return VerificationResult.HashMismatch;
        }

        return VerificationResult.Valid;
    }

    /**
     * @notice Revoke a certificate issued by the caller.
     * @dev Only the original issuer can revoke the certificate.
     *      Revocation is permanent.
     * @param certificateId Unique identifier of the certificate.
     */
    function revokeCertificate(
        bytes32 certificateId
    ) external {
        Certificate storage certificate = certificates[certificateId];

        if (certificate.issuer == address(0)) {
            revert CertificateNotFound();
        }

        if (certificate.issuer != msg.sender) {
            revert NotCertificateIssuer();
        }

        if (certificate.status == CertificateStatus.Revoked) {
            revert CertificateAlreadyRevoked();
        }

        certificate.status = CertificateStatus.Revoked;
        certificate.revokedAt = block.timestamp;

        emit CertificateRevoked(
            certificateId,
            msg.sender,
            block.timestamp
        );
    }
}
