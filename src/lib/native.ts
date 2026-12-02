import { Capacitor, registerPlugin } from '@capacitor/core';

/**
 * Brücke zur nativen Hülle (Android über Capacitor). Im Browser fallen alle Funktionen auf die
 * Web-Varianten zurück, die Web-App bleibt also unverändert.
 *
 * Warum nötig: Die Android-WebView kann weder drucken (`window.print`) noch Dateien
 * herunterladen oder über `navigator.share` teilen. Das übernimmt das kleine Plugin
 * `android/app/src/main/java/pt/solarcheck/algarve/SolarCheckNativePlugin.java`.
 */
interface SolarCheckNative {
  print(options: { title: string }): Promise<void>;
  shareFile(options: { name: string; mimeType: string; base64: string }): Promise<void>;
  openFile(options: { name: string; mimeType: string; base64: string }): Promise<void>;
}

const NativeBridge = registerPlugin<SolarCheckNative>('SolarCheckNative');

/** Läuft die App als installierte Android-/iOS-App (nicht im Browser)? */
export function isNativeApp(): boolean {
  return Capacitor.isNativePlatform();
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).replace(/^data:[^,]*,/, ''));
    reader.onerror = () => reject(reader.error ?? new Error('read failed'));
    reader.readAsDataURL(blob);
  });
}

/** Seite drucken bzw. als PDF sichern – im Browser über `window.print()`. */
export async function printPage(title = document.title): Promise<void> {
  if (isNativeApp()) return NativeBridge.print({ title });
  window.print();
}

/** Datei über das Teilen-Menü des Geräts weitergeben (Android). */
export async function shareNativeFile(file: File): Promise<void> {
  await NativeBridge.shareFile({
    name: file.name,
    mimeType: file.type || 'application/octet-stream',
    base64: await blobToBase64(file),
  });
}

/** Datei (Foto, PDF) mit einer passenden App öffnen – im Browser in einem neuen Tab. */
export async function openBlob(blob: Blob, name: string): Promise<void> {
  if (isNativeApp()) {
    await NativeBridge.openFile({
      name,
      mimeType: blob.type || 'application/octet-stream',
      base64: await blobToBase64(blob),
    });
    return;
  }
  window.open(URL.createObjectURL(blob), '_blank', 'noopener');
}

/** Startbild der nativen App ausblenden, sobald das erste Bild der App steht. */
export function hideNativeSplash(): void {
  if (!isNativeApp()) return;
  void import('@capacitor/splash-screen')
    .then(({ SplashScreen }) => SplashScreen.hide({ fadeOutDuration: 200 }))
    .catch(() => undefined);
}
