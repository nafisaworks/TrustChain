# TrustChain
### Blockchain-Based Product Authenticity & Warranty Management System

TrustChain is a blockchain-powered product authenticity and warranty management platform designed to improve transparency, traceability and trust between manufacturers and product owners.

The platform allows manufacturers to register products on the Ethereum blockchain, enables users to manage product ownership, and provides a public interface for verifying product authenticity and warranty status.

## 1. Problem Statement

Traditional product verification and warranty systems often rely on centralised databases and physical documentation. These systems can be vulnerable to data manipulation, counterfeit products, fragmented ownership records and difficulties verifying warranty information.

TrustChain addresses these challenges by using blockchain technology to maintain transparent, tamper-resistant product records and ownership transactions.

## 2. Key Features

### Manufacturer Portal
- Connect a wallet using MetaMask.
- Register users and manufacturer accounts.
- Register products on the blockchain.
- View registered products and manufacturer catalogue.
- Access product registration records.

### User Portal
- Register and connect a user wallet.
- View products associated with the connected wallet.
- Transfer product ownership to another registered user.
- Review product ownership information and transaction history.

### Public Product Verification
- Search for products using their unique Product ID.
- Verify product authenticity using blockchain records.
- Retrieve manufacturer and product details.
- Check warranty validity.
- Perform public verification without connecting a wallet.

## 3. Technology Stack

| Component | Technology |
|---|---|
| Smart Contracts | Solidity |
| Blockchain | Ethereum Sepolia Testnet |
| Wallet Integration | MetaMask |
| Blockchain Interaction | Ethers.js v6 |
| Development & Deployment | Remix IDE |
| Frontend | HTML5, CSS3, JavaScript |
| Version Control | Git and GitHub |
| Hosting | GitHub Pages |

## 4. System Architecture

The application follows a decentralised architecture in which the frontend interacts with deployed smart contracts.

1. **Frontend Layer:** Provides manufacturer, user and public verification interfaces.
2. **Wallet Layer:** MetaMask authenticates users and authorises blockchain transactions.
3. **Smart Contract Layer:** Solidity contracts manage user registration, manufacturer registration, product records, ownership transfers and warranty validation.
4. **Blockchain Layer:** Ethereum Sepolia stores the contract state and transaction history.
5. **Public Verification Layer:** Uses a public RPC provider to read blockchain data without requiring wallet authentication.

## 5. Smart Contract Deployment

The tested V2.1 deployment is available on the Ethereum Sepolia testnet.

| Parameter | Value |
|---|---|
| Network | Ethereum Sepolia |
| Chain ID | 11155111 |
| Contract Address | `0x8825FbD9c803B4106f786250bFe6b6C3B04Eb76A` |
| Development Environment | Remix IDE |
| Compiler | Solidity 0.8.34 |
| EVM Version | Shanghai |
| Optimizer | Enabled, 200 runs |

The deployed contract source was successfully verified through Sourcify.

## 6. Application Workflow

### Manufacturer Workflow
1. Connect MetaMask.
2. Register as a user.
3. Register as a manufacturer.
4. Enter product details and warranty duration.
5. Submit the product registration transaction.
6. View the registered product in the manufacturer catalogue.

### User Workflow
1. Connect MetaMask.
2. Register as a user.
3. View products associated with the wallet.
4. Transfer ownership to another registered user.
5. Review ownership-related records.

### Public Verification Workflow
1. Open the Verify Product page.
2. Enter the Product ID.
3. Retrieve the product record from Sepolia.
4. View authenticity and manufacturer information.
5. Check the current warranty status.

## 7. Running the Project Locally

### Prerequisites
- Google Chrome or another modern browser.
- MetaMask browser extension.
- Node.js (if using the local development dependencies).
- A MetaMask account configured for Sepolia.
- Sepolia test ETH for blockchain transactions.

### Setup

Clone the repository:

```bash
git clone https://github.com/nafisaworks/TrustChain.git
cd TrustChain
```

Install dependencies if required:

```bash
npm install
```

Start a local static server:

```bash
python3 -m http.server 5500
```

Open:

```text
http://localhost:5500
```

For wallet-based operations, connect MetaMask and switch to the Sepolia network.

## 8. Live Application

GitHub Repository:

https://github.com/nafisaworks/TrustChain

GitHub Pages deployment:

https://nafisaworks.github.io/TrustChain/

*The live deployment is subject to GitHub Pages publishing completion.*

## 9. Testing

The following workflows were tested against the Sepolia deployment:

- MetaMask wallet connection.
- User registration.
- Manufacturer registration.
- Product registration.
- Product catalogue retrieval.
- Public product authenticity verification.
- Warranty validity checking.

A sample registered product was verified using Product ID `Test01`.

## 10. Limitations

- The current deployment uses the Ethereum Sepolia testnet and is intended for demonstration and testing.
- Blockchain transactions require Sepolia test ETH.
- Product authenticity is based on manufacturer registration and blockchain records; it does not independently inspect the physical product.
- Warranty duration is calculated using the smart contract's configured time calculation.
- Public verification depends on the availability of the configured RPC provider.

## 11. Future Scope

- Deploy to an Ethereum-compatible production network.
- Introduce manufacturer identity verification and access controls.
- Integrate QR codes for product-level verification.
- Add product ownership history visualisation.
- Improve scalability through alternative blockchain infrastructure.
- Develop a more comprehensive product lifecycle and warranty management system.

---

**TrustChain — Trust what you own.**
