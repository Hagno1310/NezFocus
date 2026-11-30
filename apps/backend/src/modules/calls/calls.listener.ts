import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { USER_BLOCKED, type UserBlocked } from '../friends/friend-events.js';
import {
  VOICE_CALL_MEDIA,
  type VoiceCallMedia,
} from '../voice/voice-events.js';
import { CallsService } from './calls.service.js';

@Injectable()
export class CallsListener {
  constructor(private readonly calls: CallsService) {}

  @OnEvent(VOICE_CALL_MEDIA, { promisify: true })
  media(e: VoiceCallMedia) {
    return this.calls.mediaChanged(e.callId, e.userId, e.joined);
  }

  @OnEvent(USER_BLOCKED, { promisify: true })
  blocked(e: UserBlocked) {
    return this.calls.blocked(e.blockerId, e.blockedId);
  }
}
