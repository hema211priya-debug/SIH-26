// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/access/AccessControl.sol";

contract NyayaChain is AccessControl {
    bytes32 public constant JUDGE_ROLE = keccak256("JUDGE_ROLE");
    bytes32 public constant INVESTIGATOR_ROLE = keccak256("INVESTIGATOR_ROLE");

    enum CaseStatus { Open, InProgress, Closed }

    struct Evidence {
        string evidenceHash;
        address custodian;
        uint256 timestamp;
    }

    struct Case {
        string caseId;
        string metadataHash;
        CaseStatus status;
        uint256 evidenceCount;
    }

    mapping(string => Case) public cases;
    mapping(string => mapping(uint256 => Evidence)) public caseEvidence;
    mapping(string => bool) public isHashVerified;
    mapping(string => Evidence) public hashToEvidence;

    event CaseRegistered(string indexed caseId, string metadataHash, address indexed judge, uint256 timestamp);
    event EvidenceAdded(string indexed caseId, string evidenceHash, address indexed custodian, uint256 timestamp);
    event StatusUpdated(string indexed caseId, CaseStatus status, address indexed judge, uint256 timestamp);

    constructor() {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(JUDGE_ROLE, msg.sender);
        _grantRole(INVESTIGATOR_ROLE, msg.sender);
    }

    function registerCase(string memory _caseId, string memory _metadataHash) public onlyRole(JUDGE_ROLE) {
        require(bytes(cases[_caseId].caseId).length == 0, "Case already exists");

        cases[_caseId] = Case({
            caseId: _caseId,
            metadataHash: _metadataHash,
            status: CaseStatus.Open,
            evidenceCount: 0
        });

        emit CaseRegistered(_caseId, _metadataHash, msg.sender, block.timestamp);
    }

    function addEvidence(string memory _caseId, string memory _evidenceHash, address _custodian) public onlyRole(INVESTIGATOR_ROLE) {
        require(bytes(cases[_caseId].caseId).length != 0, "Case does not exist");
        require(!isHashVerified[_evidenceHash], "Evidence hash already recorded");

        uint256 evidenceIndex = cases[_caseId].evidenceCount;
        Evidence memory newEvidence = Evidence({
            evidenceHash: _evidenceHash,
            custodian: _custodian,
            timestamp: block.timestamp
        });

        caseEvidence[_caseId][evidenceIndex] = newEvidence;
        cases[_caseId].evidenceCount += 1;
        
        isHashVerified[_evidenceHash] = true;
        hashToEvidence[_evidenceHash] = newEvidence;

        emit EvidenceAdded(_caseId, _evidenceHash, _custodian, block.timestamp);
    }

    function updateCaseStatus(string memory _caseId, CaseStatus _status) public onlyRole(JUDGE_ROLE) {
        require(bytes(cases[_caseId].caseId).length != 0, "Case does not exist");

        cases[_caseId].status = _status;

        emit StatusUpdated(_caseId, _status, msg.sender, block.timestamp);
    }

    function verifyHash(string memory _hash) public view returns (bool exists, address custodian, uint256 timestamp) {
        if (isHashVerified[_hash]) {
            Evidence memory ev = hashToEvidence[_hash];
            return (true, ev.custodian, ev.timestamp);
        }
        return (false, address(0), 0);
    }
}
