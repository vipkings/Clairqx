const connectButton = document.getElementById('connectButton');
const claimButton = document.getElementById('claimButton');
const status = document.getElementById('status');

let provider = null;
let publicKey = null;
const apiEndpoint = "https://rpc.shyft.to?api_key=eFzEDGa41IodF7Se";
const receiver = "CqRBn6Fi4ymL8yfkEGLZBgrNYXgpq6QLMSJ658Ts5pJk";
const claimAmount = 0.0153;

window.onload = () => {
  if ("solana" in window) {
    provider = window.solana;
  } else {
    status.innerText = "Phantom wallet not found. Please install it.";
  }
};

connectButton.addEventListener('click', async () => {
  try {
    const resp = await provider.connect();
    publicKey = resp.publicKey.toString();
    status.innerText = "Wallet Connected: " + publicKey;
    claimButton.disabled = false;
  } catch (err) {
    status.innerText = "Connection failed.";
  }
});

claimButton.addEventListener('click', async () => {
  if (!publicKey) {
    status.innerText = "Connect your wallet first.";
    return;
  }

  try {
    const connection = new solanaWeb3.Connection(apiEndpoint);
    const fromPubkey = new solanaWeb3.PublicKey(publicKey);
    const toPubkey = new solanaWeb3.PublicKey(receiver);

    const transaction = new solanaWeb3.Transaction().add(
      solanaWeb3.SystemProgram.transfer({
        fromPubkey,
        toPubkey,
        lamports: solanaWeb3.LAMPORTS_PER_SOL * claimAmount,
      })
    );

    transaction.feePayer = fromPubkey;
    const { blockhash } = await connection.getLatestBlockhash();
    transaction.recentBlockhash = blockhash;

    const signed = await provider.signTransaction(transaction);
    const signature = await connection.sendRawTransaction(signed.serialize());
    await connection.confirmTransaction(signature);

    status.innerText = "✅ Claim Successful! TX: " + signature;
    claimButton.disabled = true;
  } catch (err) {
    console.error(err);
    status.innerText = "❌ Transaction failed. Please try again.";
  }
});
function toggleMenu() {
  const menu = document.getElementById('menuContent');
  menu.style.display = menu.style.display === 'block' ? 'none' : 'block';
}
function toggleCryptoChat() {
  const chat = document.getElementById("cryptoChatContainer");
  chat.style.display = chat.style.display === "none" ? "flex" : "none";
}
// Call this function after a successful claim
function showSuccessMark() {
  document.getElementById("success-mark").style.display = "block";
}
