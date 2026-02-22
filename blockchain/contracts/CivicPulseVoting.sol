// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract CivicPulseVoting {
    address public owner;

    struct Issue {
        uint256 id;
        string title;
    }

    // Mapping from issue ID to Issue details
    mapping(uint256 => Issue) public issues;
    // Mapping from issue ID to the number of votes it has received
    mapping(uint256 => uint256) public issueVotes;
    // Mapping to track if an address has voted for a specific issue
    mapping(uint256 => mapping(address => bool)) public hasVoted;

    event IssueAdded(uint256 indexed issueId, string title);
    event VoteCast(address indexed voter, uint256 indexed issueId);

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this function");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    /**
     * @dev Adds a new issue for voting. Can only be called by the contract owner.
     * @param _issueId The ID of the issue (usually matched with backend DB ID)
     * @param _title The title of the issue
     */
    function addIssue(uint256 _issueId, string memory _title) external onlyOwner {
        require(bytes(issues[_issueId].title).length == 0, "Issue already exists");
        issues[_issueId] = Issue(_issueId, _title);
        emit IssueAdded(_issueId, _title);
    }

    /**
     * @dev Casts a vote for a specific issue. Each address can only vote once per issue.
     * @param _issueId The ID of the issue to vote for
     */
    function vote(uint256 _issueId) external {
        require(bytes(issues[_issueId].title).length > 0, "Issue does not exist");
        require(!hasVoted[_issueId][msg.sender], "You have already voted for this issue");

        hasVoted[_issueId][msg.sender] = true;
        issueVotes[_issueId]++;

        emit VoteCast(msg.sender, _issueId);
    }

    /**
     * @dev Returns the total number of votes for a specific issue.
     * @param _issueId The ID of the issue
     * @return The number of votes
     */
    function getVotes(uint256 _issueId) external view returns (uint256) {
        return issueVotes[_issueId];
    }
}
