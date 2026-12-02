package pt.solarcheck.algarve;

import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintManager;
import android.util.Base64;
import android.webkit.WebView;
import androidx.activity.OnBackPressedCallback;
import androidx.core.content.FileProvider;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;

/**
 * Kleine Brücke für Dinge, die die Android-WebView nicht selbst kann (Gegenstück: src/lib/native.ts):
 * drucken bzw. als PDF sichern, Dateien teilen und Anhänge mit einer passenden App öffnen.
 * Außerdem führt die Zurück-Taste innerhalb der App zurück, statt sie sofort zu schließen.
 */
@CapacitorPlugin(name = "SolarCheckNative")
public class SolarCheckNativePlugin extends Plugin {

    @Override
    public void load() {
        getActivity()
            .getOnBackPressedDispatcher()
            .addCallback(
                getActivity(),
                new OnBackPressedCallback(true) {
                    @Override
                    public void handleOnBackPressed() {
                        WebView webView = getBridge().getWebView();
                        if (webView != null && webView.canGoBack()) {
                            webView.goBack();
                        } else {
                            setEnabled(false);
                            getActivity().getOnBackPressedDispatcher().onBackPressed();
                            setEnabled(true);
                        }
                    }
                }
            );
    }

    @PluginMethod
    public void print(PluginCall call) {
        String title = call.getString("title", "SolarCheck");
        getActivity()
            .runOnUiThread(() -> {
                try {
                    PrintManager printManager = (PrintManager) getActivity().getSystemService(Context.PRINT_SERVICE);
                    PrintDocumentAdapter adapter = getBridge().getWebView().createPrintDocumentAdapter(title);
                    printManager.print(title, adapter, new PrintAttributes.Builder().build());
                    call.resolve();
                } catch (Exception e) {
                    call.reject("Drucken nicht möglich", e);
                }
            });
    }

    @PluginMethod
    public void shareFile(PluginCall call) {
        handleFile(call, false);
    }

    @PluginMethod
    public void openFile(PluginCall call) {
        handleFile(call, true);
    }

    private void handleFile(PluginCall call, boolean view) {
        String name = call.getString("name");
        String mimeType = call.getString("mimeType", "application/octet-stream");
        String data = call.getString("base64");
        if (name == null || data == null) {
            call.reject("name und base64 fehlen");
            return;
        }
        try {
            Uri uri = writeToCache(name, data);
            Intent intent;
            if (view) {
                intent = new Intent(Intent.ACTION_VIEW);
                intent.setDataAndType(uri, mimeType);
            } else {
                intent = new Intent(Intent.ACTION_SEND);
                intent.setType(mimeType);
                intent.putExtra(Intent.EXTRA_STREAM, uri);
                intent.putExtra(Intent.EXTRA_SUBJECT, name);
            }
            intent.setClipData(ClipData.newRawUri(name, uri));
            intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            Intent chooser = Intent.createChooser(intent, null);
            chooser.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            getActivity().startActivity(chooser);
            call.resolve();
        } catch (ActivityNotFoundException e) {
            call.reject("Keine passende App gefunden", "NO_APP", e);
        } catch (Exception e) {
            call.reject("Datei konnte nicht weitergegeben werden", e);
        }
    }

    /** Legt die Datei im Cache der App ab (wird vom System bei Bedarf geräumt). */
    private Uri writeToCache(String name, String base64) throws IOException {
        File dir = new File(getContext().getCacheDir(), "shared");
        if (!dir.exists() && !dir.mkdirs()) {
            throw new IOException("Cache-Ordner fehlt");
        }
        String safeName = name.replaceAll("[^A-Za-z0-9._-]", "_");
        File file = new File(dir, safeName);
        try (FileOutputStream out = new FileOutputStream(file)) {
            out.write(Base64.decode(base64, Base64.DEFAULT));
        }
        return FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", file);
    }
}
