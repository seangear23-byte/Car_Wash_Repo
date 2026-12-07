(function (root) {
  const pl = {
    revenue:'Total - Income', cogs:'Total - Cost Of Sales', opex:'Total - Operating Expenses',
    wall:'4 Wall Operating Income', ga:'Total - General and Administrative', ordinary:'Net Ordinary Income',
    interest:'Total - 80300 - Interest Expense', extinguishment:'80304 - Loss on Early Debt Extinguishment',
    da:'80400 - Depreciation Expense', embeddedDA:'55050 - Depreciation Expense - Site',
    tax:'80600 - Income Tax', net:'Net Income', cars:'xx100000 - Total Car Count',
    passes:'xx200000 - Unlimited Passes (12-month average)', single:'41011 - Single Washes',
    membership:'41012 - Monthly Unlimited', fleet:'Total - 43000 - Fleet Revenue',
    labor:'Total - 51000 - Labor', chemicals:'Total - 55100 - Chemicals',
    claims:'60505 - Customer Claims', fees:'60503 - Ipad Leases'
  };
  const bs = {
    cash:'Cash & deposits in transit', ar:'Accounts receivable', inventory:'Inventory & site supplies',
    prepaid:'Prepaid expenses & deposits', ppe:'Net property & equipment', otherAssets:'Total other assets',
    assets:'TOTAL ASSETS', ap:'Accounts payable', cards:'Credit cards payable',
    accruals:'Accrued liabilities & taxes', deferred:'Deferred revenue (prepaid washes, washbooks, gift cards)',
    lease:'Operating lease liabilities', debt:'Notes payable & long-term debt, net',
    liabilities:'Total liabilities', equity:'Total equity'
  };
  function parse(book, xlsx) {
    const read = name => {
      if (!book.Sheets[name]) throw Error('Missing worksheet: ' + name);
      return xlsx.utils.sheet_to_json(book.Sheets[name], {header:1, raw:true, defval:null});
    };
    const income = read('Income Statement'), balance = read('Balance Sheet'), traffic = read('Car Counts & Passes');
    const year = value => Number(String(value).match(/20\d{2}(?!.*20\d{2})/)?.[0]);
    const extract = (rows, labels, column) => Object.fromEntries(Object.entries(labels).map(([key,label]) => {
      const value = rows.find(row => String(row[0]).trim().toLowerCase() === label.toLowerCase() && typeof row[column] === 'number')?.[column];
      if (!Number.isFinite(value)) throw Error('Missing saved numeric value: ' + label + '. Recalculate and save the workbook in Excel.');
      return [key,value];
    }));
    const period = (tag, pcol, bcol) => {
      const months = traffic.filter(row => row[1] === tag).map(row => ({
        month:String(row[0]).slice(0,3), cars:row[2], passes:row[5]
      }));
      const p = {...extract(income,pl,pcol), ...extract(balance,bs,bcol), year:year(income[4]?.[pcol]), months};
      if (!p.year || months.length !== 12 || months.some(m => !Number.isFinite(m.cars) || !Number.isFinite(m.passes))) throw Error('Expected two fiscal years and 12 complete months per year.');
      if (Math.abs(p.assets-p.liabilities-p.equity)>1 || Math.abs(months.reduce((s,m)=>s+m.cars,0)-p.cars)>1) throw Error('Workbook totals do not reconcile. Check the saved statement and traffic totals.');
      return p;
    };
    return {name:String(income[0][0]).split(' - ')[0].replace(/^CleanCar\s*#\d+\s*/, ''), prior:period('PY',1,1), current:period('CY',3,2)};
  }
  function demo() {
    function period(year, scale) {
      const p = {year, revenue:1800000*scale,cogs:540000*scale,opex:340000*scale,ga:215000*scale,
        interest:360000*scale,extinguishment:0,da:220000*scale,embeddedDA:0,tax:30000*scale,
        passes:3600*scale,single:490000*scale,membership:1090000*scale,fleet:70000*scale,
        labor:420000*scale,chemicals:83000*scale,claims:12000*scale,fees:0,cash:90000*scale,
        ar:5500*scale,inventory:36500*scale,prepaid:18000*scale,ppe:3400000*scale,otherAssets:8000*scale,
        ap:24500*scale,cards:22000*scale,accruals:32000*scale,deferred:19000*scale,lease:8000*scale,debt:2800000*scale};
      p.months = 'Oct Nov Dec Jan Feb Mar Apr May Jun Jul Aug Sep'.split(' ').map((month,i)=>({
        month,cars:Math.round([11200,10600,10400,10100,11000,12400,13900,15800,15100,14600,14100,12900][i]*scale),
        passes:Math.round(p.passes+(i-5.5)*50)
      }));
      p.cars=p.months.reduce((s,m)=>s+m.cars,0);
      p.wall=p.revenue-p.cogs-p.opex;
      p.ordinary=p.wall-p.ga;
      p.net=p.ordinary-p.interest-p.da-p.tax;
      p.assets=p.cash+p.ar+p.inventory+p.prepaid+p.ppe+p.otherAssets;
      p.liabilities=p.ap+p.cards+p.accruals+p.deferred+p.lease+p.debt;
      p.equity=p.assets-p.liabilities;
      return p;
    }
    return {name:'Demonstration site',prior:period(2025,.92),current:period(2026,1)};
  }
  const sectorProxy = {publicBeta:.89, peerDE:19.72};
  const defaults = {growth:5, cogsShift:0, opexGrowth:3, gaGrowth:3, capex:180000, reserve:75000,
    credit:3.3, arDays:22, inventoryDays:22, payableDays:15, debtPaydown:0, existingRate:10,
    rf:4.96, erp:4.62, publicBeta:.9390, peerDE:43.83, targetDebt:45, taxRate:25,
    price:98, coupon:8, maturity:5, frequency:2};
  function ytm(price,coupon,years,frequency) {
    const n = Math.max(1,Math.round(years*frequency));
    let low=-.95, high=10;
    for(let i=0;i<90;i++){
      const mid=(low+high)/2;
      const pv=Array.from({length:n},(_,k)=>coupon/frequency/(1+mid)**(k+1)).reduce((a,b)=>a+b,0)+100/(1+mid)**n;
      if(pv>price) low=mid; else high=mid;
    }
    return (low+high)/2*frequency;
  }
  function capital(a) {
    const t=a.taxRate/100, d=a.targetDebt/100, peerD=a.peerDE/(100+a.peerDE);
    const betaU=a.publicBeta/(1+(1-t)*a.peerDE/100), betaL=betaU*(1+(1-t)*d/(1-d));
    const publicKe=(a.rf+a.publicBeta*a.erp)/100, ke=(a.rf+betaL*a.erp)/100, kd=ytm(a.price,a.coupon,a.maturity,a.frequency);
    return {betaU,betaL,publicKe,ke,kd, publicWacc:(1-peerD)*publicKe+peerD*kd*(1-t),wacc:(1-d)*ke+d*kd*(1-t)};
  }
  function working(p,c,credit) {
    const average = key => (p[key]+c[key])/2;
    const dio=365*average('inventory')/c.cogs, dpo=365*average('ap')/c.cogs;
    const dso=365*average('ar')/c.revenue, creditDso=credit>0?dso/(credit/100):null;
    return {dio,dpo,dso,creditDso,ccc:dso+dio-dpo};
  }
  function forecast(c,a) {
    const revenue=c.revenue*(1+a.growth/100), cogs=revenue*Math.max(0,c.cogs/c.revenue+a.cogsShift/100);
    const opex=c.opex*(1+a.opexGrowth/100), ga=(c.ga-c.embeddedDA)*(1+a.gaGrowth/100);
    const da=Math.min(c.ppe+a.capex,Math.max(0,c.da+c.embeddedDA));
    const wall=revenue-cogs-opex, ebit=wall-ga-da;
    const paydown=Math.min(a.debtPaydown,Math.max(0,c.debt)), interest=(c.debt-paydown/2)*a.existingRate/100;
    const ebt=ebit-interest, tax=Math.max(0,ebt)*a.taxRate/100, net=ebt-tax;
    const ar=revenue*a.credit/100*a.arDays/365, inventory=cogs*a.inventoryDays/365, ap=cogs*a.payableDays/365;
    const prepaid=c.prepaid, cards=c.cards, accruals=c.accruals, deferred=c.deferred;
    const wc=(ar-c.ar)+(inventory-c.inventory)-(ap-c.ap);
    const cfo=net+da-wc, cfi=-a.capex;
    const preFundingCash=c.cash+cfo+cfi-paydown;
    const efn=Math.max(0,a.reserve-preFundingCash), cff=efn-paydown, cash=c.cash+cfo+cfi+cff;
    const ppe=c.ppe+a.capex-da, otherAssets=c.otherAssets, lease=c.lease, debt=c.debt-paydown+efn;
    const assets=cash+ar+inventory+prepaid+ppe+otherAssets;
    const liabilities=ap+cards+accruals+deferred+lease+debt, equity=c.equity+net;
    const fcf=ebit-Math.max(0,ebit)*a.taxRate/100+da-wc-a.capex;
    return {revenue,cogs,opex,ga,da,wall,ebit,interest,ebt,tax,net,ar,inventory,ap,prepaid,cards,accruals,deferred,wc,
      cfo,cfi,cff,capex:a.capex,preFundingCash,efn,cash,ppe,otherAssets,lease,debt,assets,liabilities,equity,fcf,
      paydown,check:assets-liabilities-equity,delta:cash-c.cash};
  }
  root.CleanCar={parse,demo,defaults,sectorProxy,capital,working,forecast};
})(globalThis);
