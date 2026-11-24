// O projectId do EAS não fica no git. O workflow de preview roda
// `eas init` com EXPO_TOKEN, exporta EAS_PROJECT_ID e daí esta função
// completa updates.url. Sem essa variável, o app abre do mesmo jeito
// no Expo Go local (`npx expo start`).

module.exports = ({ config }) => {
  const projectId = process.env.EAS_PROJECT_ID || config.extra?.eas?.projectId;

  const extra = { ...(config.extra ?? {}) };
  if (projectId) {
    extra.eas = { ...(extra.eas ?? {}), projectId };
  }

  return {
    ...config,
    owner: config.owner ?? 'ttiagopassos',
    runtimeVersion: config.runtimeVersion ?? { policy: 'sdkVersion' },
    extra,
    ...(projectId
      ? {
          updates: {
            ...(config.updates ?? {}),
            url: `https://u.expo.dev/${projectId}`,
          },
        }
      : {}),
  };
};
