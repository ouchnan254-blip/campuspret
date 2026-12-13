// Charge le fichier .env (s'il existe) avant tout autre module.
try {
  process.loadEnvFile();
} catch {
  // pas de .env : les variables viennent de l'environnement (Docker, CI)
}
