export async function fetchText(url,{timeout=8,bearer,payload,agent='Mozilla/5.0',maxBytes=4_000_000}={}){
 if(!url.startsWith('https://'))throw Error('HTTPS required')
 const headers={'User-Agent':agent}
 if(payload) Object.assign(headers,{'Content-Type':'application/json',Accept:'application/json'})
 if(bearer)headers.Authorization='Bearer '+bearer
 const res=await fetch(url,{headers,method:payload?'POST':'GET',body:payload?JSON.stringify(payload):undefined,redirect:'error',signal:AbortSignal.timeout(timeout*1000)})
 if(!res.ok){await res.body?.cancel();throw Error('HTTP '+res.status)}
 const reader=res.body.getReader(),decoder=new TextDecoder()
 let result='',size=0
 for(;;){const {done,value}=await reader.read();if(done)break
 if((size+=value.length)>maxBytes){await reader.cancel();throw Error('超出大小限制')}
 result+=decoder.decode(value,{stream:true})}
 return result+decoder.decode()
}
