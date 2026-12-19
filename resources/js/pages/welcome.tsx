import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import { dashboard, login, register } from '@/routes';
import './cinema.css';

type Film = {id:string; title:string; director:string; description:string; release_date:string; running_time:string; rt_score:string};
type Item = {id:number;film:Film;status:string;rating:number|null;review:string|null};
type Props = {films:Film[];items:Item[];library:boolean;offline:boolean};
const eras = [
    ['1986–1999','The early years','From floating castles to forest spirits, discover how ordinary children found their way into extraordinary worlds.'],
    ['2000–2009','Beyond the familiar','A bathhouse, a moving castle and a seaside town become places where young heroes learn who they are.'],
    ['2010 onward','New perspectives','Explore smaller worlds, personal memories and new approaches to animation.']
];
const art=(m:Film,kind='wide')=>'/cinema/'+m.id+kind+'.jpg';

function Details({film,item,close,signed}:{film:Film;item?:Item;close:()=>void;signed:boolean}){
    const dialog=useRef<HTMLDialogElement>(null);
    useEffect(()=>{dialog.current?.showModal()},[]);
    const form=useForm({film_id:film.id,status:item?.status??'Plan to watch',rating:String(item?.rating??''),review:item?.review??''});
    const success=(message:string)=>{
        close();
        window.dispatchEvent(new CustomEvent('cine-feedback',{detail:message}));
    };
    const opts={preserveScroll:true,onSuccess:()=>success(item?'Changes saved.':'Film saved to your list.')};
    return <dialog ref={dialog} onCancel={close} aria-label={film.title}>
        <button className="exit" onClick={close} aria-label="Close">×</button>
        <img src={art(film)} alt="" onError={e=>e.currentTarget.hidden=true}/>
        <div className="inside">
            <h2>{film.title}</h2>
            <p>{film.release_date} · {film.running_time} min · {film.director} · RT {film.rt_score}%</p>
            <p>{film.description}</p>
            {!signed?<Link className="red" href={login()}>Log in to save</Link>:
            <form onSubmit={e=>{
                e.preventDefault();
                if(item)form.put('/watchlist/'+item.id,opts);
                else form.post('/watchlist',opts);
            }}>
                <div className="pair">
                    <label>Status<select value={form.data.status} onChange={e=>form.setData('status',e.target.value)}>
                        <option>Plan to watch</option><option>Watching</option><option>Watched</option>
                    </select></label>
                    <label>My rating<select value={form.data.rating} onChange={e=>form.setData('rating',e.target.value)}>
                        <option value="">Unrated</option>{[1,2,3,4,5].map(n=><option key={n} value={n}>{n} / 5</option>)}
                    </select></label>
                </div>
                <label>Private review<textarea maxLength={1000} placeholder="What stayed with you?" value={form.data.review} onChange={e=>form.setData('review',e.target.value)}/></label>
                <div role="alert">{Object.values(form.errors).join(' ')}</div>
                <button disabled={form.processing} className="red">{item?'Save changes':'+ Add to watchlist'}</button>
                {item&&<button type="button" disabled={form.processing} onClick={()=>{if(confirm('Delete this entry and review?'))form.delete('/watchlist/'+item.id,{preserveScroll:true,onSuccess:()=>success('Film removed.')})}}>Remove</button>}
            </form>}
        </div>
    </dialog>
}

export default function Welcome(props: Props | {dashboardName:string;items:Item[]}) {
    const [notice,setNotice]=useState('');
    useEffect(()=>{
        let timer:number;
        const show=(event:Event)=>{
            setNotice((event as CustomEvent<string>).detail);
            window.clearTimeout(timer);
            timer=window.setTimeout(()=>setNotice(''),3500);
        };
        window.addEventListener('cine-feedback',show);
        return ()=>{window.clearTimeout(timer);window.removeEventListener('cine-feedback',show)};
    },[]);
    return <>
        <style>{watchStyles}</style>
        {'dashboardName' in props ? <Overview name={props.dashboardName} items={props.items}/> : <Catalog {...props}/>}
        <div className="cineNotice" role="status">{notice}</div>
    </>;
}

function Catalog({films,items,library,offline}:Props){
    const { auth }=usePage().props;
    const [selected,setSelected]=useState<Film|null>(null);
    const [query,setQuery]=useState('');
    const [slide,setSlide]=useState(0);
    const picks=['Spirited Away','Princess Mononoke','Ponyo'].map(title=>films.find(m=>m.title===title)??films[0]);
    const hero=picks[slide];
    const list=library?items.map(i=>i.film):films;
    const [status,setStatus]=useState('');
    const [year,setYear]=useState('');
    const [rating,setRating]=useState('');
    const [sort,setSort]=useState('');
    const saved=(m:Film)=>items.find(i=>i.film.id===m.id);
    const years=Array.from(new Set(list.map(m=>String(m.release_date)))).sort().reverse();
    const results=list.filter(m=>(m.title+' '+m.director).toLowerCase().includes(query.trim().toLowerCase()))
        .filter(m=>!year||String(m.release_date)===year)
        .filter(m=>!library||!status||saved(m)?.status===status)
        .filter(m=>!library||!rating||String(saved(m)?.rating??0)===rating);
    if(library && sort==='rating')results.sort((a,b)=>(saved(b)?.rating??0)-(saved(a)?.rating??0));
    if(library && sort==='title')results.sort((a,b)=>a.title.localeCompare(b.title));
    if(library && sort==='year')results.sort((a,b)=>Number(b.release_date)-Number(a.release_date));
    return <main className="cv">
        <Head title={library?'My watchlist':'CineVerse'}/>
        <nav>
            <Link className="logo" href="/">CINEVERSE</Link>
            {auth.user?<><Link href="/watchlist">My list ({items.length})</Link><Link href={dashboard()}>Dashboard</Link><Link href="/settings/profile">Profile</Link><Link as="button" method="post" href="/logout">Log out</Link></>:
            <><Link href={login()}>Log in</Link><Link className="red" href={register()}>Register</Link></>}
        </nav>
        {!library?<header style={{backgroundImage:'linear-gradient(0deg,#090909,transparent 40%),linear-gradient(90deg,#070707f7,#07070785 48%,transparent),url('+art(hero)+')'}}>
            <small>STUDIO GHIBLI  /  FEATURED FILM</small>
            <h1>{hero.title}</h1>
            <strong>{hero.release_date}　·　{hero.running_time} min　·　{hero.director}</strong>
            <p>{hero.description}</p>
            <button className="red" onClick={()=>setSelected(hero)}>Film details</button>
            <a href="#browse" className="light">Explore films ↓</a>
            <div className="dots">{picks.map((m,i)=><button key={i} aria-label={'Feature '+m.title} aria-pressed={i===slide} onClick={()=>setSlide(i)}/>)}</div>
        </header>:<div className="intro"><h1>My watchlist</h1><p>{items.length} saved · {items.filter(i=>i.status==='Watched').length} watched</p><Link href="/">← Browse films</Link></div>}
        <div id="browse">
            <div className="tools"><h2>{library?'Your films':'A journey through cinema'}</h2>
            <input type="search" aria-label="Search films" placeholder="Search film or director" value={query} onChange={e=>setQuery(e.target.value)}/></div>
            <div className="cineFilters">
                <select aria-label="Release year" value={year} onChange={e=>setYear(e.target.value)}>
                    <option value="">All years</option>{years.map(y=><option key={y}>{y}</option>)}
                </select>
                {library&&<>
                    <select aria-label="Watch status" value={status} onChange={e=>setStatus(e.target.value)}>
                        <option value="">All statuses</option><option>Plan to watch</option><option>Watching</option><option>Watched</option>
                    </select>
                    <select aria-label="My rating" value={rating} onChange={e=>setRating(e.target.value)}>
                        <option value="">All ratings</option><option value="0">Unrated</option>
                        {[5,4,3,2,1].map(n=><option key={n} value={n}>{n} / 5</option>)}
                    </select>
                    <select aria-label="Sort films" value={sort} onChange={e=>setSort(e.target.value)}>
                        <option value="">Recently added</option><option value="rating">Highest rating</option>
                        <option value="year">Newest release</option><option value="title">Title A–Z</option>
                    </select>
                </>}
                <button onClick={()=>{setStatus('');setYear('');setRating('');setQuery('');setSort('')}}>Reset</button>
                <span role="status">{results.length} of {list.length} films</span>
            </div>
            {offline&&<p>Offline collection · Showing saved catalog data</p>}
            {!results.length&&<p>{list.length?'No matches. Reset your filters or try another title.':'Open a film and add it to your watchlist to begin.'}</p>}
            {(library?[['','','']]:eras).map(([years,title,text],i)=>{
                const group=library?results:results.filter(m=>(+m.release_date<2000?0:+m.release_date<2010?1:2)===i);
                return group.length?<section key={years} className={library?"myShelf":undefined}>
                    {!library&&<><small>CHAPTER 0{i+1}　/　{years}</small><h2>{title}</h2><p>{text}</p></>}
                    <div className="shelf">{group.map(m=>{
                        const item=saved(m);
                        return <button key={m.id} onClick={()=>setSelected(m)}>
                            <img src={art(m,'poster')} alt="" loading="lazy" onError={e=>e.currentTarget.style.visibility='hidden'}/>
                            <b>{m.title}</b><span>{m.release_date} · {item?item.status:'RT '+m.rt_score+'%'}</span>
                            {library&&item&&<span>{item.rating?'★ '+item.rating+'/5 ':''}{item.review}</span>}
                        </button>
                    })}</div>
                </section>:null
            })}
            <footer>Film data via <a href="https://ghibliapi.vercel.app/">Studio Ghibli API</a> · Artwork via TMDB · Unofficial student project</footer>
        </div>
        {selected&&<Details film={selected} signed={!!auth.user} item={saved(selected)} close={()=>setSelected(null)}/>}
    </main>
}

function Overview({name,items}:{name:string;items:Item[]}) {
    const [active,setActive]=useState<number|null>(null);
    const selected=items.find(i=>i.id===active);
    const watched=items.filter(i=>i.status==='Watched').length;
    const watching=items.filter(i=>i.status==='Watching').length;
    const rated=items.filter(i=>i.rating!=null);
    const average=rated.length?(rated.reduce((sum,i)=>sum+Number(i.rating),0)/rated.length).toFixed(1)+' / 5':'—';
    const reviews=items.filter(i=>i.review?.trim());
    const stats=[['Saved films',items.length],['Watching',watching],['Watched',watched],['Average rating',average]];
    return <main className="cv cvdesk">
        <Head title="Dashboard"/>
        <style>{deskStyles}</style>
        <nav>
            <Link className="logo" href="/">CINEVERSE</Link>
            <Link href="/">Browse films</Link>
            <Link href="/watchlist">My list</Link>
            <Link href="/settings/profile">Profile</Link>
            <Link href="/logout" as="button" method="post">Log out</Link>
        </nav>
        <div className="deskHero">
            <small>MY DASHBOARD</small>
            <h1>Welcome, {name}</h1>
            <p>{items.length ? 'You’ve watched '+watched+' of your '+items.length+' saved films.' : 'Save your first film to start your watchlist.'}</p>
            <Link className="red" href={items.length?'/watchlist':'/'}>{items.length?'Open my list':'Explore films'} →</Link>
        </div>
        <div className="deskBody">
            <div className="stats">{stats.map(([label,value])=><div key={label}>
                <span>{label}</span><strong>{value}</strong>
            </div>)}</div>
            <div className="columns">
                <section>
                    <h2>Recently updated</h2>
                    {!items.length&&<p>Open a film, choose a status and select “Add to watchlist”.</p>}
                    {items.slice(0,5).map(i=><button className="filmRow" key={i.id} onClick={()=>setActive(i.id)}>
                        <img src={art(i.film,'poster')} alt="" onError={e=>e.currentTarget.hidden=true}/>
                        <span>{i.film.title}<em>{i.film.release_date} · {i.status}</em></span>
                        <span className="edit">Edit</span>
                    </button>)}
                </section>
                <section>
                    <h2>Private reviews</h2>
                    {!reviews.length&&<p>Your notes will appear here when you write a review on a saved film.</p>}
                    {reviews.slice(0,4).map(i=><button className="reviewRow" key={i.id} onClick={()=>setActive(i.id)}>
                        {i.film.title} {i.rating&&<span className="stars">★ {i.rating}/5</span>}
                        <em>{i.review}</em>
                    </button>)}
                </section>
            </div>
        </div>
        {selected&&<Details key={selected.id} signed film={selected.film} item={selected} close={()=>setActive(null)}/>}
    </main>
}

const deskStyles=`
.cvdesk nav button{padding:0;font:inherit;color:#ff8891}
.cvdesk .deskHero{padding:68px 6vw 95px;background:linear-gradient(90deg,#080809 1%,#080809aa 50%,transparent),linear-gradient(0deg,#090909,transparent 65%),url('/cinema/2baf70d1-42bb-4437-b551-e5fed5a87abewide.jpg') center 42%/cover}
.cvdesk .deskHero h1{font-size:clamp(36px,5vw,76px);max-width:20ch;overflow-wrap:anywhere}
.cvdesk .deskHero p{color:#eee}
.cvdesk .deskBody{margin:-44px 6vw 0}
.cvdesk .stats,.cvdesk .columns{display:grid;gap:16px;grid-template-columns:repeat(4,1fr)}
.cvdesk .stats div{background:#18181bef;padding:clamp(14px,2vw,28px);border:1px solid #333338;border-radius:14px;color:#ccc}
.cvdesk .stats strong{display:block;color:white;font-size:clamp(24px,3vw,42px)}
.cvdesk .columns{grid-template-columns:1.2fr 1fr;gap:6vw}
.cvdesk .columns section{min-width:0}
.cvdesk .columns button{display:block;background:#141416;text-align:left;padding:16px;width:100%;margin:10px 0;overflow-wrap:anywhere;border-radius:10px}
.cvdesk .columns button:hover{background:#242427;text-decoration:none}
.cvdesk .columns .filmRow{display:flex;gap:16px;align-items:center}
.cvdesk .filmRow img{width:54px;border-radius:5px}
.cvdesk .columns em{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow:hidden;font:normal 15px/1.55 Arial;color:#bbb;margin-top:5px}
.cvdesk .edit{margin-left:auto;color:#ff818a}
.cvdesk .stars{color:#ffd383}
@media(max-width:720px){
.cvdesk .stats{grid-template-columns:1fr 1fr;gap:9px}
.cvdesk .columns{grid-template-columns:100%;gap:0}
.cvdesk .columns section{margin:28px 0 0}
.cvdesk nav{gap:14px;font-size:14px}
.cvdesk nav .logo{width:100%}
.cvdesk .deskHero{padding:46px 6vw 82px}
}
`;

const watchStyles=`
.cv .intro{padding:34px 5vw 8px;background:linear-gradient(110deg,#280e12,#090909 62%)}
.cv .intro h1{font-size:clamp(34px,4vw,56px);margin:0;max-width:none}
.cv .intro p{margin:8px 0}
.cv .intro a{font-size:14px;text-decoration:underline}
.cv .cineFilters{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin:18px 0}
.cv .cineFilters select{width:auto;font-size:15px;padding:10px}
.cv .cineFilters button{color:#ff8189;padding:8px}
.cv .cineFilters span{margin-left:auto;color:#ccc;font-size:14px}
.cv .myShelf{margin:22px 0}
.cv nav button{padding:0;color:#ff8991;font:inherit}
.cv [role=alert]{color:#ff9ea6}
.cineNotice:not(:empty){position:fixed;z-index:100;bottom:32px;left:50%;transform:translateX(-50%);background:#fffcf9;color:#141414;padding:14px 24px;border-radius:8px;border-left:5px solid #db1424;box-shadow:0 6px 25px #0007;font-weight:600;width:max-content;max-width:90vw}
@media(max-width:650px){
.cv nav .logo{width:100%}
.cv nav{gap:12px;font-size:14px}
.cv .tools input{width:100%}
.cv .cineFilters{display:grid;grid-template-columns:1fr 1fr}
.cv .cineFilters select{min-width:0;width:100%;font-size:14px}
.cv .shelf{grid-template-columns:repeat(2,minmax(0,1fr))}
.cv .tools{gap:6px}
.cv .inside select{min-width:0;padding:8px}
}
`;
