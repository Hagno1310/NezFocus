import {
  ADMIN_SESSION_HOURS,
  ErrorCode,
  type AdminSessionResponse,
} from '@nezfocus/shared';
import type { AdminAuthRepository } from '../../domain/auth/AdminAuthRepository';
import { ApiError } from '../api/client';

// Spec sample admin (00-components › Dữ liệu mẫu). Signed in from the start so the frame can be
// looked at without the backend.
// ponytail: P4-A3.4 (#172) gives it every error code and session-end reason.
const HIEU = {
  id: '1',
  email: 'hieupt1003@gmail.com',
  display_name: 'Hiếu',
};

export class FakeAdminAuthRepository implements AdminAuthRepository {
  private session: AdminSessionResponse | null = this.newSession();

  private newSession(): AdminSessionResponse {
    return {
      admin: HIEU,
      expires_at: new Date(
        Date.now() + ADMIN_SESSION_HOURS * 3_600_000,
      ).toISOString(),
    };
  }

  async login() {
    this.session = this.newSession();
    return this.session;
  }

  async me() {
    if (!this.session)
      throw new ApiError(401, {
        code: ErrorCode.TokenInvalid,
        message: 'Admin session ended',
        reason: 'signed_out',
      });
    return this.session;
  }

  async logout() {
    this.session = null;
  }
}
