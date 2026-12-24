// The live site sends this form to a private server. This copy has no server, so it only says so.
document.getElementById("lead").addEventListener("submit", (e) => {
  e.preventDefault();
  document.getElementById("leadmsg").textContent = "This is a copy of the page without its server. Write to us at thedostex.com.";
});
