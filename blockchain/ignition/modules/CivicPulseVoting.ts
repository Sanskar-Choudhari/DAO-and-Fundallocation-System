import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

const CivicPulseVotingModule = buildModule("CivicPulseVotingModule", (m) => {
    const voting = m.contract("CivicPulseVoting", []);

    return { voting };
});

export default CivicPulseVotingModule;
