// Simple drift model with a constant effective population size.
const rescue = document.querySelector('#rescue');
rescue.innerHTML = `
  <h2>Genetic rescue</h2>
  <p>How much starting genetic diversity remains after several generations?</p>
  <label>Effective population size<input type="number" min="2" max="10000" value="12" required></label>
  <label>Generations<input type="number" min="1" max="100" value="50" required></label>
  <output></output>
  <small>This example compares isolation with 5% gene flow per generation from an unrelated source. Diversity means expected heterozygosity.</small>`;

function showDiversity() {
  const [size, time] = rescue.querySelectorAll('input');
  const result = rescue.querySelector('output');
  if (!size.validity.valid || !time.validity.valid) {
    result.textContent = 'Use a whole population size of 2–10,000 and 1–100 generations.';
    return;
  }
  function retained(flow) {
    const drift = 1 / (2 * size.valueAsNumber);
    let F = 0;
    for (let g = 0; g < time.valueAsNumber; g++) {
      F = drift + (1 - drift) * (1 - flow) ** 2 * F;
    }
    return (100 * (1 - F)).toFixed(1) + '%';
  }
  result.textContent = `Isolated ${retained(0)} · With gene flow ${retained(0.05)}`;
}

rescue.oninput = showDiversity;
showDiversity();
