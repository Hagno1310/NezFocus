import type { AdminServerRow } from '@nezfocus/shared';
import { DELETED_ACCOUNT } from '../../domain/reports/reportText';
import { formatDate } from '../../shared/format/date';
import { ServerIcon } from '../../shared/ui/Avatar';
import type { Column } from '../../shared/ui/table/DataTable';
import { MonoCell, NumberCell, PersonCell } from '../../shared/ui/table/cells';
import styles from './ServersPage.module.css';

// C-43 `Servers/row` of S-ADM-SRV-01; the date before the two number columns (S7); 1024 hides
// "Ngày tạo".
export const SERVER_COLUMNS: Column<AdminServerRow>[] = [
  {
    key: 'name',
    header: 'Server',
    cell: (s) => (
      <span className={styles.serverCell}>
        <ServerIcon name={s.name} size={28} src={s.icon_url} />
        <span className={styles.serverName}>{s.name}</span>
      </span>
    ),
  },
  {
    key: 'owner',
    header: 'Owner',
    width: 220,
    cell: (s) => <PersonCell name={s.owner.username ?? DELETED_ACCOUNT} />,
  },
  {
    key: 'created_at',
    header: 'Ngày tạo',
    width: 160,
    sortable: true,
    hideNarrow: true,
    cell: (s) => <MonoCell>{formatDate(s.created_at)}</MonoCell>,
  },
  {
    key: 'member_count',
    header: 'Thành viên',
    width: 120,
    align: 'end',
    sortable: true,
    cell: (s) => <NumberCell value={s.member_count} />,
  },
  {
    key: 'open_reports',
    header: 'Báo cáo chờ',
    width: 140,
    align: 'end',
    sortable: true,
    cell: (s) => <NumberCell value={s.open_reports} />,
  },
];
