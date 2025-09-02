(() => {
const { useState, useEffect } = React;

const STATIC_PROJECTS = [
{ id: 1, title: "Project A", desc: "Investment in Agriculture", yes: 0, no: 0 },
{ id: 2, title: "Project B", desc: "Clean and Solar Energy", yes: 0, no: 0 },
{ id: 3, title: "Project C", desc: "Software Startup", yes: 0, no: 0 },
];

const LS_KEY = "pi-voting-state-v1";
function loadState() {
try { return JSON.parse(localStorage.getItem(LS_KEY)); } catch { return null; }
}
function saveState(state) { localStorage.setItem(LS_KEY, JSON.stringify(state)); }

function hasPi() { return typeof window !== "undefined" && !!window.Pi; }

async function piAuth(setUser) {
if (!hasPi()) { alert("Pi SDK not available."); return; }
const scopes = ["username", "payments"];
function onIncompletePaymentFound(payment) { console.log("incomplete payment", payment); }
try {
const auth = await window.Pi.authenticate(scopes, onIncompletePaymentFound);
setUser(auth.user);
} catch (err) { alert("Login failed."); }
}

async function pay2Pi(projectId, choice) {
if (!hasPi()) { alert("Pi SDK not available."); return; }
return window.Pi.createPayment(
{
amount: 2,
memo: Vote ${choice} for project ${projectId},
metadata: { projectId, choice },
},
{
onReadyForServerApproval: (paymentId) => console.log("approval", paymentId), 
onReadyForServerCompletion: (paymentId, txid) => console.log("completion", paymentId, txid), 
onCancel: (paymentId) => console.log("cancel", paymentId), 
onError: (error, paymentId) => console.error("error", paymentId, error), 
} 
); 
} 

function Header({ user, onLogin }) { 
return React.createElement("div", { className: "header" }, 
React.createElement("div", { className: "kpi" }, 
React.createElement("span", { className: "badge" }, "MVP (Sandbox)") 
), 
!user 
? React.createElement("button", { className: "btn", onClick: onLogin }, "Login with Pi") 
: React.createElement("div", { className: "small" }, welcome ${user.username}) 
); 
} 

function ProjectCard({ p, onVote }) { 
return React.createElement("div", { className: "card" }, 
React.createElement("div", { className: "badge" }, #${p.id}), 
React.createElement("div", { className: "title" }, p.title), 
React.createElement("div", { className: "desc" }, p.desc), 
React.createElement("div", { className: "sep" }), 
React.createElement("div", { className: "row" }, 
React.createElement("div", { className: "small counter" }, agree: ${p.yes}), 
React.createElement("div", { className: "small counter" }, | counter: ${p.no}) 
), 
React.createElement("div", { className: "footer" }, 
React.createElement("button", { className: "btn", onClick: () => onVote(p.id, "yes") }, "Upvote (2 Pi)"),
React.createElement("button", { className: "btn secondary", onClick: () => onVote(p.id, "no") }, "Downvote (2 Pi)"),
React.createElement("button", { className: "btn ghost", onClick: () => alert("Not available for demo.") }, "Participate (demo)")
)
);
}

function App() {
const [user, setUser] = useState(null);
const [projects, setProjects] = useState(STATIC_PROJECTS);

useEffect(() => { const s = loadState(); if (s?.projects) setProjects(s.projects); }, []);
useEffect(() => { saveState({ projects }); }, [projects]);

const onLogin = () => piAuth(setUser);
const onVote = async (id, choice) => {
if (!user) { alert("Log in first."); return; }
try {
await pay2Pi(id, choice);
setProjects(prev => prev.map(p => p.id === id
? ({ ...p, yes: choice === "yes" ? p.yes + 1 : p.yes, no: choice === "no" ? p.no + 1 : p.no })
: p
));
alert("Vote registered (2 Pi).");
} catch { alert("Vote registration failed."); }
};
return React.createElement("div", { className: "container" },
React.createElement(Header, { user, onLogin }),
React.createElement("div", { className: "list" },
projects.map(p => React.createElement(ProjectCard, { key: p.id, p, onVote }))
),
React.createElement("p", { className: "small", style: { marginTop: 16 } },
"This is a demo only and uses sandboxing.")
);
}

ReactDOM.createRoot(document.getElementById("app")).render(React.createElement(App));
})();