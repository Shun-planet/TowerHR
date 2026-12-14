const sections = [
  "dashboardSection",
  "employeeSection",
  "messageSection",
  "jobSection",
];
const menuItems = document.querySelectorAll(".items[onclick]");
function showSection(index) {
  sections.forEach((id, i) => {
    const panel = document.getElementById(id);
    if (!panel) return;
    if (!panel.dataset.layout) {
      const current = getComputedStyle(panel).display;
      panel.dataset.layout = current === "none" ? "block" : current;
    }
    panel.style.display = i === index ? panel.dataset.layout : "none";
  });
  menuItems.forEach((item, i) =>
    item.setAttribute("aria-pressed", String(i === index)),
  );
}
function clickDashboard() {
  showSection(0);
}
function clickEmployee() {
  showSection(1);
}
function clickMessages() {
  showSection(2);
}
function clickJob() {
  showSection(3);
}
menuItems.forEach((item) => {
  item.setAttribute("role", "button");
  item.tabIndex = 0;
  item.onkeydown = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      item.click();
    }
  };
});
showSection(0);
