package app.nakshatra.jyotish;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.IOException;

@CapacitorPlugin(name = "DailyWidget")
public class DailyWidgetPlugin extends Plugin {
    @PluginMethod
    public void status(PluginCall call) {
        JSObject result = new JSObject();
        result.put("installed", DailyWidgetProvider.installed(getContext()));
        result.put("key", DailyWidgetProvider.cachedKey(getContext()));
        call.resolve(result);
    }

    @PluginMethod
    public void save(PluginCall call) {
        JSObject snapshot = call.getObject("snapshot");
        if (snapshot == null || snapshot.optJSONObject("days") == null || snapshot.toString().length() > 48_000) {
            call.reject("Invalid daily widget snapshot");
            return;
        }
        try {
            DailyWidgetProvider.save(getContext(), snapshot);
            call.resolve();
        } catch (IOException error) {
            call.reject("Could not save daily widget", error);
        }
    }
}
