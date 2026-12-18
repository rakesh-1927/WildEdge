/ Compare equal-length DNA fragments that already line up.
const dna = document.querySelector('#dna');
dna.innerHTML = `
  <h2>DNA comparison</h2>
  <label>Sequence A<textarea rows="4" spellcheck="false">>Tiger NC_010642.1:6280-6349
ATGTTCATAAACCGCTGACTATTTTCAACCAATCACAAGGATATTGGAACTCTTTACCTTTTATTTGGCG</textarea></label>
  <label>Sequence B<textarea rows="4" spellcheck="false">>Snow leopard NC_010638.1:6099-6168
ATGTTCATAAACCGCTGACTATTTTCAACCAATCACAAAGATATTGGAACTCTTTACCTTCTATTTGGCG</textarea></label>
  <output></output>
  <small>Examples use the first 70 bases of COX1 from NCBI. Paste one matching region per box. Gaps are unsupported.</small>`;

function compareDNA() {
  const [a, b] = Array.from(dna.querySelectorAll('textarea'), box =>
    box.value.trim().replace(/^>[^\n]*/, '').replace(/\s/g, '').toUpperCase()
  );
  const result = dna.querySelector('output');
  if (!/^[ACGT]+$/.test(a) || !/^[ACGT]+$/.test(b) || a.length !== b.length) {
    result.textContent = 'Enter two equal-length sequences using A, C, G and T.';
    return;
  }
  let matches = 0;
  for (let i = 0; i < a.length; i++) {
    if (a[i] === b[i]) matches++;
  }
  result.textContent = `${matches} of ${a.length} match · ${(100 * matches / a.length).toFixed(1)}%`;
}

dna.oninput = compareDNA;
compareDNA();
