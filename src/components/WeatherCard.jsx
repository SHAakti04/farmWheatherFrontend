import React, { useMemo } from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  LineElement,
  PointElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(LineElement, PointElement, CategoryScale, LinearScale, Tooltip, Legend);

export default function WeatherCard({ data }) {
  const { current, forecast } = data;

  const chartData = useMemo(() => {
    // show next 8 blocks (~24h)
    const blocks = forecast.slice(0, 8);
    return {
      labels: blocks.map(b => b.dt_txt.substring(5, 16)),
      datasets: [
        {
          label: 'Temperature (°C)',
          data: blocks.map(b => b.temp),
          yAxisID: 'y'
        },
        {
          label: 'Rain %',
          data: blocks.map(b => b.pop),
          yAxisID: 'y1'
        }
      ]
    };
  }, [forecast]);

  const options = {
    interaction: { mode: 'index' },
    scales: {
      y: { type: 'linear', position: 'left', beginAtZero: false },
      y1: {
        type: 'linear',
        position: 'right',
        beginAtZero: true,
        grid: { drawOnChartArea: false }
      }
    }
  };

  return (
    <div className="card weatherCard">
      <h3>{data.location}</h3>
      <div className="metrics">
        <div>Temperature: <strong>{current.temp} °C</strong></div>
        <div>Humidity: <strong>{current.humidity} %</strong></div>
        <div>Wind: <strong>{Math.round(current.windSpeed)} km/h</strong></div>
      </div>

      <div className="chart">
        <Line data={chartData} options={options} />
      </div>
    </div>
  );
}
