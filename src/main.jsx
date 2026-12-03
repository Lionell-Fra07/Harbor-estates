import React,{useEffect,useMemo,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Search,MapPin,BedDouble,Bath,Ruler,Heart,ArrowUpRight,SlidersHorizontal, X,CheckCircle2,Phone,Menu,Map as MapIcon,List,Plus,Eye,Bookmark,TrendingUp,ChevronLeft,ChevronRight,GitCompare,Maximize2} from 'lucide-react';
import './styles.css';

const homes=[
{id:1,name:'The Clifton Residence',area:'Clifton, Cape Town',price:18500000,beds:4,baths:4,size:420,type:'House',badge:'Featured',days:2,photo:'photo-1600607687939-ce8a6c25118c',photos:['photo-1600607687939-ce8a6c25118c','photo-1600607687920-4e2a09cf159d','photo-1600566753086-00f18fb6b3ea','photo-1600210492486-724fe5c67fb0'],agent:'Amelia Jacobs',phone:'+27 21 555 0184',desc:'A considered coastal home with generous entertaining spaces, beautiful natural light and a calm material palette. Set moments from the shoreline, this residence brings indoor and outdoor living together.'},
{id:2,name:'Sea Point Art Deco Apartment',area:'Sea Point, Cape Town',price:4250000,beds:2,baths:2,size:118,type:'Apartment',badge:'New listing',days:1,photo:'photo-1600210492486-724fe5c67fb0',photos:['photo-1600210492486-724fe5c67fb0','photo-1600607687939-ce8a6c25118c','photo-1600566753190-17f0baa2a6c3'],agent:'Daniel Meyer',phone:'+27 21 555 0122',desc:'A beautifully refreshed apartment in the heart of Sea Point. Enjoy an open-plan layout, warm finishes and easy access to the promenade, cafés and everyday essentials.'},
{id:3,name:'Constantia Garden Estate',area:'Constantia, Cape Town',price:12950000,beds:5,baths:4,size:510,type:'House',badge:'Exclusive',days:5,photo:'photo-1600047509807-ba8f99d2cdde',photos:['photo-1600047509807-ba8f99d2cdde','photo-1600566753086-00f18fb6b3ea','photo-1600607687920-4e2a09cf159d','photo-1600210492486-724fe5c67fb0'],agent:'Amelia Jacobs',phone:'+27 21 555 0184',desc:'A private family retreat framed by established gardens. Multiple living areas open to a sheltered patio and pool, creating an inviting home for family life and entertaining.'},
{id:4,name:'Modern Woodstock Loft',area:'Woodstock, Cape Town',price:2850000,beds:1,baths:1,size:76,type:'Apartment',badge:'Great value',days:8,photo:'photo-1600607687920-4e2a09cf159d',photos:['photo-1600607687920-4e2a09cf159d','photo-1600210492486-724fe5c67fb0','photo-1600566753190-17f0baa2a6c3'],agent:'Luca Petersen',phone:'+27 21 555 0190',desc:'Industrial character meets modern comfort in this light-filled loft. A smart lock-up-and-go option close to creative studios, restaurants and the CBD.'},
{id:5,name:'Blaauwberg Beach Villa',area:'Bloubergstrand, Cape Town',price:6950000,beds:3,baths:3,size:265,type:'House',badge:'Sea views',days:3,photo:'photo-1600566753086-00f18fb6b3ea',photos:['photo-1600566753086-00f18fb6b3ea','photo-1600047509807-ba8f99d2cdde','photo-1600607687939-ce8a6c25118c','photo-1600566753190-17f0baa2a6c3'],agent:'Daniel Meyer',phone:'+27 21 555 0122',desc:'A relaxed coastal villa with beautiful mountain and ocean outlooks. Generous terraces, natural textures and an easy flow make this a special place to call home.'},
{id:6,name:'Gardens City Sanctuary',area:'Gardens, Cape Town',price:3650000,beds:2,baths:1,size:92,type:'Apartment',badge:'Open plan',days:12,photo:'photo-1600566753190-17f0baa2a6c3',photos:['photo-1600566753190-17f0baa2a6c3','photo-1600210492486-724fe5c67fb0','photo-1600607687920-4e2a09cf159d'],agent:'Luca Petersen',phone:'+27 21 555 0190',desc:'A peaceful city base with a thoughtful layout and contemporary finishes. Walk to neighbourhood favourites, parks and the energy of Kloof Street.'}
];
const img=(id,w=1000)=>`https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=85`;
const zar=n=>'R '+n.toLocaleString('en-ZA');

function CountUp({value,suffix='',duration=1500}){
 const [count,setCount]=useState(0);
 const ref=useRef(null);
 useEffect(()=>{
  const node=ref.current; if(!node)return;
  let frame=0,started=false;
  const observer=new IntersectionObserver(([entry])=>{
   if(!entry.isIntersecting||started)return; started=true;
   const start=performance.now();
   const animate=now=>{const progress=Math.min((now-start)/duration,1);const eased=1-Math.pow(1-progress,4);setCount(Math.round(value*eased));if(progress<1)frame=requestAnimationFrame(animate);};
   frame=requestAnimationFrame(animate); observer.disconnect();
  },{threshold:.35});
  observer.observe(node);
  return()=>{observer.disconnect();cancelAnimationFrame(frame)};
 },[value,duration]);
 return <span ref={ref}>{count.toLocaleString('en-ZA')}{suffix}</span>;
}
function App(){
 const [propertyData,PropertyData]=useState(homes);
 const [apiReady,ApiReady]=useState(false);
 useEffect(()=>{fetch('/api/properties').then(response=>{if(!response.ok)throw new Error('API unavailable');return response.json()}).then(rows=>{PropertyData(rows);ApiReady(true)}).catch(()=>{PropertyData(homes);ApiReady(false)})},[]);
 const [query,Q]=useState(''),[type,T]=useState('Any type'),[min,N]=useState(''),[max,M]=useState(''),[beds,B]=useState('Any'),[view,V]=useState('list'),[tab,Tab]=useState('Discover'),[detail,D]=useState(null),[contact,C]=useState(false),[saved,S]=useState(JSON.parse(localStorage.getItem('harbor-saved')||'[]')),[toast,Toast]=useState(''),[menu,MenuOpen]=useState(false),[sort,Sort]=useState('recommended'),[compare,Compare]=useState([]),[recent,Recent]=useState(JSON.parse(localStorage.getItem('harbor-recent')||'[]'));
 const notify=s=>{Toast(s);setTimeout(()=>Toast(''),2600)};
 const toggle=id=>{const next=saved.includes(id)?saved.filter(x=>x!==id):[...saved,id];S(next);localStorage.setItem('harbor-saved',JSON.stringify(next));};
 const openHome=p=>{D(p);const next=[p.id,...recent.filter(id=>id!==p.id)].slice(0,4);Recent(next);localStorage.setItem('harbor-recent',JSON.stringify(next));};
 const toggleCompare=id=>{if(compare.includes(id))Compare(compare.filter(x=>x!==id));else if(compare.length<3)Compare([...compare,id]);else notify('Compare up to three homes at a time.');};
 const results=useMemo(()=>propertyData.filter(p=>(!query||`${p.name} ${p.area} ${p.type}`.toLowerCase().includes(query.toLowerCase()))&&(type==='Any type'||p.type===type)&&(!min||p.price>=+min)&&(!max||p.price<=+max)&&(beds==='Any'||p.beds>=+beds)&&(tab!=='Saved'||saved.includes(p.id))).sort((a,b)=>sort==='price-low'?a.price-b.price:sort==='price-high'?b.price-a.price:sort==='newest'?a.days-b.days:0),[propertyData,query,type,min,max,beds,tab,saved,sort]);
 return <div className="app">
 <header><a className="logo" onClick={()=>Tab('Discover')}><b>H</b><span>harbor<small>ESTATES</small></span></a><nav className={menu?'open':''}><button className={tab==='Discover'?'active':''} onClick={()=>Tab('Discover')}>Discover</button><button className={tab==='Saved'?'active':''} onClick={()=>Tab('Saved')}>Saved homes <i>{saved.length}</i></button><button className={tab==='Agents'?'active':''} onClick={()=>Tab('Agents')}>For agents</button></nav><button className="list-property" onClick={()=>Tab('Agents')}>List your property <ArrowUpRight size={15}/></button><button className="hamb" onClick={()=>MenuOpen(!menu)}><Menu/></button></header>
 {tab==='Agents'?<main className="dashboard"><div className="eyebrow">HARBOR ESTATES · AGENT SPACE</div><h1>Your property<br/><em>workspace.</em></h1><p>Manage listings and keep track of buyer interest.</p><div className="metrics">{[['Total listing views',12480,'↗ 12.8% this month'],['Property saves',386,'Across active listings'],['New enquiries',42,'8 awaiting response']].map(x=><div className="metric-card"><small>{x[0]}</small><strong><CountUp value={x[1]} duration={1800}/></strong><span>{x[2]}</span></div>)}</div><section className="panel"><div className="section-top"><div><div className="eyebrow">YOUR PORTFOLIO</div><h2>Active listings</h2></div><button className="dark" onClick={()=>notify('Listing management will be available in a future update.')}><Plus size={16}/> Add a listing</button></div>{propertyData.slice(0,3).map(p=><div className="agent-row"><img src={img(p.photo,200)}/><b>{p.name}<small>{p.area}</small></b><span><Eye size={14}/> {p.id*173+280} views</span><span><Heart size={14}/> {p.id*12+8} saves</span><i>Live</i></div>)}</section><section className="panel"><div className="eyebrow">LEAD MANAGEMENT</div><h2>Recent enquiries</h2>{['Sam Taylor · Clifton Residence','Priya Naidoo · Sea Point Apartment','Michael Brown · Constantia Garden Estate'].map(x=><div className="lead">{x}<button onClick={()=>notify('Connect an email provider to reply to leads.')}>Reply ↗</button></div>)}</section><p className="demo">{apiReady?'Listings and enquiries are connected to SQLite.':'Start the API to connect listings and enquiries.'} Agent metrics remain sample data.</p></main>:<>
 <main>{tab === 'Saved' ? (
  <SavedHero savedCount={saved.length} onDiscover={() => Tab('Discover')} />
) : (
  <section className="hero">
    <div className="hero-copy">
      <div className="eyebrow">
        <i /> A MORE CONSIDERED WAY TO FIND HOME
      </div>
      <h1>
        Find a place
        <br />
        to <em>belong.</em>
      </h1>
      <p>
        Thoughtful homes. Exceptional locations.
        <br />
        A better way to find your next chapter.
      </p>
      <div className="stats">
        <div>
          <b><CountUp value={240} suffix="+" /></b>
          <small>Curated properties</small>
        </div>
        <div>
          <b><CountUp value={18} /></b>
          <small>Neighbourhoods</small>
        </div>
        <div>
          <b><CountUp value={98} suffix="%" /></b>
          <small>Client satisfaction</small>
        </div>
      </div>
    </div>
    <div className="hero-img">
      <img
        src={img('photo-1600607687939-ce8a6c25118c', 1400)}
        alt="Modern luxury home"
      />
      <div>
        <small>THE ART OF LIVING WELL</small>
        <b>Spaces that feel like you.</b>
      </div>
    </div>
  </section>
)}
 <section className="search"><div className="search-title"><small>LET'S FIND YOUR PLACE</small><b>What are you looking for?</b></div><div className="fields"><label className="location"><MapPin/><span><small>LOCATION OR KEYWORD</small><input placeholder="City, suburb or property name" value={query} onChange={e=>Q(e.target.value)}/></span></label><label><small>PROPERTY TYPE</small><select value={type} onChange={e=>T(e.target.value)}><option>Any type</option><option>House</option><option>Apartment</option></select></label><label><small>MINIMUM PRICE</small><select value={min} onChange={e=>N(e.target.value)}><option value="">No minimum</option><option value="2000000">R 2 million</option><option value="4000000">R 4 million</option><option value="6000000">R 6 million</option><option value="10000000">R 10 million</option></select></label><label><small>MAXIMUM PRICE</small><select value={max} onChange={e=>M(e.target.value)}><option value="">No maximum</option><option value="3000000">R 3 million</option><option value="5000000">R 5 million</option><option value="8000000">R 8 million</option><option value="15000000">R 15 million</option></select></label><button className="search-btn" onClick={()=>document.getElementById('homes').scrollIntoView({behavior:'smooth'})}><Search/> Search</button></div><div className="filterline"><span><SlidersHorizontal size={14}/> Refine your search</span><select value={beds} onChange={e=>B(e.target.value)}><option value="Any">Any bedrooms</option>{[1,2,3,4].map(n=><option value={n}>{n}+ bedrooms</option>)}</select><button onClick={()=>{Q('');T('Any type');N('');M('');B('Any')}}>Clear all filters</button><small>{results.length} homes matching your search</small></div></section>
 {tab==='Discover'&&<Neighbourhoods onExplore={name=>{Q(name);document.getElementById('homes')?.scrollIntoView({behavior:'smooth'});}} homes={propertyData}/>}
 {recent.length>0&&<section className="recent-section"><div className="eyebrow">PICK UP WHERE YOU LEFT OFF</div><div className="recent-row">{recent.map(id=>propertyData.find(p=>p.id===id)).filter(Boolean).map(p=><button onClick={()=>openHome(p)}><img src={img(p.photo,300)}/><span><b>{p.name}</b><small>{zar(p.price)} · {p.area}</small></span></button>)}</div></section>}
 <section className="listings" id="homes"><div className="section-top"><div><div className="eyebrow">A PLACE FOR EVERY CHAPTER</div><h2>{tab==='Saved'?'Your saved homes':'Explore exceptional homes'}</h2><p>{tab==='Saved'?'The properties you have your eye on.':'A handpicked collection of homes across Cape Town.'}</p></div><div className="listing-tools"><label className="sort-control">Sort by <select value={sort} onChange={e=>Sort(e.target.value)}><option value="recommended">Recommended</option><option value="newest">Newest</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select></label><div className="toggle"><button className={view==='list'?'chosen':''} onClick={()=>V('list')}><List size={15}/> List</button><button className={view==='map'?'chosen':''} onClick={()=>V('map')}><MapIcon size={15}/> Map</button></div></div></div>
 {view==='list'?<div className="grid">{results.map(p=><article className="card reveal"><div className="card-img" onClick={()=>openHome(p)}><img src={img(p.photo)}/><span>{p.badge}</span><small className="photo-count">▧ {p.photos.length} photos</small><button onClick={e=>{e.stopPropagation();toggle(p.id)}} className={saved.includes(p.id)?'heart saved':'heart'}><Heart fill={saved.includes(p.id)?'currentColor':'none'}/></button></div><div className="card-info"><div className="price">{zar(p.price)} <small>For sale</small></div><h3 onClick={()=>openHome(p)}>{p.name}</h3><p><MapPin size={14}/>{p.area}</p><div className="specs"><span><BedDouble/>{p.beds} beds</span><span><Bath/>{p.baths} baths</span><span><Ruler/>{p.size} m²</span></div><div className="card-foot"><small>Listed {p.days===1?'yesterday':p.days+' days ago'}</small><button onClick={()=>openHome(p)}>View property <ArrowUpRight size={14}/></button></div><button className={compare.includes(p.id)?'compare-chip selected':'compare-chip'} onClick={()=>toggleCompare(p.id)}><GitCompare size={13}/>{compare.includes(p.id)?'Added to compare':'Compare'}</button></div></article>)}</div>:<MapResults results={results} open={openHome}/>}
 {!results.length&&<div className="empty"><h3>No homes found just yet</h3><p>Try adjusting your filters or explore all available properties.</p><button className="dark" onClick={()=>{Q('');T('Any type');N('');M('');B('Any');Tab('Discover')}}>Show all homes</button></div>}
 <div className="load">Showing {results.length} of {tab==='Saved'?saved.length:propertyData.length} curated properties <button onClick={()=>notify('You are all caught up — more homes are coming soon.')}>Explore all homes <ArrowUpRight size={14}/></button></div></section>
 {compare.length>0&&<div className="compare-bar"><span><GitCompare size={16}/> {compare.length} of 3 homes selected</span><button onClick={()=>Compare([])}>Clear</button><button className="dark" onClick={()=>document.getElementById('compare-table')?.scrollIntoView({behavior:'smooth'})}>Compare homes <ArrowUpRight size={14}/></button></div>}
 {compare.length>0&&<CompareTable homes={compare.map(id=>homes.find(p=>p.id===id)).filter(Boolean)} clear={()=>Compare([])}/>}
 <section className="cta"><div><small>{tab === 'Saved' ? 'NEED A LITTLE MORE INSPIRATION?' : 'YOUR NEXT CHAPTER STARTS HERE'}</small><h2>{tab === 'Saved' ? <>Your next favourite<br/>might be one click away.</> : <>Good things happen<br/>when you feel at home.</>}</h2><p>{tab === 'Saved' ? 'Keep exploring and add homes to your personal shortlist.' : 'Have a question? Our team is here to help.'}</p></div><button onClick={() => tab === 'Saved' ? Tab('Discover') : C(true)}>{tab === 'Saved' ? 'Explore more homes' : 'Talk to our team'} <ArrowUpRight/></button></section></main><footer><div className="logo"><b>H</b><span>harbor<small>ESTATES</small></span></div><span>© 2026 Harbor Estates. Find your place.</span><span>Privacy　 Terms　 Contact</span></footer></>}
 {detail&&<div className="overlay" onClick={()=>D(null)}><div className="detail" onClick={e=>e.stopPropagation()}><button className="close" onClick={()=>D(null)}><X/></button><PropertyGallery property={detail}/><div className="detail-body"><div><div className="eyebrow">{detail.badge.toUpperCase()} · LISTED {detail.days} DAYS AGO</div><h2>{detail.name}</h2><p className="muted"><MapPin size={15}/>{detail.area}</p><h2>{zar(detail.price)}</h2><div className="specs"><span><BedDouble/>{detail.beds} bedrooms</span><span><Bath/>{detail.baths} bathrooms</span><span><Ruler/>{detail.size} m²</span></div><h3>About this property</h3><p className="description">{detail.desc}</p><div className="map-placeholder"><MapPin/> Approximate location · {detail.area}</div></div><aside><b>{detail.agent}</b><small>Verified property specialist <CheckCircle2 size={13}/></small><button className="dark full" onClick={()=>C(true)}>Enquire about this home <ArrowUpRight/></button><a className="whatsapp-link" target="_blank" rel="noreferrer" href={`https://wa.me/${detail.phone.replace(/\D/g,'')}?text=${encodeURIComponent(`Hi, I'm interested in ${detail.name} at ${detail.area}. Could you please provide more information?`)}`}>Chat on WhatsApp <ArrowUpRight size={14}/></a><p><Phone size={14}/> {detail.phone}</p><button className="save" onClick={()=>toggle(detail.id)}><Heart size={15}/> {saved.includes(detail.id)?'Saved to favourites':'Save this property'}</button></aside></div></div></div>}
 {contact&&<Contact property={detail} close={()=>C(false)} notify={notify}/>}
 {toast&&<div className="toast"><CheckCircle2 size={17}/>{toast}</div>}
 </div>
}
function SavedHero({ savedCount, onDiscover }) {
  return (
    <section className="saved-hero">
      <div className="saved-hero-copy">
        <div className="eyebrow saved-eyebrow">
          <i /> YOUR PERSONAL COLLECTION
        </div>

        <h1>
          Homes worth
          <br />
          <em>holding onto.</em>
        </h1>

        <p>
          Your favourite properties, all in one place. Take your time,
          compare your options and find the home that feels right.
        </p>

        <div className="saved-summary">
          <div className="saved-summary-icon">
            <Heart size={21} />
          </div>
          <div className="saved-summary-copy">
            <strong><CountUp value={savedCount} duration={1100} /></strong>
            <span>{savedCount === 1 ? 'Home saved' : 'Homes saved'}</span>
          </div>
        </div>

        <button className="saved-browse-btn" onClick={onDiscover}>
          Discover more homes
          <ArrowUpRight size={16} />
        </button>
      </div>

      <div className="saved-hero-visual">
        <img
          src={img('photo-1600566753086-00f18fb6b3ea', 1400)}
          alt="Warm, contemporary home interior"
        />
        <div className="saved-visual-caption">
          <span>A PLACE TO COME BACK TO</span>
          <strong>Your next chapter starts here.</strong>
        </div>
        <div className="saved-floating-card">
          <Heart size={17} fill="currentColor" />
          <span>
            <strong>Your favourites</strong>
            <small>Thoughtfully collected.</small>
          </span>
        </div>
      </div>
    </section>
  );
}

function PropertyGallery({property}){
 const [active,SetActive]=useState(0);
 const [fullscreen,Fullscreen]=useState(false);
 const photos=property.photos?.length?property.photos:[property.photo];
 const move=direction=>SetActive(index=>(index+direction+photos.length)%photos.length);
 useEffect(()=>{if(!fullscreen)return;const onKey=e=>{if(e.key==='Escape')Fullscreen(false);if(e.key==='ArrowLeft')move(-1);if(e.key==='ArrowRight')move(1);};window.addEventListener('keydown',onKey);return()=>window.removeEventListener('keydown',onKey);},[fullscreen,photos.length]);
 const photoView=<><img key={photos[active]} src={img(photos[active],1800)} alt={`${property.name} photo ${active+1}`}/><div className="gallery-topline"><span>PROPERTY GALLERY</span><b>{String(active+1).padStart(2,'0')} <i>/</i> {String(photos.length).padStart(2,'0')}</b></div><button className="gallery-arrow previous" onClick={e=>{e.stopPropagation();move(-1)}} aria-label="Previous photo"><ChevronLeft/></button><button className="gallery-arrow next" onClick={e=>{e.stopPropagation();move(1)}} aria-label="Next photo"><ChevronRight/></button><span className="gallery-caption">{property.name} · {property.area}</span></>;
 return <div className="property-gallery">
  <div className="gallery-main" onClick={()=>Fullscreen(true)} role="button" tabIndex="0" onKeyDown={e=>e.key==='Enter'&&Fullscreen(true)}>{photoView}<button className="gallery-expand" onClick={e=>{e.stopPropagation();Fullscreen(true)}} aria-label="Open fullscreen gallery"><Maximize2 size={16}/></button></div>
  <div className="gallery-thumbs">{photos.map((photo,index)=><button key={photo+index} className={active===index?'active':''} onClick={()=>SetActive(index)} aria-label={`View photo ${index+1}`}><img src={img(photo,300)} alt=""/></button>)}<span>{photos.length} images</span></div>
  {fullscreen&&<div className="lightbox" onClick={()=>Fullscreen(false)}><button className="lightbox-close" onClick={()=>Fullscreen(false)} aria-label="Close fullscreen gallery"><X/></button><div className="lightbox-count">{active+1} of {photos.length}</div><button className="gallery-arrow previous" onClick={e=>{e.stopPropagation();move(-1)}} aria-label="Previous photo"><ChevronLeft/></button><img key={photos[active]} onClick={e=>e.stopPropagation()} src={img(photos[active],2000)} alt={`${property.name} photo ${active+1}`}/><button className="gallery-arrow next" onClick={e=>{e.stopPropagation();move(1)}} aria-label="Next photo"><ChevronRight/></button></div>}
 </div>
}

function Neighbourhoods({homes,onExplore}){
 const areas=[['Camps Bay','photo-1515263487990-61b07816b324','Coastal living beneath the Twelve Apostles.'],['Sea Point','photo-1511818966892-d7d671e672a2','A vibrant promenade-side community.'],['Constantia','photo-1600047509807-ba8f99d2cdde','Leafy estates, vineyards and quiet lanes.'],['Claremont','photo-1600607687939-ce8a6c25118c','A lively southern suburb with room to grow.'],['Gardens','photo-1600566753190-17f0baa2a6c3','City energy framed by mountain views.'],['Green Point','photo-1600607687920-4e2a09cf159d','Urban ease close to the ocean and stadium.']];
 return <section className="neighbourhood-section"><div className="section-top"><div><div className="eyebrow">FIND YOUR CORNER OF THE CITY</div><h2>Explore Cape Town</h2><p>Get to know the neighbourhoods that make the city feel like home.</p></div></div><div className="neighbourhood-grid">{areas.map(([name,photo,desc])=>{const count=homes.filter(p=>p.area.toLowerCase().includes(name.toLowerCase())).length;const matches=homes.filter(p=>p.area.toLowerCase().includes(name.toLowerCase()));const average=matches.length?Math.round(matches.reduce((sum,p)=>sum+p.price,0)/matches.length):0;return <article className="neighbourhood-card" style={{backgroundImage:`linear-gradient(0deg,#17231ce8,transparent 78%),url(${img(photo,800)})`}}><small>{count||'New'} LISTINGS</small><h3>{name}</h3><p>{desc}</p><div><b>{average?zar(average):'Explore area'}</b><span>{average?'Average asking price':'Discover homes'}</span></div><button onClick={()=>onExplore(name)}>Explore homes <ArrowUpRight size={14}/></button></article>})}</div></section>
}

function CompareTable({homes,clear}){return <section className="compare-table" id="compare-table"><div className="section-top"><div><div className="eyebrow">SIDE BY SIDE</div><h2>Compare homes</h2></div><button onClick={clear} aria-label="Clear comparison"><X size={17}/></button></div><div className="compare-scroll"><table><thead><tr><th>Property</th>{homes.map(p=><th><img src={img(p.photo,360)}/><b>{p.name}</b></th>)}</tr></thead><tbody>{[['Price',p=>zar(p.price)],['Bedrooms',p=>p.beds],['Bathrooms',p=>p.baths],['Location',p=>p.area],['Property size',p=>`${p.size} m²`]].map(([label,value])=><tr><th>{label}</th>{homes.map(p=><td>{value(p)}</td>)}</tr>)}</tbody></table></div></section>}

function MapResults({results,open}){return <div className="map-layout"><div className="map-canvas"><div className="water">ATLANTIC OCEAN</div><span className="map-label a">CAMPS BAY</span><span className="map-label b">CAPE TOWN CBD</span><span className="map-label c">GARDENS</span>{results.map((p,i)=><button className="pin" style={{left:(18+(i*17)%72)+'%',top:(25+(i*23)%55)+'%'}} onClick={()=>open(p)}>{zar(p.price)}</button>)}</div><div className="map-list"><div className="eyebrow">MAP RESULTS</div><h3>{results.length} properties in this area</h3>{results.map(p=><button onClick={()=>open(p)}><img src={img(p.photo,200)}/><span><b>{zar(p.price)}</b><small>{p.name}</small><small>{p.beds} beds · {p.size} m²</small></span>›</button>)}</div></div>}
function Contact({property,close,notify}){
 const [sent,Sent]=useState(false),[error,ErrorMessage]=useState(''),[submitting,Submitting]=useState(false);
 const submit=async event=>{event.preventDefault();ErrorMessage('');Submitting(true);const form=new FormData(event.currentTarget);try{const response=await fetch('/api/enquiries',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:form.get('name'),email:form.get('email'),phone:form.get('phone'),message:form.get('message'),propertyId:property?.id??null})});const result=await response.json();if(!response.ok)throw new Error(result.error||'Unable to submit your enquiry.');Sent(true);notify('Your enquiry has been saved.')}catch(err){ErrorMessage(err.message==='Failed to fetch'?'The enquiry service is unavailable. Please try again shortly.':err.message)}finally{Submitting(false)}};
 return <div className="overlay" onClick={close}><div className="contact" onClick={e=>e.stopPropagation()}><button className="close" onClick={close}><X/></button>{sent?<><CheckCircle2 className="success"/><h2>Enquiry received.</h2><p>Thanks for reaching out. Our team will be in touch shortly.</p><button className="dark full" onClick={close}>Done</button></>:<><div className="eyebrow">LET'S TALK PROPERTY</div><h2>Make the next move.</h2><p>Send an enquiry{property?' about '+property.name:''} and we'll get back to you.</p><form onSubmit={submit}><label>Your name<input name="name" required placeholder="Jordan Smith"/></label><label>Email address<input name="email" type="email" required placeholder="you@example.com"/></label><label>Phone number<input name="phone" placeholder="+27"/></label><label>How can we help?<textarea name="message" rows="3" defaultValue={property?`I'm interested in ${property.name}. Please contact me.`:''}/></label>{error&&<p role="alert">{error}</p>}<button className="dark full" disabled={submitting}>{submitting?'Sending…':<>Send enquiry <ArrowUpRight/></>}</button><small>Your details are only used to respond to your enquiry.</small></form></>}</div></div>
}
createRoot(document.getElementById('root')).render(<App/>);
