import React, { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';

function App() {
  const [transactions, setTransactions] = useState([]);
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');

  // 1. Fetch data on load
  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    const response = await fetch('http://localhost:5000/transactions');
    const data = await response.json();
    setTransactions(data);
  };

  // 2. Add new transaction
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!amount || !category) return;

    await fetch('http://localhost:5000/transactions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount, category })
    });

    setAmount('');
    setCategory('');
    fetchTransactions(); // Refresh list and chart
  };

  // 3. Prepare Data for the Pie Chart
  // We group the money by category to see where you spent the most
  const chartData = transactions.reduce((acc, curr) => {
    const found = acc.find(item => item.name === curr.category);
    if (found) {
      found.value += parseFloat(curr.amount);
    } else {
      acc.push({ name: curr.category, value: parseFloat(curr.amount) });
    }
    return acc;
  }, []);

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#FF0000'];

  return (
    <div style={{ textAlign: 'center', padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h1>💰 Finance Dashboard</h1>

      {/* Input Form */}
      <div style={{ marginBottom: '40px', padding: '20px', background: '#f0f2f5', borderRadius: '10px', display: 'inline-block' }}>
        <form onSubmit={handleSubmit}>
          <input
            type="number"
            placeholder="Amount ($)"
            value={amount}
            onChange={e => setAmount(e.target.value)}
            style={{ padding: '10px', marginRight: '10px' }}
          />
          <input
            type="text"
            placeholder="Category (e.g. Food, Rent)"
            value={category}
            onChange={e => setCategory(e.target.value)}
            style={{ padding: '10px', marginRight: '10px' }}
          />
          <button type="submit" style={{ padding: '10px 20px', background: '#28a745', color: 'white', border: 'none', cursor: 'pointer' }}>
            Add Transaction
          </button>
        </form>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '50px' }}>
        
        {/* The List */}
        <div>
          <h2>Recent History</h2>
          <ul style={{ listStyle: 'none', padding: 0, width: '300px', margin: '0 auto' }}>
            {transactions.map(t => (
              <li key={t.id} style={{ borderBottom: '1px solid #ddd', padding: '10px', display: 'flex', justifyContent: 'space-between' }}>
                <span>{t.category}</span>
                <span style={{ fontWeight: 'bold' }}>${t.amount}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* The Pie Chart */}
        <div>
          <h2>Spending Breakdown</h2>
          <PieChart width={400} height={400}>
            <Pie
              dataKey="value"
              isAnimationActive={true}
              data={chartData}
              cx="50%"
              cy="50%"
              outerRadius={100}
              fill="#8884d8"
              label
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </div>

      </div>
    </div>
  );
}

export default App;