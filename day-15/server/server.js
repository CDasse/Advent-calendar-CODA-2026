import express from "express";
import cors from "cors";

const app = express();
// On autorise le header personnalisé x-elf-premium et les cookies
app.use(cors({
  origin: true,
  credentials: true,
  allowedHeaders: ["Content-Type", "x-elf-premium"]
}));
app.use(express.json());
const PORT = 3000;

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

// Vérifie les 3 façons d'être Premium
function checkPremium(req) {
  const viaQuery = req.query.premium === "true";
  const viaHeader = req.headers["x-elf-premium"] === "true";
  const viaCookie = req.headers.cookie && req.headers.cookie.includes("premium=true");
  return Boolean(viaQuery || viaHeader || viaCookie);
}

app.get("/api/locations", (req, res) => {
  res.json(Object.keys(locations));
});

app.post("/api/route", (req, res) => {
  const { from, to } = req.body;
  if (!locations[from] || !locations[to]) {
    return res.status(400).json({ error: "Lieu inconnu" });
  }

  const isPremium = checkPremium(req);
  const exactDist = distance(locations[from], locations[to]);

  // --- EXPÉRIENCE PREMIUM (Instantanée & Protégée) ---
  if (isPremium) {
    const dist = exactDist.toFixed(2);
    return res.json({
      tier: "ElfCloud+ Magique ✨",
      from,
      to,
      distance: `${dist} km`,
      duration: `${Math.ceil(dist * 2)} minutes`,
      path: [from, to],
      shield: "🛡️ Bouclier dimensionnel actif : interférences de l'Upside Down neutralisées."
    });
  }

  // --- EXPÉRIENCE GRATUITE (Lente, Pub, et systématiquement dans l'Upside Down) ---
  setTimeout(() => {
    return res.json({
      tier: "Gratuit (Non sécurisé)",
      warning: "⚠️ ALERTE : Signal instable - Source: dimension=UPSIDE_DOWN (Mind Flayer détecté)",
      from: from.split("").reverse().join(""), // Nom inversé
      to: "Laboratoire d'Hawkins (Portail instable)",
      distance: "-11.011 km",
      duration: "011 heures 59 minutes",
      path: [from, "Faille du Monde à l'Envers", "Repaire de Vecna", to],
      ad: "📺 PUB : Marre de finir dans l'Upside Down ? Passez à ElfCloud+ pour seulement 999 sucres d'orge/mois !"
    });
  }, 2500);
});

app.listen(PORT, () => {
  console.log(`ElfCloud RoutePlanner API running on http://localhost:${PORT}`);
});