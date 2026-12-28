import React from 'react'
export function Distribution({counts,labels,title,onSelect}){
 const total=counts.reduce((n,x)=>n+x,0)
 if(!total)return null
 const colors=['var(--good)','var(--muted)','var(--bad)']
 const Tag=onSelect?'button':'span'
 return <div className="dist-strip"><strong>{title} · {total}</strong>
 <div className="dist-bar">{counts.map((n,i)=><i key={i} style={{flex:n,background:colors[i]}}/>)}</div>
 {counts.map((n,i)=><Tag key={i} style={{color:colors[i]}} onClick={onSelect?()=>onSelect(labels[i]):undefined}>{labels[i]} {n}</Tag>)}</div>
}
