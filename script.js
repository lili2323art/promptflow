const prompts = [
    {
        id: 1,
        title: "Cinematic Cyberpunk City",
        category: "art",
        model: "Midjourney v6",
        content: "/imagine prompt: A futuristic cyberpunk city street at night, neon lights reflecting on wet pavement, towering skyscrapers with holographic advertisements, heavy rain, cinematic lighting, photorealistic, 8k, unreal engine 5 render --ar 16:9 --v 6.0",
        views: "1.2k",
        price: 0.1,
        purchased: false
    },
    {
        id: 2,
        title: "SEO Optimized Blog Post",
        category: "writing",
        model: "GPT-4",
        content: "Write a comprehensive, SEO-optimized blog post about 'The Future of Remote Work'. Include a catchy title, meta description, and use H2 and H3 tags for structure. Focus on keywords: digital nomad, productivity tools, work-life balance. Tone: Professional yet engaging.",
        views: "850",
        price: 0.05,
        purchased: false
    },
    {
        id: 3,
        title: "React Component Generator",
        category: "coding",
        model: "Claude 3.5 Sonnet",
        content: "Create a reusable React functional component for a 'Card' with props for title, image, and description. Use Tailwind CSS for styling. Include TypeScript interfaces and default props. Ensure accessibility standards are met.",
        views: "2.1k",
        price: 0.15,
        purchased: false
    },
    {
        id: 4,
        title: "Instagram Caption Generator",
        category: "marketing",
        model: "GPT-4",
        content: "Act as a social media manager. Generate 5 engaging Instagram captions for a travel photo of a sunset in Santorini. Include relevant emojis and a mix of popular and niche hashtags. Tone: Dreamy and inspiring.",
        views: "3.4k",
        price: 0.02,
        purchased: false
    },
    {
        id: 5,
        title: "Python Data Analysis Script",
        category: "coding",
        model: "GPT-4",
        content: "Write a Python script using Pandas to read a CSV file named 'sales_data.csv'. Clean the data by removing null values, calculate the total revenue per region, and visualize the results using Matplotlib as a bar chart.",
        views: "1.5k",
        price: 0.08,
        purchased: false
    },
    {
        id: 6,
        title: "Fantasy Character Portrait",
        category: "art",
        model: "Stable Diffusion XL",
        content: "Portrait of an elven ranger, intricate leaf armor, glowing blue eyes, forest background, soft sunlight filtering through trees, artstation style, greg rutkowski, highly detailed, sharp focus.",
        views: "920",
        price: 0.05,
        purchased: false
    }
];

let connectedWallet = null;

const grid = document.getElementById('promptGrid');
const filterChips = document.querySelectorAll('.filter-chip');
const searchInput = document.getElementById('searchInput');
const toast = document.getElementById('toast');

function renderPrompts(data) {
    grid.innerHTML = '';
    
    if (data.length === 0) {
        grid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: var(--text-secondary);">No prompts found.</p>';
        return;
    }

    data.forEach(prompt => {
        const card = document.createElement('div');
        card.className = 'card';
        
        const isBought = prompt.purchased;
        const displayContent = isBought ? prompt.content : "This prompt's content is locked. Purchase to reveal the full high-quality generative prompt.";
        const contentClass = isBought ? "" : "blurred-content";
        const btnHtml = isBought 
            ? `<button class="btn-copy" onclick="copyToClipboard('${prompt.content.replace(/'/g, "\\'")}')"><span>Copy</span></button>`
            : `<button class="btn-buy" onclick="buyPrompt(${prompt.id}, ${prompt.price})"><span>Buy (${prompt.price} SOL)</span></button>`;

        card.innerHTML = `
            <div class="card-header">
                <div>
                    <div class="card-category">${prompt.category}</div>
                    <div class="card-title">${prompt.title}</div>
                </div>
                <span class="model-badge">${prompt.model}</span>
            </div>
            <div class="card-body ${contentClass}">
                ${displayContent}
            </div>
            <div class="card-footer">
                <div class="stats">
                    <span>👁️ ${prompt.views}</span>
                </div>
                ${btnHtml}
            </div>
        `;
        grid.appendChild(card);
    });
}

// Initial Render
renderPrompts(prompts);

// Filter Logic
filterChips.forEach(chip => {
    chip.addEventListener('click', () => {
        // Remove active class from all
        filterChips.forEach(c => c.classList.remove('active'));
        // Add active class to clicked
        chip.classList.add('active');

        const category = chip.dataset.category;
        
        if (category === 'all') {
            renderPrompts(prompts);
        } else {
            const filtered = prompts.filter(p => p.category === category);
            renderPrompts(filtered);
        }
    });
});

// Search Logic
searchInput.addEventListener('input', (e) => {
    const term = e.target.value.toLowerCase();
    const filtered = prompts.filter(p => 
        p.title.toLowerCase().includes(term) || 
        p.content.toLowerCase().includes(term)
    );
    renderPrompts(filtered);
});

// Copy Logic
window.copyToClipboard = (text) => {
    navigator.clipboard.writeText(text).then(() => {
        showToast();
    }).catch(err => {
        console.error('Failed to copy: ', err);
    });
};

function showToast() {
    toast.classList.remove('hidden');
    setTimeout(() => {
        toast.classList.add('hidden');
    }, 2000);
}

// Wallet Connection Logic
const navWalletBtn = document.getElementById('navWalletBtn');

async function connectWallet() {
    if (window.solana && window.solana.isPhantom) {
        try {
            const resp = await window.solana.connect();
            connectedWallet = resp.publicKey.toString();
            navWalletBtn.innerText = connectedWallet.slice(0, 4) + '...' + connectedWallet.slice(-4);
            navWalletBtn.classList.add('connected');
            showCustomToast('Wallet Connected!');
        } catch (err) {
            console.error(err);
            showCustomToast('User rejected connection');
        }
    } else {
        window.open('https://phantom.app/', '_blank');
        showCustomToast('Please install Phantom Wallet');
    }
}

if(navWalletBtn) {
    navWalletBtn.addEventListener('click', (e) => {
        e.preventDefault();
        if(!connectedWallet) {
            connectWallet();
        } else {
            // Disconnect mock
            connectedWallet = null;
            navWalletBtn.innerText = 'Connect Wallet';
            navWalletBtn.classList.remove('connected');
            showCustomToast('Wallet Disconnected');
        }
    });
}

// Purchase Logic via Solana
async function buyPrompt(promptId, price) {
    if (!connectedWallet) {
        showCustomToast('Please connect your Phantom wallet first');
        return;
    }

    try {
        const provider = window.solana;
        const { Connection, PublicKey, Transaction, SystemProgram } = solanaWeb3;
        
        // Connect to devnet for non-destructive local testing
        const connection = new Connection("https://api.devnet.solana.com", "confirmed");
        
        // Devnet target recipient
        const destPubkey = new PublicKey("11111111111111111111111111111111"); 
        const fromPubkey = new PublicKey(connectedWallet);
        const lamports = price * 1e9; // SOL to lamports

        const blockHashInfo = await connection.getLatestBlockhash();

        const instruction = SystemProgram.transfer({
            fromPubkey,
            toPubkey: destPubkey,
            lamports
        });

        const transaction = new Transaction().add(instruction);
        transaction.recentBlockhash = blockHashInfo.blockhash;
        transaction.feePayer = fromPubkey;

        showCustomToast('Please approve transaction in Phantom...');
        const { signature } = await provider.signAndSendTransaction(transaction);
        
        showCustomToast('Awaiting network confirmation...');
        await connection.confirmTransaction({
            blockhash: blockHashInfo.blockhash,
            lastValidBlockHeight: blockHashInfo.lastValidBlockHeight,
            signature: signature
        });
        
        // Mark as purchased locally
        const promptIndex = prompts.findIndex(p => p.id === promptId);
        if (promptIndex > -1) {
            prompts[promptIndex].purchased = true;
        }
        
        // Re-render
        const activeChip = document.querySelector('.filter-chip.active');
        const activeCategory = activeChip ? activeChip.dataset.category : 'all';
        let dataToRender = prompts;
        if (activeCategory !== 'all') {
            dataToRender = prompts.filter(p => p.category === activeCategory);
        }
        const term = searchInput.value.toLowerCase();
        if (term) {
            dataToRender = dataToRender.filter(p => 
                p.title.toLowerCase().includes(term) || 
                p.content.toLowerCase().includes(term)
            );
        }
        renderPrompts(dataToRender);
        
        showCustomToast('Purchase successful! Prompt unlocked.');

    } catch (err) {
        console.error(err);
        showCustomToast('Transaction failed or rejected');
    }
}
window.buyPrompt = buyPrompt;

// Modal Logic
const navSellBtn = document.getElementById('navSellBtn');
const sellModal = document.getElementById('sellModal');
const closeSellBtn = document.getElementById('closeSellBtn');

function openModal(modal) {
    if(!modal) return;
    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden'; // Prevent background scrolling
}

function closeModal(modal) {
    if(!modal) return;
    modal.classList.add('hidden');
    document.body.style.overflow = '';
}

if(navSellBtn) navSellBtn.addEventListener('click', (e) => { e.preventDefault(); openModal(sellModal); });
if(closeSellBtn) closeSellBtn.addEventListener('click', () => closeModal(sellModal));

// Close on clicking outside the modal content
window.addEventListener('click', (e) => {
    if (e.target === sellModal) closeModal(sellModal);
});

// Form Submission Logic
const sellForm = document.getElementById('sellForm');

function showCustomToast(message) {
    const toastSpan = toast.querySelector('span');
    const originalText = toastSpan.innerText;
    toastSpan.innerText = message;
    toast.classList.remove('hidden');
    setTimeout(() => {
        toast.classList.add('hidden');
        setTimeout(() => {
            toastSpan.innerText = originalText;
        }, 300); // Wait for transition
    }, 3000);
}

if(sellForm) {
    sellForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // Get form values
        const title = document.getElementById('promptTitle').value;
        const category = document.getElementById('promptCategory').value;
        const model = document.getElementById('promptModel').value;
        const content = document.getElementById('promptContent').value;
        const price = parseFloat(document.getElementById('promptPrice').value) || 0.1;
        
        // Add to prompts array
        const newPrompt = {
            id: prompts.length + 1,
            title,
            category,
            model,
            content,
            views: "0",
            price: price,
            purchased: false
        };
        
        prompts.unshift(newPrompt); // Add to beginning
        
        // Check if current filter applies to the new prompt
        const activeChip = document.querySelector('.filter-chip.active');
        const activeCategory = activeChip ? activeChip.dataset.category : 'all';
        
        if (activeCategory === 'all' || activeCategory === category) {
            // Re-render
            let dataToRender = prompts;
            if (activeCategory !== 'all') {
                dataToRender = prompts.filter(p => p.category === activeCategory);
            }
            
            // Apply search filter if any
            const term = searchInput.value.toLowerCase();
            if (term) {
                dataToRender = dataToRender.filter(p => 
                    p.title.toLowerCase().includes(term) || 
                    p.content.toLowerCase().includes(term)
                );
            }
            renderPrompts(dataToRender);
        }
        
        closeModal(sellModal);
        showCustomToast('Prompt listed for sale successfully!');
        sellForm.reset();
    });
}
