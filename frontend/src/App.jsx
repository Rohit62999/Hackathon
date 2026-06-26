import React, { useState, useEffect } from 'react';
import axios from 'axios';

axios.defaults.withCredentials = true;
const API_URL = 'http://localhost:5000/api';

export default function App() {
    const [user, setUser] = useState(null);
    const [tasks, setTasks] = useState([]);
    
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [newTaskDesc, setNewTaskDesc] = useState('');
    const [newTaskClearance, setNewTaskClearance] = useState('LEVEL 1'); 
    const [error, setError] = useState('');

    useEffect(() => {
        axios.get(`${API_URL}/auth/me`)
            .then(res => setUser(res.data))
            .catch(() => setUser(null));
    }, []);

    useEffect(() => {
        if (user) fetchTasks();
    }, [user]);

    const fetchTasks = async () => {
        try {
            const res = await axios.get(`${API_URL}/nexus/tasks`);
            setTasks(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        try {
            const res = await axios.post(`${API_URL}/auth/login`, { username, password });
            setUser(res.data);
        } catch (err) {
            setError(err.response?.data?.message || 'Login Failed');
        }
    };

    const handleLogout = async () => {
        try {
            await axios.post(`${API_URL}/auth/logout`);
            setUser(null);
        } catch (err) {
            console.error(err);
        }
    };

    const handleCreateTask = async (e) => {
        e.preventDefault();
        try {
            await axios.post(`${API_URL}/nexus/tasks`, {
                description: newTaskDesc,
                clearanceRequired: newTaskClearance
            });
            setNewTaskDesc('');
            fetchTasks();
        } catch (err) {
            alert(err.response?.data?.message || 'Not allowed');
        }
    };

    const handleDeleteTask = async (id) => {
        try {
            await axios.delete(`${API_URL}/nexus/tasks/${id}`);
            fetchTasks();
        } catch (err) {
            alert(err.response?.data?.message || 'Blocked');
        }
    };

    if (!user) {
        return (
            <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-100 p-4">
                <form onSubmit={handleLogin} className="w-full max-w-md bg-slate-900 border border-slate-800 p-8 rounded-md shadow-lg">
                    <h2 className="text-xl font-bold font-mono tracking-widest text-cyan-400 mb-6 text-center">CHRONOSYNC LOGIN</h2>
                    
                    {error && (
                        <div className="bg-red-950/40 border border-red-500/50 text-red-400 p-3 rounded text-sm font-mono mb-4">
                            {error}
                        </div>
                    )}
                    
                    <div className="mb-4">
                        <label className="block text-xs uppercase font-mono text-slate-400 mb-2">Username</label>
                        <input 
                            type="text" 
                            value={username} 
                            onChange={e => setUsername(e.target.value)} 
                            className="w-full bg-slate-950 border border-slate-700 p-2.5 rounded text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
                            required 
                        />
                    </div>
                    
                    <div className="mb-6">
                        <label className="block text-xs uppercase font-mono text-slate-400 mb-2">Password</label>
                        <input 
                            type="password" 
                            value={password} 
                            onChange={e => setPassword(e.target.value)} 
                            className="w-full bg-slate-950 border border-slate-700 p-2.5 rounded text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
                            required 
                        />
                    </div>
                    
                    <button type="submit" className="w-full bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold py-2.5 px-4 rounded font-mono transition duration-200">
                        LOG IN
                    </button>
                </form>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">
            <header className="flex justify-between items-center border-b border-slate-800 p-6 bg-slate-900/50">
                <div>
                    <h1 className="text-lg font-bold font-mono text-cyan-400">CHRONOSYNC TASK BOARD</h1>
                    <p className="text-xs text-slate-400 mt-0.5 font-mono">
                        LOGGED IN AS: <span className="text-slate-200 font-bold">{user.username.toUpperCase()}</span> | YOUR RANK: <span className="text-amber-400 font-bold">{user.clearance}</span>
                    </p>
                </div>
                <button onClick={handleLogout} className="bg-slate-800 hover:bg-red-950/40 border border-slate-700 hover:border-red-500/50 text-xs font-mono px-4 py-2 rounded text-slate-300 transition duration-150">
                    LOG OUT
                </button>
            </header>

            <main className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="bg-slate-900 border border-slate-800 p-5 rounded-md h-fit">
                    <h3 className="text-sm font-bold font-mono text-cyan-400 mb-4 uppercase tracking-wider">Add New Task</h3>
                    <form onSubmit={handleCreateTask} className="space-y-4">
                        <div>
                            <label className="block text-xs font-mono text-slate-400 mb-1">What needs to be done?</label>
                            <input 
                                type="text" 
                                placeholder="Type task details here..." 
                                value={newTaskDesc} 
                                onChange={e => setNewTaskDesc(e.target.value)} 
                                className="w-full bg-slate-950 border border-slate-700 p-2 rounded text-sm text-slate-200 focus:outline-none focus:border-cyan-500"
                                required 
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-mono text-slate-400 mb-1">Minimum Rank Needed</label>
                            <select 
                                value={newTaskClearance} 
                                onChange={e => setNewTaskClearance(e.target.value)}
                                className="w-full bg-slate-950 border border-slate-700 p-2 rounded text-sm text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
                            >
                                <option value="LEVEL 1">LEVEL 1 </option>
                                <option value="LEVEL 2">LEVEL 2 </option>
                                <option value="LEVEL 3">LEVEL 3 </option>
                            </select>
                        </div>
                        <button type="submit" className="w-full bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold py-2 px-4 rounded font-mono text-xs uppercase tracking-wider transition duration-150">
                            Save Task
                        </button>
                    </form>
                </div>

                <div className="lg:col-span-2">
                    <h3 className="text-sm font-bold font-mono text-cyan-400 mb-4 uppercase tracking-wider">Active Tasks</h3>
                    
                    {tasks.length === 0 ? (
                        <div className="bg-slate-900 border border-dashed border-slate-800 p-8 rounded-md text-center text-sm font-mono text-slate-500">
                            No tasks left on the list!
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {tasks.map(task => {
                                const canDelete = user.clearance === 'LEVEL 3' || 
                                    (user.clearance === 'LEVEL 2' && task.clearanceRequired !== 'LEVEL 3') || 
                                    (user.clearance === 'LEVEL 1' && task.clearanceRequired === 'LEVEL 1');

                                return (
                                    <div key={task.id} className="bg-slate-900 border border-slate-800 p-4 rounded-md flex flex-col justify-between space-y-4">
                                        <div>
                                            <div className="flex justify-between items-center mb-2">
                                                <span className="text-[10px] bg-slate-950 text-amber-400 font-mono px-2 py-0.5 rounded border border-slate-800 font-bold uppercase">
                                                    Needs: {task.clearanceRequired}
                                                </span>
                                                <span className="text-xs font-mono text-green-400 animate-pulse">ALIVE</span>
                                            </div>
                                            <p className="text-sm text-slate-300 leading-relaxed">{task.description}</p>
                                        </div>
                                        
                                        <div className="pt-2 border-t border-slate-800/60 flex justify-between items-center">
                                            <span className="text-[10px] font-mono text-slate-500">ID: {task.id}</span>
                                            
                                            {canDelete ? (
                                                <button 
                                                    onClick={() => handleDeleteTask(task.id)} 
                                                    className="text-xs text-red-400 hover:text-red-300 bg-red-950/20 hover:bg-red-950/50 border border-red-900/30 px-2.5 py-1 rounded transition duration-150 font-mono"
                                                >
                                                    Delete Forever
                                                </button>
                                            ) : (
                                                <span className="text-xs text-slate-600 font-mono bg-slate-950 border border-slate-800/80 px-2.5 py-1 rounded select-none cursor-not-allowed">
                                                    Locked 🔒
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}