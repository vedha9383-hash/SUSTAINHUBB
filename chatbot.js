(()=>{
  const toggle=document.getElementById('sh-chat-toggle'),panel=document.getElementById('sh-chat-panel'),close=document.getElementById('sh-chat-close'),form=document.getElementById('sh-chat-form'),input=document.getElementById('sh-chat-input'),messages=document.getElementById('sh-chat-messages');
  if(!toggle||!panel||!form||!input||!messages)return;
  const open=()=>{panel.hidden=false;toggle.setAttribute('aria-expanded','true');input.focus()};
  const shut=()=>{panel.hidden=true;toggle.setAttribute('aria-expanded','false')};
  toggle.addEventListener('click',()=>panel.hidden?open():shut());close?.addEventListener('click',shut);
  function bubble(text,who){const el=document.createElement('div');el.className='sh-chat-bubble '+who;el.textContent=text;messages.appendChild(el);messages.scrollTop=messages.scrollHeight;return el;}
  form.addEventListener('submit',async e=>{e.preventDefault();const message=input.value.trim();if(!message)return;input.value='';bubble(message,'user');const waiting=bubble('Thinking…','bot');const button=form.querySelector('button');button.disabled=true;
    try{const response=await fetch('/api/chatbot',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message})});const data=await response.json();waiting.textContent=data.answer||'Sorry, I could not answer that.';}
    catch(err){waiting.textContent='The assistant is temporarily unavailable. Please try again.';}
    finally{button.disabled=false;messages.scrollTop=messages.scrollHeight;input.focus();}
  });
})();
