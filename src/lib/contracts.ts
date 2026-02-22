import { ethers } from "ethers";

export const VOTING_CONTRACT_ADDRESS = "0xDc64a140Aa3E981100a9becA4E685f962f0cF6C9";

export const VOTING_CONTRACT_ABI = [
    "function owner() public view returns (address)",
    "function issues(uint256) public view returns (uint256 id, string title)",
    "function issueVotes(uint256) public view returns (uint256)",
    "function hasVoted(uint256, address) public view returns (bool)",
    "event IssueAdded(uint256 indexed issueId, string title)",
    "event VoteCast(address indexed voter, uint256 indexed issueId)",
    "function addIssue(uint256 _issueId, string memory _title) external",
    "function vote(uint256 _issueId) external",
    "function getVotes(uint256 _issueId) external view returns (uint256)"
];

// Helper to get contract instance
export const getVotingContract = async (providerOrSigner: any) => {
    return new ethers.Contract(VOTING_CONTRACT_ADDRESS, VOTING_CONTRACT_ABI, providerOrSigner);
};
