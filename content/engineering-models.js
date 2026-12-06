"use strict";

const precision = new Intl.NumberFormat("en-US", { maximumFractionDigits: 3 });

function connectModel(formId, outputId, calculate) {
  const form = document.getElementById(formId);
  if (!form) return;

  const output = document.getElementById(outputId);
  function update() {
    const fields = [...form.querySelectorAll("input")];
    output.textContent = fields.every(field => field.validity.valid)
      ? calculate(...fields.map(field => field.valueAsNumber))
      : "Enter values within the stated ranges.";
  }

  form.addEventListener("input", update);
  form.addEventListener("submit", event => event.preventDefault());
  update();
}

function number(value) {
  return precision.format(value);
}

connectModel("queue-budget", "queue-result", (arrival, service) => {
  const utilization = number(arrival / service * 100);
  if (arrival >= service) return utilization + "% utilization. No stationary M/M/1 solution.";
  const spare = service - arrival;
  if (arrival === 0) return "Zero arrivals. A hypothetical isolated job has mean " + number(1000 / service) + " ms service time.";
  return utilization + "% utilization · mean " + number(1000 / spare) +
    " ms · p99 " + number(Math.log(100) * 1000 / spare) +
    " ms · " + number(arrival / spare) + " jobs in the system on average.";
});

connectModel("link-budget", "link-result", (distance, bandwidth, payload) => {
  const rttSeconds = 2 * distance / 200000;
  return "Propagation RTT " + number(rttSeconds * 1000) + " ms · serialization " +
    number(1000 * payload * 1024 ** 2 * 8 / (bandwidth * 1e9)) +
    " ms · bandwidth–delay product " + number(rttSeconds * bandwidth * 1e9 / 8e6) + " MB.";
});
