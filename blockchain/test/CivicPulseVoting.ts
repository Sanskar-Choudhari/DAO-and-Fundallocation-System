import { expect } from "chai";
import { ethers } from "hardhat";
import { CivicPulseVoting } from "../typechain-types";

describe("CivicPulseVoting", function () {
    let voting: CivicPulseVoting;
    let owner: any;
    let user1: any;
    let user2: any;

    beforeEach(async function () {
        [owner, user1, user2] = await ethers.getSigners();
        const VotingFactory = await ethers.getContractFactory("CivicPulseVoting");
        voting = await VotingFactory.deploy();
        // Wait for deployment in hardhat 2.x
        await voting.waitForDeployment();
    });

    describe("Issue Management", function () {
        it("Should allow owner to add an issue", async function () {
            await expect(voting.addIssue(1, "Fix Potholes"))
                .to.emit(voting, "IssueAdded")
                .withArgs(1, "Fix Potholes");

            const issue = await voting.issues(1);
            expect(issue.id).to.equal(1);
            expect(issue.title).to.equal("Fix Potholes");
        });

        it("Should not allow non-owner to add an issue", async function () {
            await expect(voting.connect(user1).addIssue(1, "Fix Potholes"))
                .to.be.revertedWith("Only owner can call this function");
        });

        it("Should not allow adding an issue that already exists", async function () {
            await voting.addIssue(1, "Fix Potholes");
            await expect(voting.addIssue(1, "Another Issue"))
                .to.be.revertedWith("Issue already exists");
        });
    });

    describe("Voting", function () {
        beforeEach(async function () {
            await voting.addIssue(1, "Fix Potholes");
            await voting.addIssue(2, "Build Park");
        });

        it("Should allow a user to vote", async function () {
            await expect(voting.connect(user1).vote(1))
                .to.emit(voting, "VoteCast")
                .withArgs(user1.address, 1);

            const votes = await voting.getVotes(1);
            expect(votes).to.equal(1);
        });

        it("Should not allow a user to vote twice on the same issue", async function () {
            await voting.connect(user1).vote(1);
            await expect(voting.connect(user1).vote(1))
                .to.be.revertedWith("You have already voted for this issue");
        });

        it("Should allow a user to vote on different issues", async function () {
            await voting.connect(user1).vote(1);
            await voting.connect(user1).vote(2);

            expect(await voting.getVotes(1)).to.equal(1);
            expect(await voting.getVotes(2)).to.equal(1);
        });

        it("Should accumulate votes from different users", async function () {
            await voting.connect(user1).vote(1);
            await voting.connect(user2).vote(1);

            expect(await voting.getVotes(1)).to.equal(2);
        });

        it("Should revert if voting for non-existent issue", async function () {
            await expect(voting.connect(user1).vote(99))
                .to.be.revertedWith("Issue does not exist");
        });
    });
});
