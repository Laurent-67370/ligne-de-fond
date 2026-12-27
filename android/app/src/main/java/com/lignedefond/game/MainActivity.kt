package com.lignedefond.game

import android.Manifest
import android.annotation.SuppressLint
import android.app.Activity
import android.content.ActivityNotFoundException
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import android.speech.tts.TextToSpeech
import android.view.InputDevice
import android.view.KeyEvent
import android.view.MotionEvent
import android.view.View
import android.view.WindowManager
import android.webkit.JavascriptInterface
import android.webkit.PermissionRequest
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Toast
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import androidx.webkit.WebViewAssetLoader
import java.util.Locale

/**
 * Ligne de Fond for Android.
 *
 * The game (WebGL, physics, AI, sound) is bundled in the APK and runs offline
 * in a WebView. This activity adds the native layer: immersive landscape,
 * analogue gamepad input, haptics, Back handling and pausing in background.
 */
class MainActivity : Activity() {

    private lateinit var web: WebView
    private var voice: TextToSpeech? = null
    @Volatile private var voiceReady = false
    private val pad = mutableMapOf<String, Boolean>()
    private var micRequest: PermissionRequest? = null
    @Volatile private var pendingRoom = ""

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        WindowCompat.setDecorFitsSystemWindows(window, false)

        // https://appassets.androidplatform.net/assets/... -> APK assets.
        // A real https origin is needed for ES modules and localStorage saves.
        val loader = WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(this))
            .build()

        web = WebView(this).apply {
            setBackgroundColor(0xFF10231C.toInt())
            settings.javaScriptEnabled = true
            settings.domStorageEnabled = true
            settings.mediaPlaybackRequiresUserGesture = false
            settings.allowFileAccess = false
            settings.allowContentAccess = false
            isFocusable = true
            isFocusableInTouchMode = true
            webViewClient = object : WebViewClient() {
                override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse? =
                    loader.shouldInterceptRequest(request.url)

                // Never navigate away from the game.
                override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean =
                    request.url.host != "appassets.androidplatform.net"
            }
            webChromeClient = object : WebChromeClient() {
                // Talking to a friend: the game may use the microphone, and nothing else.
                override fun onPermissionRequest(request: PermissionRequest) {
                    val mic = request.origin.host == "appassets.androidplatform.net" &&
                        request.resources.contentEquals(arrayOf(PermissionRequest.RESOURCE_AUDIO_CAPTURE))
                    when {
                        !mic -> request.deny()
                        checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED -> request.grant(request.resources)
                        else -> {
                            micRequest?.deny(); micRequest = request
                            requestPermissions(arrayOf(Manifest.permission.RECORD_AUDIO), MIC)
                        }
                    }
                }

                override fun onPermissionRequestCanceled(request: PermissionRequest) { if (micRequest == request) micRequest = null }
            }
            addJavascriptInterface(Bridge(), "LigneNative")
        }
        setContentView(web)
        readLink(intent)
        // The umpire speaks with the phone's own French voice, if it has one.
        voice = TextToSpeech(this) { status ->
            if (status == TextToSpeech.SUCCESS) {
                val ok = voice?.setLanguage(Locale.FRANCE) ?: TextToSpeech.LANG_NOT_SUPPORTED
                voiceReady = ok >= TextToSpeech.LANG_AVAILABLE
                voice?.setSpeechRate(1.05f)
            }
        }
        if (savedInstanceState != null) web.restoreState(savedInstanceState)
        else web.loadUrl("https://appassets.androidplatform.net/assets/game/index.html")
        hideSystemBars()
    }

    // lignedefond://j/123456, from the page a friend's message leads to
    private fun readLink(i: Intent?): String {
        val u = i?.data ?: return ""
        if (u.scheme != "lignedefond" || u.host != "j" || i.flags and Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY != 0) return ""
        val code = u.lastPathSegment?.takeIf { it.matches(Regex("[0-9]{6}")) } ?: return ""
        i.data = null // once is enough, even if Android starts the screen again
        pendingRoom = code
        return code
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        val code = readLink(intent)
        if (code.isNotEmpty()) js("window.__nativeLink && window.__nativeLink('$code')")
    }

    override fun onRequestPermissionsResult(requestCode: Int, permissions: Array<out String>, grantResults: IntArray) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults)
        if (requestCode != MIC) return
        val r = micRequest ?: return
        micRequest = null
        if (grantResults.firstOrNull() == PackageManager.PERMISSION_GRANTED) r.grant(r.resources) else r.deny()
    }

    private fun hideSystemBars() {
        val c = WindowInsetsControllerCompat(window, window.decorView)
        c.hide(WindowInsetsCompat.Type.systemBars())
        c.systemBarsBehavior = WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
    }

    override fun onWindowFocusChanged(hasFocus: Boolean) {
        super.onWindowFocusChanged(hasFocus)
        if (hasFocus) hideSystemBars()
    }

    override fun onPause() {
        js("window.__nativePause && window.__nativePause()")
        voice?.stop()
        web.onPause()
        super.onPause()
    }

    override fun onResume() {
        super.onResume()
        web.onResume()
        js("window.__nativeResume && window.__nativeResume()")
    }

    override fun onSaveInstanceState(outState: Bundle) {
        super.onSaveInstanceState(outState)
        web.saveState(outState)
    }

    override fun onDestroy() {
        voice?.shutdown()
        web.destroy()
        super.onDestroy()
    }

    // ---------------------------------------------------------------- controller
    private fun buttonFor(keyCode: Int): String? = when (keyCode) {
        KeyEvent.KEYCODE_DPAD_UP -> "up"
        KeyEvent.KEYCODE_DPAD_DOWN -> "down"
        KeyEvent.KEYCODE_DPAD_LEFT -> "left"
        KeyEvent.KEYCODE_DPAD_RIGHT -> "right"
        KeyEvent.KEYCODE_BUTTON_A, KeyEvent.KEYCODE_DPAD_CENTER -> "a"
        KeyEvent.KEYCODE_BUTTON_B -> "b"
        KeyEvent.KEYCODE_BUTTON_X -> "x"
        KeyEvent.KEYCODE_BUTTON_Y -> "y"
        KeyEvent.KEYCODE_BUTTON_L1 -> "lb"
        KeyEvent.KEYCODE_BUTTON_R1 -> "rb"
        KeyEvent.KEYCODE_BUTTON_L2 -> "lt"
        KeyEvent.KEYCODE_BUTTON_R2 -> "rt"
        KeyEvent.KEYCODE_BUTTON_THUMBL -> "l3"
        KeyEvent.KEYCODE_BUTTON_THUMBR -> "r3"
        KeyEvent.KEYCODE_BUTTON_START, KeyEvent.KEYCODE_MENU -> "start"
        else -> null
    }

    private val axes = FloatArray(6)       // lx ly rx ry lt rt
    private var analogTriggers = false

    // Only real controllers: keyboards also send D-pad key codes.
    private fun isGamepad(e: KeyEvent): Boolean {
        val s = e.device?.sources ?: e.source
        return (s and InputDevice.SOURCE_GAMEPAD) == InputDevice.SOURCE_GAMEPAD ||
            (s and InputDevice.SOURCE_JOYSTICK) == InputDevice.SOURCE_JOYSTICK
    }

    override fun dispatchKeyEvent(event: KeyEvent): Boolean {
        val b = if (isGamepad(event)) buttonFor(event.keyCode) else null
        if (b != null) {
            val down = event.action == KeyEvent.ACTION_DOWN
            if (event.repeatCount == 0) when (b) {
                // Pads with digital triggers only send keys.
                "lt", "rt" -> if (!analogTriggers) { axes[if (b == "lt") 4 else 5] = if (down) 1f else 0f; sendAxes() }
                else -> send(b, down)
            }
            return true
        }
        if (event.keyCode == KeyEvent.KEYCODE_BACK) {
            if (event.action == KeyEvent.ACTION_UP) js("window.__nativeBack && window.__nativeBack()")
            return true
        }
        return super.dispatchKeyEvent(event) // keyboards keep working through the WebView
    }

    override fun dispatchGenericMotionEvent(event: MotionEvent): Boolean {
        val joy = (event.source and InputDevice.SOURCE_JOYSTICK) == InputDevice.SOURCE_JOYSTICK
        if (joy && event.action == MotionEvent.ACTION_MOVE) {
            val lt = maxOf(event.getAxisValue(MotionEvent.AXIS_LTRIGGER), event.getAxisValue(MotionEvent.AXIS_BRAKE))
            val rt = maxOf(event.getAxisValue(MotionEvent.AXIS_RTRIGGER), event.getAxisValue(MotionEvent.AXIS_GAS))
            if (lt > 0f || rt > 0f) analogTriggers = true
            axes[0] = event.getAxisValue(MotionEvent.AXIS_X); axes[1] = event.getAxisValue(MotionEvent.AXIS_Y)
            axes[2] = event.getAxisValue(MotionEvent.AXIS_Z); axes[3] = event.getAxisValue(MotionEvent.AXIS_RZ)
            if (analogTriggers) { axes[4] = lt; axes[5] = rt }
            sendAxes()
            val hx = event.getAxisValue(MotionEvent.AXIS_HAT_X); val hy = event.getAxisValue(MotionEvent.AXIS_HAT_Y)
            send("left", hx < -0.5f); send("right", hx > 0.5f); send("up", hy < -0.5f); send("down", hy > 0.5f)
            return true
        }
        return super.dispatchGenericMotionEvent(event)
    }

    private fun sendAxes() = js("window.__nativePad && window.__nativePad(${axes.joinToString(",")})")

    private fun send(button: String, down: Boolean) {
        if ((pad[button] ?: false) == down) return
        pad[button] = down
        js("window.__nativeKey && window.__nativeKey('$button', $down)")
    }

    private fun js(code: String) {
        if (::web.isInitialized) web.evaluateJavascript(code, null)
    }

    // ---------------------------------------------------------------- JS bridge
    inner class Bridge {
        @JavascriptInterface
        fun vibrate(ms: Int) {
            val v: Vibrator? = if (Build.VERSION.SDK_INT >= 31) {
                (getSystemService(Context.VIBRATOR_MANAGER_SERVICE) as? VibratorManager)?.defaultVibrator
            } else {
                @Suppress("DEPRECATION")
                getSystemService(Context.VIBRATOR_SERVICE) as? Vibrator
            }
            if (v?.hasVibrator() == true) {
                v.vibrate(VibrationEffect.createOneShot(ms.coerceIn(1, 1000).toLong(), VibrationEffect.DEFAULT_AMPLITUDE))
            }
        }

        /** The room of the link that opened the game, once. */
        @JavascriptInterface
        fun link(): String = synchronized(this@MainActivity) { pendingRoom.also { pendingRoom = "" } }

        @JavascriptInterface
        fun share(text: String) = runOnUiThread {
            val send = Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, text)
            startActivity(Intent.createChooser(send, null))
        }

        /** Hands the latest APK to the browser. The address is fixed: the page cannot open anything else. */
        @JavascriptInterface
        fun update() = runOnUiThread {
            try {
                startActivity(Intent(Intent.ACTION_VIEW, Uri.parse("https://github.com/Laurent-67370/ligne-de-fond/releases/download/apk/ligne-de-fond.apk")))
            } catch (_: ActivityNotFoundException) {
                Toast.makeText(this@MainActivity, "Aucun navigateur pour télécharger le jeu", Toast.LENGTH_LONG).show()
            }
        }

        @JavascriptInterface
        fun speak(text: String, volume: Double, add: Boolean) {
            if (!voiceReady) return
            val p = Bundle().apply { putFloat(TextToSpeech.Engine.KEY_PARAM_VOLUME, volume.coerceIn(0.0, 1.0).toFloat()) }
            voice?.speak(text, if (add) TextToSpeech.QUEUE_ADD else TextToSpeech.QUEUE_FLUSH, p, "umpire")
        }

        @JavascriptInterface
        fun quit() = runOnUiThread { moveTaskToBack(true) }
    }

    private companion object { const val MIC = 7 }
}
