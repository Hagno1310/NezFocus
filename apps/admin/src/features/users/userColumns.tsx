import type { AdminUserRow } from '@nezfocus/shared';
import { statusCell } from '../../domain/users/userText';
import { formatDate } from '../../shared/format/date';
import type { Column } from '../../shared/ui/table/DataTable';
import {
  MonoCell,
  NumberCell,
  PersonCell,
  StatusCell,
  TextCell,
} from '../../shared/ui/table/cells';

const none = <span aria-label="không có">–</span>;

// C-43 rows of S-ADM-USR-01, widths from the frame; 1024 hides Email and Ngày tạo.
export const USER_COLUMNS: Column<AdminUserRow>[] = [
  {
    key: 'username',
    header: 'Người dùng',
    width: 232,
    cell: (u) => <PersonCell name={u.username} />,
  },
  {
    key: 'email',
    header: 'Email',
    width: 248,
    hideNarrow: true,
    cell: (u) => <TextCell secondary>{u.email}</TextCell>,
  },
  {
    key: 'status',
    header: 'Trạng thái',
    cell: (u) => {
      const s = statusCell(u);
      return <StatusCell kind={s.kind}>{s.text}</StatusCell>;
    },
  },
  {
    key: 'created_at',
    header: 'Ngày tạo',
    width: 128,
    sortable: true,
    hideNarrow: true,
    cell: (u) => <MonoCell>{formatDate(u.created_at)}</MonoCell>,
  },
  {
    key: 'last_active',
    header: 'Hoạt động gần nhất',
    width: 168,
    sortable: true,
    cell: (u) => (
      <MonoCell>
        {u.last_active_on ? formatDate(`${u.last_active_on}T12:00:00Z`) : none}
      </MonoCell>
    ),
  },
  {
    key: 'open_reports',
    header: 'Báo cáo chờ',
    width: 132,
    align: 'end',
    sortable: true,
    cell: (u) => <NumberCell value={u.open_reports} />,
  },
];
