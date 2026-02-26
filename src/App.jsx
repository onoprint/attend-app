import { useState, useEffect } from "react";

const initialData = {
  classes: [
    { id: "c1", name: "Advanced English", color: "#2D6A4F" },
    { id: "c2", name: "Morning Yoga", color: "#6B4E9B" },
    { id: "c3", name: "Data Science 101", color: "#C05A1F" },
  ],
  timeSlots: [
    { id: "ts1", classId: "c1", label: "9:00 AM", startTime: "09:00", endTime: "10:30", graceMins: 5 },
    { id: "ts2", classId: "c1", label: "2:00 PM", startTime: "14:00", endTime: "15:30", graceMins: 5 },
    { id: "ts3", classId: "c2", label: "7:00 AM", startTime: "07:00", endTime: "08:00", graceMins: 3 },
    { id: "ts4", classId: "c2", label: "6:00 PM", startTime: "18:00", endTime: "19:00", graceMins: 3 },
    { id: "ts5", classId: "c3", label: "11:00 AM", startTime: "11:00", endTime: "12:30", graceMins: 10 },
  ],
  students: [
    { id: "s1", name: "Amir Hassan", classIds: ["c1","c3"], initials: "AH", color: "#E63946" },
    { id: "s2", name: "Bella Chen", classIds: ["c1"], initials: "BC", color: "#457B9D" },
    { id: "s3", name: "Carlos Vega", classIds: ["c1","c2"], initials: "CV", color: "#2A9D8F" },
    { id: "s4", name: "Diana Osei", classIds: ["c1"], initials: "DO", color: "#E9C46A" },
    { id: "s5", name: "Ethan Park", classIds: ["c1","c3"], initials: "EP", color: "#F4A261" },
    { id: "s6", name: "Fatima Al-Amin", classIds: ["c1"], initials: "FA", color: "#E76F51" },
    { id: "s7", name: "George Müller", classIds: ["c2","c3"], initials: "GM", color: "#264653" },
    { id: "s8", name: "Hana Yamamoto", classIds: ["c2"], initials: "HY", color: "#A8DADC" },
    { id: "s9", name: "Ivan Petrov", classIds: ["c2"], initials: "IP", color: "#6D6875" },
    { id: "s10", name: "Jade Williams", classIds: ["c2","c3"], initials: "JW", color: "#B5838D" },
    { id: "s11", name: "Kai Nakamura", classIds: ["c3"], initials: "KN", color: "#6B9080" },
    { id: "s12", name: "Leila Farouq", classIds: ["c1","c3"], initials: "LF", color: "#A4C3B2" },
    { id: "s13", name: "Marcus Thompson", classIds: ["c1"], initials: "MT", color: "#CCE3DE" },
    { id: "s14", name: "Nadia Kowalski", classIds: ["c2"], initials: "NK", color: "#D4A5A5" },
    { id: "s15", name: "Oscar Reyes", classIds: ["c3"], initials: "OR", color: "#9B2226" },
  ],
  attendance: {},
};

const uuid = () => Math.random().toString(36).slice(2) + Date.now().toString(36);
const todayStr = () => new Date().toISOString().split("T")[0];
const fmtTime = (iso) => new Date(iso).toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"});
const monthLabel = (offset=0) => { const d = new Date(); d.setMonth(d.getMonth()+offset); return d.toLocaleDateString([],{month:"long",year:"numeric"}); };
const monthKey = (offset=0) => { const d = new Date(); d.setMonth(d.getMonth()+offset); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`; };

const COLORS = ["#E63946","D","#2#457B9A9D8F","#E9C46A","#F4A261","#E76F51","#264653","#6D6875","#B5838D","#6B9080","#9B2226","#2D6A4F","#6B4E9B","#C05A1F","#A8DADC"];

export default function App() {
  const [db, setDb] = useState(initialData);
  const [tab, setTab] = useState("checkin");
  const [selectedClass, setSelectedClass] = useState("c1");
  const [selectedSlot, setSelectedSlot] = useState("ts1");
  const [justChecked, setJustChecked] = useState(null);
  const [modal, setModal] = useState(null);
  const [reportType, setReportType] = useState("class");
  const [reportClass, setReportClass] = useState("c1");
  const [reportStudent, setReportStudent] = useState("s1");
  const [reportMonth, setReportMonth] = useState(0);

  useEffect(() => {
    const slots = db.timeSlots.filter(ts => ts.classId === selectedClass);
    if (slots.length) setSelectedSlot(slots[0].id);
  }, [selectedClass, db.timeSlots]);

  const classStudents = db.students.filter(s => s.classIds.includes(selectedClass));
  const currentSlot = db.timeSlots.find(ts => ts.id === selectedSlot);
  const getAttendanceKey = (studentId, classId, slotId, date) => `${studentId}_${classId}_${slotId}_${date}`;
  const getStudentStatus = (studentId) => {
    const key = getAttendanceKey(studentId, selectedClass, selectedSlot, todayStr());
    return db.attendance[key] || null;
  };

  const toggleAttendance = (student) => {
    const key = getAttendanceKey(student.id, selectedClass, selectedSlot, todayStr());
    const existing = db.attendance[key];
    if (existing) {
      setDb(prev => { const att = {...prev.attendance}; delete att[key]; return {...prev, attendance: att}; });
      return;
    }
    const now = new Date();
    let status = "present";
    if (currentSlot) {
      const [h, m] = currentSlot.startTime.split(":").map(Number);
      const startMs = new Date().setHours(h, m, 0, 0);
      if (now.getTime() > startMs + currentSlot.graceMins * 60000) status = "late";
    }
    setDb(prev => ({...prev, attendance: {...prev.attendance, [key]: { status, checkedInAt: now.toISOString() }}}));
    setJustChecked(student.id);
    setTimeout(() => setJustChecked(null), 300);
  };

  const presentCount = classStudents.filter(s => getStudentStatus(s.id)?.status === "present").length;
  const lateCount = classStudents.filter(s => getStudentStatus(s.id)?.status === "late").length;
  const absentCount = classStudents.length - presentCount - lateCount;

  return (
    <div className="app">
      <nav className="nav">
        <span className="nav-brand">Attend</span>
        {[{key:"checkin",label:"Check-in"},{key:"reports",label:"Reports"},{key:"admin",label:"Admin"}].map(t => (
          <button key={t.key} className={`nav-tab ${tab===t.key?"active":""}`} onClick={()=>setTab(t.key)}>{t.label}</button>
        ))}
      </nav>
      {tab === "checkin" && (
        <div className="checkin-header">
          <div className="class-selector">
            {db.classes.map(cls => (
              <button key={cls.id} className={`class-pill ${selectedClass===cls.id?"active":""}`}
                style={selectedClass===cls.id ? {background: cls.color} : {}}
                onClick={()=>setSelectedClass(cls.id)}>{cls.name}</button>
            ))}
          </div>
          <div className="slot-selector">
            {db.timeSlots.filter(ts => ts.classId === selectedClass).map(slot => (
              <button key={slot.id} className={`slot-pill ${selectedSlot===slot.id?"active":""}`}
                onClick={()=>setSelectedSlot(slot.id)}>{slot.label}</button>
            ))}
          </div>
          <div className="session-bar">
            <div className="session-stat"><div className="num" style={{color:"#2D6A4F"}}>{presentCount}</div><div className="lbl">Present</div></div>
            <div className="stat-divider"/>
            <div className="session-stat"><div className="num" style={{color:"#B45309"}}>{lateCount}</div><div className="lbl">Late</div></div>
            <div className="stat-divider"/>
            <div className="session-stat"><div className="num" style={{color:"#6B6560"}}>{absentCount}</div><div className="lbl">Absent</div></div>
            <div className="stat-divider"/>
            <div className="session-stat"><div className="num">{classStudents.length}</div><div className="lbl">Total</div></div>
            <div className="session-date">{new Date().toLocaleDateString([],{weekday:"long",month:"long",day:"numeric"})}</div>
          </div>
        </div>
      )}
      {tab === "checkin" && (
        <div className="student-grid">
          {classStudents.map(student => {
            const record = getStudentStatus(student.id);
            const status = record?.status || null;
            return (
              <div key={student.id} className={`student-card ${status||""} ${justChecked===student.id?"just-checked":""}`} onClick={()=>toggleAttendance(student)}>
                {status && <div className={`status-badge ${status==="present"?"badge-present":"badge-late"}`}>{status==="present"?"✓":"⏱"}</div>}
                <div className="student-avatar" style={{background: student.color}}>{student.initials}</div>
                <div className="student-name">{student.name}</div>
                {record && <div className={`check-time ${status==="late"?"late-time":""}`}>{status==="late"?"⏱":"✓"} {fmtTime(record.checkedInAt)}</div>}
              </div>
            );
          })}
        </div>
      )}
      {tab === "reports" && <ReportsView db={db} reportType={reportType} setReportType={setReportType} reportClass={reportClass} setReportClass={setReportClass} reportStudent={reportStudent} setReportStudent={setReportStudent} reportMonth={reportMonth} setReportMonth={setReportMonth} />}
      {tab === "admin" && <AdminView db={db} setDb={setDb} setModal={setModal} />}
      {modal && <ModalManager modal={modal} setModal={setModal} db={db} setDb={setDb} />}
    </div>
  );
}

function ReportsView({db,reportType,setReportType,reportClass,setReportClass,reportStudent,setReportStudent,reportMonth,setReportMonth}){
  const mk = monthKey(reportMonth);
  const getMonthRecords=(classId,studentId=null)=>{
    const results=[];
    Object.entries(db.attendance).forEach(([key,val])=>{
      const[sid,cid,slotId,date]=key.split("_");
      if(date.startsWith(mk)&&cid===classId&&(!studentId||sid===studentId)) results.push({studentId:sid,classId:cid,slotId,date,...val});
    });
    return results;
  };
  const classStudents=db.students.filter(s=>s.classIds.includes(reportClass));
  const allClassRecords=getMonthRecords(reportClass);
  const uniqueDates=[...new Set(allClassRecords.map(r=>r.date))].sort();
  const studentStats=classStudents.map(student=>{
    const recs=allClassRecords.filter(r=>r.studentId===student.id);
    const present=recs.filter(r=>r.status==="present").length;
    const late=recs.filter(r=>r.status==="late").length;
    const total=uniqueDates.length;
    return{student,present,late,absent:total-present-late,total,pct:total>0?Math.round((present+late)/total*100):0};
  }).sort((a,b)=>b.pct-a.pct);
  const avgPct=studentStats.length?Math.round(studentStats.reduce((a,b)=>a+b.pct,0)/studentStats.length):0;

  return(
    <div className="reports-container">
      <div className="report-controls">
        <div className="report-tabs">
          <button className={`report-tab-btn ${reportType==="class"?"active":""}`} onClick={()=>setReportType("class")}>Class</button>
          <button className={`report-tab-btn ${reportType==="student"?"active":""}`} onClick={()=>setReportType("student")}>Student</button>
        </div>
        {reportType==="class"&&<select className="report-select" value={reportClass} onChange={e=>setReportClass(e.target.value)}>{db.classes.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select>}
        {reportType==="student"&&<select className="report-select" value={reportStudent} onChange={e=>setReportStudent(e.target.value)}>{db.students.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select>}
        <div style={{display:"flex",gap:"4px",marginLeft:"auto"}}>
          <button className="btn btn-outline btn-sm" onClick={()=>setReportMonth(m=>m-1)}>←</button>
          <span style={{fontSize:"14px",fontWeight:"500",minWidth:"140px",textAlign:"center"}}>{monthLabel(reportMonth)}</span>
          <button className="btn btn-outline btn-sm" onClick={()=>setReportMonth(m=>Math.min(m+1,0))} disabled={reportMonth===0}>→</button>
        </div>
      </div>
      {reportType==="class"&&(<div className="report-card">
        <div className="report-card-title">{db.classes.find(c=>c.id===reportClass)?.name}</div>
        <div className="report-subtitle">{monthLabel(reportMonth)} · {uniqueDates.length} sessions</div>
        <div className="stats-row">
          <div className="stat-box"><div className="big">{avgPct}%</div><div className="sm">Avg</div></div>
          <div className="stat-box"><div className="big" style={{color:"#2D6A4F"}}>{studentStats.reduce((a,b)=>a+b.present,0)}</div><div className="sm">Present</div></div>
          <div className="stat-box"><div className="big" style={{color:"#B45309"}}>{studentStats.reduce((a,b)=>a+b.late,0)}</div><div className="sm">Late</div></div>
          <div className="stat-box"><div className="big" style={{color:"#6B6560"}}>{studentStats.reduce((a,b)=>a+b.absent,0)}</div><div className="sm">Absent</div></div>
        </div>
        <table className="student-table"><thead><tr><th>Student</th><th>Rate</th><th>P</th><th>L</th><th>A</th></tr></thead>
          <tbody>{studentStats.map(({student,present,late,absent,pct})=>(
            <tr key={student.id}><td><div style={{display:"flex",alignItems:"center",gap:"8px"}}><div style={{width:28,height:28,borderRadius:"50%",background:student.color,display:"flex",alignItems:"center",justifyContent:"center",fontSize:10,color:"white"}}>{student.initials}</div>{student.name}</div></td><td><b>{pct}%</b></td><td style={{color:"#2D6A4F"}}>{present}</td><td style={{color:"#B45309"}}>{late}</td><td>{absent}</td></tr>
          ))}</tbody>
        </table>
      </div>)}
    </div>
  );
}

function AdminView({db,setDb,setModal}){
  const deleteClass=(id)=>{if(confirm("Delete?"))setDb(p=>({...p,classes:p.classes.filter(c=>c.id!==id),timeSlots:p.timeSlots.filter(t=>t.classId!==id)}));};
  const deleteStudent=(id)=>{if(confirm("Delete?"))setDb(p=>({...p,students:p.students.filter(s=>s.id!==id)}));};
  return(
    <div className="admin-container">
      <div className="admin-section"><div className="admin-section-title">Classes<button className="btn btn-primary btn-sm" onClick={()=>setModal({type:"addClass"})}>+ Add</button></div>
        {db.classes.map(cls=>(<div key={cls.id} className="admin-item"><div className="color-swatch" style={{background:cls.color,width:12,height:12,borderRadius:"50%"}}/><span className="admin-item-name">{cls.name}</span><button className="btn btn-danger btn-sm" onClick={()=>deleteClass(cls.id)}>Delete</button></div>))}
      </div>
      <div className="admin-section"><div className="admin-section-title">Students<button className="btn btn-primary btn-sm" onClick={()=>setModal({type:"addStudent"})}>+ Add</button></div>
        {db.students.map(s=>(<div key={s.id} className="admin-item"><div style={{width:28,height:28,borderRadius:"50%",background:s.color,display:"flex",alignItems:"center",justifyContent:"center",fontSize:10,color:"white"}}>{s.initials}</div><span className="admin-item-name">{s.name}</span><button className="btn btn-danger btn-sm" onClick={()=>deleteStudent(s.id)}>Delete</button></div>))}
      </div>
    </div>
  );
}

function ModalManager({modal,setModal,db,setDb}){
  const close=()=>setModal(null);
  if(modal.type==="addClass"){
    const[name,setName]=useState("");
    const[color,setColor]=useState(COLORS[0]);
    const save=()=>{if(name.trim()){setDb(p=>({...p,classes:[...p.classes,{id:uuid(),name,color}]}));close();}};
    return(<div className="modal-overlay" onClick={e=>e.target===e.currentTarget&&close()}><div className="modal"><div className="modal-title">New Class</div><div className="form-group"><label className="form-label">Name</label><input className="form-input" value={name} onChange={e=>setName(e.target.value)} autoFocus/></div><div className="form-group"><label className="form-label">Color</label><div style={{display:"flex",gap:6,flexWrap:"wrap"}}>{COLORS.map(c=><div key={c} onClick={()=>setColor(c)} style={{width:24,height:24,borderRadius:"50%",background:c,cursor:"pointer",border:color===c?"2px solid #1A1714":"2px solid transparent"}}/>)}</div></div><div className="modal-actions"><button className="btn btn-outline" onClick={close}>Cancel</button><button className="btn btn-primary" onClick={save}>Save</button></div></div></div>);
  }
  if(modal.type==="addStudent"){
    const[name,setName]=useState("");
    const[classIds,setClassIds]=useState([]);
    const[color,setColor]=useState(COLORS[Math.floor(Math.random()*COLORS.length)]);
    const initials=name.split(" ").map(w=>w[0]).join("").toUpperCase().slice(0,2);
    const save=()=>{if(name.trim()){setDb(p=>({...p,students:[...p.students,{id:uuid(),name,classIds,color,initials}]}));close();}};
    return(<div className="modal-overlay" onClick={e=>e.target===e.currentTarget&&close()}><div className="modal"><div className="modal-title">New Student</div><div style={{display:"flex",gap:16,alignItems:"center",marginBottom:20}}><div style={{width:52,height:52,borderRadius:"50%",background:color,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,fontWeight:700,color:"white"}}>{initials||"?"}</div><div className="form-group" style={{marginBottom:0,flex:1}}><input className="form-input" value={name} onChange={e=>setName(e.target.value)} placeholder="Full name" autoFocus/></div></div><div className="form-group"><label className="form-label">Enrolled Classes</label><div style={{display:"flex",gap:6,flexWrap:"wrap"}}>{db.classes.map(c=><div key={c.id} onClick={()=>setClassIds(p=>p.includes(c.id)?p.filter(x=>x!==c.id):[...p,c.id])} style={{padding:"6px 12px",borderRadius:6,fontSize:13,cursor:"pointer",background:classIds.includes(c.id)?c.color:"#F0EDE8",color:classIds.includes(c.id)?"white":"#1A1714"}}>{c.name}</div>)}</div></div><div className="modal-actions"><button className="btn btn-outline" onClick={close}>Cancel</button><button className="btn btn-primary" onClick={save}>Save</button></div></div></div>);
  }
  return null;
}
