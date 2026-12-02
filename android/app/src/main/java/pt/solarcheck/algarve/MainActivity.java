package pt.solarcheck.algarve;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        // Eigenes Plugin vor super.onCreate registrieren (Capacitor-Vorgabe).
        registerPlugin(SolarCheckNativePlugin.class);
        super.onCreate(savedInstanceState);
    }
}
