



function roundRobin(processes, tq) {
  var list = processes.slice().sort(tieBreak);
  var remainingBT = {};
  var queue = [];
  var gantt = [];
  var completion = {};
    var time = 0;
   var nextIndex = 0;
   var finished = 0;


  list.forEach(function (p) { remainingBT[p.id] = p.bt; });


    function addArrivals() {
       while (nextIndex < list.length && list[nextIndex].at <= time) {
       queue.push(list[nextIndex]);
      nextIndex++;
    }
  }

    addArrivals();

  while (finished < list.length) {


       if (queue.length === 0) {
      var nextArrival = list[nextIndex].at;
       gantt.push({ id: "Idle", start: time, end: nextArrival });
       time = nextArrival;
       addArrivals();
      continue;
    }

      var p = queue.shift();
    var runTime = Math.min(tq, remainingBT[p.id]);

    gantt.push({ id: p.id, start: time, end: time + runTime });
    time += runTime;
    remainingBT[p.id] -= runTime;

       addArrivals();

    if (remainingBT[p.id] > 0) {
         queue.push(p);
    } else {
      completion[p.id] = time;
      finished++;
      }
  }


   return { gantt: gantt, completion: completion };
}



function fcfs(processes) {
  return nonPreemptive(processes, function (a, b) { return a.at - b.at; });
}



function priority(processes) {
  return nonPreemptive(processes, function (a, b) { return a.pr - b.pr; });
}



function sjf(processes) {
    return nonPreemptive(processes, function (a, b) { return a.bt - b.bt; });
}


function nonPreemptive(processes, compare) {
   var remaining = processes.slice();
  var gantt = [];
  var completion = {};
    var time = 0;

   while (remaining.length > 0) {

    var ready = remaining.filter(function (p) { return p.at <= time; });



       if (ready.length === 0) {
      var nextArrival = Math.min.apply(null, remaining.map(function (p) { return p.at; }));
      gantt.push({ id: "Idle", start: time, end: nextArrival });
       time = nextArrival;
      continue;
      }


    ready.sort(function (a, b) {
      var result = compare(a, b);
      return result !== 0 ? result : tieBreak(a, b);
    });
    var p = ready[0];




      gantt.push({ id: p.id, start: time, end: time + p.bt });
    time += p.bt;
    completion[p.id] = time;

    remaining.splice(remaining.indexOf(p), 1);
  }

     return { gantt: gantt, completion: completion };
}



function tieBreak(a, b) {
  if (a.at !== b.at) return a.at - b.at;
    return idNum(a) - idNum(b);
}


function idNum(p) {
     return parseInt(p.id.substring(1));
}



