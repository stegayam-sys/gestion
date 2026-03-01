let clients = [];

window.onload = () => {
  const data = localStorage.getItem("clients");
  if (data) {
    clients = JSON.parse(data);
    afficherClients();
    majSelectClients();
    afficherCredits();
    mettreAJourTableauDeBord();
  }
};

function sauvegarder() {
  localStorage.setItem("clients", JSON.stringify(clients));
}

function ajouterClient() {
  const nom = document.getElementById('nom').value;
  const tel = document.getElementById('tel').value;
  if (nom && tel) {
    clients.push({ nom, tel, credits: [] });
    afficherClients();
    majSelectClients();
    sauvegarder();
    document.getElementById('nom').value = '';
    document.getElementById('tel').value = '';
  }
}

function afficherClients() {
  const ul = document.getElementById('listeClients');
  ul.innerHTML = '';
  clients.forEach(c => {
    const li = document.createElement('li');
    li.className = "list-group-item";
    li.textContent = `${c.nom} - ${c.tel}`;
    ul.appendChild(li);
  });
}

function majSelectClients() {
  const select = document.getElementById('clientSelect');
  select.innerHTML = '';
  clients.forEach((c, index) => {
    const option = document.createElement('option');
    option.value = index;
    option.textContent = c.nom;
    select.appendChild(option);
  });
}

function ajouterCredit() {
  const clientIndex = document.getElementById('clientSelect').value;
  const montant = parseFloat(document.getElementById('montant').value);
  if (clientIndex !== '' && montant > 0) {
    clients[clientIndex].credits.push({ montant, paye: 0 });
    afficherCredits();
    mettreAJourTableauDeBord();
    sauvegarder();
    document.getElementById('montant').value = '';
  }
}

function afficherCredits() {
  const ul = document.getElementById('listeCredits');
  ul.innerHTML = '';
  clients.forEach((c, clientIndex) => {
    c.credits.forEach((credit, idx) => {
      const solde = credit.montant - credit.paye;
      const pourcentage = Math.round((credit.paye / credit.montant) * 100);

      const li = document.createElement('li');
      li.className = "list-group-item";
      li.innerHTML = `
        <strong>${c.nom}</strong> : Crédit ${credit.montant} | Payé ${credit.paye} | Solde ${solde} 
        <input type="number" id="paiement-${clientIndex}-${idx}" class="form-control d-inline-block w-25 ms-2" placeholder="Montant à payer">
        <button class="btn btn-sm btn-primary ms-2" onclick="payerCredit(${clientIndex}, ${idx})">Payer</button>
        <div class="progress mt-2" style="height:15px;">
          <div class="progress-bar bg-success" role="progressbar" style="width:${pourcentage}%"></div>
        </div>
      `;
      ul.appendChild(li);
    });
  });
}

function payerCredit(clientIndex, creditIndex) {
  const input = document.getElementById(`paiement-${clientIndex}-${creditIndex}`);
  const montantPaiement = parseFloat(input.value);
  if (!isNaN(montantPaiement) && montantPaiement > 0) {
    const credit = clients[clientIndex].credits[creditIndex];
    credit.paye += montantPaiement;
    if (credit.paye > credit.montant) credit.paye = credit.montant;
    afficherCredits();
    mettreAJourTableauDeBord();
    sauvegarder();
  }
}

function mettreAJourTableauDeBord() {
  let totalCredits = 0;
  let totalPayes = 0;
  let totalRestant = 0;

  clients.forEach(c => {
    c.credits.forEach(credit => {
      totalCredits += credit.montant;
      totalPayes += credit.paye;
      totalRestant += (credit.montant - credit.paye);
    });
  });

  document.getElementById('totalCredits').textContent = `Total crédits : ${totalCredits}`;
  document.getElementById('totalPayes').textContent = `Total payé : ${totalPayes}`;
  document.getElementById('totalRestant').textContent = `Total restant : ${totalRestant}`;

  const pourcentageGlobal = totalCredits > 0 ? Math.round((totalPayes / totalCredits) * 100) : 0;
  document.getElementById('progressGlobal').innerHTML = `
    <div class="progress" style="height:20px;">
      <div class="progress-bar bg-info" role="progressbar" style="width:${pourcentageGlobal}%"></div>
    </div>
    <p class="mt-2">${pourcentageGlobal}% payé</p>
  `;
}
