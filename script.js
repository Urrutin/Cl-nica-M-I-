const S = {
    spc:null, fecha:null, hora:null,
    nombre:null, tel:null, motivo:null,
    curMonth:new Date().getMonth(), curYear:new Date().getFullYear()
  };

  const MONTHS=['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
  const DAYS=['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'];
  const TIMES_MORN=['08:00','08:30','09:00','09:30','10:00','10:30','11:00','11:30'];
  const TIMES_AFT=['14:00','14:30','15:00','15:30','16:00','16:30'];
  const TAKEN=['09:00','10:30','14:30'];

  function selectSpc(el, name) {
    document.querySelectorAll('.spc-card').forEach(c=>c.classList.remove('selected'));
    el.classList.add('selected');
    S.spc=name;
    document.getElementById('btn1').disabled=false;
  }

  function goStep(n) {
    [1,2,3,4].forEach(i=>document.getElementById('sc'+i).style.display='none');
    document.getElementById('sc-ok').style.display='none';
    document.getElementById('sc'+n).style.display='block';
    updateSteps(n);
    window.scrollTo({top:0,behavior:'smooth'});
    if(n===2) renderCal();
    if(n===4) fillSummary();
  }

  function updateSteps(active) {
    [1,2,3,4].forEach(i=>{
      const el=document.getElementById('si'+i);
      el.classList.remove('active','done');
      if(i<active) el.classList.add('done');
      if(i===active) el.classList.add('active');
      const circle=el.querySelector('.step-circle');
      circle.innerHTML = i<active ? '✓' : i;
      if(i<4) document.getElementById('ln'+i).classList.toggle('done',i<active);
    });
  }

  function renderCal() {
    const now=new Date();
    document.getElementById('calMonth').textContent=MONTHS[S.curMonth]+' '+S.curYear;
    const grid=document.getElementById('calGrid');
    grid.innerHTML=DAYS.map(d=>`<div class="cal-day-name">${d}</div>`).join('');
    const first=new Date(S.curYear,S.curMonth,1).getDay();
    const total=new Date(S.curYear,S.curMonth+1,0).getDate();
    for(let i=0;i<first;i++) grid.innerHTML+=`<div class="cal-day empty"></div>`;
    for(let d=1;d<=total;d++){
      const date=new Date(S.curYear,S.curMonth,d);
      const past=date<new Date(now.getFullYear(),now.getMonth(),now.getDate());
      const sun=date.getDay()===0;
      const sat=date.getDay()===6;
      const today=date.toDateString()===now.toDateString();
      const ds=`${d} de ${MONTHS[S.curMonth]} ${S.curYear}`;
      const sel=S.fecha===ds;
      let cls='cal-day';
      if(past||sun) cls+=' past';
      if(today) cls+=' today';
      if(sel) cls+=' selected';
      // Saturday half day note
      const click=(!past&&!sun)?`onclick="selectDate(this,'${ds}',${sat})"`:'' ;
      grid.innerHTML+=`<div class="${cls}" ${click}>${d}</div>`;
    }
  }

  function changeMonth(d){
    S.curMonth+=d;
    if(S.curMonth>11){S.curMonth=0;S.curYear++;}
    if(S.curMonth<0){S.curMonth=11;S.curYear--;}
    renderCal();
  }

  function selectDate(el,ds,isSat){
    document.querySelectorAll('.cal-day').forEach(d=>d.classList.remove('selected'));
    el.classList.add('selected');
    S.fecha=ds; S.hora=null;
    document.getElementById('btn2').disabled=true;
    document.getElementById('dateDisplay').textContent='📅 '+ds+(isSat?' (Hasta 12:00pm)':'');
    renderTimes(isSat);
    document.getElementById('timeSection').style.display='block';
  }

  function renderTimes(isSat){
    const times=isSat?TIMES_MORN:[...TIMES_MORN,...TIMES_AFT];
    document.getElementById('timeGrid').innerHTML=times.map(t=>{
      const taken=TAKEN.includes(t);
      const sel=S.hora===t;
      let cls='time-slot'+(taken?' taken':'')+(sel?' selected':'');
      const click=!taken?`onclick="selectTime(this,'${t}')"`:'' ;
      return `<div class="${cls}" ${click}>${t}${taken?'<br><small>Ocupado</small>':''}</div>`;
    }).join('');
  }

  function selectTime(el,t){
    document.querySelectorAll('.time-slot').forEach(x=>x.classList.remove('selected'));
    el.classList.add('selected');
    S.hora=t;
    document.getElementById('btn2').disabled=false;
  }

  function validateF3(){
    const n=document.getElementById('f-nombre').value.trim();
    const t=document.getElementById('f-tel').value.trim();
    const m=document.getElementById('f-motivo').value.trim();
    document.getElementById('btn3').disabled=!(n.length>2&&t.length>6&&m.length>5);
  }

  function fillSummary(){
    S.nombre=document.getElementById('f-nombre').value;
    S.tel=document.getElementById('f-tel').value;
    S.motivo=document.getElementById('f-motivo').value;
    document.getElementById('s-spc').textContent=S.spc;
    document.getElementById('s-fecha').textContent=S.fecha;
    document.getElementById('s-hora').textContent=S.hora;
    document.getElementById('s-nombre').textContent=S.nombre;
    document.getElementById('s-tel').textContent=S.tel;
    document.getElementById('s-motivo').textContent=S.motivo.substring(0,60)+(S.motivo.length>60?'...':'');
  }

  function confirmar(){
    const code='MI-'+Math.random().toString(36).substr(2,6).toUpperCase();
    document.getElementById('cc').textContent=code;
    document.getElementById('ok-spc').textContent=S.spc;
    document.getElementById('ok-fecha').textContent=S.fecha+' a las '+S.hora;
    const msg=encodeURIComponent(
      `Hola Clínica M-I, solicito confirmar mi cita:\n\n`+
      `📋 Código: ${code}\n`+
      `🩺 Especialidad: ${S.spc}\n`+
      `📅 Fecha: ${S.fecha}\n`+
      `⏰ Hora: ${S.hora}\n`+
      `👤 Paciente: ${S.nombre}\n`+
      `📱 Tel: ${S.tel}\n`+
      `📋 Motivo: ${S.motivo}`
    );
    document.getElementById('waBtn').href=`https://wa.me/50374575938?text=${msg}`;
    [1,2,3,4].forEach(i=>document.getElementById('sc'+i).style.display='none');
    document.getElementById('sc-ok').style.display='block';
    updateSteps(5);
    window.scrollTo({top:0,behavior:'smooth'});
  }

  function reset(){
    S.spc=null;S.fecha=null;S.hora=null;S.nombre=null;S.tel=null;S.motivo=null;
    document.querySelectorAll('.spc-card').forEach(c=>c.classList.remove('selected'));
    ['f-nombre','f-tel','f-edad','f-motivo'].forEach(id=>document.getElementById(id).value='');
    document.getElementById('btn1').disabled=true;
    goStep(1);
  }

  goStep(1);