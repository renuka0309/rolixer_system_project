import React, { useState, useEffect } from 'react';

function Projects() {
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({ title: '', description: '', start_date: '', end_date: '', user_id: '' });
  const [editId, setEditId] = useState(null);

  const fetchProjects = () => {
    fetch('/projects')
      .then(res => res.json())
      .then(data => setProjects(data))
      .catch(err => console.error('Error fetching projects:', err));
  };

  const fetchUsers = () => {
    fetch('/users')
      .then(res => res.json())
      .then(data => setUsers(data))
      .catch(err => console.error('Error fetching users:', err));
  };

  useEffect(() => {
    fetchProjects();
    fetchUsers();
  }, []);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = e => {
    e.preventDefault();
    const url = editId ? `/projects/${editId}` : '/projects';
    const method = editId ? 'PUT' : 'POST';

    fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    })
      .then(res => res.json())
      .then(data => {
        alert(data.message);
        setForm({ title: '', description: '', start_date: '', end_date: '', user_id: '' });
        setEditId(null);

        if (!editId && data.project) {
          setProjects(prev => [...prev, data.project]);
        } else {
          fetchProjects();
        }
      })
      .catch(err => console.error(err));
  };

  const handleEdit = project => {
    setForm({
      title: project.title,
      description: project.description,
      start_date: project.start_date.slice(0, 10),
      end_date: project.end_date.slice(0, 10),
      user_id: project.user_id
    });
    setEditId(project.id);
  };

  const handleDelete = id => {
    if (!window.confirm('Are you sure you want to delete this project?')) return;

    fetch(`/projects/${id}`, { method: 'DELETE' })
      .then(res => res.json())
      .then(data => {
        alert(data.message);
        setProjects(prev => prev.filter(p => p.id !== id));
      })
      .catch(err => console.error(err));
  };

  return (
    <div>
      <h2>Projects</h2>

      <form onSubmit={handleSubmit}>
        <input name="title" placeholder="Title" value={form.title} onChange={handleChange} />
        <input name="description" placeholder="Description" value={form.description} onChange={handleChange} />
        <input type="date" name="start_date" value={form.start_date} onChange={handleChange} />
        <input type="date" name="end_date" value={form.end_date} onChange={handleChange} />
        <select name="user_id" value={form.user_id} onChange={handleChange}>
          <option value="">Select User</option>
          {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
        </select>
        <button type="submit">{editId ? 'Update Project' : 'Add Project'}</button>
      </form>

      <table>
        <thead>
          <tr><th>ID</th><th>Title</th><th>Description</th><th>Start</th><th>End</th><th>User</th><th>Actions</th></tr>
        </thead>
        <tbody>
          {projects.map(p => (
            <tr key={p.id}>
              <td>{p.id}</td>
              <td>{p.title}</td>
              <td>{p.description}</td>
              <td>{p.start_date.slice(0, 10)}</td>
              <td>{p.end_date.slice(0, 10)}</td>
              <td>{users.find(u => u.id === p.user_id)?.name || p.user_id}</td>
              <td>
                <button onClick={() => handleEdit(p)}>Edit</button>
                <button onClick={() => handleDelete(p.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default Projects;
