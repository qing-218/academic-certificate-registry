
import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

export default buildModule(
  "AcademicCertificateRegistryModule",
  (m) => {
    const registry = m.contract("AcademicCertificateRegistry");

    return { registry };
  }
);
