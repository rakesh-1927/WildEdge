// Fictional sites for testing a warming scenario.
const habitat = document.querySelector('#habitat');
const temperatures = [19, 21, 23, 25];
habitat.innerHTML = `
  <h2>Climate and habitat</h2>
  <p>Which sites stay within a sample temperature range of 18–26 °C?</p>
  <label>Warming <strong></strong>
    <input type="range" min="0" max="5" step="0.5" value="2.5">
  </label>
  <ul></ul>
  <output></output>
  <small>These four sites and the temperature range are fictional. Real habitat studies also need water, food and land cover data.</small>`;

function showHabitat() {
  const warming = habitat.querySelector('input').valueAsNumber;
  habitat.querySelector('strong').textContent = '+' + warming.toFixed(1) + ' °C';
  let count = 0;
  habitat.querySelector('ul').innerHTML = temperatures.map((base, i) => {
    const next = base + warming;
    const fits = next >= 18 && next <= 26;
    if (fits) count++;
    return `<li>Site ${i + 1} · ${next.toFixed(1)} °C · ${fits ? 'In range' : 'Too warm'}</li>`;
  }).join('');
  habitat.querySelector('output').textContent = `${count} of ${temperatures.length} sites in range`;
}

habitat.oninput = showHabitat;
showHabitat();
