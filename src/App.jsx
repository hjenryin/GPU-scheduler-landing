import React, { useState, useEffect, useRef } from 'react';
import { Terminal, Server, Zap, Check, X, Copy, Cpu, ArrowRight, Grid, List, Activity, Monitor } from 'lucide-react';

// --- Components ---

const Button = ({ children, primary, onClick }) => (
    <button 
        onClick={onClick}
        className={`px-6 py-2 rounded-lg font-medium transition-all duration-200 flex items-center gap-2
        ${primary 
            ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-900/50' 
            : 'bg-gray-800 hover:bg-gray-700 text-gray-200 border border-gray-700'}`}
    >
        {children}
    </button>
);

const CodeBlock = ({ code, label }) => {
    const [copied, setCopied] = useState(false);
    
    const copyToClipboard = () => {
        navigator.clipboard.writeText(code);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="rounded-xl overflow-hidden border border-gray-800 bg-[#0d1117] my-4 shadow-2xl">
            {label && (
                <div className="bg-gray-900/50 px-4 py-2 border-b border-gray-800 flex justify-between items-center">
                    <span className="text-xs text-gray-400 font-mono">{label}</span>
                    <div className="flex gap-1.5">
                        <div className="w-2.5 h-2.5 rounded-full bg-red-500/20"></div>
                        <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/20"></div>
                        <div className="w-2.5 h-2.5 rounded-full bg-green-500/20"></div>
                    </div>
                </div>
            )}
            <div className="p-4 relative group">
                <button 
                    onClick={copyToClipboard}
                    className="absolute right-4 top-4 p-2 rounded bg-gray-800/50 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity hover:text-white"
                >
                    {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                </button>
                <pre className="font-mono text-sm text-gray-300 overflow-x-auto">
                    <code>{code}</code>
                </pre>
            </div>
        </div>
    );
};

const FeatureCard = ({ icon: Icon, title, desc }) => (
    <div className="glass p-6 rounded-xl hover:border-blue-500/30 transition-colors group">
        <div className="w-12 h-12 rounded-lg bg-blue-500/10 flex items-center justify-center mb-4 group-hover:bg-blue-500/20 transition-colors">
            <Icon className="w-6 h-6 text-blue-400" />
        </div>
        <h3 className="text-xl font-semibold mb-2 text-gray-100">{title}</h3>
        <p className="text-gray-400 leading-relaxed">{desc}</p>
    </div>
);

const RemoteRunDemo = () => {
    const containerRef = useRef(null);
    const [progress, setProgress] = useState(0);

    // Command to type
    const command = "scheduler submit python train.py";

    useEffect(() => {
        const handleScroll = () => {
            if (!containerRef.current) return;
            
            const rect = containerRef.current.getBoundingClientRect();
            const windowHeight = window.innerHeight;
            
            // Calculate progress: how much of the container has been scrolled past
            // We want the animation to start when the container hits the top
            // and end when the bottom hits the bottom.
            
            const totalScroll = rect.height - windowHeight;
            // We start calculating progress when the top of the container is at the top of the viewport
            // However, since it's sticky, we might want to start earlier or adjust.
            // Let's keep it simple: progress 0 is when container top hits viewport top.
            const currentScroll = -rect.top;
            
            let p = currentScroll / totalScroll;
            
            // Clamp progress between 0 and 1
            p = Math.max(0, Math.min(1, p));
            setProgress(p);
        };
        
        window.addEventListener('scroll', handleScroll);
        // Call once to set initial state
        handleScroll();
        
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Derived state based on progress
    
    // Phase 1: Typing command (0 - 0.4)
    const typeProgress = Math.min(1, Math.max(0, progress / 0.4));
    const charIndex = Math.floor(command.length * typeProgress);
    const localText = command.slice(0, charIndex);
    
    // Phase 2: Show success (0.4 - 0.5)
    const showLocalSuccess = progress > 0.4;
    
    // Phase 3: Remote logs (0.5 - 1.0)
    const remoteProgress = Math.max(0, (progress - 0.5) / 0.5); // 0 to 1
    
    const remoteSteps = [
        { text: "[scheduler] New job assigned: job_8f92a", color: "text-blue-400" },
        { text: "[scheduler] GPU-0 allocated (24GB VRAM)", color: "text-gray-400" },
        { text: "Starting training script...", color: "text-white" },
        { text: "Epoch 1/10 - Loss: 2.452", color: "text-gray-300" },
        { text: "Epoch 2/10 - Loss: 1.892", color: "text-gray-300" },
        { text: "Epoch 3/10 - Loss: 1.204", color: "text-gray-300" },
        { text: "Epoch 4/10 - Loss: 0.854", color: "text-gray-300" },
        { text: "Epoch 5/10 - Loss: 0.612", color: "text-gray-300" },
        { text: "Epoch 6/10 - Loss: 0.432", color: "text-gray-300" },
    ];
    
    // Calculate how many lines to show
    const remoteLinesToShow = Math.floor(remoteSteps.length * remoteProgress);
    const visibleRemoteLines = remoteSteps.slice(0, remoteLinesToShow);

    // Opacity/Transform for Remote Terminal
    // Fade in between 0.4 and 0.5
    const remoteOpacity = Math.min(1, Math.max(0, (progress - 0.4) / 0.1));
    const remoteTranslateY = (1 - remoteOpacity) * 50; // Slide up effect

    return (
        <div ref={containerRef} className="h-[300vh] relative">
            <div className="sticky top-0 h-screen flex flex-col justify-center overflow-hidden">
                <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto w-full transition-all duration-500">
                    {/* Local Terminal */}
                    <div className="glass rounded-xl overflow-hidden border border-gray-800 bg-[#0d1117] shadow-2xl relative h-64 flex flex-col">
                        <div className="bg-gray-900/50 px-4 py-2 border-b border-gray-800 flex justify-between items-center shrink-0">
                            <span className="text-xs text-gray-400 font-mono">local-machine ~</span>
                            <div className="flex gap-1.5">
                                <div className="w-2.5 h-2.5 rounded-full bg-red-500/20"></div>
                                <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/20"></div>
                                <div className="w-2.5 h-2.5 rounded-full bg-green-500/20"></div>
                            </div>
                        </div>
                        <div className="p-6 font-mono text-sm overflow-y-auto flex-1">
                            <div className="text-gray-400 mb-2">$ # Submit a job to the cluster</div>
                            <div className="flex flex-wrap">
                                <span className="text-green-400 mr-2 shrink-0">$</span>
                                <span className="text-gray-200">{localText}</span>
                                {progress < 0.45 && (
                                    <span className="w-2 h-5 bg-gray-500 animate-pulse ml-1 inline-block align-middle"></span>
                                )}
                            </div>
                            {showLocalSuccess && (
                                <div className="animate-fade-in">
                                    <div className="text-blue-400 mt-2">✓ Job submitted (ID: job_8f92a)</div>
                                    <div className="text-gray-500">→ Dispatched to worker-01</div>
                                </div>
                            )}
                        </div>
                        <div className="absolute top-1/2 -right-4 hidden md:block z-10">
                            <div 
                                className="p-2 rounded-full bg-blue-600 shadow-lg shadow-blue-900/50 transition-all duration-500"
                                style={{ 
                                    opacity: showLocalSuccess ? 1 : 0,
                                    transform: `scale(${showLocalSuccess ? 1 : 0.5})` 
                                }}
                            >
                                <ArrowRight className="w-5 h-5 text-white" />
                            </div>
                        </div>
                    </div>

                    {/* Remote Terminal */}
                    <div 
                        className="glass rounded-xl overflow-hidden border border-gray-800 bg-[#0d1117] shadow-2xl h-64 flex flex-col transition-all duration-500"
                        style={{ 
                            opacity: remoteOpacity, 
                            transform: `translateY(${remoteTranslateY}px)` 
                        }}
                    >
                        <div className="bg-gray-900/50 px-4 py-2 border-b border-gray-800 flex justify-between items-center shrink-0">
                            <span className="text-xs text-blue-400 font-mono">worker-01 (Remote)</span>
                            <div className="flex gap-1.5">
                                <div className="w-2.5 h-2.5 rounded-full bg-red-500/20"></div>
                                <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/20"></div>
                                <div className="w-2.5 h-2.5 rounded-full bg-green-500/20"></div>
                            </div>
                        </div>
                        <div className="p-6 font-mono text-sm overflow-y-auto flex-1">
                            {progress < 0.5 ? (
                                <div className="text-gray-500 italic">$ waiting for jobs...</div>
                            ) : (
                                visibleRemoteLines.map((step, i) => (
                                    <div key={i} className={`mb-1 ${step.color} animate-fade-in`}>{step.text}</div>
                                ))
                            )}
                            {progress >= 0.5 && (
                                <div className="w-2 h-5 bg-gray-500 animate-pulse inline-block align-middle mt-1"></div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const TuiPreview = () => {
    const [activeTab, setActiveTab] = useState('cluster');

    const TabButton = ({ id, icon: Icon, label }) => (
        <button
            onClick={() => setActiveTab(id)}
            className={`flex items-center gap-2 px-4 py-2 text-sm font-medium border-r border-gray-700 transition-colors
            ${activeTab === id 
                ? 'bg-blue-600 text-white' 
                : 'bg-gray-800 text-gray-400 hover:text-gray-200 hover:bg-gray-700'}`}
        >
            <Icon className="w-4 h-4" />
            {label}
        </button>
    );

    return (
        <div className="rounded-xl overflow-hidden border border-gray-800 bg-[#0d1117] shadow-2xl max-w-5xl mx-auto my-12">
            {/* Window Header */}
            <div className="bg-gray-900 px-4 py-2 border-b border-gray-800 flex justify-between items-center">
                <span className="text-xs text-gray-400 font-mono">henry@cluster-head: ~ (scheduler tui)</span>
                <div className="flex gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-red-500/50"></div>
                    <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/50"></div>
                    <div className="w-2.5 h-2.5 rounded-full bg-green-500/50"></div>
                </div>
            </div>

            {/* TUI Layout */}
            <div className="p-1 bg-[#1e1e1e] font-mono text-sm min-h-[500px] flex flex-col">
                {/* TUI Header */}
                <div className="bg-blue-600 text-white p-1 text-center font-bold mb-2">
                    GPU Scheduler TUI - v0.1.0
                </div>

                {/* Content Area */}
                <div className="flex-1 p-2">
                    {activeTab === 'cluster' && (
                        <div className="space-y-4">
                            {/* Cluster Summary */}
                            <div className="border border-blue-500/50 p-2 bg-[#252526]">
                                <div className="text-gray-300">
                                    Nodes: <span className="text-green-400">4 active</span> | 
                                    GPUs: <span className="text-white">32 total</span>, <span className="text-green-400">24 free</span>, <span className="text-yellow-400">8 in use</span>, <span className="text-blue-400">0 frozen</span>
                                    <br/>
                                    Jobs: <span className="text-yellow-400">2 pending</span>, <span className="text-green-400">4 running</span>, <span className="text-blue-400">152 completed</span>, <span className="text-red-400">3 failed</span>
                                </div>
                            </div>

                            {/* Node Status Table */}
                            <div>
                                <div className="bg-blue-600 text-white px-2 py-0.5 font-bold mb-1 inline-block">NODE STATUS</div>
                                <table className="w-full text-left text-gray-300">
                                    <thead>
                                        <tr className="border-b border-gray-700 text-gray-500">
                                            <th className="py-1">Node</th>
                                            <th className="py-1">Status</th>
                                            <th className="py-1">GPUs</th>
                                            <th className="py-1">Free</th>
                                            <th className="py-1">Running</th>
                                            <th className="py-1">Last Heartbeat</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {[
                                            { name: "node-01", status: "Healthy", gpus: 8, free: 4, jobs: "2 jobs", time: "2s ago" },
                                            { name: "node-02", status: "Healthy", gpus: 8, free: 8, jobs: "0 jobs", time: "1s ago" },
                                            { name: "node-03", status: "Healthy", gpus: 8, free: 4, jobs: "2 jobs", time: "3s ago" },
                                            { name: "node-04", status: "Healthy", gpus: 8, free: 8, jobs: "0 jobs", time: "1s ago" },
                                        ].map((node, i) => (
                                            <tr key={i} className={i % 2 === 0 ? "bg-[#2d2d2d]" : ""}>
                                                <td className="py-0.5 text-blue-300">{node.name}</td>
                                                <td className="py-0.5 text-green-400">{node.status}</td>
                                                <td className="py-0.5">{node.gpus}</td>
                                                <td className="py-0.5">{node.free}</td>
                                                <td className="py-0.5">{node.jobs}</td>
                                                <td className="py-0.5 text-gray-500">{node.time}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* GPU Utilization */}
                            <div>
                                <div className="bg-blue-600 text-white px-2 py-0.5 font-bold mb-1 inline-block">GPU UTILIZATION</div>
                                <div className="text-gray-300 text-xs">
                                    <div className="mb-1">node-01: GPU0 98%, GPU1 100%, GPU2 45%, GPU3 12%, GPU4-7 free</div>
                                    <div className="mb-1">node-02: GPU0-7 free</div>
                                    <div className="mb-1">node-03: GPU0 100%, GPU1 100%, GPU2 100%, GPU3 99%, GPU4-7 free</div>
                                    <div className="mb-1">node-04: GPU0-7 free</div>
                                </div>
                            </div>

                            {/* Active Jobs Table */}
                            <div>
                                <div className="bg-blue-600 text-white px-2 py-0.5 font-bold mb-1 inline-block">ACTIVE JOBS</div>
                                <table className="w-full text-left text-gray-300">
                                    <thead>
                                        <tr className="border-b border-gray-700 text-gray-500">
                                            <th className="py-1">Job ID</th>
                                            <th className="py-1">Name</th>
                                            <th className="py-1">Status</th>
                                            <th className="py-1">Node</th>
                                            <th className="py-1">GPUs</th>
                                            <th className="py-1">Runtime</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {[
                                            { id: "job_a1b2", name: "train_bert", status: "Running", node: "node-01", gpus: "4", time: "2h 15m" },
                                            { id: "job_c3d4", name: "eval_gpt2", status: "Running", node: "node-03", gpus: "4", time: "45m" },
                                            { id: "job_e5f6", name: "process_data", status: "Pending", node: "-", gpus: "8", time: "-" },
                                            { id: "job_g7h8", name: "debug_run", status: "Pending", node: "-", gpus: "1", time: "-" },
                                        ].map((job, i) => (
                                            <tr key={i} className={i % 2 === 0 ? "bg-[#2d2d2d]" : ""}>
                                                <td className="py-0.5 text-yellow-300">{job.id}</td>
                                                <td className="py-0.5">{job.name}</td>
                                                <td className={`py-0.5 ${job.status === 'Running' ? 'text-green-400' : 'text-yellow-400'}`}>{job.status}</td>
                                                <td className="py-0.5">{job.node}</td>
                                                <td className="py-0.5">{job.gpus}</td>
                                                <td className="py-0.5">{job.time}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                    
                    {activeTab === 'nodes' && (
                        <div className="grid grid-cols-12 gap-4 h-full">
                            {/* Nodes List */}
                            <div className="col-span-4 border-r border-gray-800 pr-2">
                                <div className="bg-blue-600 text-white px-2 py-0.5 font-bold mb-1">NODES</div>
                                <table className="w-full text-left text-gray-300">
                                    <thead>
                                        <tr className="border-b border-gray-700 text-gray-500">
                                            <th className="py-1">Node</th>
                                            <th className="py-1">Status</th>
                                            <th className="py-1">GPUs</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {[
                                            { name: "node-01", status: "Healthy", gpus: "8 GPUs" },
                                            { name: "node-02", status: "Healthy", gpus: "8 GPUs" },
                                            { name: "node-03", status: "Healthy", gpus: "8 GPUs" },
                                            { name: "node-04", status: "Healthy", gpus: "8 GPUs" },
                                        ].map((node, i) => (
                                            <tr key={i} className={`cursor-pointer ${i === 0 ? "bg-blue-900/30" : "hover:bg-[#2d2d2d]"}`}>
                                                <td className="py-0.5 text-blue-300">{node.name}</td>
                                                <td className="py-0.5 text-green-400">{node.status}</td>
                                                <td className="py-0.5">{node.gpus}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Node Details */}
                            <div className="col-span-8">
                                <div className="mb-4">
                                    <div className="bg-gray-800 px-2 py-1 font-bold mb-2 text-blue-300">Node: node-01</div>
                                    <div className="text-gray-400 mb-4">
                                        Status: <span className="text-green-400">Healthy</span><br/>
                                        Address: 192.168.1.101<br/>
                                        GPUs: 8 total, 4 free, 4 in use
                                    </div>

                                    <div className="bg-blue-600 text-white px-2 py-0.5 font-bold mb-1 inline-block">GPUs</div>
                                    <table className="w-full text-left text-gray-300 mb-4">
                                        <thead>
                                            <tr className="border-b border-gray-700 text-gray-500">
                                                <th className="py-1">GPU</th>
                                                <th className="py-1">Util</th>
                                                <th className="py-1">Memory</th>
                                                <th className="py-1">Status</th>
                                                <th className="py-1">Job</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {[
                                                { id: "0", util: "98%", mem: "22G/24G", status: "In Use", job: "job_a1b2" },
                                                { id: "1", util: "100%", mem: "23G/24G", status: "In Use", job: "job_a1b2" },
                                                { id: "2", util: "45%", mem: "12G/24G", status: "In Use", job: "job_a1b2" },
                                                { id: "3", util: "12%", mem: "4G/24G", status: "In Use", job: "job_a1b2" },
                                                { id: "4", util: "0%", mem: "0G/24G", status: "Free", job: "-" },
                                                { id: "5", util: "0%", mem: "0G/24G", status: "Free", job: "-" },
                                            ].map((gpu, i) => (
                                                <tr key={i} className={i % 2 === 0 ? "bg-[#2d2d2d]" : ""}>
                                                    <td className="py-0.5">GPU {gpu.id}</td>
                                                    <td className="py-0.5 text-green-400">
                                                        <span className="inline-block w-12 bg-gray-700 h-2 rounded-sm overflow-hidden mr-2 align-middle">
                                                            <span className="block h-full bg-green-500" style={{width: gpu.util}}></span>
                                                        </span>
                                                        {gpu.util}
                                                    </td>
                                                    <td className="py-0.5">{gpu.mem}</td>
                                                    <td className={`py-0.5 ${gpu.status === 'Free' ? 'text-green-400' : 'text-yellow-400'}`}>{gpu.status}</td>
                                                    <td className="py-0.5">{gpu.job}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>

                                    <div className="bg-blue-600 text-white px-2 py-0.5 font-bold mb-1 inline-block">Running Jobs</div>
                                    <div className="text-gray-300 pl-2">
                                        • job_a1b2: train_bert (GPUs: 0,1,2,3)
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'jobs' && (
                         <div className="space-y-4">
                            <div className="bg-blue-600 text-white px-2 py-0.5 font-bold mb-1 inline-block">JOB LIST</div>
                            <div className="text-gray-500 text-xs mb-2">Filter: [All] Pending Running Completed Failed</div>
                             <table className="w-full text-left text-gray-300">
                                <thead>
                                    <tr className="border-b border-gray-700 text-gray-500">
                                        <th className="py-1">Job ID</th>
                                        <th className="py-1">Name</th>
                                        <th className="py-1">Status</th>
                                        <th className="py-1">Node</th>
                                        <th className="py-1">Exit</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {[
                                        { id: "job_a1b2", name: "train_bert", status: "Running", node: "node-01", exit: "-" },
                                        { id: "job_c3d4", name: "eval_gpt2", status: "Running", node: "node-03", exit: "-" },
                                        { id: "job_x9y8", name: "test_run_1", status: "Completed", node: "node-02", exit: "0" },
                                        { id: "job_z1w2", name: "test_run_2", status: "Completed", node: "node-02", exit: "0" },
                                        { id: "job_q3r4", name: "failed_exp", status: "Failed", node: "node-04", exit: "1" },
                                        { id: "job_e5f6", name: "process_data", status: "Pending", node: "-", exit: "-" },
                                    ].map((job, i) => (
                                        <tr key={i} className={i % 2 === 0 ? "bg-[#2d2d2d]" : ""}>
                                            <td className="py-0.5 text-yellow-300">{job.id}</td>
                                            <td className="py-0.5">{job.name}</td>
                                            <td className={`py-0.5 ${
                                                job.status === 'Running' ? 'text-green-400' : 
                                                job.status === 'Completed' ? 'text-blue-400' :
                                                job.status === 'Failed' ? 'text-red-400' : 'text-yellow-400'
                                            }`}>{job.status}</td>
                                            <td className="py-0.5">{job.node}</td>
                                            <td className="py-0.5">{job.exit}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                         </div>
                    )}

                    {activeTab === 'gpus' && (
                        <div className="space-y-4">
                            <div className="bg-blue-600 text-white px-2 py-0.5 font-bold mb-1 inline-block">GPU OVERVIEW</div>
                            <div className="border border-blue-500/50 p-2 bg-[#252526] mb-4">
                                <div className="text-gray-300">
                                    Total GPUs: <span className="text-white">32</span> | 
                                    Free: <span className="text-green-400">24</span> | 
                                    In Use: <span className="text-yellow-400">8</span> | 
                                    Avg Util: <span className="text-blue-400">24.5%</span>
                                    <br/>
                                    Memory: 245G / 768G (31.9%)
                                </div>
                            </div>

                            <div className="bg-blue-600 text-white px-2 py-0.5 font-bold mb-1 inline-block">ALL GPUs</div>
                            <div className="h-64 overflow-y-auto pr-2">
                                <table className="w-full text-left text-gray-300">
                                    <thead className="sticky top-0 bg-[#1e1e1e]">
                                        <tr className="border-b border-gray-700 text-gray-500">
                                            <th className="py-1">Node</th>
                                            <th className="py-1">GPU</th>
                                            <th className="py-1">Utilization</th>
                                            <th className="py-1">Memory</th>
                                            <th className="py-1">Temp</th>
                                            <th className="py-1">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {[
                                            // Node 1
                                            { node: "node-01", id: "GPU 0", util: "98%", mem: "22G/24G", temp: "72°C", status: "In Use" },
                                            { node: "node-01", id: "GPU 1", util: "100%", mem: "23G/24G", temp: "75°C", status: "In Use" },
                                            { node: "node-01", id: "GPU 2", util: "45%", mem: "12G/24G", temp: "65°C", status: "In Use" },
                                            { node: "node-01", id: "GPU 3", util: "12%", mem: "4G/24G", temp: "55°C", status: "In Use" },
                                            { node: "node-01", id: "GPU 4", util: "0%", mem: "0G/24G", temp: "35°C", status: "Free" },
                                            // Node 3
                                            { node: "node-03", id: "GPU 0", util: "100%", mem: "23G/24G", temp: "78°C", status: "In Use" },
                                            { node: "node-03", id: "GPU 1", util: "100%", mem: "23G/24G", temp: "76°C", status: "In Use" },
                                            { node: "node-03", id: "GPU 2", util: "100%", mem: "23G/24G", temp: "77°C", status: "In Use" },
                                            { node: "node-03", id: "GPU 3", util: "99%", mem: "22G/24G", temp: "75°C", status: "In Use" },
                                        ].map((gpu, i) => (
                                            <tr key={i} className={i % 2 === 0 ? "bg-[#2d2d2d]" : ""}>
                                                <td className="py-0.5 text-blue-300">{gpu.node}</td>
                                                <td className="py-0.5">{gpu.id}</td>
                                                <td className="py-0.5 text-green-400">
                                                    <span className="inline-block w-12 bg-gray-700 h-2 rounded-sm overflow-hidden mr-2 align-middle">
                                                        <span className="block h-full bg-green-500" style={{width: gpu.util}}></span>
                                                    </span>
                                                    {gpu.util}
                                                </td>
                                                <td className="py-0.5">{gpu.mem}</td>
                                                <td className="py-0.5">{gpu.temp}</td>
                                                <td className={`py-0.5 ${gpu.status === 'Free' ? 'text-green-400' : 'text-yellow-400'}`}>{gpu.status}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {activeTab === 'status' && (
                        <div className="space-y-4">
                            <div className="bg-blue-600 text-white px-2 py-0.5 font-bold mb-1 inline-block">STATUS SUMMARY</div>
                            <div className="border border-blue-500/50 p-2 bg-[#252526] mb-4">
                                <div className="text-gray-300">
                                    Head: <span className="text-yellow-400">1 warnings</span>, <span className="text-red-400">0 errors</span><br/>
                                    Worker: <span className="text-green-400">Running locally (no logs yet)</span>
                                </div>
                            </div>

                            <div className="bg-blue-600 text-white px-2 py-0.5 font-bold mb-1 inline-block">HEAD NODE LOGS</div>
                            <table className="w-full text-left text-gray-300">
                                <thead>
                                    <tr className="border-b border-gray-700 text-gray-500">
                                        <th className="py-1">Level</th>
                                        <th className="py-1">Time</th>
                                        <th className="py-1">Logger</th>
                                        <th className="py-1">Message</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {[
                                        { level: "INFO", time: "14:22:10", logger: "scheduler.core", msg: "Job job_a1b2 assigned to node-01" },
                                        { level: "INFO", time: "14:22:05", logger: "scheduler.api", msg: "Received submit request for job_a1b2" },
                                        { level: "WARNING", time: "14:15:33", logger: "scheduler.core", msg: "node-02 missed heartbeat (1/3)" },
                                        { level: "INFO", time: "14:10:00", logger: "scheduler.core", msg: "Cluster status update: 4 active nodes" },
                                    ].map((log, i) => (
                                        <tr key={i} className={i % 2 === 0 ? "bg-[#2d2d2d]" : ""}>
                                            <td className={`py-0.5 font-bold ${log.level === 'WARNING' ? 'text-yellow-400' : 'text-blue-400'}`}>{log.level}</td>
                                            <td className="py-0.5 text-gray-500">{log.time}</td>
                                            <td className="py-0.5 text-gray-400">{log.logger}</td>
                                            <td className="py-0.5">{log.msg}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {/* TUI Footer */}
                <div className="bg-gray-800 p-1 flex gap-2 text-xs">
                    <TabButton id="cluster" icon={Grid} label="Cluster (c)" />
                    <TabButton id="nodes" icon={Server} label="Nodes (n)" />
                    <TabButton id="jobs" icon={List} label="Jobs (j)" />
                    <TabButton id="gpus" icon={Activity} label="GPUs (g)" />
                    <TabButton id="status" icon={Monitor} label="Status (s)" />
                    <div className="flex-1"></div>
                    <div className="px-2 py-2 text-gray-400">Press 'q' to quit</div>
                </div>
            </div>
        </div>
    );
};

// --- Main App ---

const App = () => {
    return (
        <div className="min-h-screen">
            {/* Navbar */}
            <nav className="border-b border-gray-800 bg-[#0d1117]/80 backdrop-blur-md sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Cpu className="w-6 h-6 text-blue-500" />
                        <span className="font-bold text-lg tracking-tight">GPU-Scheduler</span>
                    </div>
                    <div className="flex gap-6 text-sm font-medium text-gray-400">
                        <a href="#features" className="hover:text-white transition-colors">Features</a>
                        <a href="#comparison" className="hover:text-white transition-colors">Comparison</a>
                        <a href="https://github.com/henry/gpu-scheduler" className="hover:text-white transition-colors">GitHub</a>
                    </div>
                </div>
            </nav>

            {/* Hero */}
            <header className="pt-24 pb-20 px-6">
                <div className="max-w-4xl mx-auto text-center">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 text-xs font-medium border border-blue-500/20 mb-8">
                        <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
                        v0.1.0 Now Available
                    </div>
                    <h1 className="text-5xl md:text-7xl font-bold mb-8 tracking-tight">
                        Orchestrate GPUs, <br/>
                        <span className="gradient-text">Not Config Files.</span>
                    </h1>
                    <p className="text-xl text-gray-400 mb-10 max-w-2xl mx-auto leading-relaxed">
                        A lightweight, Python-native distributed scheduler. 
                        Designed for research labs and small teams who hate Slurm but love efficiency.
                    </p>
                    <div className="flex flex-col sm:flex-row justify-center gap-4">
                        <Button primary onClick={() => document.getElementById('quickstart').scrollIntoView({behavior: 'smooth'})}>
                            Get Started
                        </Button>
                        <Button onClick={() => window.open('https://github.com/henry/gpu-scheduler', '_blank')}>
                            View on GitHub
                        </Button>
                    </div>
                    
                    <div className="mt-16 glass rounded-xl p-2 max-w-3xl mx-auto transform hover:scale-[1.01] transition-transform duration-500 shadow-2xl shadow-blue-900/20">
                        <div className="bg-[#0d1117] rounded-lg overflow-hidden">
                            <div className="flex items-center gap-2 px-4 py-2 bg-gray-900 border-b border-gray-800">
                                <div className="flex gap-1.5">
                                    <div className="w-3 h-3 rounded-full bg-red-500/50"></div>
                                    <div className="w-3 h-3 rounded-full bg-yellow-500/50"></div>
                                    <div className="w-3 h-3 rounded-full bg-green-500/50"></div>
                                </div>
                                <span className="text-xs text-gray-500 ml-2 font-mono">henry@lab-server:~/projects/llm-train</span>
                            </div>
                            <div className="p-6 font-mono text-sm text-left">
                                <div className="text-gray-400">$ pip install gpu-scheduler</div>
                                <div className="text-gray-400">$ scheduler start --head</div>
                                <div className="text-green-400 my-2">✓ Scheduler started on port 8266</div>
                                <div className="text-gray-400">$ scheduler submit python train_llama.py --gpus 4</div>
                                <div className="text-blue-400 my-2">Job 'train_llama' submitted (ID: job_a1b2c3)</div>
                                <div className="text-gray-500 animate-pulse">Waiting for resources...</div>
                            </div>
                        </div>
                    </div>
                </div>
            </header>

            {/* Features */}
            <section id="features" className="py-24 bg-darker/50">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl font-bold mb-4">Why GPU-Scheduler?</h2>
                        <p className="text-gray-400 max-w-2xl mx-auto">
                            Built because configuring Slurm for a 4-node cluster took longer than writing the paper.
                        </p>
                    </div>
                    
                    <div className="grid md:grid-cols-3 gap-8">
                        <FeatureCard 
                            icon={Terminal}
                            title="Zero-Config Setup"
                            desc="No Munge, no complex config files. Just start the head node, point workers to it, and you're done. 100% Python."
                        />
                        <FeatureCard 
                            icon={Zap}
                            title="Smart GPU Polling"
                            desc="Automatically detects free GPUs based on utilization and memory thresholds. No more manually assigning CUDA_VISIBLE_DEVICES."
                        />
                        <FeatureCard 
                            icon={Server}
                            title="Git Snapshots"
                            desc="Automatically snapshots your code when you submit a job. Reproducibility is built-in, not an afterthought."
                        />
                    </div>
                </div>
            </section>

            {/* Comparison */}
            <section id="comparison" className="py-24">
                <div className="max-w-5xl mx-auto px-6">
                    <h2 className="text-3xl font-bold mb-12 text-center">Compare & Contrast</h2>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-gray-800">
                                    <th className="p-4 text-gray-500 font-medium">Feature</th>
                                    <th className="p-4 text-blue-400 font-bold bg-blue-900/10 rounded-t-lg">GPU-Scheduler</th>
                                    <th className="p-4 text-gray-400 font-medium">Slurm</th>
                                    <th className="p-4 text-gray-400 font-medium">Ray</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-800">
                                {[
                                    { name: "Setup Difficulty", us: "Easy (Pip install)", them1: "Hard (System Admin)", them2: "Medium" },
                                    { name: "Root Required", us: "No", them1: "Yes", them2: "No" },
                                    { name: "Language", us: "Python Native", them1: "C / Bash", them2: "Python" },
                                    { name: "Ideal For", us: "Small Labs / Research", them1: "HPC Centers", them2: "Distributed Compute" },
                                    { name: "Code Snapshotting", us: "Built-in", them1: "Manual", them2: "Manual/Complex" },
                                    { name: "Realtime Resource Detection", us: "Built-in", them1: "Manual (Munge)", them2: "Logical Only" },
                                ].map((row, i) => (
                                    <tr key={i} className="hover:bg-gray-800/30 transition-colors">
                                        <td className="p-4 text-gray-300 font-medium">{row.name}</td>
                                        <td className="p-4 text-blue-300 bg-blue-900/5 font-medium">{row.us}</td>
                                        <td className="p-4 text-gray-500">{row.them1}</td>
                                        <td className="p-4 text-gray-500">{row.them2}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </section>

            {/* Interactive Demo */}
            <section className="py-24 border-y border-gray-800/50 bg-black/20">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl font-bold mb-4">Seamless Remote Execution</h2>
                        <p className="text-gray-400 max-w-2xl mx-auto">
                            Type on your laptop, run on your cluster. No complex configuration required.
                            Watch how a local command instantly triggers remote execution.
                        </p>
                    </div>
                    
                    <RemoteRunDemo />
                </div>
            </section>

            {/* TUI Preview */}
            <section className="py-24 bg-[#010409]">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl font-bold mb-4">Powerful TUI Dashboard</h2>
                        <p className="text-gray-400 max-w-2xl mx-auto">
                            Monitor your entire cluster from a single terminal window. 
                            Check node health, GPU utilization, and job status in real-time.
                        </p>
                    </div>
                    <TuiPreview />
                </div>
            </section>

            {/* Comparison */}
            <section id="comparison" className="py-24">
                <div className="max-w-5xl mx-auto px-6">
                    <h2 className="text-3xl font-bold mb-12 text-center">Compare & Contrast</h2>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-gray-800">
                                    <th className="p-4 text-gray-500 font-medium">Feature</th>
                                    <th className="p-4 text-blue-400 font-bold bg-blue-900/10 rounded-t-lg">GPU-Scheduler</th>
                                    <th className="p-4 text-gray-400 font-medium">Slurm</th>
                                    <th className="p-4 text-gray-400 font-medium">Ray</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-800">
                                {[
                                    { name: "Setup Difficulty", us: "Easy (Pip install)", them1: "Hard (System Admin)", them2: "Medium" },
                                    { name: "Root Required", us: "No", them1: "Yes", them2: "No" },
                                    { name: "Language", us: "Python Native", them1: "C / Bash", them2: "Python" },
                                    { name: "Ideal For", us: "Small Labs / Research", them1: "HPC Centers", them2: "Distributed Compute" },
                                    { name: "Code Snapshotting", us: "Built-in", them1: "Manual", them2: "Manual/Complex" },
                                    { name: "Realtime Resource Detection", us: "Built-in", them1: "Manual (Munge)", them2: "Built-in" },
                                ].map((row, i) => (
                                    <tr key={i} className="hover:bg-gray-800/30 transition-colors">
                                        <td className="p-4 text-gray-300 font-medium">{row.name}</td>
                                        <td className="p-4 text-blue-300 bg-blue-900/5 font-medium">{row.us}</td>
                                        <td className="p-4 text-gray-500">{row.them1}</td>
                                        <td className="p-4 text-gray-500">{row.them2}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </section>

            {/* Quick Start */}
            <section id="quickstart" className="py-24 bg-gradient-to-b from-[#0d1117] to-blue-900/10">
                <div className="max-w-4xl mx-auto px-6">
                    <h2 className="text-3xl font-bold mb-12 text-center">Get Started in 60 Seconds</h2>
                    
                    <div className="space-y-12">
                        <div className="flex gap-6">
                            <div className="w-12 h-12 rounded-full bg-blue-600 flex items-center justify-center flex-shrink-0 text-xl font-bold">1</div>
                            <div className="flex-1">
                                <h3 className="text-xl font-bold mb-2">Install the Package</h3>
                                <p className="text-gray-400 mb-4">Install via pip. Requires Python 3.8+.</p>
                                <CodeBlock code="pip install gpu-scheduler" />
                            </div>
                        </div>

                        <div className="flex gap-6">
                            <div className="w-12 h-12 rounded-full bg-gray-800 border border-gray-700 flex items-center justify-center flex-shrink-0 text-xl font-bold text-gray-400">2</div>
                            <div className="flex-1">
                                <h3 className="text-xl font-bold mb-2">Start the Head Node</h3>
                                <p className="text-gray-400 mb-4">Run this on your main server. This will manage the queue.</p>
                                <CodeBlock code="scheduler start --head" />
                            </div>
                        </div>

                        <div className="flex gap-6">
                            <div className="w-12 h-12 rounded-full bg-gray-800 border border-gray-700 flex items-center justify-center flex-shrink-0 text-xl font-bold text-gray-400">3</div>
                            <div className="flex-1">
                                <h3 className="text-xl font-bold mb-2">Submit a Job</h3>
                                <p className="text-gray-400 mb-4">Submit any shell command. It will be queued and run when resources are available.</p>
                                <CodeBlock code="scheduler submit python train.py --epochs 100" />
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="py-12 border-t border-gray-800 text-center text-gray-500 text-sm">
                <p>© 2024 GPU-Scheduler. Open Source Software.</p>
            </footer>
        </div>
    );
};

export default App;