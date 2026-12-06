
const CONTRACT_ADDRESS = "0x8825FbD9c803B4106f786250bFe6b6C3B04Eb76A";
const RPC_URL = "https://ethereum-sepolia-rpc.publicnode.com";

const ABI = [
  "function verifyProduct(string) view returns (string,string,string,address,uint256,uint256,bool)",
  "function isWarrantyValid(string) view returns (bool)"
];

const $ = (id) => document.getElementById(id);
let readContract;

function status(id, message, kind = "") {
  const el = $(id);
  if (!el) return;
  el.textContent = message;
  if (kind) el.dataset.kind = kind;
  else delete el.dataset.kind;
}

async function initializePublicReader() {
  try {
    const provider = new ethers.JsonRpcProvider(RPC_URL);
    readContract = new ethers.Contract(CONTRACT_ADDRESS, ABI, provider);
    await provider.getBlockNumber();
    status("verifyNetworkStatus", "Connected to the TrustChain Sepolia network.", "success");
  } catch (error) {
    console.error(error);
    status(
      "verifyNetworkStatus",
      "Could not reach the Sepolia network. Please try again later.",
      "error"
    );
  }
}

function requireProductId() {
  const id = $("verifyId").value.trim();
  if (!id) throw new Error("Please enter a product ID first.");
  if (!readContract) {
    throw new Error("The Sepolia blockchain is unavailable. Please try again later.");
  }
  return id;
}

async function verifyProduct() {
  const button = $("verifyProduct");
  button.disabled = true;
  status("publicVerifyStatus", "Checking the blockchain…");
  $("productDetails").replaceChildren();

  try {
    const id = requireProductId();
    const p = await readContract.verifyProduct(id);

    if (!p[6]) throw new Error("No registered product was found with that ID.");

    const fields = [
      ["Product ID", p[0]],
      ["Product name", p[1]],
      ["Manufacturer", p[2]],
      ["Registration date", new Date(Number(p[4]) * 1000).toLocaleString()],
      ["Warranty period", `${p[5].toString()} months`],
      ["Authenticity", "Verified on TrustChain"]
    ];

    const dl = document.createElement("dl");

    for (const [label, value] of fields) {
      const dt = document.createElement("dt");
      dt.textContent = label;

      const dd = document.createElement("dd");
      dd.textContent = value;

      dl.append(dt, dd);
    }

    $("productDetails").append(dl);
    status("publicVerifyStatus", "Product found and verified.", "success");
  } catch (error) {
    console.error(error);
    status(
      "publicVerifyStatus",
      error.shortMessage || error.reason || error.message || "Could not verify this product.",
      "error"
    );
  } finally {
    button.disabled = false;
  }
}

async function checkWarranty() {
  const button = $("checkWarranty");
  button.disabled = true;
  status("warrantyResult", "Checking warranty…");

  try {
    const id = requireProductId();
    const product = await readContract.verifyProduct(id);

    if (!product[6]) throw new Error("No registered product was found with that ID.");

    const valid = await readContract.isWarrantyValid(id);

    status(
      "warrantyResult",
      valid ? "Warranty is currently valid." : "Warranty has expired.",
      valid ? "success" : "error"
    );
  } catch (error) {
    console.error(error);
    status(
      "warrantyResult",
      error.shortMessage || error.reason || error.message || "Could not check warranty.",
      "error"
    );
  } finally {
    button.disabled = false;
  }
}

$("verifyProduct").addEventListener("click", verifyProduct);
$("checkWarranty").addEventListener("click", checkWarranty);

$("verifyId").addEventListener("keydown", (event) => {
  if (event.key === "Enter") verifyProduct();
});

initializePublicReader();
