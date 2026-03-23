# PromptFlow 🌊

**PromptFlow** is a modern, responsive Web3 frontend application designed for discovering, sharing, and monetizing high-quality prompts (for Midjourney, ChatGPT, Claude, Stable Diffusion, etc.).

## 🚀 Features

- **Sleek Glassmorphic UI**: Beautiful dark mode with neon accents and smooth CSS animations.
- **Dynamic Filtering & Search**: Instantly find prompts by category (Art, Logic, writing, etc.) or through keyword search.
- **Solana Web3 Integration**: 
  - Connect your **Phantom Wallet** seamlessly.
  - Premium prompts are visually "blurred" and locked.
  - Real simulated on-chain transactions (Devnet) allow users to transfer SOL to unlock the prompt content.
- **Sell Your Prompts**: A dedicated modal form allowing users to dynamically mock-publish their own prompts to the platform with a set SOL price.

## 🛠 Tech Stack

- **HTML5 & Vanilla CSS3**: Utilizing CSS variables, flexbox/grid layouts, and `backdrop-filter` for deep browser optimization.
- **Vanilla JavaScript (ES6)**: Real-time DOM manipulation without a heavy SPA framework.
- **@solana/web3.js**: Imported directly via CDN to enable lightweight Web3 integration directly on static HTML.

## 🏃 Getting Started

This project is purely frontend UI and does not require complex build tools or a backend server.

1. **Clone the repository:**
   ```bash
   git clone <your-repository-url>
   ```

2. **Open the App:**
   Simply double-click on `index.html` to open it in your browser, or serve it via a local development server (like VS Code Live Server).

3. **Test Web3 Payments:**
   - Install the [Phantom Wallet](https://phantom.app/) browser extension.
   - Switch your network to **Devnet** within Phantom.
   - Click "Connect Wallet" on the website.
   - Click "Buy" on any blurred prompt to see the Solana signature request in action!

## 🤝 Roadmap / Future Improvements

- Connect to a proper backend Node.js server to persist newly uploaded prompts.
- Implement Smart Contracts / Metaplex to mint prompts as NFTs on Solana.
- Add user profiles and analytics.

---
*Built with ❤️ for the AI and Web3 Community.*
