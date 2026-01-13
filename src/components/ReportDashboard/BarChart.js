import { useEffect, useState } from "react";
import { supabase } from "../../supabaseClient";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  BarElement,
  CategoryScale,
  LinearScale,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(
  BarElement,
  CategoryScale,
  LinearScale,
  Title,
  Tooltip,
  Legend
);

const BarChart = () => {
  const [chartData, setChartData] = useState(null);

  // Convert YYYY-MM → Month name
  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ];

  useEffect(() => {
    const fetchMonthlyData = async () => {
      // Fetch complaint created_at
      const { data, error } = await supabase
        .from("complaints")
        .select("created_at");

      if (error) {
        console.error("Error fetching complaints:", error);
        return;
      }

      // Count by month
      const countByMonth = {};
      data.forEach((item) => {
        const monthIndex = new Date(item.created_at).getMonth(); // 0–11
        countByMonth[monthIndex] = (countByMonth[monthIndex] || 0) + 1;
      });

      // Convert into chart.js data format
      const labels = Object.keys(countByMonth).map(
        (m) => monthNames[m]
      );

      const values = Object.values(countByMonth);

      setChartData({
        labels,
        datasets: [
          {
            label: "Monthly Complaints",
            data: values,
            backgroundColor: "rgba(54, 162, 235, 0.6)",
            borderColor: "rgba(54, 162, 235, 1)",
            borderWidth: 1,
          },
        ],
      });
    };

    fetchMonthlyData();
  }, []);

  const options = {
    responsive: true,
    maintainAspectRatio: true,
    aspectRatio: 2, // Adjust this value (width/height ratio)
    plugins: {
      legend: { position: "top" },
      title: { display: true, text: "Complaints by Month" },
    },
    scales: {
      x: { grid: { display: false } },
      y: { 
        grid: { display: false },
        beginAtZero: true,
      },
    },
  };

  if (!chartData) return <p>Loading chart...</p>;

  return (
    <div style={{ width: "100%", height: "400px"}}>
      <Bar data={chartData} options={options} />
    </div>
  );
};

export default BarChart;