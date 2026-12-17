function npv(flow,r){return flow.reduce((sum,v,i)=>sum+v/(1+r)**i,0)}
function irr(flow){
 const signs=flow.filter(Boolean).map(Math.sign)
 if(signs.filter((v,i)=>i&&v!==signs[i-1]).length!==1)return null
 let lo=-.999999,hi=1
 while(npv(flow,hi)>0)hi*=2
 for(let i=0;i<100;i++){
   const r=(lo+hi)/2
   if(npv(flow,r)>0)lo=r
   else hi=r
 }
 return (lo+hi)*50
}
function simulate(x,event=x.event){
 const [,pop]=cities[x.city],scale=x.size
 const eligible=pop+(x.extra||0)
 const cost=x.capital*scale, wc=x.reserve*scale, rows=[], flow=[-cost-wc]
 let balance=flow[0],pay=null
 for(let y=1;y<=x.years;y++){
   const shock=y>=2?event:'Normal'
   const demand=eligible*x.capture/100*(1+x.growth/100)**(y-1)*(shock==='New competitor'?.8:shock==='Referral agreement'?1.2:1)
   const visits=Math.min(Math.round(demand),Math.floor(x.capacity*scale))
   const revenue=visits*x.price, expenses=visits*x.unit+x.fixed*(.35+.65*scale)*(shock==='Staff shortage'?1.12:1)
   const dep=y<=5?cost/5:0, tax=Math.max(0,revenue-expenses-dep)*x.tax/100
   const exit=y===x.years?wc+cost*Math.max(0,1-y/5):0
   const cf=revenue-expenses-tax+exit
   flow.push(cf)
   if(pay===null&&balance+cf>=0)pay=balance+cf-exit>=0?y-1-balance/(cf-exit):y
   balance+=cf
   rows.push({y,visits,revenue,expenses,dep,tax,exit,cf,balance})
 }
 return {rows,flow,pay,irr:irr(flow),value:npv(flow,x.rate/100),balance}
}
