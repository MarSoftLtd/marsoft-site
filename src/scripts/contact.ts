document.querySelectorAll<HTMLFormElement>('[data-contact-form]').forEach(form=>{
  const ro=form.dataset.lang!=='en';const status=form.querySelector<HTMLElement>('.form-status')!;const button=form.querySelector<HTMLButtonElement>('[type=submit]')!;const fallback=form.querySelector<HTMLAnchorElement>('.email-fallback')!;
  let key=crypto.randomUUID();let configured=false;
  const topic=form.elements.namedItem('topic') as HTMLSelectElement;const app=form.elements.namedItem('app') as HTMLSelectElement;
  const params=new URLSearchParams(location.search);for(const field of [topic,app]){const value=params.get(field.name);if(value&&[...field.options].some(o=>o.value===value))field.value=value;}
  const update=()=>{app.required=topic.value==='support';const data=new FormData(form);const subject=`MarSoft / ${data.get('topic')}${data.get('app')?' / '+data.get('app'):''}`;const body=`${data.get('name')||''}\n${data.get('email')||''}\n\n${data.get('message')||''}`;fallback.href=`mailto:${form.dataset.recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;};
  form.addEventListener('input',update);form.addEventListener('change',update);update();
  fetch('/api/contact/status').then(r=>r.ok?r.json():{configured:false}).then(data=>{configured=data.configured;button.disabled=!configured;if(!configured){status.textContent=ro?'Trimiterea prin formular este momentan indisponibilă. Poți trimite mesajul prin aplicația de e-mail.':'Form delivery is currently unavailable. You can send your message through your email app.';}}).catch(()=>{button.disabled=true;status.textContent=ro?'Serviciul de trimitere nu este disponibil. Folosește e-mailul direct.':'The delivery service is unavailable. Use email directly.';});
  form.addEventListener('submit',async e=>{
    e.preventDefault();if(!form.reportValidity()||!configured)return;button.disabled=true;status.dataset.state='';status.textContent=ro?'Se trimite…':'Sending…';
    const data=Object.fromEntries(new FormData(form));data.lang=form.dataset.lang||'ro';
    try{const response=await fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json','Idempotency-Key':key},body:JSON.stringify({...data,acknowledge:data.acknowledge==='on'})});const result=await response.json();if(!response.ok||!result.ok)throw new Error(result.error||'delivery');status.dataset.state='success';status.textContent=ro?'Mesajul a fost acceptat de serverul de e-mail. Referință: '+result.reference:'The mail server accepted your message. Reference: '+result.reference;form.reset();key=crypto.randomUUID();update();}
    catch(error){status.dataset.state='error';status.textContent=ro?'Mesajul nu a fost trimis. Verifică informațiile sau folosește adresa de e-mail.':'The message was not sent. Check the information or use the email address.';}
    finally{button.disabled=false;}
  });
});
// Keep form context when switching language on statically generated pages.
document.querySelectorAll<HTMLAnchorElement>('.languages a').forEach(link=>{const target=new URL(link.href);target.search=location.search;link.href=target.href;});
