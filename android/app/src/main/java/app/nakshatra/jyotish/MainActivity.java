package app.nakshatra.jyotish;

import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(DailyWidgetPlugin.class);
        registerPlugin(WindowThemePlugin.class);
        // EdgeToEdge builds the window right away, so give it the app theme first: the launch theme has a title bar.
        // Capacitor sets the same theme again in super.onCreate.
        setTheme(R.style.AppTheme_NoActionBar);
        // The page draws behind the system bars on every Android version; SystemBars passes it the safe-area insets.
        EdgeToEdge.enable(this);
        super.onCreate(savedInstanceState);
    }
}
