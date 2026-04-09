import React, { useState, useEffect, useMemo } from "react";
import { PieChart, Pie, Tooltip, LineChart, Line, XAxis, YAxis, Cell } from "recharts";

const COLORS = ["#00C49F", "#FF8042", "#FFBB28", "#0088FE", "#AF19FF"];

const defaultData = [
  { id:1,date:"2026-04-01",amount:5000,category:"Salary",type:"income"},
  { id:2,date:"2026-04-02",amount:800,category:"Food",type:"expense"},
  { id:3,date:"2026-04-03",amount:1200,category:"Shopping",type:"expense"},
  { id:4,date:"2026-04-04",amount:2000,category:"Freelance",type:"income"}
];

export default function Dashboard(){
  const [transactions,setTransactions]=useState(()=>{
    return JSON.parse(localStorage.getItem("tx"))||defaultData;
  });

  const [role,setRole]=useState("viewer");
  const [search,setSearch]=useState("");

  useEffect(()=>{
    localStorage.setItem("tx",JSON.stringify(transactions));
  },[transactions]);

  const income=transactions.filter(t=>t.type==="income").reduce((a,b)=>a+b.amount,0);
  const expense=transactions.filter(t=>t.type==="expense").reduce((a,b)=>a+b.amount,0);

  const chartData=useMemo(()=>{
    const map={};
    transactions.forEach(t=>{
      if(t.type==="expense"){
        map[t.category]=(map[t.category]||0)+t.amount;
      }
    });
    return Object.keys(map).map(k=>({name:k,value:map[k]}));
  },[transactions]);

  const lineData=transactions.map(t=>({
    date:t.date,
    amount:t.amount
  }));

  const filtered=transactions.filter(t=>
    t.category.toLowerCase().includes(search.toLowerCase())
  );

  const addTx=()=>{
    setTransactions([
      ...transactions,
      {
        id:Date.now(),
        date:"2026-04-05",
        amount:500,
        category:"New",
        type:"expense"
      }
    ]);
  };

  // Pie label formatter
  const renderLabel = ({ name, value }) => `${name} (₹${value})`;

  return (
    <div style={{
      minHeight: "100vh",
      backgroundColor: "#0a1f44",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      color: "white"
    }}>
      <div style={{
        width: "90%",
        maxWidth: "900px",
        textAlign: "center",
        background: "#112b5c",
        padding: "20px",
        borderRadius: "12px",
        boxShadow: "0 0 25px rgba(0,0,0,0.4)"
      }}>

        <h1>FINANCE DASHBOARD</h1>

        <select 
          value={role} 
          onChange={e=>setRole(e.target.value)}
          style={{padding:"6px", marginBottom:"10px", borderRadius:"5px"}}
        >
          <option value="viewer">Viewer</option>
          <option value="admin">Admin</option>
        </select>

        <h2>SUMMARY</h2>
        <p><b>Balance:</b> ₹{income-expense}</p>
        <p><b>Income:</b> ₹{income}</p>
        <p><b>Expense:</b> ₹{expense}</p>

        <h2>CHARTS</h2>

        {/* PIE CHART */}
        <div style={{display:"flex", justifyContent:"center"}}>
          <PieChart width={350} height={320}>
            <Pie 
              data={chartData} 
              dataKey="value" 
              nameKey="name"
              outerRadius={110}
              label={renderLabel}
            >
              {chartData.map((entry, index) => (
                <Cell key={index} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip contentStyle={{ backgroundColor: "#112b5c", color: "white" }} />
          </PieChart>
        </div>

        {/* LINE CHART */}
        <div style={{display:"flex", justifyContent:"center"}}>
          <LineChart width={420} height={300} data={lineData}>
            <defs>
              <linearGradient id="colorLine" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#00e5ff"/>
                <stop offset="100%" stopColor="#ff4081"/>
              </linearGradient>
            </defs>

            <XAxis dataKey="date" stroke="#ffffff" />
            <YAxis stroke="#ffffff" />
            <Tooltip contentStyle={{ backgroundColor: "#112b5c", color: "white" }} />

            <Line 
              type="monotone" 
              dataKey="amount" 
              stroke="url(#colorLine)" 
              strokeWidth={3}
              dot={{ r: 4 }}
            />
          </LineChart>
        </div>

        <h2>TRANSACTIONS</h2>

        <input 
          placeholder="Search category..." 
          value={search} 
          onChange={e=>setSearch(e.target.value)}
          style={{
            padding:"8px",
            marginBottom:"15px",
            borderRadius:"6px",
            border:"none",
            width:"60%"
          }}
        />

        {role==="admin" && (
          <button 
            onClick={addTx}
            style={{
              padding:"8px 15px",
              marginBottom:"15px",
              background:"#00c853",
              border:"none",
              borderRadius:"6px",
              color:"white",
              cursor:"pointer"
            }}
          >
            Add Transaction
          </button>
        )}

        {/* STYLISH TABLE */}
        <table style={{
          width: "100%",
          borderCollapse: "separate",
          borderSpacing: "0 10px"
        }}>
          <thead>
            <tr style={{color:"#ccc"}}>
              <th>Date</th>
              <th>Amount</th>
              <th>Category</th>
              <th>Type</th>
            </tr>
          </thead>

          <tbody>
            {filtered.map(t=>(
              <tr key={t.id} style={{
                background:"#1b3a75",
                borderRadius:"10px",
                boxShadow:"0 4px 10px rgba(0,0,0,0.2)"
              }}>
                <td style={{padding:"10px"}}>{t.date}</td>
                <td style={{
                  padding:"10px",
                  color: t.type==="income" ? "#00e676" : "#ff5252",
                  fontWeight:"bold"
                }}>
                  ₹{t.amount}
                </td>
                <td style={{padding:"10px"}}>{t.category}</td>
                <td style={{padding:"10px"}}>{t.type}</td>
              </tr>
            ))}
          </tbody>
        </table>

      </div>
    </div>
  );
}