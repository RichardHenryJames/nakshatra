package app.nakshatra.jyotish;

import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Capacitor paints the area behind the system bars with the theme's windowBackground; this follows the app's theme. */
@CapacitorPlugin(name = "WindowTheme")
public class WindowThemePlugin extends Plugin {
    @PluginMethod
    public void set(PluginCall call) {
        boolean dark = Boolean.TRUE.equals(call.getBoolean("dark", true));
        getActivity().runOnUiThread(() -> {
            getActivity().getTheme().applyStyle(dark ? R.style.WindowDark : R.style.WindowLight, true);
            call.resolve();
        });
    }
}
