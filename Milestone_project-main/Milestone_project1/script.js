
// Get HTML Elements
const transactionForm = document.getElementById("transactionForm");

const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");

const totalIncome = document.getElementById("totalIncome");
const totalExpenses = document.getElementById("totalExpenses");
const balance = document.getElementById("balance");

const transactionList = document.getElementById("transactionList");

// Store transactions
let transactions = [];

try {
    transactions = JSON.parse(localStorage.getItem("transactions")) || [];
} catch (error) {
    transactions = [];
}

// Format amount in Indian Rupees
function formatAmount(amount) {
    return "₹" + amount.toFixed(2);
}

// Update Summary
function updateSummary() {
    let income = 0;
    let expenses = 0;

    transactions.forEach(function(transaction) {
        if (transaction.type === "income") {
            income += transaction.amount;
        } else {
            expenses += transaction.amount;
        }
    });

    totalIncome.textContent = formatAmount(income);
    totalExpenses.textContent = formatAmount(expenses);
    balance.textContent = formatAmount(income - expenses);
}

// Display Transactions
function displayTransactions() {
    transactionList.innerHTML = "";

    if (transactions.length === 0) {
        transactionList.textContent =
            "No transactions yet. Add your first transaction!";
        return;
    }

    transactions.forEach(function(transaction) {
        const item = document.createElement("div");
        item.className = "transaction-item";

        const details = document.createElement("div");

        const name = document.createElement("strong");
        name.textContent = transaction.description;

        const info = document.createElement("p");
        info.textContent =
            transaction.category + " | " + transaction.date;

        details.appendChild(name);
        details.appendChild(info);

        const amount = document.createElement("span");

        amount.textContent =
            (transaction.type === "income" ? "+" : "-") +
            formatAmount(transaction.amount);

        amount.className = transaction.type;

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", function() {
            deleteTransaction(transaction.id);
        });

        item.appendChild(details);
        item.appendChild(amount);
        item.appendChild(deleteButton);

        transactionList.appendChild(item);
    });
}

// Add Transaction
transactionForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);
    const type = typeInput.value;
    const category = categoryInput.value;
    const date = dateInput.value;

    if (
        description === "" ||
        !Number.isFinite(amount) ||
        amount <= 0 ||
        !type ||
        !category ||
        !date
    ) {
        alert("Please enter valid transaction details!");
        return;
    }

    const transaction = {
        id: Date.now(),
        description: description,
        amount: amount,
        type: type,
        category: category,
        date: date
    };

    transactions.push(transaction);

    saveTransactions();

    transactionForm.reset();

    displayTransactions();
    updateSummary();
});

// Delete Transaction
function deleteTransaction(id) {
    transactions = transactions.filter(function(transaction) {
        return transaction.id !== id;
    });

    saveTransactions();

    displayTransactions();
    updateSummary();
}

// Save Transactions in Local Storage
function saveTransactions() {
    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );
}

// Initial Display
displayTransactions();
updateSummary();
