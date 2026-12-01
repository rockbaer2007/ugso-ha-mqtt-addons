export function attachBlockCatalog({button,dialog,frame,getLanguage}) {
  const close=()=>{if(dialog.open)dialog.close();};
  button.addEventListener('click',()=>{
    if(dialog.open)return;
    const url=new URL('./block-catalog.html',import.meta.url);
    url.searchParams.set('lang',getLanguage());url.searchParams.set('embedded','1');
    frame.src=url.href;dialog.showModal();
  });
  dialog.querySelector('[data-catalog-close]').addEventListener('click',close);
  dialog.addEventListener('close',()=>{frame.src='about:blank';button.focus();});
  const message=event=>{
    if(event.source===frame.contentWindow&&event.origin===location.origin&&event.data?.type==='logic-studio-catalog-close')close();
  };
  window.addEventListener('message',message);
  return ()=>window.removeEventListener('message',message);
}
