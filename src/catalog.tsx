import { useEffect, useMemo, useState } from 'react';
export type Product = { id:string; name:string; description:string|null; category:string; status:string; material:string|null; color:string|null; print_time:string|null; price:number|null; published:boolean; photo_path:string|null; video_path:string|null };
type GetMedia = (path:string,force?:boolean)=>Promise<string>;
type Favorites = { favoriteIds:string[]; onFavorite:(id:string)=>void };
const currency=(value:number|null)=>value==null?'':new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR'}).format(value);
function useMedia(path:string|null,getMedia:GetMedia){
 const [attempt,setAttempt]=useState(0),[url,setUrl]=useState(''),[error,setError]=useState(false);
 useEffect(()=>{let active=true;setUrl('');setError(false);if(path)getMedia(path,attempt>0).then(v=>{if(active)setUrl(v)}).catch(()=>{if(active)setError(true)});return()=>{active=false}},[path,getMedia,attempt]);
 return {url,error,onError:()=>setError(true),retry:()=>setAttempt(n=>n+1)};
}
function Photo({p,getMedia}:{p:Product;getMedia:GetMedia}){
 const m=useMedia(p.photo_path,getMedia);
 if(!p.photo_path)return <div className="placeholder">Sin imagen</div>;
 if(m.error)return <div className="placeholder">Imagen no disponible <button className="btn" type="button" onClick={e=>{e.preventDefault();e.stopPropagation();m.retry()}}>Reintentar</button></div>;
 if(!m.url)return <div className="placeholder">Cargando imagen…</div>;
 return <img src={m.url} alt={p.name} decoding="async" onError={m.onError}/>;
}
function useFavorites({favoriteIds,onFavorite}:Favorites){
 const [ids,setIds]=useState(()=>new Set(favoriteIds));
 return {ids,toggle:(id:string)=>{onFavorite(id);setIds(previous=>{const next=new Set(previous);if(next.has(id))next.delete(id);else next.add(id);return next})}};
}
function Heart({on,action,compact=false}:{on:boolean;action:()=>void;compact?:boolean}){
 return <button type="button" className={compact?'heart':'btn favorite-action'} aria-pressed={on} aria-label={on?'Quitar de favoritos':'Añadir a favoritos'} title={on?'Quitar de favoritos':'Añadir a favoritos'} onClick={action}>{compact?(on?'♥':'♡'):(on?'♥ En favoritos':'♡ Añadir a favoritos')}</button>;
}
type CatalogProps=Favorites&{products:Product[];categories:string[];onlyFavorites:boolean;configured:boolean;loadError:string;initialSort:string;initialQuery:string;initialCategory:string;onSort:(v:string)=>void;onQuery:(v:string)=>void;onCategory:(v:string)=>void;getMedia:GetMedia;retry:()=>Promise<void>};
export function Catalog(p:CatalogProps){
 const [query,setQuery]=useState(p.initialQuery),[sort,setSort]=useState(p.initialSort),[category,setCategory]=useState(p.initialCategory);
 const fav=useFavorites(p);
 const categories=['Todo',...new Set([...p.categories,...p.products.filter(x=>x.published).map(x=>x.category)].filter(x=>x!=='Todo'))];
 const products=useMemo(()=>{const q=query.trim().toLocaleLowerCase('es');const rows=p.products.filter(x=>x.published&&(!p.onlyFavorites||fav.ids.has(x.id))&&(category==='Todo'||x.category===category)&&[x.name,x.description,x.material,x.category,x.color].join(' ').toLocaleLowerCase('es').includes(q));if(sort==='name')rows.sort((a,b)=>a.name.localeCompare(b.name,'es'));if(sort==='price')rows.sort((a,b)=>(a.price??Infinity)-(b.price??Infinity));return rows},[p.products,p.onlyFavorites,fav.ids,query,category,sort]);
 return <><h1>{p.onlyFavorites?'Favoritos':'Catálogo'}</h1>{p.onlyFavorites&&<p className="muted">Guardados en este navegador.</p>}
 {!p.configured?<p className="notice">Catálogo pendiente de conectar a Supabase.</p>:p.loadError?<><p role="alert" className="error">{p.loadError}</p><button className="btn" onClick={()=>void p.retry()}>Reintentar</button></>:<>
 <div className="toolbar"><input type="search" aria-label="Buscar productos" placeholder="Buscar por nombre, material o categoría…" value={query} onChange={e=>{setQuery(e.target.value);p.onQuery(e.target.value)}}/><select aria-label="Orden" value={sort} onChange={e=>{setSort(e.target.value);p.onSort(e.target.value)}}><option value="new">Más recientes</option><option value="name">Nombre A–Z</option><option value="price">Precio menor</option></select></div>
 <div className="tabs">{categories.map(c=><button type="button" key={c} className={'tab'+(category===c?' active':'')} aria-pressed={category===c} onClick={()=>{setCategory(c);p.onCategory(c)}}>{c}</button>)}</div>
 <small>{products.length} productos</small><div className="grid">{products.length===0?<p className="empty">{p.onlyFavorites?'Todavía no tienes favoritos.':'No hay productos que mostrar.'}</p>:products.map(x=><article className="tile-wrap" key={x.id}><a className="tile" href={'#/producto/'+x.id}><Photo p={x} getMedia={p.getMedia}/><h2>{x.name}</h2><div className="meta"><span>{x.category} · {x.status}</span><strong>{currency(x.price)}</strong></div></a><Heart compact on={fav.ids.has(x.id)} action={()=>fav.toggle(x.id)}/></article>)}</div></>}</>;
}
function Video({path,getMedia}:{path:string;getMedia:GetMedia}){const m=useMedia(path,getMedia);return <section><h2>Vídeo de impresión</h2>{m.error?<p className="error">Vídeo no disponible. <button className="btn" onClick={m.retry}>Reintentar</button></p>:m.url?<video src={m.url} controls preload="metadata" playsInline onError={m.onError}/>:<p className="muted">Cargando vídeo…</p>}</section>}
export function ProductDetail(p:Favorites&{product?:Product;wallapopUrl:string|null;getMedia:GetMedia}){
 const fav=useFavorites(p);const x=p.product;
 if(!x)return <><a href="#/">← Catálogo</a><h1>Producto no disponible</h1></>;
 return <><a href="#/">← Catálogo</a><div className="detail"><Photo p={x} getMedia={p.getMedia}/><div><small>{x.category} · {x.status}</small><h1>{x.name}</h1><div className="price">{currency(x.price)}</div><p>{x.description}</p>{[['Material',x.material],['Color',x.color],['Tiempo de impresión',x.print_time]].map(([label,value])=>value?<p key={label}><strong>{label}: </strong>{value}</p>:null)}<div className="actions"><Heart on={fav.ids.has(x.id)} action={()=>fav.toggle(x.id)}/><a className="btn" href={'#/comentarios/'+x.id}>Comentar</a>{p.wallapopUrl&&<a href={p.wallapopUrl} className="btn wallapop" target="_blank" rel="noopener noreferrer">Ver en Wallapop ↗</a>}</div></div></div>{x.video_path&&<Video path={x.video_path} getMedia={p.getMedia}/>}</>;
}
