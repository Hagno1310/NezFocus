package expo.modules.voiceservice

import android.app.Application
import android.content.Context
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
        // MediaTek's hardware VP8 decoder (c2.mtk.vpx.decoder) counts frames as decoded but
        // shows black (S-CALL-01, thử máy 01/12/2026): decode VP8 in software, like LiveKit does VP9.
        // Posted: LiveKit's own listener sets the factory in onCreate too, in no fixed order.
        Handler(Looper.getMainLooper()).post {
          (WebRTCModuleOptions.getInstance().videoDecoderFactory as? CustomVideoDecoderFactory)
            ?.setForceSWCodecList(listOf("VP8", "VP9"))
        }
      }
    })
}
