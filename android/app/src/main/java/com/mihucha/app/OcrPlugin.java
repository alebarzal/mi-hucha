package com.mihucha.app;

import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Rect;
import android.util.Base64;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.mlkit.vision.common.InputImage;
import com.google.mlkit.vision.text.Text;
import com.google.mlkit.vision.text.TextRecognition;
import com.google.mlkit.vision.text.TextRecognizer;
import com.google.mlkit.vision.text.latin.TextRecognizerOptions;

// Lee el texto de una captura (por ejemplo, la pantalla «Retenciones» del banco).
// El reconocimiento se hace en el móvil con ML Kit: la imagen no sale del teléfono.
@CapacitorPlugin(name = "Ocr")
public class OcrPlugin extends Plugin {

    @PluginMethod
    public void read(PluginCall call) {
        String data = call.getString("data");
        if (data == null) { call.reject("Falta la imagen"); return; }
        Bitmap bmp;
        try {
            byte[] bytes = Base64.decode(data, Base64.DEFAULT);
            bmp = BitmapFactory.decodeByteArray(bytes, 0, bytes.length);
        } catch (Exception e) { bmp = null; }
        if (bmp == null) { call.reject("No se pudo abrir la imagen"); return; }
        final int w = bmp.getWidth(), h = bmp.getHeight();
        TextRecognizer rec = TextRecognition.getClient(TextRecognizerOptions.DEFAULT_OPTIONS);
        rec.process(InputImage.fromBitmap(bmp, 0))
            .addOnSuccessListener(text -> {
                JSArray lines = new JSArray();
                for (Text.TextBlock b : text.getTextBlocks()) {
                    for (Text.Line l : b.getLines()) {
                        Rect r = l.getBoundingBox();
                        if (r == null) continue;
                        JSObject o = new JSObject();
                        o.put("text", l.getText());
                        o.put("x", r.left);
                        o.put("y", r.top);
                        o.put("r", r.right);
                        o.put("b", r.bottom);
                        lines.put(o);
                    }
                }
                JSObject res = new JSObject();
                res.put("width", w);
                res.put("height", h);
                res.put("lines", lines);
                call.resolve(res);
                rec.close();
            })
            .addOnFailureListener(e -> { call.reject("No se pudo leer el texto: " + e.getMessage()); rec.close(); });
    }
}
