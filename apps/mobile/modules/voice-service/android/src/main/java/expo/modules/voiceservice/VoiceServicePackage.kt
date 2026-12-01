package expo.modules.voiceservice

import android.app.Application
import android.content.Context
import android.os.Build
import android.os.Handler
import android.os.Looper
import com.livekit.reactnative.video.CustomVideoDecoderFactory
import expo.modules.core.interfaces.ApplicationLifecycleListener
import expo.modules.core.interfaces.Package
import io.livekit.reactnative.webrtc.WebRTCModuleOptions

class VoiceServicePackage : Package {
  override fun createApplicationLifecycleListeners(context: Context): List<ApplicationLifecycleListener> =
    listOf(object : ApplicationLifecycleListener {
      override fun onCreate(application: Application) {
        if (!isMediaTek()) return
        // Posted: LiveKit's own listener sets the decoder factory in onCreate too, in no fixed order.
        Handler(Looper.getMainLooper()).post {
          // c2.mtk.vpx.decoder counts VP8 frames as decoded but shows black (thử máy 01/12/2026).
          (WebRTCModuleOptions.getInstance().videoDecoderFactory as? CustomVideoDecoderFactory)
            ?.setForceSWCodecList(listOf("VP8", "VP9"))
        }
      }
    })

  private fun isMediaTek(): Boolean =
    (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S &&
      Build.SOC_MANUFACTURER.equals("Mediatek", ignoreCase = true)) ||
      Build.HARDWARE.startsWith("mt", ignoreCase = true)
}
