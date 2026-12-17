/**
 * Версія застосунку береться з нативного білда:
 *  iOS — MARKETING_VERSION / CURRENT_PROJECT_VERSION (Info.plist),
 *  Android — versionName / versionCode (build.gradle).
 * Так у налаштуваннях завжди та версія, що реально встановлена, і її не треба
 * правити руками в JS при кожному релізі.
 *
 * FALLBACK_* потрібні лише якщо нативний модуль ще не злінкований
 * (наприклад, забули `pod install`) або в Jest.
 */
const FALLBACK_VERSION = '1.3.6';
const FALLBACK_BUILD = '10';

type NativeVersion = { version: string; build: string };

function readNativeVersion(): NativeVersion {
  try {
    // require, а не import: якщо нативного модуля немає, не падаємо на старті
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const DeviceInfo = require('react-native-device-info').default;
    const version = DeviceInfo?.getVersion?.();
    const build = DeviceInfo?.getBuildNumber?.();
    if (typeof version === 'string' && version && version !== 'unknown') {
      return {
        version,
        build: typeof build === 'string' && build !== 'unknown' ? build : '',
      };
    }
  } catch {
    // Нативний модуль недоступний — використовуємо запасне значення
  }
  return { version: FALLBACK_VERSION, build: FALLBACK_BUILD };
}

const native = readNativeVersion();

/** Маркетингова версія, напр. 1.3.5 */
export const APP_VERSION = native.version;
/** Номер збірки, напр. 9 */
export const APP_BUILD = native.build;
/** Для показу користувачу: 1.3.5 (9) */
export const APP_VERSION_LABEL = APP_BUILD ? `${APP_VERSION} (${APP_BUILD})` : APP_VERSION;

export const APP_STORE_URL = 'https://apps.apple.com/app/id6785212528';

/** -1 / 0 / 1 */
export function compareVersions(a: string, b: string) {
  const pa = a.split('.').map(Number);
  const pb = b.split('.').map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] || 0) - (pb[i] || 0);
    if (d) return d > 0 ? 1 : -1;
  }
  return 0;
}
