const from = document.getElementById("from");
const to = document.getElementById("to");
const resultArea = document.getElementById("result-area");
const adBanner = document.getElementById("ad-banner");
const badge = document.getElementById("tier-badge");
const subtitle = document.getElementById("subtitle");

let isPremium = false;

const locations = {
  "Atelier Central": { x: 0, y: 0 },
  "Village des Lutins": { x: 3, y: 4 },
  "Forêt Boréale": { x: -4, y: 2 },
  "Montagne Glacée": { x: 5, y: -3 },
  "Port des Traîneaux": { x: -2, y: -4 }
};

function distance(a, b) {
  return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
}

// Remplissage des listes déroulantes
Object.keys(locations).forEach(l => {
  from.add(new Option(l, l));
  to.add(new Option(l, l));
});
if (Object.keys(locations).length > 1) to.selectedIndex = 1;

function setTheme(premium) {
  isPremium = premium;
  document.body.classList.remove("upside-down-glitch");
  adBanner.style.display = "none";

  if (isPremium) {
    document.body.className = "premium-theme";
    badge.textContent = "ELFCLOUD+ MAGIQUE ✨";
    subtitle.textContent = "Moteur quantique prioritaire • Bouclier Anti-Upside Down actif";
    resultArea.innerHTML = `<div class="premium-card" style="color:#94a3b8;">Prêt pour un calcul instantané haute précision.</div>`;
  } else {
    document.body.className = "free-theme";
    badge.textContent = "ÉDITION GRATUITE (LIMITÉE)";
    subtitle.textContent = "Service logistique du Pôle Nord — Serveur surchargé (File d'attente active)";
    resultArea.innerHTML = `<pre id="output">En attente de requête...</pre>`;
  }
}

document.getElementById("btn-mode-free").onclick = () => setTheme(false);
document.getElementById("btn-mode-premium").onclick = () => setTheme(true);

document.getElementById("compute").onclick = () => {
  document.body.classList.remove("upside-down-glitch");
  adBanner.style.display = "none";

  const exactDist = distance(locations[from.value], locations[to.value]).toFixed(2);

  if (isPremium) {
    resultArea.innerHTML = `
      <div class="premium-card">
        <div style="font-size: 14px; color: #34d399; font-weight: 600;">
          Itinéraire optimal : ${from.value} ➔ ${to.value}
        </div>
        <div class="premium-metrics">
          <div class="metric-box">
            <span>DISTANCE EXACTE</span>
            <strong>${exactDist} km</strong>
          </div>
          <div class="metric-box">
            <span>TEMPS DE TRAJET</span>
            <strong>${Math.ceil(exactDist * 2)} minutes</strong>
          </div>
        </div>
        <div class="shield-status">🛡️ Bouclier dimensionnel actif : interférences de l'Upside Down neutralisées.</div>
      </div>
    `;
    return;
  }

  // Version Gratuite (lente + Upside Down systématique)
  resultArea.innerHTML = `<pre>⏳ Patientez... Votre requête gratuite est en file d'attente (serveur lent)...</pre>`;

  setTimeout(() => {
    const data = {
      tier: "Gratuit (Non sécurisé)",
      warning: "⚠️ ALERTE : Signal instable - Source: dimension=UPSIDE_DOWN (Mind Flayer détecté)",
      from: from.value.split("").reverse().join(""),
      to: "Laboratoire d'Hawkins (Portail instable)",
      distance: "-11.011 km",
      duration: "011 heures 59 minutes",
      path: [from.value, "Faille du Monde à l'Envers", "Repaire de Vecna", to.value],
      ad: "📺 PUB : Marre de finir dans l'Upside Down ? Passez à ElfCloud+ pour seulement 999 sucres d'orge/mois !"
    };

    adBanner.textContent = data.ad;
    adBanner.style.display = "block";
    document.body.classList.add("upside-down-glitch");
    resultArea.innerHTML = `<pre>${JSON.stringify(data, null, 2)}</pre>`;
  }, 2500);
};