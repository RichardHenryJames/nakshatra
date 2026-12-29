package app.nakshatra.jyotish;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(DailyWidgetPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
