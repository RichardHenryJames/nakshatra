# Plugin classes are loaded by name; Capacitor's own consumer rules keep them.
# Keep line numbers so Play Console crash reports stay readable with the uploaded mapping file.
-keepattributes SourceFile,LineNumberTable
-renamesourcefileattribute SourceFile
# Play's edge-to-edge check looks for this call by name, so R8 must not inline it.
-keep class androidx.activity.EdgeToEdge { public static void enable(...); }
