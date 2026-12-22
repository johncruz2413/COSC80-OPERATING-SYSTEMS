var SAMPLE_DATA = [
  [0, 15, 3],
  [1, 8, 2],
  [2, 6, 1],
  [3, 10, 4],
    [4, 12, 5],
  [6, 7, 2]
];


var COLORS = ["#cccccc", "#bbbbbb", "#aaaaaa", "#d6d6d6", "#c7c7c7", "#b5b5b5", "#dddddd", "#afafaf", "#cfcfcf", "#bfbfbf"];

var ALGO_NAMES = {
  fcfs: "First Come, First Served (FCFS)",
  sjf: "Shortest Job First (SJF)",
  priority: "Priority",
    rr: "Round Robin (RR)"
};

var processBody = document.getElementById("processBody");
var algorithmSelect = document.getElementById("algorithm");
var tqGroup = document.getElementById("tqGroup");
var tqInput = document.getElementById("timeQuantum");
var errorBox = document.getElementById("errorBox");
var output = document.getElementById("output");

function runSimulation() {
  errorBox.classList.add("hidden");
  tqInput.classList.remove("invalid");


     var data = readProcesses();
  var errors = data.errors;
  var algorithm = algorithmSelect.value;
  var tq = 0;


  if (algorithm === "rr") {
    if (!isWholeNumber(tqInput.value) || parseInt(tqInput.value) <= 0) {
       errors.push("Time Quantum must be a positive whole number.");
      tqInput.classList.add("invalid");
       } else {
        tq = parseInt(tqInput.value);
      }
  }

  if (errors.length > 0) {
    showErrors(errors);
    output.classList.add("hidden");
    return;
     }

  var processes = data.processes;
  var result;
  if (algorithm === "fcfs") result = fcfs(processes);
  else if ((algorithm === "sjf" || algorithm === "priority") && document.getElementById("mode").value === "pre") result = preemptive(processes, algorithm);
  else if (algorithm === "sjf") result = sjf(processes);
  else if (algorithm === "priority") result = priority(processes);
  else result = roundRobin(processes, tq);


  var title = "Gantt Chart – " + ALGO_NAMES[algorithm];
  if (algorithm === "sjf" || algorithm === "priority") title += document.getElementById("mode").value === "pre" ? " (Preemptive)" : " (Non-preemptive)";
  if (algorithm === "rr") title += " (TQ = " + tq + " ms)";
  document.getElementById("ganttTitle").textContent = title;

  drawGantt(result.gantt);
  showResults(processes, result.completion);
  output.classList.remove("hidden");
  document.getElementById("resultsDialog").showModal();
}

function showResults(processes, completion) {
  var body = document.getElementById("resultBody");
  body.innerHTML = "";
  var totalWT = 0;
  var totalTAT = 0;

  processes.forEach(function (p) {
    var ct = completion[p.id];
    var tat = ct - p.at;
    var wt = tat - p.bt;
    totalWT += wt;
    totalTAT += tat;

    var row = document.createElement("tr");
    row.innerHTML = "<td>" + p.id + "</td><td>" + ct +
      "</td><td>" + tat + "</td><td>" + wt + "</td>";
    body.appendChild(row);
  });

  document.getElementById("awt").textContent = (totalWT / processes.length).toFixed(2) + " ms";
  document.getElementById("atat").textContent = (totalTAT / processes.length).toFixed(2) + " ms";
}

function drawGantt(segments) {
  var gantt = document.getElementById("gantt");
  gantt.innerHTML = "";
  var PX_PER_MS = 18;   
  var MIN_WIDTH = 46;  


  segments.forEach(function (seg, index) {
    var block = document.createElement("div");
    block.className = "block";
     var duration = seg.end - seg.start;
    block.style.width = Math.max(duration * PX_PER_MS, MIN_WIDTH) + "px";
      block.title = seg.id + ": " + seg.start + " ms – " + seg.end + " ms";

    if (seg.id === "Idle") {
      block.classList.add("idle");
      block.appendChild(document.createTextNode("Idle"));
    } else {
      block.style.background = COLORS[(idNum(seg) - 1) % COLORS.length];
      block.appendChild(document.createTextNode(seg.id));
    }

    var startTick = document.createElement("span");
    startTick.className = "tick start";
    startTick.textContent = seg.start + " ms";
    block.appendChild(startTick);

       if (index === segments.length - 1) {
      var endTick = document.createElement("span");
      endTick.className = "tick end";
         endTick.textContent = seg.end + " ms";
      block.appendChild(endTick);
    }

    gantt.appendChild(block);
  });
}


function readProcesses() {
  var rows = processBody.querySelectorAll("tr");
  var processes = [];
  var errors = [];

  if (rows.length === 0) {
    errors.push("Please add at least one process.");
     }

  rows.forEach(function (row) {
    var id = row.querySelector(".pid").textContent;
       var atInput = row.querySelector(".at");
       var btInput = row.querySelector(".bt");
    var prInput = row.querySelector(".pr");

      [atInput, btInput, prInput].forEach(function (inp) { inp.classList.remove("invalid"); });

    if (!isWholeNumber(atInput.value)) {
       errors.push(id + ": Arrival Time must be a whole number ≥ 0.");
      atInput.classList.add("invalid");
     }
    if (!isWholeNumber(btInput.value) || parseInt(btInput.value) <= 0) {
      errors.push(id + ": Burst Time must be a whole number > 0.");
      btInput.classList.add("invalid");
    }
    if (!isWholeNumber(prInput.value) || parseInt(prInput.value) <= 0) {
      errors.push(id + ": Priority must be a positive whole number.");
      prInput.classList.add("invalid");
    }

    processes.push({
       id: id,
      at: parseInt(atInput.value),
      bt: parseInt(btInput.value),
      pr: parseInt(prInput.value)
    });
  });


  return { processes: processes, errors: errors };
}

function addRow(at, bt, pr) {
  var row = document.createElement("tr");
     row.innerHTML =
    '<td class="pid"></td>' +
    '<td><input type="number" class="at" min="0" step="1" value="' + at + '"></td>' +
    '<td><input type="number" class="bt" min="1" step="1" value="' + bt + '"></td>' +
    '<td><input type="number" class="pr" min="1" step="1" value="' + pr + '"></td>' +
    '<td><button type="button" class="remove-btn">Remove</button></td>';

    row.querySelector(".remove-btn").addEventListener("click", function () {
    row.remove();
    renumberProcesses();
  });

  processBody.appendChild(row);
  renumberProcesses();
}

function showErrors(errors) {
   errorBox.innerHTML = "<strong>Please fix the following:</strong><br>" + errors.join("<br>");
    errorBox.classList.remove("hidden");
}

function loadSampleData() {
  processBody.innerHTML = "";
  SAMPLE_DATA.forEach(function (d) { addRow(d[0], d[1], d[2]); });
}

function renumberProcesses() {
    var rows = processBody.querySelectorAll("tr");
  rows.forEach(function (row, index) {
    row.querySelector(".pid").textContent = "P" + (index + 1);
  });
}

function isWholeNumber(text) {
  return /^\d+$/.test(String(text).trim());
}


document.getElementById("addBtn").addEventListener("click", function () {
  addRow(0, 1, 1);
});

document.getElementById("runBtn").addEventListener("click", runSimulation);


document.getElementById("resetBtn").addEventListener("click", function () {
     loadSampleData();
  algorithmSelect.value = "fcfs";
  updateMode();
  tqInput.value = 4;
  tqGroup.classList.add("hidden");
  errorBox.classList.add("hidden");
  output.classList.add("hidden");
});

document.getElementById("clearBtn").addEventListener("click", function () {
  processBody.innerHTML = "";
    errorBox.classList.add("hidden");
     output.classList.add("hidden");
});

algorithmSelect.addEventListener("change", function () {
  updateMode();
   if (algorithmSelect.value === "rr") tqGroup.classList.remove("hidden");
  else tqGroup.classList.add("hidden");
});

loadSampleData();





document.getElementById("closeResults").addEventListener("click", function () {
  document.getElementById("resultsDialog").close();
});



document.getElementById("openHelp").addEventListener("click", function () {
  document.getElementById("helpDialog").showModal();
});
document.getElementById("closeHelp").addEventListener("click", function () {
  document.getElementById("helpDialog").close();
});




function updateMode() {
  var mode = document.getElementById("mode");
  var algorithm = algorithmSelect.value;
  mode.disabled = algorithm === "fcfs" || algorithm === "rr";
  if (mode.disabled) mode.value = algorithm === "rr" ? "pre" : "non";
}

updateMode();
