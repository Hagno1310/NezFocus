import { formatCount } from '../../format/number';
import styles from './chart.module.css';

// C-52 ChartTable: in place of the plot, as tall, scrolling inside under a sticky head; newest
// first; 0 reads "–".
export function ChartTable({
  caption,
  columns,
  rows,
  height,
}: {
  caption: string;
  columns: string[]; // the first is the date
  rows: [string, ...number[]][];
  height: number;
}) {
  return (
    <div className={styles.tableWrap} style={{ height }}>
      <table className={styles.table}>
        <caption className={styles.srOnly}>{caption}</caption>
        <thead>
          <tr>
            {columns.map((c, i) => (
              <th
                key={c}
                scope="col"
                className={`${styles.th} ${i ? styles.end : ''}`}
              >
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([date, ...values]) => (
            <tr key={date} className={styles.tr}>
              <th scope="row" className={styles.date}>
                {date}
              </th>
              {values.map((v, i) => (
                <td key={i} className={`${styles.td} ${styles.end}`}>
                  {v ? (
                    <span className={styles.number}>{formatCount(v)}</span>
                  ) : (
                    <span className={styles.none}>–</span>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
