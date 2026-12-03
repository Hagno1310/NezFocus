import { CircleAlert, CircleCheck } from 'lucide-react';
import { useId } from 'react';
import styles from './chart.module.css';

const SKELETON_ROWS = 7;

export type KpiRow = {
  name: string;
  value: string | null; // null: "Chưa đủ dữ liệu"
  unit: string | null;
  denominator: string | null;
  target: string;
  met: boolean | null; // null: "Theo dõi" or not enough data
};

// C-52 KpiTable: name · result with its denominator · target with Đạt / Chưa đạt (icons of
// different shapes, so colour is never the only sign). `items` null: `loading`.
export function KpiTable({
  scope,
  items,
}: {
  scope: string | null;
  items: KpiRow[] | null;
}) {
  const id = useId();
  return (
    <section className={styles.kpi} aria-labelledby={id}>
      <div className={styles.kpiHead}>
        <h2 id={id} className={styles.title}>
          Chỉ số mục tiêu
        </h2>
        {scope && <p className={styles.scope}>{scope}</p>}
      </div>
      <table className={styles.kpiTable} aria-labelledby={id}>
        <colgroup>
          <col />
          <col className={styles.kpiResultCol} />
          <col className={styles.kpiTargetCol} />
        </colgroup>
        <thead>
          <tr>
            <th scope="col" className={styles.kpiTh}>
              Chỉ số
            </th>
            <th scope="col" className={`${styles.kpiTh} ${styles.kpiResult}`}>
              Kết quả
            </th>
            <th scope="col" className={styles.kpiTh}>
              Mục tiêu
            </th>
          </tr>
        </thead>
        <tbody>
          {items
            ? items.map((k) => (
                <tr key={k.name} className={styles.kpiRow}>
                  <th scope="row" className={styles.kpiName}>
                    {k.name}
                  </th>
                  <td className={styles.kpiResult}>
                    {k.value === null ? (
                      <span className={styles.insufficient}>
                        Chưa đủ dữ liệu
                      </span>
                    ) : (
                      <>
                        <span className={styles.kpiValue}>
                          <span className={styles.number}>{k.value}</span>
                          {k.unit && (
                            <span className={styles.kpiUnit}>{k.unit}</span>
                          )}
                        </span>
                        <span className={styles.kpiSub}>{k.denominator}</span>
                      </>
                    )}
                  </td>
                  <td className={styles.kpiTarget}>
                    <span>{k.target}</span>
                    {k.met !== null && (
                      <span className={styles.kpiSub}>
                        {k.met ? (
                          <CircleCheck
                            size={14}
                            className={styles.met}
                            aria-hidden
                          />
                        ) : (
                          <CircleAlert
                            size={14}
                            className={styles.unmet}
                            aria-hidden
                          />
                        )}
                        {k.met ? 'Đạt' : 'Chưa đạt'}
                      </span>
                    )}
                  </td>
                </tr>
              ))
            : Array.from({ length: SKELETON_ROWS }, (_, i) => (
                <tr key={i} className={styles.kpiRow} aria-hidden>
                  <td>
                    <span className={styles.skeletonBar} />
                  </td>
                  <td className={styles.kpiResult}>
                    <span className={styles.skeletonShort} />
                  </td>
                  <td />
                </tr>
              ))}
        </tbody>
      </table>
    </section>
  );
}
