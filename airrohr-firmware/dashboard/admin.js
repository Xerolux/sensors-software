for(const link of all('.tools a')){
 if(link.pathname===location.pathname)link.setAttribute('aria-current','page')
}
for(const field of all('td input:not([type=hidden])')){
 const label=field.closest('td').previousElementSibling
 if(label&&!field.getAttribute('aria-label'))field.setAttribute('aria-label',label.textContent.trim())
}
if(location.pathname==='/debug'){
 const log=$('#slog')
 if(log)log.scrollTop=log.scrollHeight
 const selected=new URLSearchParams(location.search).get('lvl')
 for(const link of all('.levels a')){
  if(new URL(link.href).searchParams.get('lvl')===selected)link.setAttribute('aria-current','page')
 }
}
