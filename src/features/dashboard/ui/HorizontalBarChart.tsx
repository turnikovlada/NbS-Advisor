import { Bar, BarChart, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Card } from '@/shared/ui';
import type { ChartDatum } from '../model/types';
import styles from './Dashboard.module.css';

type HorizontalBarChartProps = {
  title: string;
  data: ChartDatum[];
  valueLabel: string; // shown in the tooltip, e.g. "Interventions"
};

const ROW_HEIGHT = 44;
// SVG paths need a number, not a CSS variable: keep equal to --radius-sm (2px)
const BAR_END_RADIUS = 2;

/** Single-series bar chart: one color, value at the bar tip, hover tooltip, hidden data table. */
export function HorizontalBarChart({ title, data, valueLabel }: HorizontalBarChartProps) {
  return (
    <Card title={title}>
      <div className={styles.chart} aria-hidden="true">
        <ResponsiveContainer width="100%" height={data.length * ROW_HEIGHT + 8}>
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 4, right: 32, bottom: 4, left: 0 }}
          >
            {/* The longest bar uses the full width; the value label sits in the right margin */}
            <XAxis type="number" hide allowDecimals={false} domain={[0, 'dataMax']} />
            <YAxis
              type="category"
              dataKey="label"
              width={124}
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'var(--color-muted)', fontSize: 14 }}
            />
            <Tooltip
              cursor={{ fill: 'var(--color-chart-cursor)' }}
              formatter={(value) => [value, valueLabel]}
              separator=": "
              contentStyle={{
                background: 'var(--color-surface)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-md)',
                color: 'var(--color-text)',
              }}
              labelStyle={{ color: 'var(--color-text)', fontWeight: 600 }}
              itemStyle={{ color: 'var(--color-text)' }}
            />
            <Bar
              dataKey="value"
              fill="var(--color-chart)"
              barSize={20}
              radius={[0, BAR_END_RADIUS, BAR_END_RADIUS, 0]}
              isAnimationActive={false}
            >
              <LabelList
                dataKey="value"
                position="right"
                style={{ fill: 'var(--color-text)', fontSize: 14, fontWeight: 600 }}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      {/* Same numbers as text for screen readers */}
      <table className="visually-hidden">
        <caption>{title}</caption>
        <tbody>
          {data.map((item) => (
            <tr key={item.key}>
              <th scope="row">{item.label}</th>
              <td>{item.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}
