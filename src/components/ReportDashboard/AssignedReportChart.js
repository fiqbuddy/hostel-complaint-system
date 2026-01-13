import React, { useEffect, useState } from "react";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { supabase } from "../../supabaseClient";
import "./AssignedReportChart.css";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const AssignedReportChart = () => {
  const [chartData, setChartData] = useState(null);

  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  useEffect(() => {
    const fetchAssignedReports = async () => {
      // Fetch complaints with assigned_to column
      const { data, error } = await supabase
        .from("complaints")
        .select("created_at, assigned_to");

      if (error) {
        console.error("Error fetching data:", error);
        return;
      }

      // Count assigned reports per month
      const countByMonth = {};

      data.forEach((item) => {
        if (item.assigned_to) { // only count if assigned
          const monthIndex = new Date(item.created_at).getMonth(); // 0-11
          countByMonth[monthIndex] = (countByMonth[monthIndex] || 0) + 1;
        }
      });

      // Convert to labels and data arrays
      const labels = Object.keys(countByMonth).sort((a,b)=>a-b).map((m) => monthNames[m]);
      const values = Object.keys(countByMonth).sort((a,b)=>a-b).map((m) => countByMonth[m]);

      setChartData({
        labels,
        datasets: [
          {
            label: "Reports Assigned",
            data: values,
            backgroundColor: "rgba(255, 206, 86, 0.6)",
            borderColor: "rgba(255, 206, 86, 1)",
            borderWidth: 1,
          },
        ],
      });
    };

    fetchAssignedReports();
  }, []);

  const options = {
    responsive: true,
    plugins: {
      legend: { position: "top" },
      title: { display: true, text: "Number of Reports Assigned" },
    },
    scales: {
      x: { grid: { display: false } },
      y: { grid: { display: false } },
    },
  };

  if (!chartData) return <p>Loading chart...</p>;

    return (
    <div style={{ width: "100%", height: "400px"}}>
      <Bar data={chartData} options={options} />
    </div>
  );
};

export default AssignedReportChart;
