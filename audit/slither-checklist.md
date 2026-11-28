'npx hardhat clean' running (wd: C:\Yiting File\HKUST\Autumn Fall\BlockChain\IPcode)
'npx hardhat clean --global' running (wd: C:\Yiting File\HKUST\Autumn Fall\BlockChain\IPcode)
'npx hardhat compile --force' running (wd: C:\Yiting File\HKUST\Autumn Fall\BlockChain\IPcode)
**THIS CHECKLIST IS NOT COMPLETE**. Use `--show-ignored-findings` to show all the results.
Summary
 - [timestamp](#timestamp) (2 results) (Low)
 - [pragma](#pragma) (1 results) (Informational)
 - [solc-version](#solc-version) (1 results) (Informational)
## timestamp
Impact: Low
Confidence: Medium
 - [ ] ID-0
[AcademicCertificateRegistry.issueCertificate(bytes32,bytes32)](contracts/AcademicCertificateRegistry.sol#L115-L149) uses timestamp for comparisons
	Dangerous comparisons:
	- [certificates[certificateId].issuer != address(0)](contracts/AcademicCertificateRegistry.sol#L131)

contracts/AcademicCertificateRegistry.sol#L115-L149


 - [ ] ID-1
[AcademicCertificateRegistry.getCertificate(bytes32)](contracts/AcademicCertificateRegistry.sol#L155-L165) uses timestamp for comparisons
	Dangerous comparisons:
	- [certificate.issuer == address(0)](contracts/AcademicCertificateRegistry.sol#L160)

contracts/AcademicCertificateRegistry.sol#L155-L165


## pragma
Impact: Informational
Confidence: High
 - [ ] ID-2
2 different versions of Solidity are used:
	- Version constraint ^0.8.20 is used by:
		-[^0.8.20](node_modules/@openzeppelin/contracts/access/Ownable.sol#L4)
		-[^0.8.20](node_modules/@openzeppelin/contracts/utils/Context.sol#L4)
	- Version constraint ^0.8.24 is used by:
		-[^0.8.24](contracts/AcademicCertificateRegistry.sol#L3)

node_modules/@openzeppelin/contracts/access/Ownable.sol#L4


## solc-version
Impact: Informational
Confidence: High
 - [ ] ID-3
Version constraint ^0.8.20 contains known severe issues (https://solidity.readthedocs.io/en/latest/bugs.html)
	- VerbatimInvalidDeduplication
	- FullInlinerNonExpressionSplitArgumentEvaluationOrder
	- MissingSideEffectsOnSelectorAccess.
It is used by:
	- [^0.8.20](node_modules/@openzeppelin/contracts/access/Ownable.sol#L4)
	- [^0.8.20](node_modules/@openzeppelin/contracts/utils/Context.sol#L4)

node_modules/@openzeppelin/contracts/access/Ownable.sol#L4


