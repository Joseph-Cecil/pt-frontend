// This is a simplified mock chart component
// In a real project, you would use a chart library like recharts, chart.js, or apexcharts
import React from 'react';

export const BarChart = ({ data }: { data: any[] }) => {
  const maxValue = Math.max(...data.map(item => item.total)) || 100;
  
  return (
    <div className="relative h-60">
      <div className="flex items-end h-full space-x-2 pb-6">
        {data.map((item, index) => (
          <div key={index} className="flex-1 flex flex-col items-center">
            <div 
              className="w-full rounded-t-sm bg-ago-green"
              style={{ 
                height: `${(item.total / maxValue) * 100}%`,
                minHeight: '4px'
              }}
            ></div>
            <div className="text-xs mt-1 text-ago-muted">{item.name}</div>
          </div>
        ))}
      </div>
      <div className="absolute bottom-0 left-0 right-0 flex justify-between text-xs text-ago-muted">
        <div>GH₵0</div>
        <div>{`GH₵${maxValue.toFixed(2)}`}</div>
      </div>
    </div>
  );
};

export const LineChart = ({ data }: { data: any[] }) => {
  const maxValue = Math.max(...data.map(item => item.total)) || 100;
  
  // Generate SVG path
  const points = data.map((item, index) => {
    const x = (index / (data.length - 1)) * 100;
    const y = 100 - ((item.total / maxValue) * 100);
    return `${x},${y}`;
  }).join(' ');
  
  return (
    <div className="relative h-60">
      <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
        <polyline
          points={points}
          fill="none"
          stroke="#0E7C4A"
          strokeWidth="2"
        />
        {data.map((item, index) => {
          const x = (index / (data.length - 1)) * 100;
          const y = 100 - ((item.total / maxValue) * 100);
          return (
            <circle
              key={index}
              cx={x}
              cy={y}
              r="1.5"
              fill="#0E7C4A"
            />
          );
        })}
      </svg>
      <div className="absolute bottom-0 left-0 right-0 flex justify-between text-xs text-ago-muted">
        {data.map((item, index) => (
          <div key={index} className="text-xs">{item.name}</div>
        ))}
      </div>
    </div>
  );
};