for(const link of all('.tools a')){
 if(link.pathname===location.pathname)link.setAttribute('aria-current','page')
}
for(const field of all('td input:not([type=hidden])')){
 const label=field.closest('td').previousElementSibling
 if(label&&!field.getAttribute('aria-label'))field.setAttribute('aria-label',label.textContent.trim())
}
const log=$('#slog')
if(log){
 async function readLog(){
  try{
   if(document.hidden)return
   const response=await fetch('/serial',{cache:'no-store'})
   if(response.ok){
    log.textContent=(log.textContent+await response.text()).slice(-32768)
    log.scrollTop=log.scrollHeight
   }
  }catch{}finally{setTimeout(readLog,3000)}
 }
 readLog()
}
