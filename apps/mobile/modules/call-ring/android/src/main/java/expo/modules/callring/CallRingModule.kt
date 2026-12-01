package expo.modules.callring

import android.content.Context
import android.media.AudioAttributes
import android.media.AudioManager
import android.media.Ringtone
import android.media.RingtoneManager
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.os.VibrationAttributes
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

// REQ-DMVC-01 AC1 / AC2 (spec 09 › Chốt 30/11/2026): the phone's ringtone on loop + vibration,
// as the ringer mode allows, until stop() or the 45 s ring of SRS 8.4.1 ends.
class CallRingModule : Module() {
  private val context: Context
    get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()

  private val main = Handler(Looper.getMainLooper())
  private val timeout = Runnable { stopRing() }

  override fun definition() = ModuleDefinition {
    Name("CallRing")

    Function("start") {
      stopRing()
      val audio = context.getSystemService(Context.AUDIO_SERVICE) as AudioManager
      if (audio.ringerMode == AudioManager.RINGER_MODE_NORMAL) {
        val uri = RingtoneManager.getActualDefaultRingtoneUri(context, RingtoneManager.TYPE_RINGTONE)
          ?: RingtoneManager.getDefaultUri(RingtoneManager.TYPE_RINGTONE)
        ring = RingtoneManager.getRingtone(context, uri)?.apply {
          audioAttributes = AudioAttributes.Builder()
            .setUsage(AudioAttributes.USAGE_NOTIFICATION_RINGTONE)
            .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
            .build()
          if (Build.VERSION.SDK_INT >= 28) isLooping = true
          play()
        }
      }
      if (audio.ringerMode != AudioManager.RINGER_MODE_SILENT) vibrate()
      main.postDelayed(timeout, RING_MS)
    }

    Function("stop") { stopRing() }

    OnDestroy { stopRing() }
  }

  private fun stopRing() {
    main.removeCallbacks(timeout)
    ring?.stop()
    ring = null
    vibrator()?.cancel()
  }

  // A ring-like pulse repeated from index 0 until cancel().
  private fun vibrate() {
    val vibrator = vibrator() ?: return
    if (!vibrator.hasVibrator()) return
    val pattern = longArrayOf(0, 800, 1200)
    when {
      Build.VERSION.SDK_INT >= 33 -> vibrator.vibrate(
        VibrationEffect.createWaveform(pattern, 0),
        VibrationAttributes.createForUsage(VibrationAttributes.USAGE_RINGTONE),
      )
      Build.VERSION.SDK_INT >= 26 ->
        vibrator.vibrate(VibrationEffect.createWaveform(pattern, 0))
      else -> @Suppress("DEPRECATION") vibrator.vibrate(pattern, 0)
    }
  }

  private fun vibrator(): Vibrator? =
    if (Build.VERSION.SDK_INT >= 31) {
      (context.getSystemService(Context.VIBRATOR_MANAGER_SERVICE) as VibratorManager)
        .defaultVibrator
    } else {
      @Suppress("DEPRECATION")
      context.getSystemService(Context.VIBRATOR_SERVICE) as? Vibrator
    }

  companion object {
    private const val RING_MS = 45_000L // CALL_RING_SECONDS
    private var ring: Ringtone? = null
  }
}
