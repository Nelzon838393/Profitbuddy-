function showSection(id) {
  document.querySelectorAll(".page").forEach(page => {
    page.classList.add("hidden");
  });

  document.getElementById(id).classList.remove("hidden");

  if (id === "aiassistant") {
    const isPremium = localStorage.getItem("profitBuddyPremium") === "true";

    document.getElementById("premiumLock").classList.toggle("hidden", isPremium);
    document.getElementById("aiAssistantContent").classList.toggle("hidden", !isPremium);
  }

  window.scrollTo(0, 0);

  if (id === "history") displayHistory();
  if (id === "dashboard") updateDashboard();
    if (id === "warehouse") displayWarehouseProducts();
}
window.showSection = showSection;
console.log("SHOWSECTION:", typeof window.showSection);
console.log("BOTONES CONECTADOS");
function money(value) {
  return "$" + value.toFixed(2);
}

function getHistory() {
  try {
    return JSON.parse(localStorage.getItem("profitBuddyHistory")) || [];
  } catch {
    return [];
  }
}

function saveHistory(type, profit, details) {
  const history = getHistory();

  history.unshift({
    type,
    profit,
    details,
    date: new Date().toLocaleString()
  });

  localStorage.setItem(
    "profitBuddyHistory",
    JSON.stringify(history.slice(0, 30))
  );

  displayHistory();
}

function displayHistory() {
  const list = document.getElementById("historyList");
  const history = getHistory();

  if (!list) return;

  list.textContent = "";

  if (history.length === 0) {
    list.textContent = "No calculations yet.";
    return;
  }

  history.forEach(item => {
    const card = document.createElement("div");
    card.className = "history-item";

    const title = document.createElement("strong");
    title.textContent = item.type + ": " + money(item.profit);

    const details = document.createElement("small");
    details.textContent = item.details;

    const date = document.createElement("small");
    date.textContent = item.date;

    card.append(title, details, date);
    list.appendChild(card);
  });
}

function clearHistory() {
  if (confirm("Delete all calculation history?")) {
    localStorage.removeItem("profitBuddyHistory");
    displayHistory();
  }
}

function calculateProfit() {
  const fields = ["cost", "shipping", "price", "expenses"];
  const values = {};

  for (const id of fields) {
    const input = document.getElementById(id);

    if (input.value.trim() === "") {
      alert("Please complete all fields.");
      return;
    }

    values[id] = Number(input.value);

    if (!Number.isFinite(values[id]) || values[id] < 0) {
      alert("Please enter valid amounts.");
      return;
    }
  }

  if (values.price <= 0) {
    alert("Selling price must be greater than zero.");
    return;
  }

  const totalCost = values.cost + values.shipping + values.expenses;
  const profit = values.price - totalCost;
  const margin = profit / values.price * 100;

  const output = document.getElementById("profit");
  output.textContent = money(profit);
  output.style.color = profit >= 0 ? "#66DDAE" : "#FF7777";

  document.getElementById("margin").textContent =
    "Profit margin: " + margin.toFixed(1) + "%";

  saveHistory(
    "Profit Calculator",
    profit,
    "Product: " + money(values.cost) +
    " | Shipping: " + money(values.shipping) +
    " | Price: " + money(values.price) +
    " | Expenses: " + money(values.expenses)
  );
}
function addWarehouseProduct() {
  const name = document.getElementById("warehouseName").value.trim();
  const sku = document.getElementById("warehouseSKU").value.trim();
  const quantity = Number(document.getElementById("warehouseQuantity").value);
  const cost = Number(document.getElementById("warehouseCost").value);

  if (!name || !sku || document.getElementById("warehouseQuantity").value === "" || document.getElementById("warehouseCost").value === "" || quantity < 0 || cost < 0) {
    alert("Please enter valid product information.");
    return;
  }

  let products = JSON.parse(localStorage.getItem("profitBuddyWarehouse")) || [];

  products.push({
    name: name,
    sku: sku,
    quantity: quantity,
    cost: cost
  });

  localStorage.setItem("profitBuddyWarehouse", JSON.stringify(products));

  displayWarehouseProducts();

  document.getElementById("warehouseName").value = "";
  document.getElementById("warehouseSKU").value = "";
  document.getElementById("warehouseQuantity").value = "";
  document.getElementById("warehouseCost").value = "";

  alert("Product added successfully!");
}

function displayWarehouseProducts() {

  const products = JSON.parse(localStorage.getItem("profitBuddyWarehouse")) || [];
  const list = document.getElementById("warehouseList");

  if (!list) return;

  if (products.length === 0) {
    list.innerHTML = "<p>No products added yet.</p>";
    return;
  }

  list.innerHTML = products.map((product, index) => {
    const quantity = Number(product.quantity);

    let stockStatus = "";

    if (quantity === 0) {
      stockStatus = '<span class="stock-out">OUT OF STOCK</span>';
    } else if (quantity <= 5) {
      stockStatus = '<span class="stock-low">LOW STOCK ⚠</span>';
    } else {
      stockStatus = '<span class="stock-good">IN STOCK ✓</span>';
    }

    return `
      <div class="result">
        <h3>${escapeWarehouseText(product.name)}</h3>
        <p>SKU: ${escapeWarehouseText(product.sku)}</p>
        <p>Stock: ${quantity}</p>
        <p>Cost: $${Number(product.cost).toFixed(2)}</p>
        <p>${stockStatus}</p>
        <button onclick="deleteWarehouseProduct(${index})">Delete</button>
      </div>
    `;
  }).join("");
}


function escapeWarehouseText(value) {
  const div = document.createElement("div");
  div.textContent = String(value);
  return div.innerHTML;
}

function deleteWarehouseProduct(index) {
  let products = JSON.parse(localStorage.getItem("profitBuddyWarehouse")) || [];

  products.splice(index, 1);

  localStorage.setItem("profitBuddyWarehouse", JSON.stringify(products));

  displayWarehouseProducts();
}
function calculateInventory() {
  const fields = ["units", "unitCost", "unitPrice", "totalExpenses"];
  const values = {};

  for (const id of fields) {
    const input = document.getElementById(id);

    if (input.value.trim() === "") {
      alert("Please complete all fields.");
      return;
    }

    values[id] = Number(input.value);

    if (!Number.isFinite(values[id]) || values[id] < 0) {
      alert("Please enter valid values.");
      return;
    }
  }

  if (!Number.isInteger(values.units) || values.units <= 0 ||
      values.unitPrice <= 0) {
    alert("Enter a valid number of units and selling price.");
    return;
  }

  const investment = values.units * values.unitCost + values.totalExpenses;
  const revenue = values.units * values.unitPrice;
  const profit = revenue - investment;
  const margin = profit / revenue * 100;

  document.getElementById("investment").textContent = money(investment);
  document.getElementById("revenue").textContent = money(revenue);

  const output = document.getElementById("inventoryProfit");
  output.textContent = money(profit);
  output.style.color = profit >= 0 ? "#66DDAE" : "#FF7777";

  document.getElementById("inventoryMargin").textContent =
    "Profit margin: " + margin.toFixed(1) + "%";

  saveHistory(
    "Inventory Calculator",
    profit,
    "Units: " + values.units +
    " | Investment: " + money(investment) +
    " | Revenue: " + money(revenue)
  );
}

displayHistory();

function updateDashboard() {
  const history = getHistory();

  const totalCalculations = history.length;

  const totalProfit = history.reduce((sum, item) => {
    return sum + Number(item.profit || 0);
  }, 0);

  const bestProfit = history.length
    ? Math.max(...history.map(item => Number(item.profit || 0)))
    : 0;

  document.getElementById("dashCount").textContent =
    totalCalculations;

  document.getElementById("dashProfit").textContent =
    money(totalProfit);

  document.getElementById("dashBest").textContent =
    money(bestProfit);

} 

function getAIAdvice() {
  const question = document.getElementById("aiQuestion").value.trim();
  const response = document.getElementById("aiResponse");

  if (!question) {
    response.textContent = "Please describe your product or question first.";
    return;
  }

  const text = question.toLowerCase();
  const numbers = question.match(/\$?\d+(\.\d{1,2})?/g);

  if (numbers && numbers.length >= 2) {
    const cost = parseFloat(numbers[0].replace("$", ""));
    const sellingPrice = parseFloat(numbers[1].replace("$", ""));

    const shippingMatch = text.match(/shipping(?: cost)?\s*(?:is|of|:)?\s*\$?(\d+(?:\.\d{1,2})?)/);
    const feeMatch = text.match(/(?:fee|fees|commission)(?:s)?\s*(?:is|of|:)?\s*(\d+(?:\.\d+)?)\s*%/);

    const shipping = shippingMatch
      ? parseFloat(shippingMatch[1])
      : parseFloat(document.getElementById("aiShipping").value) || 0;

    const feePercent = feeMatch
      ? parseFloat(feeMatch[1])
      : parseFloat(document.getElementById("aiFee").value) || 0;

    const profit = sellingPrice - cost;
    const fees = sellingPrice * (feePercent / 100);
    const netProfit = profit - shipping - fees;

    response.textContent =
      "PROFIT ANALYSIS\n\n" +
      "Product cost: $" + cost.toFixed(2) + "\n" +
      "Selling price: $" + sellingPrice.toFixed(2) + "\n" +
      "Gross profit: $" + profit.toFixed(2) + "\n" +
      "Shipping: $" + shipping.toFixed(2) + "\n" +
      "Marketplace fees (" + feePercent + "%): $" + fees.toFixed(2) + "\n" +
      "NET PROFIT: $" + netProfit.toFixed(2);

    return;
  }

  if (text.includes("product") || text.includes("sell")) {
    response.textContent =
      "PRODUCT ADVICE\n\n" +
      "1. Research customer demand.\n" +
      "2. Compare competitor listings.\n" +
      "3. Check supplier reliability.\n" +
      "4. Start with a small inventory.";
  } else {
    response.textContent =
      "BUSINESS ADVICE\n\n" +
      "Research your market, track every expense, and improve your strategy!";
  }
}



function activatePremiumTest() {
  localStorage.setItem("profitBuddyPremium", "true");

  alert("🎉 Premium activated successfully!");

  document.getElementById("premiumLock").classList.add("hidden");
  document.getElementById("aiAssistantContent").classList.remove("hidden");
}
const firebaseConfig = {
  apiKey: "AIzaSyAZpXRedTpGeNmZ8RTz7thKU1Il3K800yw",
  authDomain: "profitbuddy-usa.firebaseapp.com",
  projectId: "profitbuddy-usa",
  storageBucket: "profitbuddy-usa.firebasestorage.app",
  messagingSenderId: "551759257249",
  appId: "1:551759257249:web:b2c3beb67c4b65b4ab9ae0"
};

firebase.initializeApp(firebaseConfig);

const auth = firebase.auth();
auth.useDeviceLanguage();
let recaptchaVerifier = null;
let phoneConfirmation = null;
function setupRecaptcha() {
  if (recaptchaVerifier) return;

  recaptchaVerifier = new firebase.auth.RecaptchaVerifier(
    "recaptcha-container",
    {
      size: "normal"
    }
  );

  recaptchaVerifier.render().catch(function(error) {
    document.getElementById("phoneStatus").textContent =
      "reCAPTCHA error: " + error.message;
  });
}
function sendPhoneCode() {
  const phoneNumber = document.getElementById("phoneNumber").value.trim();
  const status = document.getElementById("phoneStatus");

  if (!phoneNumber.startsWith("+")) {
    status.textContent = "Use international format, e.g. +14015550123";
    return;
  }

  status.textContent = "Preparing verification...";

  setupRecaptcha();

  auth.signInWithPhoneNumber(phoneNumber, recaptchaVerifier)
    .then(function(confirmationResult) {
      phoneConfirmation = confirmationResult;
      status.textContent = "Verification code sent!";
    })
    .catch(function(error) {
      status.textContent = "Error: " + error.message;

      if (recaptchaVerifier) {
        recaptchaVerifier.clear();
        recaptchaVerifier = null;
      }
    });
}
function verifyPhoneCode() {
  const code = document.getElementById("verificationCode").value.trim();
  const status = document.getElementById("phoneStatus");

  if (!phoneConfirmation) {
    status.textContent = "Request a verification code first.";
    return;
  }

  if (!/^\d{6}$/.test(code)) {
    status.textContent = "Enter a valid 6-digit code.";
    return;
  }

  phoneConfirmation.confirm(code)
    .then(function(result) {
      status.textContent = "Phone verified successfully!";
    })
    .catch(function(error) {
      status.textContent = "Verification error: " + error.message;
    });
}
function signInWithGoogle() {
  const provider = new firebase.auth.GoogleAuthProvider();

  auth.signInWithPopup(provider).catch(function(error) {
    const status = document.getElementById("userStatus");

    if (status) {
      status.textContent =
        "Error: " + error.code + " - " + error.message;
    }
  });
}
function signUpWithEmail() {
  const email = document.getElementById("emailInput").value.trim();
  const password = document.getElementById("passwordInput").value;
  const status = document.getElementById("emailStatus");

  auth.createUserWithEmailAndPassword(email, password)
    .then(function(result) {
      status.textContent = "Account created successfully!";
    })
    .catch(function(error) {
      status.textContent = "Error: " + error.message;
    });
}

function signInWithEmail() {
  const email = document.getElementById("emailInput").value.trim();
  const password = document.getElementById("passwordInput").value;
  const status = document.getElementById("emailStatus");

  auth.signInWithEmailAndPassword(email, password)
    .then(function(result) {
      status.textContent = "Signed in successfully!";
    })
    .catch(function(error) {
      status.textContent = "Error: " + error.message;
    });
}
function resetPassword() {
  const email = document.getElementById("emailInput").value.trim();
  const status = document.getElementById("emailStatus");

  if (!email) {
    status.textContent = "Enter your email first.";
    return;
  }

  auth.sendPasswordResetEmail(email)
    .then(function() {
      status.textContent = "Password reset email sent! Check your inbox.";
    })
    .catch(function(error) {
      status.textContent = "Error: " + error.message;
    });
}

function signOutUser() {
  auth.signOut().catch(function(error) {
    console.error("Sign out error:", error);
  });
}

auth.onAuthStateChanged(function(user) {
  const status = document.getElementById("userStatus");
  const signOutButton = document.getElementById("signOutButton");

  if (status) {
    if (user) {
      const accountName =
        user.email || user.phoneNumber || user.displayName || "Account";

      status.textContent = "Signed in as: " + accountName;
    } else {
      status.textContent = "Not signed in";
    }
  }

  if (signOutButton) {
    signOutButton.classList.toggle("hidden", !user);
  }
});

window.signInWithGoogle = signInWithGoogle;
window.signOutUser = signOutUser;
window.addEventListener("load", function () {
  const colors = ["#1877F2", "#FFFFFF", "#C0C0C0"];

  for (let i = 0; i < 100; i++) {
    const confetti = document.createElement("div");

    confetti.style.position = "fixed";
    confetti.style.left = Math.random() * 100 + "vw";
    confetti.style.top = "-15px";
    confetti.style.width = "8px";
    confetti.style.height = "12px";
    confetti.style.backgroundColor =
      colors[Math.floor(Math.random() * colors.length)];
    confetti.style.zIndex = "99999";
    confetti.style.pointerEvents = "none";
    confetti.style.borderRadius = "2px";

    document.body.appendChild(confetti);

    const fall = confetti.animate(
      [
        { transform: "translateY(0) rotate(0deg)", opacity: 1 },
        {
          transform: `translateY(110vh) rotate(${Math.random() * 720}deg)`,
          opacity: 0
        }
      ],
      {
        duration: 2500 + Math.random() * 1000,
        easing: "ease-in"
      }
    );

    fall.onfinish = () => confetti.remove();
  }
});