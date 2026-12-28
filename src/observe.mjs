export function draftFrom(message,thread,assets){
 const question=message.question||''
 const candidates=assets.filter(a=>new RegExp('\\b'+a.code+'\\b','i').test(question))
 const code=candidates.length>1?'':candidates[0]?.code||message.code||''
 const example=message.article==='chip-supply'&&code==='NVDA'
 const words={'低于':'<','小于':'<','跌破':'<','高于':'>','大于':'>','超过':'>','突破':'>','不低于':'>=','大于等于':'>=','大于或等于':'>=','至少':'>=','不高于':'<=','不超过':'<=','小于等于':'<=','小于或等于':'<=','至多':'<=','等于':'=','≥':'>=','≤':'<='}
 const found=[...question.matchAll(/(不低于|不高于|不超过|小于或?等于|大于或?等于|至少|至多|低于|小于|跌破|高于|大于|超过|突破|等于|>=|<=|>|<|=|≥|≤)\s*[¥￥$]?\s*(\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?)(?![\d.]|\s*[%％万亿])/g)]
 const match=found.length===1&&code?found[0]:null
 const preset=example&&!found.length&&!/价格|低于|高于|阈值|提醒|监控/.test(question)
 return {code,title:(code?code+' ':'')+'价格观察',threshold:match?Number(match[2].replaceAll(',','')):preset?125:'',op:match?words[match[1]]||match[1]:preset?'>=':'',source:example?'sample':'public',thread}
}
