import React, { useEffect, useState } from "react";
import { Pie } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  Title,
} from "chart.js";
import { createClient } from "@supabase/supabase-js";
import "./CompletedReportChart.css";
import { supabase } from "../../supabaseClient";

// Register chart.js components
ChartJS.register(ArcElement, Tooltip, Legend, Title);


const CompletedReportChart = () => {
  const [statusCount, setStatusCount] = useState({
    pending: 0,
    inProgress: 0,
    resolved: 0,
  });

  // Fetch status count from Supabase
  const fetchStatus = async () => {
    const { data, error } = await supabase.from("complaints").select("status");

    if (error) {
      console.error("Error fetching data:", error);
      return;
    }

    // Count each status
    const counts = { pending: 0, inProgress: 0, resolved: 0 };

    data.forEach((item) => {
      if (item.status === "pending") counts.pending++;
      if (item.status === "in-progress") counts.inProgress++;
      if (item.status === "resolved") counts.resolved++;
    });

    setStatusCount(counts);
  };

  useEffect(() => {
    fetchStatus();
  }, []);

  const data = {
    labels: ["Completed", "In Progress", "Pending"],
    datasets: [
      {
        label: "Report Status",
        data: [
          statusCount.resolved,
          statusCount.inProgress,
          statusCount.pending,
        ],
        backgroundColor: [
          "rgba(75, 192, 192, 0.6)",  // completed
          "rgba(255, 206, 86, 0.6)",  // in-progress
          "rgba(255, 99, 132, 0.6)",  // pending
        ],
        borderColor: [
          "rgba(75, 192, 192, 1)",
          "rgba(255, 206, 86, 1)",
          "rgba(255, 99, 132, 1)",
        ],
        borderWidth: 1,
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: { position: "bottom" },
      title: { display: true, text: "Report Completion Status" },
    },
  };

  return (
    <div className="completed-chart-container">
      <div className="pie-wrapper">
        <Pie data={data} options={options} />
      </div>
    </div>
  );
};

export default CompletedReportChart;
