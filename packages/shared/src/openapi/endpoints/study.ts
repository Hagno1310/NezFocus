import { ErrorCode as E } from '../../errors.js';
import {
  FocusSessionAction,
  FocusSessionResponse,
  FocusSessionRoutes,
  StartFocusSessionRequest,
} from '../../study/room-session.contract.js';
import {
  CurrentSoloSessionResponse,
  SoloAction,
  SoloRoutes,
  SoloSessionResponse,
  StartSoloSessionRequest,
} from '../../study/solo.contract.js';
import {
  StudySessionsQuery,
  StudySessionsResponse,
  StudyStatsQuery,
  StudyStatsResponse,
  StudyStatsRoutes,
} from '../../study/stats.contract.js';
import { endpoints } from '../endpoint.js';

export const studyEndpoints = endpoints('Study', [
  {
    method: 'post',
    path: SoloRoutes.start,
    summary: 'Bắt đầu Solo Session',
    req: ['REQ-STUDY-10'],
    body: StartSoloSessionRequest,
    status: 201,
    response: SoloSessionResponse,
    errors: [E.FocusSessionAlreadyActive],
  },
  {
    method: 'get',
    path: SoloRoutes.current,
    summary: 'Solo Session đang chạy (null nếu không có)',
    req: ['REQ-STUDY-10'],
    status: 200,
    response: CurrentSoloSessionResponse,
    errors: [],
  },
  {
    method: 'get',
    path: SoloRoutes.byId(':id'),
    summary: 'Một Solo Session của mình',
    req: ['REQ-STUDY-10'],
    status: 200,
    response: SoloSessionResponse,
    errors: [E.NotFound],
  },
  {
    method: 'patch',
    path: SoloRoutes.byId(':id'),
    summary:
      'Tạm dừng, tiếp tục, bỏ qua pha, đổi chu kỳ hoặc dừng Solo Session',
    req: ['REQ-STUDY-10'],
    body: SoloAction,
    status: 200,
    response: SoloSessionResponse,
    errors: [E.NotFound, E.Conflict],
  },
  {
    method: 'post',
    path: FocusSessionRoutes.start,
    summary: 'Bắt đầu Room Session trong phòng voice',
    req: ['REQ-STUDY-01', 'REQ-STUDY-10', 'REQ-STUDY-11'],
    body: StartFocusSessionRequest,
    status: 201,
    response: FocusSessionResponse,
    errors: [E.Forbidden, E.NotFound, E.FocusSessionAlreadyActive],
  },
  {
    method: 'patch',
    path: FocusSessionRoutes.byId,
    summary:
      'Điều khiển Room Session (tạm dừng, tiếp tục, bỏ qua, đổi chu kỳ); `stop` trả 204',
    req: ['REQ-STUDY-11'],
    body: FocusSessionAction,
    status: 200,
    response: FocusSessionResponse,
    errors: [E.Forbidden, E.NotFound, E.Conflict],
  },
  {
    method: 'get',
    path: StudyStatsRoutes.stats,
    summary: 'Chuỗi ngày, phút hôm nay và thống kê tuần / tháng',
    req: ['REQ-STUDY-03', 'REQ-STUDY-17'],
    query: StudyStatsQuery,
    status: 200,
    response: StudyStatsResponse,
    errors: [],
  },
  {
    method: 'get',
    path: StudyStatsRoutes.sessions,
    summary: 'Lịch sử phiên học theo ngày',
    req: ['REQ-STUDY-17'],
    query: StudySessionsQuery,
    status: 200,
    response: StudySessionsResponse,
    errors: [],
  },
]);
