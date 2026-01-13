import React from "react";
import AssignedReportChart from "./AssignedReportChart";
import CompletedReportChart from "./CompletedReportChart"
import "./admindashboard.css";
import BarChart from "./BarChart";
import {useEffect, useState} from 'react'
import { supabase } from "../../supabaseClient";

function ReportDashboard () {

const [fetchError,setFetchError] = useState(null);
const [staffCount,setStaffCount] = useState(null);

const [complaintCount,setComplaintCount] = useState(null);

const [completedComplaint,setCompletedComplaint] = useState(null);

const [reports, setReports] = useState([]);

//staff count
useEffect(() => {
  const fetchStaffCount = async () => {
    const { count, error } = await supabase
      .from('staff_members')
      .select('*', { count: 'exact', head: true });

    if (error) {
      setFetchError("Could not fetch staff num");
      setStaffCount(null);
      console.log(error);
    } else {
      setStaffCount(count);
      setFetchError(null);
      console.log(count);
    }
  };

  fetchStaffCount();
}, []);

//complaint count
useEffect(() => {
  const fetchComplaintCount = async () => {
    const { count, error } = await supabase
      .from('complaints')
      .select('*', { count: 'exact', head: true });

    if (error) {
      setFetchError("Could not fetch complaint num");
      setComplaintCount(null);
      console.log(error);
    } else {
      setComplaintCount(count);
      setFetchError(null);
      console.log(count);
    }
  };

  fetchComplaintCount();
}, []);

//completed complaint count
useEffect(() => {
  const fetchCompletedComplaint = async () => {
    const { count, error } = await supabase
      .from('complaints')
      .select('*', { count: 'exact', head: true })
      .eq('status','resolved');


    if (error) {
      setFetchError("Could not fetch complaint resolved num");
      setCompletedComplaint(null);
      console.log(error);
    } else {
      setCompletedComplaint(count);
      setFetchError(null);
      console.log(count);
    }
  };

  fetchCompletedComplaint();
}, []);



  useEffect(() => {
    const fetchRecentReports = async () => {
    const { data, error } = await supabase
      .from("complaints")
      .select("id, hostel_block, room_number, status, created_at")
      .order("created_at", { ascending: false })
      .limit(3);

    if (error) {
      console.error("Error fetching reports:", error);
      return;
    }

    setReports(data);
  };
  
    fetchRecentReports();
  }, []);
// useEffect(() => {
//   const testConnection = async () => {
//     const { data, error } = await supabase.from("staff").select("*").limit(1);
//     if (error) console.log("Supabase error:", error);
//     else console.log("Connected successfully:", data);
//   };
//   testConnection();
// }, []);

  return (
    <div className="dashboard">
      <h1 className="dashboard-title">Hostel Facilities Dashboard</h1>

      {/* Summary Cards */}
      <div className="summary-cards">
        <div className="card">
          <h2>Total Facilities</h2>
          <p className="blue">25</p>
        </div>

        <div className="card">
          <h2>Complaint Received</h2>
          {fetchError ? (
            <p className="text-red-500">{fetchError}</p>
          ) : staffCount !== null ? (
            <p className="pink">{complaintCount}</p>
          ) : (
            <p>Loading...</p>
          )}
        </div>

        <div className="card">
          <h2>Reports Completed</h2>
          {fetchError ? (
            <p className="text-red-500">{fetchError}</p>
          ) : staffCount !== null ? (
            <p className="green">{completedComplaint}</p>
          ) : (
            <p>Loading...</p>
          )}
        </div>

        <div className="card">
          <h2>Total Staff</h2>
          {fetchError ? (
            <p className="text-red-500">{fetchError}</p>
          ) : staffCount !== null ? (
            <p className="red">{staffCount}</p>
          ) : (
            <p>Loading...</p>
          )}
        </div>
      </div>

      {/* Charts Section */}
      <div className="chart-grid">
        <div className="chart-card">
          <h2>Facilities Report by Month</h2>
          <div className='chart-container'>
            <BarChart />
          </div>
          
        </div>

        <div className="chart-card">
          <h2>Reports Assigned by Month</h2>
          <div className='chart-container'>
            <AssignedReportChart />
          </div>
          
        </div>
      </div>

      {/* Completed Report Pie Chart */}
      <div className="chart-card">
        <h2>Report Completion Status</h2>
        <CompletedReportChart />
      </div>

      {/* Recent Reports Table */}
      <div className="table-card">
        <h2>Recent Maintenance Reports</h2>
        <table className="report-table">
      <thead>
        <tr>
          <th>Report ID</th>
          <th>Facility</th>
          <th>Status</th>
          <th>Date</th>
        </tr>
      </thead>

      <tbody>
        {reports.map((report, index) => (
          <tr key={index}>
            <td>{report.id}</td>

            <td>{`${report.hostel_block} ${report.room_number}`}</td>

            <td className={`status ${report.status.toLowerCase()}`}>
              {report.status}
            </td>

            <td>{new Date(report.created_at).toLocaleDateString()}</td>
          </tr>
        ))}
      </tbody>
    </table>
      </div>
    </div>
  );
};

export default ReportDashboard;
