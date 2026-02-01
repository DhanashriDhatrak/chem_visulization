import { useEffect, useState } from "react"
import axios from "axios"
import { motion } from "framer-motion"

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js"
import { Bar } from "react-chartjs-2"

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
)

const API_BASE = "http://127.0.0.1:8000/api"

export default function App() {
  const [datasets, setDatasets] = useState([])
  const [selected, setSelected] = useState(null)
  const [file, setFile] = useState(null)
  const [loading, setLoading] = useState(false)

  // ---------------- FETCH DATA ----------------
  const fetchDatasets = async () => {
    try {
      const res = await axios.get(`${API_BASE}/datasets/`)
      setDatasets(res.data || [])
      if (res.data && res.data.length > 0) {
        setSelected(res.data[res.data.length - 1])
      }
    } catch (err) {
      alert("❌ Backend not running")
    }
  }

  useEffect(() => {
    fetchDatasets()
  }, [])

  // ---------------- UPLOAD CSV ----------------
  const uploadCSV = async () => {
    if (!file) return alert("Select CSV file first")

    const formData = new FormData()
    formData.append("file", file)

    setLoading(true)
    try {
      await axios.post(`${API_BASE}/upload/`, formData)
      await fetchDatasets()
      setFile(null)
    } catch {
      alert("Upload failed")
    }
    setLoading(false)
  }

  // ---------------- SAFE DATA ----------------
  const typeDist = selected?.summary?.type_distribution || {}
  const avgFlow = selected?.summary?.avg_flowrate ?? 0
  const avgPressure = selected?.summary?.avg_pressure ?? 0
  const avgTemp = selected?.summary?.avg_temperature ?? 0
  const total = selected?.summary?.total_count ?? 0

  // ---------------- CHARTS ----------------
  const typeChart = {
    labels: Object.keys(typeDist),
    datasets: [
      {
        label: "Equipment Count",
        data: Object.values(typeDist),
        backgroundColor: [
          "#6366f1",
          "#22c55e",
          "#ef4444",
          "#f59e0b",
          "#06b6d4",
          "#a855f7",
        ],
      },
    ],
  }

  const avgChart = {
    labels: ["Flowrate", "Pressure", "Temperature"],
    datasets: [
      {
        label: "Average Values",
        data: [avgFlow, avgPressure, avgTemp],
        backgroundColor: ["#22c55e", "#ef4444", "#f59e0b"],
      },
    ],
  }

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    animation: { duration: 1200 },
  }

  // ---------------- UI ----------------
  return (
    <div style={page}>
      <motion.h1
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        style={title}
      >
        ⚗️ Chemical Equipment Dashboard
      </motion.h1>

      {/* Upload */}
      <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} style={card}>
        <input
          type="file"
          accept=".csv"
          onChange={(e) => setFile(e.target.files[0])}
        />
        <button onClick={uploadCSV} style={button}>
          {loading ? "Uploading..." : "Upload CSV"}
        </button>
      </motion.div>

      {/* Stats */}
      <div style={statsRow}>
        <Stat title="Avg Flowrate" value={avgFlow} color="#22c55e" />
        <Stat title="Avg Pressure" value={avgPressure} color="#ef4444" />
        <Stat title="Avg Temperature" value={avgTemp} color="#f59e0b" />
        <Stat title="Total Equipments" value={total} color="#6366f1" />
      </div>

      {/* Charts */}
      {selected && (
        <div style={chartsGrid}>
          <motion.div style={card} whileHover={{ scale: 1.03 }}>
            <h3>Equipment Type Distribution</h3>
            <div style={{ height: 300 }}>
              <Bar data={typeChart} options={chartOptions} />
            </div>
          </motion.div>

          <motion.div style={card} whileHover={{ scale: 1.03 }}>
            <h3>Average Parameters</h3>
            <div style={{ height: 300 }}>
              <Bar data={avgChart} options={chartOptions} />
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}

// ---------------- COMPONENTS ----------------
function Stat({ title, value, color }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      style={{ ...statCard, background: color }}
    >
      <h4>{title}</h4>
      <h2>{Number(value).toFixed(2)}</h2>
    </motion.div>
  )
}

// ---------------- STYLES ----------------
const page = {
  minHeight: "100vh",
  padding: 30,
  background: "linear-gradient(135deg,#0f172a,#020617)",
  color: "white",
}

const title = {
  textAlign: "center",
  marginBottom: 30,
}

const card = {
  background: "#292f46",
  padding: 20,
  borderRadius: 16,
  boxShadow: "0 10px 30px rgba(9, 2, 47, 0.4)",
  marginBottom: 20,
}

const button = {
  marginLeft: 10,
  padding: "10px 18px",
  background: "#6366f1",
  color: "white",
  border: "none",
  borderRadius: 8,
  cursor: "pointer",
}

const statsRow = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
  gap: 20,
  marginBottom: 30,
}

const statCard = {
  padding: 20,
  borderRadius: 14,
  textAlign: "center",
  boxShadow: "0 8px 20px rgba(0,0,0,0.4)",
}

const chartsGrid = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))",
  gap: 30,
}
