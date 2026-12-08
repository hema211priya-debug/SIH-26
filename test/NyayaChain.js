import { expect } from "chai";
import hre from "hardhat";

const { ethers } = hre;

describe("NyayaChain", function () {
  let NyayaChain, nyayaChain;
  let owner, judge, investigator, addr1;

  beforeEach(async function () {
    [owner, judge, investigator, addr1] = await ethers.getSigners();
    const NyayaChainFactory = await ethers.getContractFactory("NyayaChain");
    nyayaChain = await NyayaChainFactory.deploy();
    
    // Default admin role is owner, grant judge and investigator roles
    const JUDGE_ROLE = await nyayaChain.JUDGE_ROLE();
    const INVESTIGATOR_ROLE = await nyayaChain.INVESTIGATOR_ROLE();
    await nyayaChain.grantRole(JUDGE_ROLE, judge.address);
    await nyayaChain.grantRole(INVESTIGATOR_ROLE, investigator.address);
  });

  describe("registerCase", function () {
    it("Should allow a judge to register a case", async function () {
      await expect(nyayaChain.connect(judge).registerCase("CASE_001", "hash123"))
        .to.emit(nyayaChain, "CaseRegistered")
        .withArgs("CASE_001", "hash123", judge.address, (any) => true);

      const caseData = await nyayaChain.cases("CASE_001");
      expect(caseData.caseId).to.equal("CASE_001");
      expect(caseData.metadataHash).to.equal("hash123");
      expect(caseData.status).to.equal(0); // Open
      expect(caseData.evidenceCount).to.equal(0);
    });

    it("Should fail if a non-judge tries to register a case", async function () {
      await expect(nyayaChain.connect(addr1).registerCase("CASE_002", "hash456"))
        .to.be.revertedWithCustomError(nyayaChain, "AccessControlUnauthorizedAccount");
    });
  });

  describe("addEvidence", function () {
    beforeEach(async function () {
      await nyayaChain.connect(judge).registerCase("CASE_001", "hash123");
    });

    it("Should allow an investigator to add evidence", async function () {
      await expect(nyayaChain.connect(investigator).addEvidence("CASE_001", "evidenceHash1", addr1.address))
        .to.emit(nyayaChain, "EvidenceAdded")
        .withArgs("CASE_001", "evidenceHash1", addr1.address, (any) => true);

      const caseData = await nyayaChain.cases("CASE_001");
      expect(caseData.evidenceCount).to.equal(1);

      const evidence = await nyayaChain.caseEvidence("CASE_001", 0);
      expect(evidence.evidenceHash).to.equal("evidenceHash1");
      expect(evidence.custodian).to.equal(addr1.address);
    });

    it("Should not allow duplicate evidence hash", async function () {
      await nyayaChain.connect(investigator).addEvidence("CASE_001", "evidenceHash1", addr1.address);
      await expect(nyayaChain.connect(investigator).addEvidence("CASE_001", "evidenceHash1", addr1.address))
        .to.be.revertedWith("Evidence hash already recorded");
    });
  });

  describe("updateCaseStatus", function () {
    beforeEach(async function () {
      await nyayaChain.connect(judge).registerCase("CASE_001", "hash123");
    });

    it("Should allow a judge to update case status", async function () {
      await expect(nyayaChain.connect(judge).updateCaseStatus("CASE_001", 1)) // InProgress
        .to.emit(nyayaChain, "StatusUpdated")
        .withArgs("CASE_001", 1, judge.address, (any) => true);

      const caseData = await nyayaChain.cases("CASE_001");
      expect(caseData.status).to.equal(1);
    });
  });

  describe("verifyHash", function () {
    beforeEach(async function () {
      await nyayaChain.connect(judge).registerCase("CASE_001", "hash123");
      await nyayaChain.connect(investigator).addEvidence("CASE_001", "evidenceHash1", addr1.address);
    });

    it("Should verify an existing hash", async function () {
      const result = await nyayaChain.verifyHash("evidenceHash1");
      expect(result.exists).to.be.true;
      expect(result.custodian).to.equal(addr1.address);
      expect(result.timestamp).to.be.gt(0);
    });

    it("Should return false for non-existing hash", async function () {
      const result = await nyayaChain.verifyHash("fakeHash");
      expect(result.exists).to.be.false;
      expect(result.custodian).to.equal(ethers.ZeroAddress);
    });
  });
});
