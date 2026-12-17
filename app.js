const $=id=>document.getElementById(id), form=$('plan'),money=n=>n.toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0})
let city=0,pinned=null
const fields=[
 ['capital','Buildout ($)',1],['fixed','Fixed cost/yr ($)'],['price','Net $/visit'],['unit','Cost/visit ($)'],['capture','Visits/100 in Y1'],['capacity','Visits/yr cap',1],
 ['reserve','Reserve ($)',0,100000000,50000],['tax','Tax (%)',0,100,21],
 ['years','Years',2,15,5],['rate','Discount (%)',0,100,10],['growth','Visit growth (%)',-50,100,4],['extra','Outside residents',0,1000000,0]]
const events={'Normal':'No disruption. Test a shock after your first run.','Staff shortage':'Fixed costs rise 12% from year 2.','Referral agreement':'Demand rises 20% from year 2, subject to capacity.','New competitor':'Demand falls 20% from year 2.'}
fields.forEach(([key,label,min=0,max=1e8,v],i)=>{
 $(i<8?'advanced':'basic').insertAdjacentHTML('beforeend','<label>'+label+'<input required type="number" name="'+key+'" min="'+min+'" max="'+max+'" step="'+(['years','capacity','extra'].includes(key)?1:.01)+'" value="'+(v??0)+'"></label>')
})
for(const s in services)$('service').add(new Option(s,s))
function defaults(){
 const [name,url]=providers[$('service').value]
 $('provider').innerHTML=$('service').value+'<br><a href="'+url+'" target="_blank" rel="noopener">'+name+' ↗</a>'
 services[$('service').value].forEach((v,i)=>form.elements[fields[i][0]].value=v)}
function choose(i){
 city=i
 $('markets').innerHTML=cities.map(([name,pop,g,k,slug,url],j)=>`<article class="${j===i?'active':''}"><button aria-pressed="${j===i}" onclick="choose(${j});dirty()"><span class="row"><b>${name}</b><i>${j===i?'✓ Selected':'Select'}</i></span><span>${pop.toLocaleString('en-US')} residents &nbsp; · &nbsp; ${g>0?'+':''}${g}% change</span><span>${k}% under 18</span></button><a target="_blank" rel="noopener" href="https://www.census.gov/quickfacts/fact/table/${slug}utah/PST045224">Census ↗</a><a target="_blank" rel="noopener" href="${url}">Local clinic ↗</a></article>`).join('')
}
function dirty(){
 $('shock').textContent=events[form.elements.event.value]
 $('report').innerHTML='<h2>Plan changed</h2>Run the simulation to update the executive report.'
}
function chart(values){
 const top=Math.max(0,...values),low=Math.min(...values),Y=v=>15+130*(top-v)/(top-low)
 const points=values.map((v,i)=>[85+i*525/(values.length-1),Y(v)])
 return `<svg class="chart" viewBox="0 0 630 180" role="img" aria-label="Cumulative cash by year, exact values in table"><g fill="#516780" font-size="12">${[top,low,...(Y(0)>30&&Y(0)<130?[0]:[])].map(v=>`<path stroke="#d8e5eb" d="M80 ${Y(v)}H620"/><text x="1" y="${Y(v)+4}">${money(v/1000)}k</text>`).join('')}<polyline fill="none" stroke="#008578" stroke-width="3" points="${points.join(' ')}"/>${points.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="4" fill="#00786e"><title>${money(values[i])}</title></circle><text x="${x}" y="170" text-anchor="middle">Y${i}</text>`).join('')}</g></svg>`
}
function run(e){
 e?.preventDefault()
 const x={city}
 for(const [k,v] of new FormData(form))x[k]=['service','event'].includes(k)?v:Number(v)
 const s=simulate(x),base=simulate(x,'Normal'),a=s.rows[0],m=cities[city]
 const title=m[0]+' · '+x.service
 const metrics=[['Net present value',money(s.value)],['Internal rate of return',s.irr===null?'No unique IRR':s.irr.toFixed(1)+'%'],['Payback',s.pay===null?'Beyond term':s.pay.toFixed(2)+' yrs']]
 const brief=title+' | '+x.years+' years | '+x.event+' | '+metrics.map(i=>i.join(' ')).join(', ')
 const gap=x.price-x.unit,be=gap>0?Math.ceil(x.fixed*(.35+.65*x.size)/gap):null
 const downside=simulate({...x,price:x.price*.9})
 const markets=cities.map((c,i)=>({name:c[0],...simulate({...x,city:i})}))
 const marketText=markets.map(r=>r.name+' '+money(r.value)).join(', ')
 const sensitivity='If net collections per visit fall 10%, NPV becomes '+money(downside.value)+'.'
 const inputs=fields.map(([k,l])=>l+' '+x[k]).join(', ')+', size '+x.size+'×'
 $('report').innerHTML=`<small>03 &nbsp; / &nbsp; EXECUTIVE REPORT</small><div class="row"><h2>${title}</h2><button onclick="window.print()">Print / PDF</button></div>
 <p>${x.years}-year forecast · ${x.rate}% discount rate · ${x.event} · ${money(-s.flow[0])} upfront</p>
 <div class="metrics">${metrics.map(([l,v])=>'<div>'+l+'<b>'+v+'</b></div>').join('')}</div>
 <div class="callout ${s.value<=0?'warn':''}"><b>${s.value>0?'Advance to due diligence':'Rework the plan'}</b> · The model ${s.value>0?'adds':'does not add'} value at your required return. Year 1 serves ${a.visits.toLocaleString()} visits. ${be===null?'Each visit has zero or negative contribution.':('Operating break-even needs '+be.toLocaleString()+' visits.'+(be>x.capacity*x.size?' Capacity is too low.':''))}</div>
 <h3>Cumulative cash flow</h3>${chart([s.flow[0],...s.rows.map(r=>r.balance)])}
 <p>Normal NPV <b>${money(base.value)}</b> &nbsp; · &nbsp; Event impact <b>${money(s.value-base.value)}</b></p>
 <h3>Which market holds up?</h3>
 <div class="scroll compare"><table><thead><tr><th>Market</th><th>Y1 visits</th><th>NPV</th><th>Payback</th></tr></thead><tbody>${markets.map((r,i)=>`<tr class="${i===city?'chosen':''}"><td>${r.name}</td><td>${r.rows[0].visits.toLocaleString()}</td><td class="${r.value>0?'gain':'loss'}"><span></span>${money(r.value)}</td><td>${r.pay===null?'Beyond term':r.pay.toFixed(2)+' yr'}</td></tr>`).join('')}</tbody></table></div>
 <p class="note">Same costs, event and outside population for each potential site. Your selection is highlighted. These are mutually exclusive options.</p>
 <div id="stress"><small>STRESS TEST · HYPOTHETICAL</small><p>${sensitivity} <b>${(s.value>0)!==(downside.value>0)?'This reverses the investment decision.':'The investment decision holds.'}</b></p><p class="note">All other assumptions stay fixed. Verify payer contracts before committing.</p></div>
 <button id="pin">Pin this plan for comparison</button><p id="comparison"></p>
 <details open><summary>Annual cash flows</summary><div class="scroll"><table><thead><tr><th>Year</th><th>Visits</th><th>Revenue</th><th>Expenses</th><th>Tax</th><th>Exit</th><th>Cash flow</th><th>Cumulative</th></tr></thead>
 <tbody><tr><td>0</td><td colspan="5">Upfront investment</td><td>${money(s.flow[0])}</td><td>${money(s.flow[0])}</td></tr>${s.rows.map(r=>'<tr><td>'+r.y+'</td><td>'+r.visits+'</td>'+[r.revenue,r.expenses,r.tax,r.exit,r.cf,r.balance].map(v=>'<td>'+money(v)+'</td>').join('')+'</tr>').join('')}</tbody></table></div></details>
 <button id="export">Download cash flows (.csv)</button><p class="note">Census population ${m[1].toLocaleString()}. Illustrative assumptions · ${inputs}. Hypothetical event · ${events[x.event]}</p>
 <details class="consult" open><summary>Consult with ChatGPT</summary><p>Copy the brief and paste it into a free ChatGPT chat. The recommendation above uses formulas. Nothing is sent automatically.</p><textarea readonly id="prompt" aria-label="Consulting prompt"></textarea><button id="copy">Copy brief</button> &nbsp; <a href="https://chatgpt.com/" target="_blank" rel="noopener">Open ChatGPT ↗</a></details>`
 function compare(){
 $('comparison').textContent=pinned?'Pinned · '+pinned.brief+' | Current NPV minus pinned '+money(s.value-pinned.value)+(pinned.years!==x.years?' (different horizons, compare cautiously)':''):''
 $('prompt').value=`Act as a healthcare strategy consultant. Evaluate this educational decision for a Utah County board. ${brief}. Census QuickFacts 2025 population ${m[1]}, change since 2020 base ${m[2]}%, under 18 share ${m[3]}%. Census population plus assumed outside residents sets the demand base. Illustrative assumptions: ${inputs}. Hypothetical event: ${events[x.event]} Normal NPV ${money(base.value)}. Market NPVs: ${marketText}. ${sensitivity} Annual cash flows including year 0: ${s.flow.map(money).join(', ')}. ${$('comparison').textContent} Recommend proceed, revise or defer. Challenge two assumptions, quantify one sensitivity, flag access and staffing risks and identify local evidence needed. Do not invent market facts. Separate observations from estimates.`
 }
 compare()
 $('export').onclick=()=>{
   const rows=[['Year','Visits','Revenue','Cash expenses','Depreciation','Tax','Exit','Cash flow','Cumulative'],[0,0,0,0,0,0,0,s.flow[0],s.flow[0]],...s.rows.map(r=>[r.y,r.visits,r.revenue,r.expenses,r.dep,r.tax,r.exit,r.cf,r.balance])]
   const link=document.createElement('a')
   link.href=URL.createObjectURL(new Blob([rows.map((r,i)=>r.map((v,j)=>i&&j>1?v.toFixed(2):v).join(',')).join('\r\n')],{type:'text/csv'}))
   link.download=title+' - '+x.event+'.csv'
   link.click()
   setTimeout(()=>URL.revokeObjectURL(link.href),1000)
 }
 $('pin').onclick=()=>{pinned={brief,value:s.value,years:x.years};compare()}
 $('copy').onclick=async function(){try{await navigator.clipboard.writeText($('prompt').value);this.textContent='Copied'}catch{$('prompt').select();this.textContent='Press ⌘C or Ctrl+C'}}
 if(e&&innerWidth<=850)$('report').scrollIntoView()
}
form.oninput=dirty
form.addEventListener('invalid',e=>{const d=e.target.closest('details');if(d)d.open=true},true)
$('service').onchange=defaults
form.onsubmit=run
choose(0);defaults();dirty();run()
