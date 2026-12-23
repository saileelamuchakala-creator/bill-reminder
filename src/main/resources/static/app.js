
const API_URL = "/api/bills";

let currentFilter = "ALL";


// ==========================================
// LOAD ALL BILLS
// ==========================================

async function loadBills() {

    try {

        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Unable to fetch bills");
        }

        const bills = await response.json();

        displayBills(bills);

        updateDashboard(bills);

    } catch (error) {

        console.error("Error loading bills:", error);

        alert("Unable to load bills. Please check the backend.");

    }
}


// ==========================================
// DISPLAY BILLS
// ==========================================

function displayBills(bills) {

    const searchText = document
        .getElementById("searchInput")
        .value.toLowerCase();

    const filteredBills = bills.filter(bill => {

        const matchesSearch = String(bill.billName || "")
            .toLowerCase()
            .includes(searchText);

        const status = String(bill.status || "")
            .trim()
            .toUpperCase();

        const matchesStatus =
            currentFilter === "ALL" ||
            status === currentFilter;

        return matchesSearch && matchesStatus;

    });

    const table = document.getElementById("billTable");

    table.innerHTML = "";


    // Currency Formatter

    const currencyFormatter = new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR"
    });


    // Date Formatter

    const dateFormatter = new Intl.DateTimeFormat("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        timeZone: "UTC"
    });


    // Today's Date

    const now = new Date();

    const today =
        now.getFullYear() + "-" +
        String(now.getMonth() + 1).padStart(2, "0") + "-" +
        String(now.getDate()).padStart(2, "0");


    // Empty Table

    if (filteredBills.length === 0) {

        table.innerHTML = `
            <tr>
                <td colspan="5" class="empty-state">
                    No bills found.
                </td>
            </tr>
        `;

        return;

    }


    // Display Each Bill

    filteredBills.forEach(bill => {

        const row = document.createElement("tr");

        const status = String(bill.status || "")
            .trim()
            .toUpperCase();

        const dueDateText = String(bill.dueDate || "");

        const dateOnly = /^\d{4}-\d{2}-\d{2}/.test(dueDateText)
            ? dueDateText.substring(0, 10)
            : "";

        let displayStatus = status;
        let statusClass = "unpaid";


        // Status Badges

        if (status === "PAID") {

            displayStatus = "Paid";
            statusClass = "paid";

        } else if (status === "UNPAID") {

            if (dateOnly && dateOnly < today) {

                displayStatus = "Overdue";
                statusClass = "overdue";

            } else if (dateOnly === today) {

                displayStatus = "Due Today";
                statusClass = "due-today";

            } else {

                displayStatus = "Unpaid";
                statusClass = "unpaid";

            }
        }


        // Format Bill Amount

        const amount = Number(bill.amount);

        const formattedAmount =
            bill.amount != null && Number.isFinite(amount)
                ? currencyFormatter.format(amount)
                : "—";


        // Format Due Date

        const dueDate = new Date(
            dateOnly + "T00:00:00Z"
        );

        const formattedDate = isNaN(dueDate.getTime())
            ? dueDateText
            : dateFormatter.format(dueDate);


        // Create Table Row

        row.innerHTML = `

            <td class="bill-name"></td>

            <td class="bill-amount"></td>

            <td class="bill-date"></td>

            <td>
                <span class="status-badge"></span>
            </td>

            <td>
                  
	   <div class="table-actions">

	       <button type="button" class="mark-paid-btn">
	           &#10003; Mark as Paid
	       </button>

	       <button type="button" class="edit-btn">
	           Edit
	       </button>

	       <button type="button" class="delete-btn">
	           Delete
	       </button>

	   </div>

        `;


        // Insert Bill Details

        row.querySelector(".bill-name").textContent =
            bill.billName;

        row.querySelector(".bill-amount").textContent =
            formattedAmount;

        row.querySelector(".bill-date").textContent =
            formattedDate;


        // Insert Status Badge

        const badge = row.querySelector(".status-badge");

        badge.textContent = displayStatus;

        badge.classList.add(statusClass);
		
		// Mark as Paid Button

		const markPaidButton = row.querySelector(".mark-paid-btn");

		if (status === "UNPAID") {

		    markPaidButton.addEventListener("click", function() {

		        markAsPaid(bill.id, markPaidButton);

		    });

		} else {

		    // Hide button for already paid bills

		    markPaidButton.remove();

		}


        // Edit Button

        row.querySelector(".edit-btn")
            .addEventListener("click", function() {

                editBill(bill.id);

            });


        // Delete Button

        row.querySelector(".delete-btn")
            .addEventListener("click", function() {

                deleteBill(bill.id);

            });


        table.appendChild(row);

    });

}


// ==========================================
// UPDATE DASHBOARD
// ==========================================

async function updateDashboard(bills) {

    const total = bills.length;

    const paid = bills.filter(
        bill => String(bill.status || "")
            .trim()
            .toUpperCase() === "PAID"
    ).length;

    const unpaid = bills.filter(
        bill => String(bill.status || "")
            .trim()
            .toUpperCase() === "UNPAID"
    ).length;


    document.getElementById("totalBills").textContent = total;

    document.getElementById("paidBills").textContent = paid;

    document.getElementById("unpaidBills").textContent = unpaid;


    try {

        const upcomingResponse = await fetch(
            API_URL + "/upcoming"
        );

        const overdueResponse = await fetch(
            API_URL + "/overdue"
        );

        if (!upcomingResponse.ok || !overdueResponse.ok) {

            throw new Error("Unable to fetch bill summaries");

        }

        const upcoming = await upcomingResponse.json();

        const overdue = await overdueResponse.json();


        document.getElementById("upcomingBills").textContent =
            upcoming.length;

        document.getElementById("overdueBills").textContent =
            overdue.length;

    } catch (error) {

        console.error("Error loading dashboard summaries:", error);

    }

}


// ==========================================
// ADD NEW BILL
// ==========================================

document.getElementById("billForm")
    .addEventListener("submit", async function(event) {

        event.preventDefault();

        const bill = {

            billName: document.getElementById("billName").value,

            amount: parseFloat(
                document.getElementById("amount").value
            ),

            dueDate: document.getElementById("dueDate").value,

            status: "UNPAID"

        };


        try {

            const response = await fetch(API_URL, {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(bill)

            });


            if (!response.ok) {

                throw new Error("Failed to add bill");

            }


            alert("Bill added successfully!");


            // Reset Form

            document.getElementById("billForm").reset();


            // Close Popup

            const modal = document.getElementById("addBill");

            if (modal && modal.open) {
                modal.close();
            }


            // Refresh Bills and Dashboard

            loadBills();


        } catch (error) {

            console.error("Error:", error);

            alert("Unable to add bill. Please try again.");

        }

    });


// ==========================================
// DELETE BILL
// ==========================================

async function deleteBill(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this bill?"
    );

    if (!confirmDelete) {
        return;
    }


    try {

        const response = await fetch(`${API_URL}/${id}`, {

            method: "DELETE"

        });


        if (!response.ok) {

            throw new Error("Failed to delete bill");

        }


        alert("Bill deleted successfully!");

        loadBills();


    } catch (error) {

        console.error("Error deleting bill:", error);

        alert("Unable to delete bill.");

    }

}


// ==========================================
// EDIT BILL
// ==========================================

// OPEN EDIT BILL POPUP


async function editBill(id) {

    try {

        // Fetch existing bill details

        const response = await fetch(`${API_URL}/${id}`);

        if (!response.ok) {

            alert("Unable to fetch bill details");

            return;

        }

        const bill = await response.json();


        // Automatically fill the form

        document.getElementById("editBillId").value = id;

        document.getElementById("editBillName").value =
            bill.billName;

        document.getElementById("editAmount").value =
            bill.amount;

        document.getElementById("editDueDate").value =
            String(bill.dueDate || "").substring(0, 10);

        document.getElementById("editStatus").value =
            String(bill.status || "").trim().toUpperCase();


        // Open the edit popup

        const modal = document.getElementById("editBillModal");

        if (!modal.open) {

            modal.showModal();

        }


    } catch (error) {

        console.error("Error fetching bill details:", error);

        alert("Unable to fetch bill details.");

    }

}

      


// ==========================================
// SEARCH BILLS
// ==========================================

document.getElementById("searchInput")
    .addEventListener("input", function() {

        loadBills();

    });


// ==========================================
// FILTER BILLS
// ==========================================

document.querySelectorAll(".filter-btn").forEach(button => {

    button.addEventListener("click", function() {

        currentFilter = this.dataset.status;


        document.querySelectorAll(".filter-btn")
            .forEach(btn => {

                btn.classList.remove("active");

            });


        this.classList.add("active");


        loadBills();

    });

});


// ==========================================
// ADD BILL POPUP
// ==========================================

const addBillModal = document.getElementById("addBill");


// Open Popup

document.querySelectorAll('a[href="#addBill"]')
    .forEach(link => {

        link.addEventListener("click", function(event) {

            if (
                addBillModal &&
                typeof addBillModal.showModal === "function"
            ) {

                event.preventDefault();

                if (!addBillModal.open) {

                    addBillModal.showModal();

                }

            }

        });

    });


// Close Popup

const closeAddBillButton =
    document.getElementById("closeAddBill");

if (closeAddBillButton) {

    closeAddBillButton.addEventListener("click", function() {

        if (addBillModal && addBillModal.open) {

            addBillModal.close();

        }

    });

}


// ==========================================
// LOAD BILLS WHEN PAGE OPENS
// ==========================================

loadBills();

// ==========================================
// SAVE EDITED BILL
// ==========================================

const editForm = document.getElementById("editBillForm");

if (editForm) {

    editForm.addEventListener("submit", async function(event) {

        event.preventDefault();


        // Get original bill ID

        const id = document.getElementById("editBillId").value;


        // Get updated bill details

        const updatedBill = {

            billName: document.getElementById("editBillName").value,

            amount: parseFloat(
                document.getElementById("editAmount").value
            ),

            dueDate: document.getElementById("editDueDate").value,

            status: document.getElementById("editStatus").value

        };


        const saveButton = editForm.querySelector(".modal-submit");

        saveButton.disabled = true;


        try {

            // Existing PUT API request

            const response = await fetch(`${API_URL}/${id}`, {

                method: "PUT",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(updatedBill)

            });


            if (!response.ok) {

                throw new Error("Update failed");

            }


            alert("Bill updated successfully!");


            // Close the popup

            document.getElementById("editBillModal").close();


            // Reset Edit Form

            editForm.reset();


            // Refresh table and dashboard

            loadBills();


        } catch (error) {

            console.error("Error updating bill:", error);

            alert("Unable to update bill.");

        } finally {

            saveButton.disabled = false;

        }

    });

}


// ==========================================
// CLOSE EDIT BILL POPUP
// ==========================================

const closeEditButton = document.getElementById("closeEditBill");

if (closeEditButton) {

    closeEditButton.addEventListener("click", function() {

        document.getElementById("editBillModal").close();

    });

}


// ==========================================
// THEME COLOR SELECTOR
// ==========================================

const themeButtons = document.querySelectorAll(".theme-swatch");

const themeNames = {
    green: "Forest Green",
    blue: "Ocean Blue",
    purple: "Royal Purple",
    terracotta: "Terracotta",
    midnight: "Midnight"
};


// Apply selected theme

function applyTheme(theme) {

    if (!Object.hasOwn(themeNames, theme)) {
        theme = "green";
    }

    document.documentElement.setAttribute("data-theme", theme);


    // Highlight selected color

    themeButtons.forEach(button => {

        button.setAttribute(
            "aria-pressed",
            String(button.dataset.theme === theme)
        );

    });


    // Display theme name

    const themeName = document.getElementById("themeName");

    if (themeName) {

        themeName.textContent = themeNames[theme];

    }

}


// Restore previously selected theme

let savedTheme = "green";

try {

    savedTheme = localStorage.getItem("duetrackTheme") || "green";

} catch (error) {

    console.warn("Unable to restore theme:", error);

}

applyTheme(savedTheme);


// Handle theme selection

themeButtons.forEach(button => {

    button.addEventListener("click", function() {

        const selectedTheme = this.dataset.theme;

        applyTheme(selectedTheme);

        try {

            localStorage.setItem("duetrackTheme", selectedTheme);

        } catch (error) {

            console.warn("Unable to save theme:", error);

        }

    });

});

// ==========================================
// MARK BILL AS PAID
// ==========================================

async function markAsPaid(id, button) {

    button.disabled = true;

    button.textContent = "Updating...";

    try {

        // Fetch existing bill details

        const response = await fetch(`${API_URL}/${id}`);

        if (!response.ok) {

            throw new Error("Unable to fetch bill details");

        }

        const bill = await response.json();


        // Check current payment status

        if (String(bill.status).trim().toUpperCase() !== "UNPAID") {

            await loadBills();

            return;

        }


        // Preserve existing details and update only status

        const updatedBill = {

            billName: bill.billName,

            amount: bill.amount,

            dueDate: bill.dueDate,

            status: "PAID"

        };


        // Update using existing PUT API

        const updateResponse = await fetch(`${API_URL}/${id}`, {

            method: "PUT",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(updatedBill)

        });


        if (!updateResponse.ok) {

            throw new Error("Unable to update payment status");

        }


        alert("Bill marked as paid successfully!");


        // Refresh dashboard and bills table

        await loadBills();


    } catch (error) {

        console.error("Error marking bill as paid:", error);

        alert("Unable to mark bill as paid. Please try again.");


    } finally {

        button.disabled = false;

        button.textContent = "\u2713 Mark as Paid";

    }

}

// ==========================================
// DUETRACK WELCOME PAGE
// ==========================================

const welcomePage = document.getElementById("welcomePage");

const dashboardPage = document.getElementById("dashboardPage");

const aboutDueTrack = document.getElementById("aboutDueTrack");

const howItWorksBtn = document.getElementById("howItWorksBtn");


// Show Welcome Page

function showWelcomePage() {

    welcomePage.hidden = false;

    dashboardPage.hidden = true;

    window.scrollTo(0, 0);

}


// Show Dashboard

function showDashboard() {

    welcomePage.hidden = true;

    dashboardPage.hidden = false;


    // Remember returning visitors

    try {

        localStorage.setItem("duetrackVisited", "true");

    } catch (error) {

        console.warn("Unable to save visit preference:", error);

    }


    // Update navigation

    history.replaceState(null, "", "#dashboard");

    window.scrollTo(0, 0);

}




// Always display Welcome Page when DueTrack opens

if (welcomePage && dashboardPage) {

    showWelcomePage();

}




// Get Started Buttons

document.querySelectorAll(".open-dashboard")
    .forEach(button => {

        button.addEventListener("click", function() {

            showDashboard();

        });

    });


// About DueTrack Sidebar Link

if (aboutDueTrack) {

    aboutDueTrack.addEventListener("click", function(event) {

        event.preventDefault();

        showWelcomePage();

    });

}


// How It Works Button

if (howItWorksBtn) {

    howItWorksBtn.addEventListener("click", function() {

        const howItWorksSection =
            document.getElementById("howItWorks");

        const reduceMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

        howItWorksSection.scrollIntoView({

            behavior: reduceMotion ? "instant" : "smooth"

        });

    });

}