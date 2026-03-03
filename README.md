# Civic Pulse DAO

A DAO-based community grievance and fund allocation system. This project utilizes blockchain technology for secure, transparent governance and fund management, while incorporating a robust Node.js/Express backend and a modern React (Vite) frontend.

## Features

- **Decentralized Governance**: Community members can raise grievances, propose solutions, and vote on community issues.
- **Fund Allocation Treasury**: Funds are securely managed and allocated via voting and milestones on the blockchain.
- **Citizen Registry**: Sybil resistance implemented through simulated Aadhaar hash verification.
- **AI Integration**: Features AI-powered summaries and issue analysis using Google Gemini APIs.

## Technologies Used

- **Frontend**: React, Vite, TypeScript, Tailwind CSS, shadcn-ui, ethers.js
- **Backend**: Node.js, Express, MongoDB, Google Gemini API
- **Blockchain**: Solidity, Hardhat

## Project Structure

- `/src/` - Frontend React application with UI components, pages, and Web3 integration.
- `/backend/` - Node.js and Express REST API, handling external integrations and database connections.
- `/blockchain/` - Solidity smart contracts, test suites, deployment scripts, and Hardhat configuration.

## Setup Instructions

### Prerequisites
- [Node.js](https://nodejs.org/) and npm installed
- [MetaMask](https://metamask.io/) or another Web3 Wallet extension

### 1. Blockchain Setup
Navigate to the blockchain directory, install dependencies, compile, and deploy the smart contracts to a local network.
```bash
cd blockchain
npm install
npx hardhat compile
npx hardhat node
```

# In a separate terminal or split pane, deploy the contracts
cd blockchain
npx hardhat run scripts/deploy.js --network localhost

### 2. Backend Setup
Navigate to the backend directory, install dependencies, and start the server.
```bash
cd backend
npm install
npm run dev
```
Ensure you have a MongoDB instance running and configure the connection string in `backend/config/db.js` if necessary.

### 3. Frontend Setup
Navigate to the frontend directory, install dependencies, and start the development server.
```bash
cd src
npm install
npm run dev
```

## Usage

1.  **Access the App**: Open your browser and navigate to `http://localhost:5173` (or the port indicated by the Vite dev server).
2.  **Connect Wallet**: Click on the "Connect Wallet" button in the top-right corner and follow the prompts in MetaMask to connect your account.
3.  **Interact**: Use the navigation menu to access different features such as the Dashboard, Grievance Portal, and Treasury.

## Smart Contracts

The core smart contracts are located in the `blockchain/contracts/` directory:
- `CivicPulseDAO.sol`: The main contract managing governance and funds.
- `CitizenRegistry.sol`: Handles citizen verification and Sybil resistance.
- `Treasury.sol`: Manages fund allocation and milestone tracking.

## License

ISC
