document.getElementById('calc').addEventListener('click', function() {
  const bill = parseFloat(document.getElementById('bill').value) || 0;
  const tipPercent = parseFloat(document.getElementById('tip').value) || 0;
  const people = parseInt(document.getElementById('people').value) || 1;

  if (people <= 0) {
    alert('Number of people must be at least 1');
    return;
  }

  const tipTotal = bill * tipPercent / 100;
  const tipPerPerson = tipTotal / people;
  const totalPerPerson = (bill + tipTotal) / people;

  document.getElementById('tipPerPerson').textContent = tipPerPerson.toFixed(2);
  document.getElementById('totalPerPerson').textContent = totalPerPerson.toFixed(2);
  document.getElementById('result').hidden = false;
});