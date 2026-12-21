package io.github.snowbro363.partygames;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertTrue;

import android.content.Context;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;
import java.io.IOException;
import java.io.InputStream;
import org.junit.Test;
import org.junit.runner.RunWith;

@RunWith(AndroidJUnit4.class)
public class InstallerTest {
    @Test
    public void containsOfflineGameMenu() throws IOException {
        Context app = InstrumentationRegistry.getInstrumentation().getTargetContext();
        assertEquals("io.github.snowbro363.partygames", app.getPackageName());
        try (InputStream menu = app.getAssets().open("public/index.html")) {
            assertTrue(menu.read() != -1);
        }
    }
}
