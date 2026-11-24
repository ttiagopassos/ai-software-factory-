// Confere o update que o Expo Go vai baixar no Android.
// Uso: node probe-eas-update.mjs <projectId> <groupId>
// Não usa EXPO_TOKEN. O celular de verdade, sem login, deve receber 403.

const projectId = process.argv[2];
const groupId = process.argv[3];
const runtime = 'exposdk:58.0.0';

if (!projectId || !groupId) {
  console.error('Uso: node probe-eas-update.mjs <projectId> <groupId>');
  process.exit(1);
}

const url = `https://u.expo.dev/${projectId}/group/${groupId}`;

async function fetchManifest(environment) {
  const response = await fetch(url, {
    headers: {
      accept: 'multipart/mixed,application/expo+json,application/json',
      'expo-platform': 'android',
      'expo-protocol-version': '1',
      'expo-runtime-version': runtime,
      'Expo-Client-Environment': environment,
      'Expo-Updates-Environment': environment,
    },
  });
  return { status: response.status, text: await response.text() };
}

function parseMultipart(text) {
  const manifestStart = text.indexOf('{"id"');
  const manifestEnd = text.indexOf('\n-------', manifestStart);
  if (manifestStart < 0 || manifestEnd < 0) {
    throw new Error('O manifesto não veio no formato esperado.');
  }
  const manifest = JSON.parse(text.slice(manifestStart, manifestEnd).trim());
  const extensionsMatch = text.match(/name="extensions"[\s\S]*?\r?\n(\{[\s\S]*?\})\s*\r?\n-------/);
  if (!extensionsMatch) {
    throw new Error('O manifesto não trouxe os cabeçalhos de download dos arquivos.');
  }
  return { manifest, extensions: JSON.parse(extensionsMatch[1]) };
}

const simulator = await fetchManifest('EXPO_SIMULATOR');
if (simulator.status !== 200) {
  console.error(`O Android não publicou este update (HTTP ${simulator.status}).`);
  console.error(simulator.text.slice(0, 400));
  process.exit(1);
}

const { manifest, extensions } = parseMultipart(simulator.text);
if (manifest.runtimeVersion !== runtime) {
  console.error(
    `runtimeVersion ${manifest.runtimeVersion} não serve no Expo Go. O esperado é ${runtime}.`,
  );
  process.exit(1);
}

const launchKey = manifest.launchAsset?.key;
const authorization = extensions.assetRequestHeaders?.[launchKey]?.authorization;
if (!authorization) {
  console.error('O manifesto não autorizou o download do bundle Android.');
  process.exit(1);
}

const bundle = await fetch(manifest.launchAsset.url, {
  headers: { authorization },
});
if (!bundle.ok) {
  console.error(`O bundle Android respondeu HTTP ${bundle.status}.`);
  process.exit(1);
}

console.log(
  `Android publicado. runtime ${manifest.runtimeVersion}. bundle HTTP ${bundle.status} (${bundle.headers.get('content-type')}).`,
);

const phone = await fetchManifest('EXPO_DEVICE');
if (phone.status === 200) {
  console.log('Um celular sem login também recebeu o manifesto.');
} else if (phone.status === 403 && phone.text.includes('requires authentication')) {
  console.log(
    'Um celular sem login recebe 403: o Expo só entrega o app para quem entrou na conta dona do projeto.',
  );
} else {
  console.error(`Resposta inesperada para um celular de verdade (HTTP ${phone.status}).`);
  console.error(phone.text.slice(0, 400));
  process.exit(1);
}
