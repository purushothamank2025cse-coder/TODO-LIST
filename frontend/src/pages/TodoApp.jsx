import React, { useEffect, useState } from 'react';
import api from '../api';

export default function TodoApp({ user, onLogout }) {
  const [todos, setTodos] = useState([]);
  const [text, setText] = useState('');
  const [editId, setEditId] = useState(null);
  const [search, setSearch] = useState('');
  const [dark, setDark] = useState(() => localStorage.getItem('dark') === '1');

  useEffect(() => {
    document.body.className = dark ? 'dark' : '';
    localStorage.setItem('dark', dark ? '1' : '0');
  }, [dark]);

  useEffect(() => {
    fetchTodos();
  }, []);

  async function fetchTodos() {
    try {
      const res = await api.get('/todos');
      setTodos(res.data);
    } catch (err) {
      console.error(err);
    }
  }

  async function addTodo() {
    if (!text.trim()) return;
    try {
      const res = await api.post('/todos', { text });
      setTodos(prev => [res.data, ...prev]);
      setText('');
    } catch (err) {
      console.error(err);
    }
  }

  async function saveEdit() {
    try {
      const res = await api.put(`/todos/${editId}`, { text });
      setTodos(prev => prev.map(t => t._id === editId ? res.data : t));
      setEditId(null);
      setText('');
    } catch (err) { console.error(err); }
  }

  async function del(id) {
    try {
      await api.delete(`/todos/${id}`);
      setTodos(prev => prev.filter(t => t._id !== id));
    } catch (err) { console.error(err); }
  }

  async function toggleComplete(todo) {
    try {
      const res = await api.put(`/todos/${todo._id}`, { completed: !todo.completed });
      setTodos(prev => prev.map(t => t._id === todo._id ? res.data : t));
    } catch (err) { console.error(err); }
  }

  function startEdit(todo) {
    setEditId(todo._id);
    setText(todo.text);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const filtered = todos.filter(t => t.text.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="container">
      <header className="topbar">
        <div>
          <strong>Welcome,</strong> {user.name}
        </div>
        <div className="top-actions">
          <button onClick={() => setDark(d => !d)} className="btn small">{dark ? 'Light' : 'Dark'}</button>
          <button onClick={onLogout} className="btn small danger">Logout</button>
        </div>
      </header>

      <div className="card">
        <div className="add-row">
          <input value={text} onChange={e=>setText(e.target.value)} placeholder="Enter task..." />
          {editId ? (
            <button onClick={saveEdit} className="btn">Save</button>
            ) : (
            <button onClick={addTodo} className="btn">Add</button>
          )}
        </div>

        <div className="search-row">
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search todos..." />
        </div>

        <ul className="todo-list">
          {filtered.map(todo => (
            <li key={todo._id} className={`todo-item ${todo.completed ? 'completed' : ''}`}>
              <label>
                <input type="checkbox" checked={todo.completed} onChange={() => toggleComplete(todo)} />
                <span className="todo-text">{todo.text}</span>
              </label>

              <div className="item-actions">
                <button onClick={() => startEdit(todo)} className="btn small">Edit</button>
                <button onClick={() => del(todo._id)} className="btn small danger">Delete</button>
              </div>
            </li>
          ))}
        </ul>
      </div>

    </div>
  );
}
