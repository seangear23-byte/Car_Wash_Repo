'use strict';
const M=CleanCar, content=document.querySelector('#content'), notice=document.querySelector('#notice');
const usd=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0});
const dollars=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2,minimumFractionDigits:2});
const num=new Intl.NumberFormat('en-US',{maximumFractionDigits:0});
const money=v=>usd.format(v), percent=v=>(100*v).toFixed(1)+'%', days=v=>v===null?'—':v.toFixed(1);
const compact=v=>v<0?'−'+compact(-v):v>=1e6?'$'+(v/1e6).toFixed(2)+'M':v>=1e3?'$'+(v/1e3).toFixed(0)+'K':money(v);
const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let site=M.demo(), isDemo=true, assumptions={...M.defaults}, integrity=45, series='cars', uploadVersion=0;
const nav={overview:'Location performance',capital:'Cost of capital',forecast:'Three-statement forecast',working:'Working capital',recommendations:'Recommendations',integrity:'Financial integrity'};
const hero=(tag,title,description)=>'<div class="hero"><small>'+tag+'</small><h1>'+title+'</h1><p>'+description+'</p></div>';
const card=(title,body)=>'<section class="card"><h2>'+title+'</h2>'+body+'</section>';
const wide=(title,body)=>'<div class="wide">'+card(title,body)+'</div>';
const metric=(label,value,detail)=>'<div class="card"><div class="label">'+label+'</div><div class="metric">'+value+'</div><div class="muted">'+detail+'</div></div>';
const metrics=items=>'<div class="grid metrics">'+items.map(row=>metric(...row)).join('')+'</div>';
const note=message=>'<p class="note">'+message+'</p>';
const comparison=(now,prior)=>'<span class="'+(now>=prior?'pos':'neg')+'">'+(now>=prior?'+':'')+percent(now/prior-1)+'</span> vs. prior FY';
const table=(head,rows)=>'<div class="table-wrap"><table><thead><tr>'+head.map(x=>'<th scope="col">'+x+'</th>').join('')+'</tr></thead><tbody>'+rows.map(([label,...values])=>'<tr'+(label.startsWith('*')?' class="highlight"':'')+'><th scope="row">'+label.replace(/^\*/,'')+'</th>'+values.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const statement=(title,rows,year)=>card(title,table(['Line item','FY'+year],rows.map(([label,value])=>[label,money(value)])));
function trafficChart(p,c){
  const values=[...p.months,...c.months].map(m=>m[series]);
  const peak=Math.ceil(Math.max(...values)/4000)*4000 || 4000, y=v=>182-v/peak*155;
  const positions=c.months.map((m,i)=>49+i*38);
  const cols=c.months.map((m,i)=>{
    const x=positions[i], py=y(p.months[i][series]),cy=y(m[series]);
    return '<rect x="'+(x-10)+'" y="'+py+'" width="9" height="'+(182-py)+'" rx="2" fill="#b7cbd5"><title>'+escape(m.month)+' FY'+p.year+': '+num.format(p.months[i][series])+'</title></rect><rect x="'+(x+1)+'" y="'+cy+'" width="10" height="'+(182-cy)+'" rx="2" fill="#08796f"><title>'+escape(m.month)+' FY'+c.year+': '+num.format(m[series])+'</title></rect><text x="'+x+'" y="202" text-anchor="middle">'+escape(m.month)+'</text>';
  }).join('');
  const grid=[0,.25,.5,.75,1].map(f=>'<path d="M35 '+y(peak*f)+'H487" stroke="#e3edf0"/><text x="30" y="'+(y(peak*f)+4)+'" text-anchor="end">'+(peak*f/1000)+'k</text>').join('');
  return '<svg class="chart" viewBox="0 0 495 209" role="img" aria-label="Monthly '+(series==='cars'?'wash volume':'active passes')+' by fiscal year" fill="#52677b" font-size="10">'+grid+cols+'</svg><div class="key"><span><i style="background:#b7cbd5"></i> FY'+p.year+'</span><span><i style="background:#08796f"></i> FY'+c.year+'</span></div>';
}
function overview(p,c) {
  const cols=['Income and activity','FY'+p.year,'FY'+c.year,'Change'];
  const lines=[['Net revenue','revenue'],['Cost of sales','cogs'],['Site operating expenses','opex'],['*4-wall operating income','wall'],['General & administrative','ga'],['Interest & financing charges','interest'],['Other depreciation','da'],['*Net income','net']];
  const chart=card('Monthly operating activity','<div class="controls"><button data-series="cars" aria-pressed="'+(series==='cars')+'">Washes</button><button data-series="passes" aria-pressed="'+(series==='passes')+'">Active passes</button></div>'+trafficChart(p,c));
  const mix=card('Revenue mix',table(['Revenue line','FY'+c.year,'Share'],[['Monthly unlimited',money(c.membership),percent(c.membership/c.revenue)],['Single washes',money(c.single),percent(c.single/c.revenue)],['Fleet',money(c.fleet),percent(c.fleet/c.revenue)],['All other, net',money(c.revenue-c.membership-c.single-c.fleet),percent(1-(c.membership+c.single+c.fleet)/c.revenue)]])+note('Monthly unlimited reflects one revenue line. Other prepaid and annual pass products may appear in separate accounts.'));
  return hero('FY'+p.year+'–FY'+c.year,escape(site.name)+' overview','Compare site operations, allocated financing and projected cash needs.')+
    metrics([['Net revenue',compact(c.revenue),comparison(c.revenue,p.revenue)],['4-wall operating income',compact(c.wall),percent(c.wall/c.revenue)+' of revenue'],['Washes',num.format(c.cars),comparison(c.cars,p.cars)],['Net income',compact(c.net),money(c.net-p.net)+' year-over-year change']])+
    '<div class="grid twocol">'+chart+mix+'</div>'+
    wide('What changed',table(cols,lines.map(([l,k])=>[l,money(p[k]),money(c[k]),money(c[k]-p[k])]))+
      note('Revenue per wash moved from '+dollars.format(p.revenue/p.cars)+' to '+dollars.format(c.revenue/c.cars)+'. Average active passes moved from '+num.format(p.passes)+' to '+num.format(c.passes)+'.'))+
    wide('Allocation and source notes',note('4-wall income reflects site operations before general and administrative expenses and other items. The Hurricane workbook allocates P&L overhead by monthly share of washes and balance-sheet amounts by share of net fixed assets. Allocated balances and financing costs can differ from standalone site cash flows.'));
}
function inputs(fields){
  return '<div class="inputs">'+fields.map(([key,label,min,max,step])=>'<label>'+label+'<input type="number" data-key="'+key+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+assumptions[key]+'"></label>').join('')+'</div>';
}
const marketFields=[['rf','Risk-free rate (%)',0,25,.01],['erp','Equity risk premium (%)',0,30,.01],['publicBeta','Historical peer beta',0,5,.0001],['peerDE','Historical peer D/E (%)',0,500,.01],['targetDebt','Private target D/V (%)',0,95,.1],['taxRate','Marginal tax rate (%)',0,60,.1],['price','Debt price per $100',10,200,.01],['coupon','Annual coupon (%)',0,30,.1],['maturity','Years to maturity',1,30,1],['frequency','Payments per year',1,12,1]];
function capitalResult(){
  const a=assumptions,k=M.capital(a),sector=M.capital({...a,...M.sectorProxy});
  const rate=value=>(100*value).toFixed(2)+'%';
  return metrics([['Private WACC',rate(k.wacc),'Target leverage'],['Public proxy WACC',rate(k.publicWacc),'Historical peer inputs'],['Private cost of equity',percent(k.ke),'CAPM'],['Pretax debt cost',percent(k.kd),'Bond-equivalent YTM']])+
    wide('From public proxy to private hurdle rate',table(['Calculation','Public proxy','Private site'],[['Observed / relevered equity beta',a.publicBeta.toFixed(2),k.betaL.toFixed(2)],['Unlevered beta',k.betaU.toFixed(2),k.betaU.toFixed(2)],['Debt weight',percent(a.peerDE/(100+a.peerDE)),percent(a.targetDebt/100)],['Equity cost',percent(k.publicKe),percent(k.ke)],['Debt cost after tax shield',percent(k.kd*(1-a.taxRate/100)),percent(k.kd*(1-a.taxRate/100))],['*WACC',rate(k.publicWacc),rate(k.wacc)]])+
      note('Sector sensitivity using the same financing and CAPM assumptions: '+rate(sector.wacc)+' private WACC with the January 2026 U.S. Business &amp; Consumer Services beta of 0.89 and D/E of 19.72%.'));
}
function capital(){
  return hero('Financing','Cost of capital','Estimate a private-site hurdle rate from a historical public proxy and a target capital structure.')+
    wide('Market and financing assumptions',inputs(marketFields)+note('4.96% Treasury and 4.62% implied ERP use the December 1, 2026 NYU Stern snapshot. Mister Car Wash (MCW) is the historical pure-play comparable. Its 0.9390 equity beta uses 280 matched daily price returns against the S&amp;P 500, from January 2, 2025 through the February 17, 2026 close before the public deal announcement. The regression R² is 0.195. Debt pricing is illustrative.')+
      note('MCW’s 43.83% D/E uses $800.07 million in FY2025 debt principal as a market-debt proxy, excluding leases, and $1,825.25 million in year-end market equity (328.28 million shares × $5.56).')+
      note('<a href="https://chartexchange.com/symbol/nasdaq-mcw/historical/">MCW daily closes</a> · <a href="https://fred.stlouisfed.org/series/SP500">S&amp;P 500 via FRED</a> · <a href="https://www.sec.gov/Archives/edgar/data/1853513/000119312526078965/mcw-20251231.htm">MCW FY2025 Form 10-K</a> · <a href="https://pages.stern.nyu.edu/~adamodar/New_Home_Page/home.htm">NYU Stern implied ERP</a> · <a href="https://pages.stern.nyu.edu/~adamodar/New_Home_Page/datafile/wacc.html">NYU Stern industry capital data</a> · <a href="https://www.sec.gov/Archives/edgar/data/1853513/000119312526229866/d128344dex991.htm">MCW take-private filing</a>'))+
    '<div id="result">'+capitalResult()+'</div>'+wide('Method',note('CAPM = Treasury rate + levered beta × ERP. Hamada divides proxy beta by [1 + (1 − tax) × D/E] and multiplies the result by the same expression at target leverage. YTM discounts periodic coupon payments and $100 principal to the entered price. WACC weights equity cost and after-tax debt cost.'));
}
const forecastFields=[['growth','Revenue growth (%)',-90,100,.1],['cogsShift','COGS ratio change (pp)',-80,80,.1],['opexGrowth','Site opex growth (%)',-90,100,.1],['gaGrowth','Cash G&A growth (%)',-90,100,.1],['capex','Capital expenditure ($)',0,100000000,1000],['reserve','Minimum cash ($)',0,100000000,1000],['existingRate','Existing debt rate (%)',0,40,.1],['debtPaydown','Debt principal repaid ($)',0,100000000,1000],['credit','Credit sales proxy (%)',0,100,.1],['arDays','Credit DSO target',0,180,.1],['inventoryDays','Inventory days target',0,180,.1],['payableDays','Payables days target',0,180,.1]];
function forecastResult(c){
  const f=M.forecast(c,assumptions), year=c.year+1;
  const is=statement('Income statement',[['Revenue',f.revenue],['Cost of sales',f.cogs],['Site operating expenses',f.opex],['4-wall operating income',f.wall],['Cash G&A',f.ga],['Depreciation',f.da],['EBIT',f.ebit],['Interest',f.interest],['Taxes',f.tax],['*Net income',f.net]],year);
  const bs=statement('Balance sheet',[['Cash',f.cash],['Receivables',f.ar],['Inventory',f.inventory],['Prepaids',f.prepaid],['Net property & equipment',f.ppe],['Other assets',f.otherAssets],['*Total assets',f.assets],['Accounts payable',f.ap],['Other current liabilities',f.cards+f.accruals+f.deferred],['Lease liabilities',f.lease],['Notes & debt',f.debt],['Equity',f.equity],['*Liabilities & equity',f.liabilities+f.equity]],year);
  const cf=statement('Cash flow statement',[['Opening cash',c.cash],['Net income',f.net],['Depreciation',f.da],['Operating WC cash effect',-f.wc],['*Cash from operations',f.cfo],['Investing · capex',f.cfi],['Debt principal repayment',-f.paydown],['New funding · EFN',f.efn],['Cash from financing',f.cff],['Net change in cash',f.delta],['*Ending cash',f.cash]],year);
  return metrics([['External funds needed',compact(f.efn),money(f.preFundingCash)+' pre-funding cash'],['Unlevered free cash flow',compact(f.fcf),'Operating cash after capex'],['Forecast net income',compact(f.net),'FY'+year],['Balance sheet check',money(Math.abs(f.check)<.01?0:f.check),'Assets less liabilities and equity']])+
    wide('External funding cash bridge',table(['Cash bridge','FY'+year],[
      ['Opening cash',c.cash],['Cash from operations',f.cfo],['Capital expenditure',f.cfi],
      ['Debt principal repaid',-f.paydown],['*Cash before new funding',f.preFundingCash],
      ['Minimum cash reserve',assumptions.reserve],['*New borrowing · EFN',f.efn],['*Ending cash',f.cash]
    ].map(([label,value])=>[label,money(value)]))+
      note('EFN is the amount by which cash before new funding falls below the minimum reserve, with a floor of zero. Ending cash includes the new borrowing.'))+
    '<div class="grid threecol">'+is+bs+cf+'</div>';
}
const scenarioControls='<div class="controls"><button data-scenario="base">Base</button><button data-scenario="downside">Downside</button><button data-scenario="upside">Upside</button></div>';
function forecast(c){
  return hero('FY'+(c.year+1),'Three-statement forecast','Change operating and financing assumptions and see how they flow through earnings, cash and external funding.')+
    wide('Scenario assumptions',scenarioControls+inputs(forecastFields))+
    '<div id="result">'+forecastResult(c)+'</div>'+
    wide('Forecast mechanics',note('New borrowing at year-end fills any shortfall to the minimum cash reserve and earns no current-year interest. Existing debt interest uses average opening and closing principal before the plug. Losses receive no immediate tax benefit. Forecast excludes one-time or other income and expenses, assumes no disposals or distributions, and holds nonmodeled balances flat. Unlevered FCF = EBIT less modeled cash operating tax + depreciation − operating working capital increase − capex.'));
}
const workingFields=[['credit','Forecast credit sales (%)',0,100,.1],['arDays','Target credit DSO',0,180,.1],['inventoryDays','Target DIO',0,180,.1],['payableDays','Target DPO',0,180,.1]];
function workingResult(p,c){
  const a=assumptions, credit=c.fleet/c.revenue*100, w=M.working(p,c,credit);
  const {ar,inv,ap,total}=workingCash(c,a);
  return metrics([['DSO',days(w.dso)+' days','All sales denominator'],['DIO',days(w.dio)+' days','Average inventory'],['DPO',days(w.dpo)+' days','COGS proxy for purchases'],['Cash conversion cycle',days(w.ccc)+' days','DSO + DIO − DPO']])+
    wide('Policy and estimated cash release',table(['Action','Historical days','Target days','Cash release'],[['Collect modeled credit sales',days(w.creditDso),days(a.arDays),money(ar)],['Set inventory target',days(w.dio),days(a.inventoryDays),money(inv)],['Align payables to terms',days(w.dpo),days(a.payableDays),money(ap)],['*Net cash release','—','—',money(total)]])+note('Historical credit DSO uses fleet revenue as a proxy for billed sales. Cash release compares modeled ending balances with actual ending balances at current-year revenue and COGS. Positive values release cash.'))+wide('Benchmark context',note('MCW FY2025 proxies are 0.25 DSO, 6.8 DIO and 34.9 DPO, for a −27.8-day cash cycle. Site gaps are '+days(w.dso-.25)+' DSO, '+days(w.dio-6.8)+' DIO and '+days(w.dpo-34.9)+' DPO. MCW uses labor and chemicals as the inventory and payables denominator. Account classifications and purchasing scale limit comparability.')+note('<a href="https://www.sec.gov/Archives/edgar/data/1853513/000119312526078965/mcw-20251231.htm">MCW FY2025 Form 10-K</a> and provided MCW Financials and Ratios workbook.'));
}
function working(p,c){
  return hero('Liquidity','Working capital','Identify how collections, inventory and supplier terms affect cash tied up in operations.')+
    wide('Credit and purchasing policy',inputs(workingFields))+'<div id="result">'+workingResult(p,c)+'</div>';
}
function workingCash(c,a){
  const creditDaily=c.revenue*a.credit/100/365, cogsDaily=c.cogs/365;
  const ar=c.ar-a.arDays*creditDaily, inv=c.inventory-a.inventoryDays*cogsDaily, ap=a.payableDays*cogsDaily-c.ap;
  return {ar,inv,ap,total:ar+inv+ap};
}
function recommendations(p,c){
  const a=assumptions, f=M.forecast(c,a), k=M.capital(a), wc=workingCash(c,a);
  const priority=(title,detail,href,label)=>wide(title,note(detail)+note('<a href="#'+href+'">'+label+'</a>'));
  const funding=f.efn>0
    ? 'Confirm access to <strong>'+money(f.efn)+'</strong> in new funding to meet the '+money(a.reserve)+' cash reserve. Check borrowing capacity and scheduled principal payments with Corporate Finance.'
    : 'The current forecast requires <strong>'+money(0)+'</strong> in new funding and ends with '+money(f.cash)+' in cash, '+money(Math.max(0,f.cash-a.reserve))+' above the reserve. Confirm debt payment dates and stress-test cash before committing to new spending.';
  let yieldReview='Confirm wash volumes and per-wash revenue before setting a pricing target.';
  if(c.cars>0&&p.cars>0){
    const current=c.revenue/c.cars, prior=p.revenue/p.cars;
    const gap=prior-current;
    yieldReview=gap>=.005
      ? 'Revenue per wash fell from '+dollars.format(prior)+' to '+dollars.format(current)+'. Test price and sales mix while tracking churn. Recovering half the decline at current volume would add about <strong>'+money(gap*c.cars/2)+'</strong> in annual revenue before costs and customer response.'
      : 'Revenue per wash is '+dollars.format(current)+' versus '+dollars.format(prior)+' last year. Monitor contribution per wash and membership churn to see whether the current sales mix is sustainable.';
  }
  const cashImpact=wc.total>0.5?'releases <strong>'+money(wc.total)+'</strong>':wc.total<-.5?'uses <strong>'+money(-wc.total)+'</strong> more cash':'has no material net cash effect';
  const workingAction=wc.total<-.5?'Revisit the targets before adopting them.':'Confirm stock needs, supplier terms and fleet invoice aging before acting.';
  return hero('FY'+c.year+' actuals · FY'+(c.year+1)+' forecast','Recommendations','Actions for '+escape(site.name)+' based on the loaded workbook and current assumptions.')+
    wide('Compare forecast scenarios',scenarioControls+note('You can fine-tune the assumptions in Forecast, Working Capital, and Cost of Capital.'))+
    priority('Corporate Finance · Plan funding',funding,'forecast','View forecast and cash bridge')+
    priority('Site Manager · Monitor revenue per wash',yieldReview,'overview','View operating results')+
    priority('Purchasing and Accounts Receivable · Review cash targets','At '+days(a.inventoryDays)+' inventory days, '+days(a.payableDays)+' payables days and '+days(a.arDays)+' credit collection days, the model '+cashImpact+' at current activity. '+workingAction,'working','View working-capital targets')+
    priority('Corporate Finance · Screen capital projects','Use the modeled <strong>'+(k.wacc*100).toFixed(2)+'%</strong> private WACC as a starting point for project evaluation. Confirm actual financing terms and target leverage before approving investments.','capital','View cost-of-capital assumptions');
}
function integrityResult(){
  const c=M.demo().current, add=integrity*1000, tax=add*.25, net=add-tax;
  const rows=[['Reported revenue',c.revenue,c.revenue+add],['Pretax income',c.net+c.tax,c.net+c.tax+add],['Net income',c.net,c.net+net],['Cash / deposits',c.cash,c.cash+add],['Accrued tax liability',c.accruals,c.accruals+tax],['Total equity',c.equity,c.equity+net],['Operating cash flow effect',0,add],['Washes',c.cars,c.cars],['Reported revenue per wash',c.revenue/c.cars,(c.revenue+add)/c.cars],['Net margin',c.net/c.revenue,(c.net+net)/(c.revenue+add)]];
  return '<div class="grid metrics">'+metric('Unsupported revenue',money(add),'Hypothetical discrepancy')+metric('Net income overstatement',money(net),'25% accrued tax assumption')+metric('Revenue per wash',dollars.format((c.revenue+add)/c.cars),'Baseline '+dollars.format(c.revenue/c.cars))+metric('Wash count',num.format(c.cars),'Independent operational measure')+'</div>'+
    wide('Financial statement effects',table(['Indicator','Fictional baseline','Scenario','Change'],rows.map(([l,x,y],i)=>{
      const fmt=i===7?num.format:i===8?dollars.format:money;
      return i===9?[l,percent(x),percent(y),((y-x)*100).toFixed(1)+' pp']:[l,fmt(x),fmt(y),fmt(y-x)];
    }))+note('Illustration assumes unsupported sales coincide with additional deposits and the associated tax has been accrued but remains unpaid. Cash receipts alone do not establish that deposits came from customers.'));
}
const auditCases=[
  {title:'Monday’s closing report', price:20, washes:80, pos:1600, ledger:2400, bank:2400,
    evidence:'The deposit breakdown leaves $800 without a matching customer transaction.',
    answer:1, explanation:'The wash counter and POS both support $1,600. The bank confirms a $2,400 deposit, but only $1,600 is supported as wash revenue. The extra $800 inflates revenue and pretax income by $800. At a 25% tax rate, reported net income is $600 too high. Investigate the source of the deposit.'},
  {title:'The Tuesday settlement', price:20, washes:90, pos:1800, ledger:1800, bank:1600,
    evidence:'The payment processor confirms that $200 from Tuesday settled Wednesday morning.',
    answer:0, explanation:'Adding the documented $200 settlement reconciles the $1,600 bank total to $1,800. The POS and wash count support the ledger revenue. This difference is explained by settlement timing.'},
  {title:'A higher-priced Saturday', price:25, washes:100, pos:2500, ledger:2500, bank:2500,
    evidence:'The approved Saturday price was $25 per wash. Each wash has a matching POS receipt.',
    answer:0, explanation:'100 washes at the approved $25 price support $2,500. The POS, ledger and bank agree. Check the price and sales mix before treating a revenue increase as a discrepancy.'}
];
let audit={round:0,score:0,choice:null};
function auditGame(){
  if(audit.round===auditCases.length){
    return '<h3 tabindex="-1" data-audit-focus>Case file closed · '+audit.score+' / '+auditCases.length+'</h3>'+
      note('Reconcile sales to independent operating records and trace deposits to their source. Document unresolved differences for follow-up.')+
      '<div class="controls audit-actions"><button data-audit="reset">Play again</button></div>';
  }
  const c=auditCases[audit.round], answered=audit.choice!==null;
  return '<div class="audit-heading"><h3 tabindex="-1" data-audit-focus>'+c.title+'</h3><span>Round '+(audit.round+1)+' of '+auditCases.length+'</span></div>'+
    '<div class="audit-clues">'+[
      ['Wash counter',num.format(c.washes)+' washes',money(c.price)+' approved price'],
      ['POS receipts',money(c.pos),'Customer transactions'],
      ['Sales ledger',money(c.ledger),'Reported revenue'],
      ['Bank deposits',money(c.bank),'Cash received that day']
    ].map(([label,value,detail])=>metric(label,value,detail)).join('')+'</div>'+
    note(c.evidence)+'<p class="audit-question">Does the evidence support the reported wash revenue?</p>'+
    (answered?
      '<div class="audit-feedback" tabindex="-1" data-audit-result><strong>'+(audit.choice===c.answer?'Correct':'Review the evidence')+'</strong>'+note(c.explanation)+'</div>'+
      '<div class="controls audit-actions"><button data-audit="next">'+(audit.round+1===auditCases.length?'See score':'Next round')+'</button></div>':
      '<div class="controls"><button data-audit="0">Revenue supported</button><button data-audit="1">Flag unsupported revenue</button></div>');
}
document.addEventListener('click',event=>{
  const button=event.target.closest('button[data-audit]');
  if(!button)return;
  const action=button.dataset.audit, game=document.querySelector('#audit-game');
  if(action==='reset')audit={round:0,score:0,choice:null};
  else if(action==='next'){audit.round++;audit.choice=null;}
  else{
    audit.choice=Number(action);
    if(audit.choice===auditCases[audit.round].answer)audit.score++;
  }
  game.innerHTML=auditGame();
  game.querySelector('[data-audit-result], [data-audit-focus]').focus();
});
function integrityPage(){
  return hero('Fictional audit case','Financial integrity','A financial-crime case study on how unsupported sales distort the statements while wash volume holds steady.')+
    wide('Audit Challenge',note('You’re the auditor. Review three fictional days and decide which revenue needs a closer look.')+'<div id="audit-game">'+auditGame()+'</div>')+
    wide('Money laundering risk scenario','<label for="slider">Unsupported amount <strong id="amount">'+money(integrity*1000)+'</strong></label><input id="slider" type="range" min="0" max="180" step="5" value="'+integrity+'">'+note('The fictional case assumes money from an unrelated source was recorded as wash revenue. It uses synthetic data even when a site workbook is open.'))+
    '<div id="result">'+integrityResult()+'</div>'+
    wide('How to investigate',[
      ['Start with the sales records','Reconcile recorded sales to POS transactions, membership billings, refunds and the general ledger.'],
      ['Trace the deposits','Compare bank deposits with settlement reports and cash-count logs. Investigate receipts that lack an identifiable customer transaction.'],
      ['Check the operating evidence','Compare sales and payments with independent wash counts and pass activity. Check ordinary explanations such as pricing, payment timing, promotions and sales mix.'],
      ['Document what remains unresolved','Preserve supporting records and escalate unresolved discrepancies through the organization’s audit or compliance process. An anomaly alone does not establish money laundering.']
    ].map(([label,desc])=>'<div class="step"><h3>'+label+'</h3>'+note(desc)+'</div>').join(''));
}
function page(){const key=location.hash.slice(1);return Object.hasOwn(nav,key)?key:'overview';}
function results(){
  const {prior,current}=site, area=document.querySelector('#result');
  if(page()==='capital') area.innerHTML=capitalResult();
  if(page()==='forecast') area.innerHTML=forecastResult(current);
  if(page()==='working') area.innerHTML=workingResult(prior,current);
  if(page()==='integrity') {
    area.innerHTML=integrityResult();
    document.querySelector('#amount').textContent=money(integrity*1000);
  }
}
function render(){
  const view=page(), {prior,current}=site;
  content.innerHTML={overview:()=>overview(prior,current),capital,forecast:()=>forecast(current),working:()=>working(prior,current),recommendations:()=>recommendations(prior,current),integrity:integrityPage}[view]();
  document.querySelector('#source').textContent=(isDemo?'Synthetic demo':'Local workbook')+' · FY'+current.year;
  document.querySelectorAll('nav a').forEach(a=>a.getAttribute('href')==='#'+view?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  document.title=nav[view]+' | CleanCar';
}
document.addEventListener('input', e=>{
  const {key}=e.target.dataset;
  if(key&&e.target.value!==''&&e.target.validity.valid){assumptions[key]=e.target.valueAsNumber;results();}
  if(e.target.id==='slider'){integrity=e.target.valueAsNumber;results();}
});
document.addEventListener('change',e=>{
  const {key}=e.target.dataset;
  if(key&&(e.target.value===''||!e.target.validity.valid))e.target.value=assumptions[key];
});
document.addEventListener('click',e=>{
  const {scenario,series: next}=e.target.dataset;
  if(next){series=next;render();document.querySelector('[data-series="'+next+'"]').focus();}
  if(scenario){
    const scale={base:[5,0,3,10],downside:[-7,3,6,14],upside:[10,-1,2,8]}[scenario];
    [assumptions.growth,assumptions.cogsShift,assumptions.opexGrowth,assumptions.existingRate]=scale;
    render();
    document.querySelector('[data-scenario="'+scenario+'"]').focus();
  }
});
window.addEventListener('hashchange',()=>{render();window.scrollTo(0,0);});
function status(message,error=false){notice.textContent=message;notice.className=error?'error':'';}
document.querySelector('#demo').addEventListener('click',()=>{
  uploadVersion++;site=M.demo();isDemo=true;assumptions={...M.defaults};status('Synthetic demo data loaded.');render();
});
document.querySelector('#file').addEventListener('change',async event=>{
  const file=event.target.files[0];
  event.target.value='';
  if(!file)return;
  const version=++uploadVersion;
  status('Reading workbook on this device…');
  try{
    if(!/\.xlsx$/i.test(file.name)||file.size>20*1024*1024) throw Error('Choose a saved .xlsx workbook under 20 MB.');
    const buffer=await file.arrayBuffer();
    if(version!==uploadVersion)return;
    site=M.parse(XLSX.read(buffer,{type:'array'}),XLSX);
    isDemo=false;
    assumptions={...M.defaults,credit:Math.round(1000*site.current.fleet/site.current.revenue)/10};
    status('Loaded '+site.name+' locally.');render();
  }catch(error){if(version===uploadVersion)status(error.message,true);}
});
if('serviceWorker' in navigator && location.protocol!=='file:') navigator.serviceWorker.register('./sw.js').catch(()=>{});
render();
