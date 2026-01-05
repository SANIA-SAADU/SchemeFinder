let userProfile = {};
let schemes = [];
let appliedSchemes = JSON.parse(localStorage.getItem("appliedSchemes") || "[]");
let schemeStatus = JSON.parse(localStorage.getItem("schemeStatus")) || [];


// Load schemes JSON
fetch('schemes.json')
    .then(response => response.json())
    .then(data => schemes = data)
    .catch(err => console.log("Error loading schemes:", err));

// Start Chat button
document.getElementById("start-chat").addEventListener("click", () => {
    userProfile = {
        name: document.getElementById("name").value,
        age: parseInt(document.getElementById("age").value),
        occupation: document.getElementById("occupation").value.toLowerCase(),
        income: parseInt(document.getElementById("income").value),
        state: document.getElementById("state").value.toLowerCase()
    };
    if(!userProfile.age || !userProfile.occupation || !userProfile.income) {
        alert("Please fill all required fields!");
        return;
    }
    document.getElementById("profile-section").style.display = "none";
    document.getElementById("chat-section").style.display = "block";
    addBotMessage("Hello " + (userProfile.name || "") + "! Ask me about your eligible schemes.");
});

// Send button
document.getElementById("send-btn").addEventListener("click", () => {
    const input = document.getElementById("user-input").value;
    if(input.trim() === "") return;
    addUserMessage(input);
    processInput(input.toLowerCase());
    document.getElementById("user-input").value = "";
});

// Add user message
function addUserMessage(msg) {
    const chatWindow = document.getElementById("chat-window");
    const div = document.createElement("div");
    div.className = "message user-msg";
    div.innerText = msg;
    chatWindow.appendChild(div);
    chatWindow.scrollTop = chatWindow.scrollHeight;
}

// Add bot message
function addBotMessage(msg) {
    const chatWindow = document.getElementById("chat-window");
    const div = document.createElement("div");
    div.className = "message bot-msg";
    div.innerText = msg;
    chatWindow.appendChild(div);
    chatWindow.scrollTop = chatWindow.scrollHeight;
}

// Chatbot logic
// Chatbot logic
function processInput(input) {

    if(input.includes("eligible") || input.includes("schemes")) {
        const eligible = getEligibleSchemes();
        if(eligible.length === 0) {
            addBotMessage("No schemes found for your profile.");
        } else {
            addBotMessage("You are eligible for: " + eligible.join(", "));
        }

    } 
    else if(input.includes("documents")) {
        const foundScheme = schemes.find(s => input.includes(s.name.toLowerCase()));
        if(foundScheme) {
            addBotMessage(
              "Documents required for " + foundScheme.name + ": " +
              foundScheme.documents.join(", ")
            );
        } else {
            addBotMessage("Please specify the scheme name from your eligible list.");
        }
    } 

    // 🔥 STEP 6 GOES HERE (DASHBOARD)
    else if(input.includes("dashboard")) {
        addBotMessage("Opening your dashboard...");
        showDashboard();
    }

    else if(input.includes("applied")) {
        if(schemeStatus.length === 0) {
            addBotMessage("You have not marked any schemes as applied yet.");
        } else {
            let applied = schemeStatus.map(s => s.name);
            addBotMessage("Applied schemes: " + applied.join(", "));
        }
    } 

    else if(input.includes("mark") && input.includes("applied")) {
        let found = schemes.find(s => input.includes(s.name.toLowerCase()));
        if(found) {
            markApplied(found.name);
        } else {
            addBotMessage("Please mention a valid scheme name from your eligible list.");
        }
    } 
    else if(input.includes("dashboard")) {
    addBotMessage("Opening your dashboard...");
    showPage("dashboard");
}


    else {
        addBotMessage(
          "I can help you with: eligible schemes, documents, dashboard, or applied schemes. " +
          "Try asking 'Show my dashboard'"
        );
    }
}


// Eligibility function
function getEligibleSchemes() {
    let eligible = [];
    schemes.forEach(s => {
        if(userProfile.age >= s.min_age &&
           userProfile.income <= s.income_max &&
           (s.occupation === userProfile.occupation || s.occupation === "any")) {
            eligible.push(s.name);
        }
    });
    return eligible;
}
function markApplied(schemeName) {
    let existing = schemeStatus.find(s => s.name === schemeName);

    if (!existing) {
        schemeStatus.push({
            name: schemeName,
            status: "Applied",
            appliedDate: new Date().toLocaleDateString()
        });

        localStorage.setItem("schemeStatus", JSON.stringify(schemeStatus));
        alert(schemeName + " marked as Applied");
    }
}
function showDashboard() {
    document.getElementById("chat-section").style.display = "none";
    document.getElementById("dashboard").style.display = "block";

    let appliedList = document.getElementById("appliedList");
    let notAppliedList = document.getElementById("notAppliedList");

    appliedList.innerHTML = "";
    notAppliedList.innerHTML = "";

    let eligible = getEligibleSchemes();

    eligible.forEach(scheme => {
        let found = schemeStatus.find(s => s.name === scheme);

        if (found) {
            appliedList.innerHTML += `<li>${scheme} (Applied on ${found.appliedDate})</li>`;
        } else {
            notAppliedList.innerHTML += `
              <li>
                ${scheme}
                <button onclick="markApplied('${scheme}')">Mark Applied</button>
              </li>`;
        }
    });
}

function backToChat() {
    document.getElementById("dashboard").style.display = "none";
    document.getElementById("chat-section").style.display = "block";
}

function showPage(pageId) {
    document.getElementById("profile-section").style.display = "none";
    document.getElementById("chat-section").style.display = "none";
    document.getElementById("dashboard").style.display = "none";

    document.getElementById(pageId).style.display = "block";
}
