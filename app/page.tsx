"use client";

import { ChangeEvent, FormEvent, useEffect, useMemo, useRef, useState } from "react";

type Kind = "时期" | "政权" | "事件" | "人物" | "制度";
type Certainty = "确证" | "推定" | "传说" | "争议";
type RecordItem = {
  id: string; title: string; kind: Kind; start: number; end: number; era: string;
  summary: string; details: string; tags: string[]; certainty: Certainty; source: string;
};

const STORAGE_KEY = "huaxia-history-atlas-v1";
const kindColors: Record<Kind, string> = {
  时期: "#264f45", 政权: "#a84b2f", 事件: "#b9852d", 人物: "#48627b", 制度: "#72557e",
};

const seed: RecordItem[] = [
  {id:"neolithic",title:"新石器时代与早期文明",kind:"时期",start:-10000,end:-2070,era:"文明曙光",certainty:"确证",tags:["考古","农业","聚落"],summary:"从定居农业、陶器与聚落，到良渚、陶寺、石峁等复杂社会，中华文明呈现多元一体的发展格局。",details:"仰韶、红山、良渚、龙山等是考古学文化名称，不等同于文献中的王朝。应将考古证据与传说体系分开阅读。",source:"考古发现与通行中国史研究"},
  {id:"xia",title:"夏与二里头时代",kind:"政权",start:-2070,end:-1600,era:"早期国家",certainty:"争议",tags:["夏","二里头","早期国家"],summary:"传世文献记载的早期王朝。二里头文化展现出早期广域王权国家特征，但其是否即为夏文化仍需谨慎表述。",details:"禹、启与‘家天下’属于传统叙事；约前2070年的起点来自断代研究推定，并非精确纪年。",source:"《史记·夏本纪》；夏商周断代工程；二里头考古"},
  {id:"shang",title:"商",kind:"政权",start:-1600,end:-1046,era:"早期国家",certainty:"确证",tags:["甲骨文","青铜器","殷墟"],summary:"以甲骨文、青铜礼器和王权祭祀体系著称，晚期都城殷墟留下丰富的文字与考古材料。",details:"商王朝存在得到甲骨文与考古材料交叉印证。盘庚迁殷后进入殷墟时期。",source:"甲骨文；殷墟考古；《史记·殷本纪》"},
  {id:"zhou",title:"西周",kind:"政权",start:-1046,end:-771,era:"礼制国家",certainty:"确证",tags:["分封制","宗法制","礼乐"],summary:"周灭商后建立分封、宗法与礼乐秩序，形成影响后世政治文化的重要制度传统。",details:"前841年共和行政是中国传统文献中连续纪年的重要起点。",source:"金文；《尚书》；《史记·周本纪》"},
  {id:"spring",title:"春秋",kind:"时期",start:-770,end:-476,era:"诸侯竞争",certainty:"确证",tags:["争霸","礼崩乐坏","孔子"],summary:"周王室衰微、诸侯争霸，区域国家加速发展；思想、社会结构与战争方式发生深刻变化。",details:"‘春秋五霸’存在不同说法，宜作为后世概括而非唯一名单。",source:"《左传》；《国语》；《史记》"},
  {id:"warring",title:"战国",kind:"时期",start:-475,end:-221,era:"诸侯竞争",certainty:"确证",tags:["七雄","变法","百家争鸣"],summary:"兼并战争与各国变法推动官僚制、郡县制和编户齐民发展，思想领域形成百家争鸣。",details:"秦在商鞅变法后持续强化国家动员能力，最终完成统一。",source:"《战国策》；《史记》；出土文献"},
  {id:"qin",title:"秦",kind:"政权",start:-221,end:-207,era:"帝国形成",certainty:"确证",tags:["统一","郡县制","书同文"],summary:"建立统一皇帝制度与中央集权官僚体系，统一文字、度量衡与交通规范，对后世国家结构影响深远。",details:"秦亡与高强度徭役、严密治理、权力继承危机及反秦战争共同相关。",source:"《史记》；里耶秦简；睡虎地秦简"},
  {id:"han",title:"汉帝国",kind:"时期",start:-202,end:220,era:"统一帝国",certainty:"确证",tags:["西汉","新朝","东汉","丝绸之路"],summary:"涵盖西汉、新朝与东汉。郡国并行逐渐转向更强中央集权，察举、经学与丝路网络深刻影响后世。",details:"公元9—23年的新朝和其后的更始政权是两汉之间不可忽略的转折。",source:"《史记》；《汉书》；《后汉书》；汉简"},
  {id:"three",title:"三国",kind:"时期",start:220,end:280,era:"分裂与融合",certainty:"确证",tags:["魏","蜀汉","吴","屯田"],summary:"魏、蜀汉、吴并立，政治与军事竞争推动区域开发、人口迁徙和制度调整。",details:"三国是并行政权格局，不应只按单一王朝的君主序列呈现。",source:"《三国志》；《资治通鉴》"},
  {id:"jin-ns",title:"两晋十六国与南北朝",kind:"时期",start:266,end:589,era:"分裂与融合",certainty:"确证",tags:["门阀","十六国","南北朝","民族融合"],summary:"统一短暂恢复后再度分裂，北方政权更迭与南方王朝并行，人口迁徙和族群互动重塑中国。",details:"十六国、东晋、南朝与北朝长期并行，适合使用多轨时间线展示。",source:"《晋书》；《魏书》；《南史》；《北史》"},
  {id:"sui-tang",title:"隋唐",kind:"时期",start:581,end:907,era:"再统一与开放",certainty:"确证",tags:["科举","三省六部","大运河","丝路"],summary:"隋完成再统一，唐在制度、城市、文化与跨区域交流方面达到新的高峰，安史之乱后政治结构逐渐转型。",details:"科举制经历隋唐逐步形成与完善，不宜简单归于某一位君主一次创立。",source:"《隋书》；《旧唐书》；《新唐书》；唐代墓志"},
  {id:"five",title:"五代十国",kind:"时期",start:907,end:979,era:"多政权并立",certainty:"确证",tags:["五代","十国","藩镇"],summary:"北方五代更迭与南方诸国并立，制度与经济在战乱中延续发展，宋在此基础上逐步完成大部统一。",details:"若以北宋灭北汉为阶段终点，可取979年；960年只是北宋建立。",source:"《旧五代史》；《新五代史》；《资治通鉴》"},
  {id:"song-liao",title:"宋、辽、西夏、金并立",kind:"时期",start:960,end:1279,era:"多政权并立",certainty:"确证",tags:["宋","辽","西夏","金","海贸"],summary:"多个政权长期并立、竞争与交流，商品经济、印刷、火药技术、理学和海上贸易显著发展。",details:"不宜把辽、西夏、金仅作为宋朝的‘民族关系’附属内容，它们都是制度完备的政权。",source:"《宋史》；《辽史》；《金史》；西夏文献"},
  {id:"yuan",title:"元",kind:"政权",start:1271,end:1368,era:"帝国重组",certainty:"确证",tags:["行省","蒙古帝国","跨洲交流"],summary:"元朝在蒙古帝国背景下形成，行省制度影响深远，欧亚交通与人员流动空前活跃。",details:"应同时关注制度整合、族群等级、地方社会与欧亚网络，避免单一标签化。",source:"《元史》；元代文书；域外旅行记"},
  {id:"ming",title:"明",kind:"政权",start:1368,end:1644,era:"帝制后期",certainty:"确证",tags:["内阁","一条鞭法","海禁与海贸"],summary:"中央集权继续强化，财政逐渐白银化；区域市场、城市文化和全球贸易联系不断扩展。",details:"海禁与民间海贸、朝贡与跨国交流长期并存，不能简单概括为封闭。",source:"《明史》；《明实录》；地方志与契约文书"},
  {id:"qing",title:"清",kind:"政权",start:1636,end:1912,era:"帝制后期",certainty:"确证",tags:["多民族国家","边疆治理","近代转型"],summary:"清前期完成广阔疆域的政治整合，19世纪在内外压力下经历战争、改革、革命与国家转型。",details:"1840年是重要转折，但不宜把清朝割裂为两个互不关联的条目。",source:"《清实录》；档案；近代报刊与外交文献"},
  {id:"republic",title:"中华民国大陆时期",kind:"时期",start:1912,end:1949,era:"现代转型",certainty:"确证",tags:["共和","新文化运动","抗日战争"],summary:"共和国建立后经历政治重组、社会文化变革、抗日战争与国共内战，现代国家制度在冲突中持续演化。",details:"“1912—1949”特指中国大陆主要政权时间线的叙述口径。",source:"政府档案；报刊；回忆录；现代史研究"},
  {id:"prc",title:"中华人民共和国",kind:"时期",start:1949,end:2026,era:"当代中国",certainty:"确证",tags:["国家建设","改革开放","当代"],summary:"1949年中华人民共和国成立，此后经历国家建设、改革开放与快速社会经济转型。",details:"当代史应使用可更新的分期和多类型来源，并注明资料截止日期。",source:"公开档案、统计资料与当代史研究；资料截至2026年"},
];

const emptyRecord: Omit<RecordItem,"id"> = {title:"",kind:"事件",start:0,end:0,era:"自定义",summary:"",details:"",tags:[],certainty:"确证",source:""};
const yearText = (year:number) => year < 0 ? `公元前${Math.abs(year)}年` : `${year}年`;
const rangeText = (item:RecordItem) => item.start === item.end ? yearText(item.start) : `${yearText(item.start)}—${yearText(item.end)}`;

export default function Home() {
  const [records,setRecords] = useState<RecordItem[]>(seed);
  const [ready,setReady] = useState(false);
  const [view,setView] = useState<"timeline"|"library"|"themes">("timeline");
  const [query,setQuery] = useState("");
  const [kind,setKind] = useState<Kind|"全部">("全部");
  const [selected,setSelected] = useState<RecordItem|null>(null);
  const [editing,setEditing] = useState<RecordItem|null>(null);
  const [menuOpen,setMenuOpen] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(()=>{ try { const raw=localStorage.getItem(STORAGE_KEY); if(raw) setRecords(JSON.parse(raw)); } catch {} setReady(true); },[]);
  useEffect(()=>{ if(ready) localStorage.setItem(STORAGE_KEY,JSON.stringify(records)); },[records,ready]);

  const filtered = useMemo(()=>records.filter(r=>{
    const hay=[r.title,r.era,r.summary,r.details,r.source,...r.tags].join(" ").toLowerCase();
    return (kind==="全部"||r.kind===kind) && hay.includes(query.trim().toLowerCase());
  }).sort((a,b)=>a.start-b.start),[records,query,kind]);
  const eras = useMemo(()=>[...new Set(filtered.map(r=>r.era))],[filtered]);
  const themes = useMemo(()=>{
    const map = new Map<string,RecordItem[]>();
    records.forEach(r=>r.tags.forEach(t=>map.set(t,[...(map.get(t)||[]),r])));
    return [...map.entries()].sort((a,b)=>b[1].length-a[1].length);
  },[records]);

  const saveRecord=(value:RecordItem)=>{ setRecords(prev=>prev.some(r=>r.id===value.id)?prev.map(r=>r.id===value.id?value:r):[...prev,value]); setEditing(null); setSelected(value); };
  const removeRecord=(id:string)=>{ if(confirm("确定删除这条记录吗？此操作无法撤销。")){setRecords(p=>p.filter(r=>r.id!==id));setSelected(null);} };
  const exportData=()=>{ const blob=new Blob([JSON.stringify({version:1,exportedAt:new Date().toISOString(),records},null,2)],{type:"application/json"}); const url=URL.createObjectURL(blob); const a=document.createElement("a"); a.href=url;a.download=`华夏历史图谱-${new Date().toISOString().slice(0,10)}.json`;a.click();URL.revokeObjectURL(url);setMenuOpen(false); };
  const importData=(e:ChangeEvent<HTMLInputElement>)=>{ const file=e.target.files?.[0]; if(!file)return; const reader=new FileReader(); reader.onload=()=>{try{const obj=JSON.parse(String(reader.result));const next=Array.isArray(obj)?obj:obj.records;if(!Array.isArray(next))throw new Error();if(confirm(`将导入 ${next.length} 条记录并替换当前内容，是否继续？`))setRecords(next);}catch{alert("无法导入：请选择由本站导出的 JSON 文件。");}};reader.readAsText(file);e.target.value="";setMenuOpen(false);};
  const reset=()=>{if(confirm("恢复示例资料？你自行添加的内容将被替换，请先导出备份。")){setRecords(seed);setMenuOpen(false);}};

  return <div className="app-shell">
    <header className="top-nav">
      <button className="brand" onClick={()=>setView("timeline")} aria-label="回到时间长河">
        <span className="brand-seal">史</span><span><strong>华夏历史图谱</strong><small>把五千年放进一张可生长的地图</small></span>
      </button>
      <nav aria-label="主导航">
        <button className={view==="timeline"?"active":""} onClick={()=>setView("timeline")}>时间长河</button>
        <button className={view==="library"?"active":""} onClick={()=>setView("library")}>知识库</button>
        <button className={view==="themes"?"active":""} onClick={()=>setView("themes")}>专题脉络</button>
      </nav>
      <div className="top-actions">
        <div className="data-menu">
          <button className="ghost-btn" onClick={()=>setMenuOpen(!menuOpen)} aria-expanded={menuOpen}>资料管理⌄</button>
          {menuOpen&&<div className="menu-pop"><button onClick={exportData}>导出 JSON 备份</button><button onClick={()=>fileRef.current?.click()}>导入 JSON</button><button onClick={reset}>恢复示例资料</button></div>}
          <input ref={fileRef} type="file" accept="application/json" hidden onChange={importData}/>
        </div>
        <button className="primary-btn" onClick={()=>setEditing({...emptyRecord,id:crypto.randomUUID()})}>＋ 添加条目</button>
      </div>
    </header>

    <main>
      <section className="hero">
        <div><span className="eyebrow">可编辑 · 可检索 · 可备份</span><h1>{view==="timeline"?"沿时间长河，读懂文明的来处":view==="library"?"你的历史知识库":"从一个主题，看见千年演变"}</h1><p>{view==="timeline"?"不把历史压成一条王朝表：同时看见考古文化、并行政权、制度变迁与不确定性。":view==="library"?"搜索、筛选和维护每一条资料；内容保存在你的设备，也可随时导出。":"用标签串联跨时期的制度、技术、思想与社会变化。"}</p></div>
        <div className="hero-stats"><div><strong>{records.length}</strong><span>条历史记录</span></div><div><strong>{new Set(records.flatMap(r=>r.tags)).size}</strong><span>个知识标签</span></div><div><strong>{records.filter(r=>r.certainty!=="确证").length}</strong><span>条不确定性提示</span></div></div>
      </section>

      {view!=="themes"&&<section className="toolbar"><label className="search"><span>⌕</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="搜索时期、政权、事件、标签或来源…"/></label><div className="kind-filter">{(["全部","时期","政权","事件","人物","制度"] as const).map(k=><button key={k} className={kind===k?"active":""} onClick={()=>setKind(k)}>{k}</button>)}</div></section>}

      {view==="timeline"&&<section className="timeline" aria-live="polite">
        {eras.map((era,index)=><div className="era-block" key={era}>
          <div className="era-marker"><span>{String(index+1).padStart(2,"0")}</span><strong>{era}</strong></div>
          <div className="era-cards">{filtered.filter(r=>r.era===era).map(r=><RecordCard key={r.id} item={r} onOpen={setSelected}/>)}</div>
        </div>)}
        {!filtered.length&&<Empty/>}
      </section>}

      {view==="library"&&<section className="library-grid" aria-live="polite">{filtered.map(r=><RecordCard key={r.id} item={r} onOpen={setSelected}/>)}{!filtered.length&&<Empty/>}</section>}

      {view==="themes"&&<section className="theme-grid">{themes.map(([tag,items],i)=><button className="theme-card" key={tag} onClick={()=>{setQuery(tag);setKind("全部");setView("library")}}><span className="theme-no">{String(i+1).padStart(2,"0")}</span><h2>{tag}</h2><p>{items.slice(0,3).map(x=>x.title).join("、")}{items.length>3?"等":""}</p><span>{items.length} 条关联记录 →</span></button>)}</section>}
    </main>

    {selected&&!editing&&<DetailModal item={selected} onClose={()=>setSelected(null)} onEdit={()=>setEditing(selected)} onDelete={()=>removeRecord(selected.id)}/>} 
    {editing&&<EditModal item={editing} onClose={()=>setEditing(null)} onSave={saveRecord}/>} 
    <footer><span>华夏历史图谱</span><p>历史不是一列答案，而是一张不断校订的知识地图。</p><button onClick={()=>setEditing({...emptyRecord,id:crypto.randomUUID()})}>添加你的第一条补充 ＋</button></footer>
  </div>;
}

function RecordCard({item,onOpen}:{item:RecordItem,onOpen:(x:RecordItem)=>void}){
  return <button className="record-card" style={{"--accent":kindColors[item.kind]} as React.CSSProperties} onClick={()=>onOpen(item)}>
    <div className="card-top"><span className="kind-pill">{item.kind}</span><span className={`certainty c-${item.certainty}`}>{item.certainty}</span></div>
    <h2>{item.title}</h2><time>{rangeText(item)}</time><p>{item.summary}</p>
    <div className="tag-row">{item.tags.slice(0,4).map(t=><span key={t}>#{t}</span>)}</div><span className="read-more">展开条目 ↗</span>
  </button>;
}

function DetailModal({item,onClose,onEdit,onDelete}:{item:RecordItem,onClose:()=>void,onEdit:()=>void,onDelete:()=>void}){
  useEffect(()=>{const fn=(e:KeyboardEvent)=>e.key==="Escape"&&onClose();addEventListener("keydown",fn);return()=>removeEventListener("keydown",fn)},[onClose]);
  return <div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&onClose()}><article className="detail-modal" role="dialog" aria-modal="true" aria-labelledby="detail-title">
    <button className="close-btn" onClick={onClose} aria-label="关闭">×</button><div className="detail-kicker"><span style={{background:kindColors[item.kind]}}>{item.kind}</span>{item.certainty}</div>
    <h2 id="detail-title">{item.title}</h2><time>{rangeText(item)} · {item.era}</time><p className="lead">{item.summary}</p>
    <section><h3>理解这段历史</h3><p>{item.details||"暂无补充说明。"}</p></section><section><h3>资料线索</h3><p>{item.source||"尚未填写来源。"}</p></section>
    <div className="tag-row">{item.tags.map(t=><span key={t}>#{t}</span>)}</div><div className="modal-actions"><button className="danger" onClick={onDelete}>删除</button><button className="ghost-btn" onClick={onEdit}>编辑条目</button><button className="primary-btn" onClick={onClose}>读完了</button></div>
  </article></div>;
}

function EditModal({item,onClose,onSave}:{item:RecordItem,onClose:()=>void,onSave:(x:RecordItem)=>void}){
  const [form,setForm]=useState({...item,tags:item.tags.join("，") as unknown as string[]});
  const update=(key:keyof RecordItem,value:string|number)=>setForm(p=>({...p,[key]:value}));
  const submit=(e:FormEvent)=>{e.preventDefault();if(!String(form.title).trim()||!String(form.summary).trim())return;onSave({...form,start:Number(form.start),end:Number(form.end),tags:String(form.tags).split(/[，,]/).map(x=>x.trim()).filter(Boolean)} as RecordItem)};
  return <div className="modal-backdrop"><form className="edit-modal" onSubmit={submit} role="dialog" aria-modal="true"><button type="button" className="close-btn" onClick={onClose} aria-label="关闭">×</button><span className="eyebrow">整理你的知识地图</span><h2>{item.title?"编辑条目":"添加历史条目"}</h2>
    <div className="form-grid"><label className="span-2">标题 *<input required value={form.title} onChange={e=>update("title",e.target.value)} placeholder="例如：王安石变法"/></label><label>类型<select value={form.kind} onChange={e=>update("kind",e.target.value)}>{Object.keys(kindColors).map(x=><option key={x}>{x}</option>)}</select></label><label>可靠性<select value={form.certainty} onChange={e=>update("certainty",e.target.value)}>{["确证","推定","传说","争议"].map(x=><option key={x}>{x}</option>)}</select></label><label>起始年份<input type="number" value={form.start} onChange={e=>update("start",e.target.value)}/><small>公元前请填负数</small></label><label>结束年份<input type="number" value={form.end} onChange={e=>update("end",e.target.value)}/></label><label className="span-2">所属阶段<input value={form.era} onChange={e=>update("era",e.target.value)} placeholder="例如：帝国形成"/></label><label className="span-2">一句话摘要 *<textarea required value={form.summary} onChange={e=>update("summary",e.target.value)} placeholder="这条记录最重要的意义是什么？"/></label><label className="span-2">补充说明<textarea value={form.details} onChange={e=>update("details",e.target.value)} placeholder="背景、经过、影响或需要提醒的争议…"/></label><label className="span-2">标签<input value={String(form.tags)} onChange={e=>update("tags",e.target.value)} placeholder="制度，经济，思想（用逗号分隔）"/></label><label className="span-2">资料来源<input value={form.source} onChange={e=>update("source",e.target.value)} placeholder="史料、著作、档案或网页名称"/></label></div><div className="modal-actions"><button type="button" className="ghost-btn" onClick={onClose}>取消</button><button className="primary-btn" type="submit">保存到知识库</button></div>
  </form></div>;
}

function Empty(){return <div className="empty"><strong>没有找到相关记录</strong><p>换个关键词，或添加一条新的历史资料。</p></div>}
