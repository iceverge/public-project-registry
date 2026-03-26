// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract GovernmentProjectRegistry {
    struct AuditRecord {
        string projectId;
        string contractor;
        string province;
        uint256 budget;
        bytes32 dataHash;
        uint256 timestamp;
        address submittedBy;
    }

    mapping(bytes32 => AuditRecord) private records;

    event ProjectSubmitted(
        bytes32 indexed projectKey,
        string indexed projectId,
        bytes32 indexed dataHash,
        address submittedBy
    );

    function submitProject(
        string calldata projectId,
        string calldata contractor,
        string calldata province,
        uint256 budget,
        bytes32 dataHash
    ) external {
        bytes32 projectKey = keccak256(bytes(projectId));
        require(records[projectKey].timestamp == 0, "Project already submitted");

        records[projectKey] = AuditRecord({
            projectId: projectId,
            contractor: contractor,
            province: province,
            budget: budget,
            dataHash: dataHash,
            timestamp: block.timestamp,
            submittedBy: msg.sender
        });

        emit ProjectSubmitted(projectKey, projectId, dataHash, msg.sender);
    }

    function getProject(
        string calldata projectId
    )
        external
        view
        returns (
            string memory contractor,
            string memory province,
            uint256 budget,
            bytes32 dataHash,
            uint256 timestamp,
            address submittedBy
        )
    {
        bytes32 projectKey = keccak256(bytes(projectId));
        AuditRecord memory record = records[projectKey];
        require(record.timestamp != 0, "Project not found");

        return (
            record.contractor,
            record.province,
            record.budget,
            record.dataHash,
            record.timestamp,
            record.submittedBy
        );
    }
}
