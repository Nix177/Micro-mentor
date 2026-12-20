// A private calendar reminder. No Firebase writes or invitations.
export function prepareSession(title){
  const modal=document.createElement('dialog');
  modal.setAttribute('aria-labelledby','slot-title');
  modal.style.cssText='color:#f8fbff;background:#121f34;border:1px solid #53637e;border-radius:20px;margin:auto;width:min(92vw,430px);padding:22px;box-sizing:border-box;max-height:90dvh;overflow:auto;color-scheme:dark';
  modal.innerHTML='<form><h2 id="slot-title" style="font-size:1.25rem;font-weight:700">Préparer une session de 3 min</h2><p id="subject" style="margin:10px 0;overflow-wrap:anywhere;color:#c8d6ef"></p><label>Début en heure locale<input style="display:block;margin-top:8px;width:100%;min-width:0;padding:12px;border-radius:9px;background:#233550;font-size:16px" required type="datetime-local"></label><p style="color:#a5d7d0;margin:14px 0">Rappel personnel au format calendrier (.ics). Aucun message envoyé à l’auteur.</p><div style="display:flex;gap:12px;flex-wrap:wrap"><button style="padding:12px" type="button">Annuler</button><button style="padding:12px 18px;background:#166c51;border-radius:10px;font-weight:700;flex:1" type="submit">Télécharger le rappel</button></div></form>';
  const input=modal.querySelector('input');
  modal.querySelector('#subject').textContent=title;
  const local=date=>new Date(date.getTime()-date.getTimezoneOffset()*60000).toISOString().slice(0,16);
  input.min=local(new Date());
  input.value=local(new Date(Math.ceil((Date.now()+900000)/300000)*300000));
  input.oninput=()=>input.setCustomValidity('');
  modal.querySelector('button').onclick=()=>modal.close();
  modal.onclose=()=>modal.remove();
  modal.querySelector('form').onsubmit=event=>{
    event.preventDefault();
    const start=new Date(input.value);
    if(!Number.isFinite(start.getTime())||start.getTime()<Date.now()||local(start)!==input.value){
      input.setCustomValidity('Choisis une date et une heure à venir.');input.reportValidity();return;
    }
    const utc=d=>d.toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
    const safe=String(title).replace(/[\r\n]+/g,' ').replace(/[\\,;]/g,'\\$&');
    const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Micro-Mentor//Session//FR','BEGIN:VEVENT','UID:'+crypto.randomUUID()+'@micro-mentor','DTSTAMP:'+utc(new Date()),'DTSTART:'+utc(start),'DTEND:'+utc(new Date(start.getTime()+180000)),'SUMMARY:Micro-Mentor · '+safe,'URL:'+location.href,'END:VEVENT','END:VCALENDAR',''];
    const fold=line=>{let bytes=0,out='';const enc=new TextEncoder();for(const ch of line){const n=enc.encode(ch).length;if(bytes+n>74){out+='\r\n ';bytes=1}out+=ch;bytes+=n}return out};
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([lines.map(fold).join('\r\n')],{type:'text/calendar;charset=utf-8'}));
    a.download='micro-mentor.ics';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
    modal.close();
  };
  document.body.appendChild(modal);modal.showModal();input.focus();
}
