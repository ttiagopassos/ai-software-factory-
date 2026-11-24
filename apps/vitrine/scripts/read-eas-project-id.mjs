import fs from 'node:fs';

// Lê a saída de `eas init --json`. Com app.config.js o comando não grava
// o id no arquivo e sai com erro, mas imprime o projectId no aviso.
const text = fs.readFileSync(process.argv[2], 'utf8');
const match = text.match(
  /"projectId"\s*:\s*"([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})"/,
);

if (!match) {
  console.error('Não achei o projectId do EAS na saída do eas init.');
  process.exit(1);
}

process.stdout.write(match[1]);
