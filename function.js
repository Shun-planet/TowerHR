"use strict";
const $ = (q) => document.querySelector(q),
  page = $("#page"),
  dialog = $("dialog"),
  search = $("input[type=search]");
const key = "towerhr.branch.v3",
  esc = (s) =>
    String(s)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
const date = (d) =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: "Africa/Lagos" }).format(d);
const today = date(new Date()),
  offset = (i) => date(new Date(Date.now() + i * 86400000));
const pretty = (s) =>
  new Date(s + "T12:00").toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
const money = (n) => "₦" + n.toLocaleString("en-NG");
const departments = ["Operations", "Design", "Engineering", "Finance"],
  modes = ["Onsite", "Remote", "On leave"];
function sample() {
  return {
    name: "Seun",
    rosterVersion: 2,
    people: [
      ["Robert Lewandowski", "Product designer", 1, 0, 360000],
      ["Erling Halland", "Frontend developer", 2, 1, 420000],
      ["Raheem Sterling", "Accountant", 3, 0, 320000],
      ["Harry Kane", "Branch officer", 0, 2, 240000],
      ["Kevin DeBruyne", "Illustrator", 1, 1, 285000],
      ["Martin Ødegaard", "Support lead", 0, 0, 310000],
      ["Kylian Mpabbe", "Field officer", 0, 0, 225000],
      ["N’golo Kante", "Web developer", 2, 0, 380000],
    ].map(([name, role, d, m, salary], id) => ({
      id,
      name,
      role,
      dept: departments[d],
      mode: modes[m],
      salary,
    })),
    jobs: [
      { title: "Frontend developer", dept: "Engineering", open: true },
      { title: "Field officer", dept: "Operations", open: true },
    ],
    events: [
      { title: "Morning handover", day: today, time: "09:00" },
      { title: "Portfolio review", day: today, time: "12:30" },
      { title: "Timi George", job: 0, day: today, time: "15:00" },
      { title: "Weekly reconciliation", day: offset(1), time: "11:00" },
    ],
    messages: [
      {
        id: 0,
        text: "The new onboarding screens are ready for review.",
        time: "09:15",
        incoming: true,
      },
      {
        id: 2,
        text: "Please check the payroll draft before Friday.",
        time: "10:30",
        incoming: true,
      },
    ],
    log: [
      "Robert shared an onboarding update",
      "Raheem requested a payroll review",
      "Timi George was shortlisted for an interview",
    ],
  };
}
let data = sample(),
  memoryOnly = false;
try {
  data = JSON.parse(localStorage.getItem(key)) || data;
  // Update only untouched demo names. Preserve edits, additional staff and messages.
  if (!data.rosterVersion) {
    const previous = [
      "Chioma Alabi",
      "Saheed Musa",
      "Joy Aluko",
      "Rosemary Tony",
      "Esther Eze",
      "Femi Ajayi",
      "Ife Wali",
      "Boma Cole",
    ];
    const original = sample();
    for (const employee of data.people) {
      if (employee.name === previous[employee.id])
        employee.name = original.people[employee.id].name;
    }
    data.log = data.log.map((note) =>
      note === "Chioma shared an onboarding update"
        ? original.log[0]
        : note === "Joy requested a payroll review"
          ? original.log[1]
          : note,
    );
    data.rosterVersion = 2;
    localStorage.setItem(key, JSON.stringify(data));
  }
} catch {
  memoryOnly = true;
}
let filter = "",
  selected = 0,
  focusDay = "",
  period = today.slice(0, 7),
  timer;
function save(note) {
  data.log.unshift(note);
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    memoryOnly = true;
  }
  dialog.close();
  render();
  $("output").textContent = memoryOnly
    ? "Session only. Storage is unavailable."
    : note;
  clearTimeout(timer);
  timer = setTimeout(() => ($("output").textContent = ""), 3300);
}
const paths = {
  dashboard: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
  employees:
    "M2 21v-2a7 6 0 0 1 14 0v2 M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M17 4q6 3 0 7 M18 14q5 1 4 7",
  messages: "M3 4h18v14H9l-6 4z M7 9h10 M7 13h6",
  schedules: "M3 5h18v16H3z M3 10h18 M7 3v4 M17 3v4 M8 15h3",
  payroll: "M2 5h20v14H2z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0 M5 12h1 M18 12h1",
  jobs: "M3 7h18v14H3z M8 7V3h8v4 M3 12q9 4 18 0 M12 12v3",
  interviews: "M2 5h14v14H2z M16 11l6-4v10l-6-4",
  reports: "M4 20V9 M12 20V3 M20 20V13",
  settings: "M3 7h5m4 0h9M3 17h10m4 0h4M8 4h4v6H8z M13 14h4v6h-4z",
  activity: "M3 17h18l-2-4V9a7 7 0 0 0-14 0v4z M10 21h4",
  search: "M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0 M15 15l6 6",
};
const icon = (n) =>
  `<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[n]}"/></svg>`;
const label = (s) => s[0].toUpperCase() + s.slice(1),
  btn = (a, t, c = "") => `<button class="${c}" data-go="${a}">${t}</button>`;
const row = (a, t, sub = "", end = "↗") =>
  btn(
    a,
    `<span>${esc(t)}<small>${esc(sub)}</small></span><b>${end}</b>`,
    "row",
  );
const empty = "<p>Nothing here yet.</p>",
  panel = (title, body, action = "") =>
    `<article><div class="between"><h2>${title}</h2>${action}</div>${body || empty}</article>`;
const person = (p) =>
  `<span class="who">${p.id < 5 ? `<img alt="" src="images/Frame 38${p.id ? " (" + p.id + ")" : ""}.png">` : `<i>${esc(p.name.slice(0, 2).toUpperCase())}</i>`}<span>${esc(p.name)}<small>${esc(p.role)}</small></span></span>`;
const staff = (list, action = "employee") =>
  list
    .map((p) =>
      btn(
        action + ":" + p.id,
        person(p) + `<span class="tag">${esc(p.mode)}</span>`,
        "row",
      ),
    )
    .join("");
const agenda = (test) =>
  data.events
    .map((e, i) => ({ ...e, i }))
    .filter(test)
    .sort((a, b) => (a.day + a.time).localeCompare(b.day + b.time))
    .map((e) =>
      row(
        "event:" + e.i,
        e.job == null ? e.title : "Interview · " + e.title,
        pretty(e.day) + (e.job == null ? "" : " / " + data.jobs[e.job].title),
        e.time,
      ),
    )
    .join("");
const roles = (test) =>
  data.jobs
    .map((j, i) =>
      test(j)
        ? row("job:" + i, j.title, j.dept, j.open ? "Open ↗" : "Closed")
        : "",
    )
    .join("");
const count = (m) => data.people.filter((p) => p.mode === m).length;
function bars() {
  return departments
    .map((d, i) => {
      let n = data.people.filter((p) => p.dept === d).length;
      return btn(
        "employees:" + d,
        `<span>${d}</span><em><u style="width:${(n * 100) / data.people.length}%;background:var(--c${i})"></u></em><b>${n}</b>`,
        "bar",
      );
    })
    .join("");
}
function dashboard() {
  let open = data.jobs.filter((j) => j.open).length;
  return `<section class="hero"><div><strong>${pretty(today)} · Port Harcourt</strong>
<h1>Hey, ${esc(data.name)}<span>.</span></h1>
<p>${count("Onsite")} in the office, ${count("Remote")} remote and ${count("On leave")} on leave.</p>
${btn("employee", "＋ Add employee", "primary")}</div>
<svg viewBox="0 0 460 200" aria-hidden="true"><defs><pattern id="glass" width="12" height="12" patternUnits="userSpaceOnUse"><path fill="#b9ed84" d="M0 0h5v7H0z"/></pattern></defs>
<circle cx="310" cy="112" r="94" fill="#ff9257"/>
<path fill="#609876" d="M0 180h40v-39h43v-36h55v33h49V84h100v35h73V89h81v60h19v51H0Z"/>
<path fill="#102f29" d="M70 200v-54h51V50l55-29 44 23v94h28V96l52-26v130M330 200V131h130v69"/>
<path fill="url(#glass)" d="M128 56l44-22v164h-44zM254 100l40-20v118h-40z"/>
<path stroke="#112d28" stroke-width="4" fill="none" d="M368 182V29h8v153M309 51h141L372 28l-63 23M322 51v34"/>
<path stroke="#c2ff51" fill="none" stroke-width="4" d="M5 182Q180 125 454 171M0 188Q192 134 464 177"/></svg></section>
<div class="metrics">${[
    ["Team size", data.people.length, "employees"],
    ["Onsite", count("Onsite"), "employees:Onsite"],
    ["Remote", count("Remote"), "employees:Remote"],
    ["Open jobs", open, "jobs:Open"],
  ]
    .map(([t, n, a]) =>
      btn(a, `${t}<b>${String(n).padStart(2, "0")}</b><i>↗</i>`),
    )
    .join("")}</div>
<div class="grid">${panel("By department", bars(), btn("reports", "Reports ↗"))}
${panel(
  "Today’s schedule",
  agenda((e) => e.day === today),
  btn("schedules", "Calendar ↗"),
)}
${panel("Team directory", staff(data.people.slice(0, 4)), btn("employees", "View all ↗"))}
${panel(
  "Activity feed",
  data.log
    .slice(0, 4)
    .map((x) => `<p class="note">${esc(x)}</p>`)
    .join(""),
  btn("activity", "View all ↗"),
)}</div>`;
}
const options = (list, value) =>
  list
    .map((x) => `<option ${x === value ? "selected" : ""}>${esc(x)}</option>`)
    .join("");
const select = (name, list, v) =>
  `<select aria-label="${name}" name="${name}">${options(list, v)}</select>`;
function body(route) {
  const q = search.value.trim().toLowerCase(),
    matches = (s) => s.toLowerCase().includes(q);
  if (q)
    return (
      panel(
        "People",
        staff(
          data.people.filter((p) =>
            matches([p.name, p.role, p.dept, p.mode].join(" ")),
          ),
        ),
      ) +
      panel(
        "Jobs",
        roles((j) => matches(j.title + " " + j.dept)),
      ) +
      panel(
        "Events",
        agenda((e) => matches(e.title + " " + e.day)),
      )
    );
  switch (route) {
    case "dashboard":
      return dashboard();
    case "employees":
      return panel(
        "Directory",
        staff(
          data.people.filter(
            (p) => !filter || [p.mode, p.dept].includes(filter),
          ),
        ),
        select("Filter", ["All", ...modes, ...departments], filter),
      );
    case "activity":
      return panel(
        "Recent changes",
        data.log.map((x) => `<p class="note">${esc(x)}</p>`).join(""),
      );
    case "jobs":
      return panel(
        "Vacancies",
        roles((j) => !filter || (j.open ? "Open" : "Closed") === filter),
        select("Filter", ["All", "Open", "Closed"], filter),
      );
    case "interviews":
      return panel(
        "Candidate appointments",
        agenda((e) => e.job != null),
      );
    case "schedules": {
      let start = new Date(period + "-01T12:00"),
        days = new Date(start.getFullYear(), start.getMonth() + 1, 0).getDate();
      let cal = `<div class="calendar">${[..."SMTWTFS"].map((x) => `<b>${x}</b>`).join("")}${"<span></span>".repeat(start.getDay())}${Array.from(
        { length: days },
        (_, i) => {
          let day = period + "-" + String(i + 1).padStart(2, "0");
          return btn(
            "day:" + day,
            i + 1,
            (day === focusDay ? "active " : "") +
              (data.events.some((e) => e.day === day) ? "dot" : ""),
          );
        },
      ).join("")}</div>`;
      return `<div class="grid">${panel(start.toLocaleString("en-GB", { month: "long", year: "numeric" }), cal, btn("prev", "←", "arrow") + btn("next", "→", "arrow"))}${panel(
        focusDay ? pretty(focusDay) : "This month",
        agenda((e) =>
          focusDay ? e.day === focusDay : e.day.startsWith(period),
        ),
        btn("month", "All dates"),
      )}</div>`;
    }
    case "messages": {
      let p = data.people[selected];
      return `<div class="grid">${panel("Conversations", data.people.map((x) => btn("chat:" + x.id, person(x), "row " + (selected === x.id ? "chosen" : ""))).join(""))}
${panel(
  esc(p.name),
  '<p>Demo chat. Messages stay on this device.</p><div id="thread">' +
    data.messages
      .filter((m) => m.id === selected)
      .map(
        (m) =>
          `<p class="bubble ${m.incoming ? "" : "sent"}">${esc(m.text)}<small>${esc(m.time)}</small></p>`,
      )
      .join("") +
    '</div><form id="composer"><input name="text" aria-label="Message" placeholder="Type a message" required maxlength="500"><button class="primary">Send</button></form>',
)}</div>`;
    }
    case "payroll":
      return panel(
        "Monthly payroll · " +
          money(data.people.reduce((n, p) => n + p.salary, 0)),
        "<p>Sample gross pay. Select a person to edit their salary.</p>" +
          data.people
            .map((p) =>
              row("employee:" + p.id, p.name, p.dept, money(p.salary)),
            )
            .join(""),
      );
    case "reports":
      return (
        panel("Headcount by department", bars()) +
        panel(
          "Work arrangements",
          modes
            .map((m) => row("employees:" + m, m, "View employees", count(m)))
            .join(""),
        )
      );
    case "settings":
      return panel(
        "Branch desk",
        `<p>Fictional records for a portfolio demo. Keep personal information out of this workspace. ${memoryOnly ? "Changes last only for this session." : "Changes are stored in this browser."}</p>${row("rename", "Greeting name", data.name)}${row("reset", "Reset demo", "Restore the original sample records")}<a href="../Shun-planet/">Back to Seun’s portfolio ↗</a>`,
      );
  }
}
const routes = Object.keys(paths).filter((n) => n !== "search"),
  actions = {
    employees: ["employee", "Add employee"],
    schedules: ["event", "Add event"],
    jobs: ["job", "Post job"],
    interviews: ["interview", "Book interview"],
    reports: ["csv", "Export team CSV"],
    payroll: ["csv", "Export payroll CSV"],
  };
function render() {
  let route = location.hash.slice(1);
  if (!routes.includes(route)) route = "dashboard";
  $("nav").innerHTML = routes
    .filter((n) => n !== "activity")
    .map(
      (n) =>
        `<a href="#${n}" ${route === n ? 'aria-current="page"' : ""}>${icon(n)}${label(n)}</a>`,
    )
    .join("");
  const action = actions[route],
    finding = search.value.trim();
  page.innerHTML =
    (route === "dashboard" && !finding
      ? ""
      : `<div class="between heading"><h1>${finding ? "Search results" : label(route)}</h1>${finding ? btn("clear", "Clear search") : action ? btn(action[0], (action[0] === "csv" ? "↓ " : "＋ ") + action[1], "primary") : ""}</div>`) +
    body(route);
  let thread = $("#thread");
  if (thread) thread.scrollTop = thread.scrollHeight;
}
const menu = $("#menu");
menu.onclick = () =>
  menu.setAttribute(
    "aria-expanded",
    String(menu.getAttribute("aria-expanded") !== "true"),
  );
$(".logo").onclick = (e) => {
  e.preventDefault();
  go("dashboard");
};
function go(n, f = "") {
  menu.setAttribute("aria-expanded", "false");
  search.value = "";
  filter = f;
  dialog.close();
  if (location.hash !== "#" + n) history.pushState(null, "", "#" + n);
  render();
  window.scrollTo(0, 0);
}
window.onpopstate = () => {
  search.value = "";
  filter = "";
  dialog.close();
  render();
};
$("nav").onclick = (e) => {
  let a = e.target.closest("a");
  if (a) {
    e.preventDefault();
    go(a.hash.slice(1));
  }
};
search.oninput = render;
page.onchange = (e) => {
  if (e.target.name === "Filter") {
    filter = e.target.value === "All" ? "" : e.target.value;
    render();
  }
};
const input = (title, name, value = "", type = "text", extra = "") =>
  `<label>${title}<input name="${name}" value="${esc(value)}" type="${type}" required maxlength="60" ${extra}></label>`;
function modal(title, fields, callback, submit = "Save", extra = "") {
  dialog.innerHTML = `<form><div class="between"><h2 id="title">${title}</h2><button type="button" data-go="close" aria-label="Close">✕</button></div>${fields}<button class="primary">${submit}</button></form>${extra}`;
  dialog.querySelector("form").onsubmit = (e) => {
    e.preventDefault();
    let obj = Object.fromEntries(new FormData(e.target));
    for (let k in obj) {
      obj[k] = obj[k].trim();
      if (!obj[k]) {
        e.target.elements.namedItem(k).value = "";
        e.target.reportValidity();
        return;
      }
    }
    callback(obj);
  };
  dialog.showModal();
}
function download() {
  const rows = [
    ["Name", "Role", "Department", "Arrangement", "Monthly NGN"],
    ...data.people.map((p) => [p.name, p.role, p.dept, p.mode, p.salary]),
  ];
  if (location.hash !== "#payroll") rows.forEach((row) => row.pop());
  const csv = rows
    .map((r) =>
      r
        .map(
          (x) =>
            '"' +
            String(x)
              .replace(/^([=+@-])/, "'$1")
              .replaceAll('"', '""') +
            '"',
        )
        .join(","),
    )
    .join("\r\n");
  let a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  a.download = "TowerHR-" + today + ".csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
document.onclick = (e) => {
  const button = e.target.closest("[data-go]");
  if (!button) return;
  let [a, v] = button.dataset.go.split(":"),
    i = Number(v);
  if (routes.includes(a)) return go(a, v);
  switch (a) {
    case "clear":
      search.value = "";
      search.focus();
      break;
    case "close":
      return dialog.close();
    case "csv":
      return download();
    case "chat":
      selected = i;
      go("messages");
      $("#composer input").focus();
      return;
    case "month":
      focusDay = "";
      break;
    case "day":
      focusDay = v;
      break;
    case "prev":
    case "next": {
      let d = new Date(period + "-01T12:00Z");
      d.setUTCMonth(d.getUTCMonth() + (a === "prev" ? -1 : 1));
      period = date(d).slice(0, 7);
      focusDay = "";
      break;
    }
    case "employee": {
      let p = data.people[i] || {};
      return modal(
        v ? "Employee details" : "Add employee",
        input("Full name", "name", p.name) +
          input("Job title", "role", p.role) +
          "<label>Department" +
          select("dept", departments, p.dept) +
          "</label><label>Work arrangement" +
          select("mode", modes, p.mode) +
          "</label>" +
          input(
            "Monthly pay (₦)",
            "salary",
            p.salary,
            "number",
            'min="0" max="999999999"',
          ),
        (x) => {
          x.salary = Number(x.salary);
          x.id = p.id ?? data.people.length;
          data.people[x.id] = x;
          filter = "";
          save(x.name + (v ? " updated" : " joined the team"));
        },
        "Save employee",
        v ? btn("chat:" + i, "Open conversation ↗") : "",
      );
    }
    case "job": {
      let j = data.jobs[i] || {};
      return modal(
        v ? "Job details" : "Post job",
        input("Position", "title", j.title) +
          "<label>Department" +
          select("dept", departments, j.dept) +
          "</label><label>Status" +
          select(
            "status",
            ["Open", "Closed"],
            j.open === false ? "Closed" : "Open",
          ) +
          "</label>",
        (x) => {
          data.jobs[v ?? data.jobs.length] = {
            title: x.title,
            dept: x.dept,
            open: x.status === "Open",
          };
          filter = "";
          save(x.title + " · " + x.status);
        },
        "Save job",
        v && j.open ? btn("interview:" + i, "Book interview ↗") : "",
      );
    }
    case "event":
    case "interview": {
      let event = a === "event" ? data.events[i] || {} : {},
        interview = a === "interview" || event.job != null;
      let jobs = data.jobs
        .map((j, id) =>
          j.open || id === event.job
            ? `<option value="${id}" ${id === (event.job ?? i) ? "selected" : ""}>${esc(j.title)}</option>`
            : "",
        )
        .join("");
      if (interview && !jobs)
        return modal(
          "No open jobs",
          "<p>Open a position before booking an interview.</p>",
          () => go("jobs"),
          "View jobs",
        );
      return modal(
        interview ? "Interview" : "Schedule event",
        input(interview ? "Candidate" : "Event", "title", event.title) +
          (interview
            ? '<label>Position<select name="job">' + jobs + "</select></label>"
            : "") +
          input(
            "Date",
            "day",
            event.day ||
              focusDay ||
              (period === today.slice(0, 7) ? today : period + "-01"),
            "date",
          ) +
          input("Time (WAT)", "time", event.time || "10:00", "time"),
        (x) => {
          if (interview) x.job = Number(x.job);
          data.events[event.day ? i : data.events.length] = x;
          period = x.day.slice(0, 7);
          focusDay = x.day;
          save(x.title + " scheduled for " + pretty(x.day));
        },
        "Save appointment",
        event.day ? btn("cancel:" + i, "Cancel appointment") : "",
      );
    }
    case "cancel":
      return modal(
        "Cancel appointment?",
        `<p>${esc(data.events[i].title)}</p>`,
        () => {
          data.events.splice(i, 1);
          save("Appointment cancelled");
        },
        "Confirm cancellation",
      );
    case "rename":
      return modal(
        "Greeting name",
        input("First name", "first", data.name),
        (x) => {
          data.name = x.first;
          save("Greeting saved");
        },
      );
    case "reset":
      return modal(
        "Reset this demo?",
        "<p>Your local changes will be lost.</p>",
        () => {
          data = sample();
          selected = 0;
          focusDay = "";
          period = today.slice(0, 7);
          save("Demo restored");
          go("dashboard");
        },
        "Reset demo",
      );
  }
  render();
};
page.onsubmit = (e) => {
  e.preventDefault();
  let text = e.target.elements.text.value.trim();
  if (!text) return;
  data.messages.push({
    id: selected,
    text,
    time: new Date().toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Africa/Lagos",
    }),
  });
  save("Message saved locally");
  $("#composer input").focus();
};
$("#bell").innerHTML = icon("activity");
$("#lens").innerHTML = icon("search");
render();
