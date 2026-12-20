import {useState,useEffect} from "react";
const API=import.meta.env.VITE_API_URL||"";
export default function App(){const [health,setHealth]=useState(null);const [items,setItems]=useState([]);const [text,setText]=useState("");
const load=async()=>{try{setHealth(await(await fetch(`${API}/api/health`)).json());setItems(await(await fetch(`${API}/api/items`)).json());}catch{setHealth({api:"down",db:"unknown"});}};
useEffect(()=>{load();},[]);
const add=async()=>{if(!text.trim())return;await fetch(`${API}/api/items`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({text})});setText("");load();};
const remove=async(id)=>{await fetch(`${API}/api/items/${id}`,{method:"DELETE"});load();};
const good=v=>(v==="ok"||v==="connected"?"ok":"bad");
return(<div className="container"><div className="card"><h1>MERN Mini Test</h1><div className="status"><span className={`badge ${good(health?.api)}`}>API: {health?.api??"..."}</span><span className={`badge ${good(health?.db)}`}>DB: {health?.db??"..."}</span></div><div className="row"><input value={text} onChange={e=>setText(e.target.value)} onKeyDown={e=>e.key==="Enter"&&add()} placeholder="New item"/><button className="add" onClick={add}>Add</button></div>{items.length===0&&<p className="empty">No items yet</p>}<ul>{items.map(i=>(<li key={i._id}>{i.text}<button className="del" onClick={()=>remove(i._id)} aria-label="Delete">✕</button></li>))}</ul></div></div>);}
