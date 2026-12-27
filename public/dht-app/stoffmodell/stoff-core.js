import {Wasser} from './stoff-wasser.js';
import {Mahlzeit} from './stoff-mahlzeit.js';
import {Gegenregulation} from './stoff-gegenregulation.js';
import {Belastung} from './stoff-belastung.js';
import {deriveCarrier} from './stoff-traeger.js';
// STOFF: deterministic fixed-step open control-volume model. See stoffmodell.json.
export class StoffModel {
 constructor(cfg){this.base=structuredClone(cfg);this.cfg=cfg;this.p=Object.fromEntries(Object.entries(cfg.parameters).map(([k,v])=>[k,v.value]));this.reset()}
 reset(){this.gegenregulation=new Gegenregulation(this);this.belastung=new Belastung(this);const p=this.p;this.switches=[];this.ticks=0;this.holdUntil=0;this.input={heart:p.heart,resp:p.resp,urine:p.urine,resistanceFactor:1};
 this.temperatureSetpoint=p.temperature0;this.heartPressureError=0;this.vascularPressureError=0;
 const delaySteps=p.baroHeartLatency/p.dt;
 this.heartDelay=new Float64Array(Math.ceil(delaySteps)+1);
 this.heartDelayIndex=0;this.heartDelaySteps=delaySteps;const M=p.oxygenUse,Q=p.heart*p.stroke/60,N=M*p.rq;
 this.y={temperature:p.temperature0,LO:p.lung*p.poL/p.atm,AO:p.artery*p.capacity*this.hill(p.poA),VO:p.vein*(p.capacity*this.hill(p.poA)-M/Q),TO:p.tissue*p.capacity*this.hill(p.poT),LC:p.lung*p.pcL/p.atm,AC:p.coA*p.pcA,VC:p.coV*p.pcV,TC:p.coT*p.pcT,D:0,P:0,H:0,GB:p.glucose0*p.glucoseVolume,IB:p.insulin0*p.insulinVolume,X:0,DW:0,W:p.water0,q:p.urine/60,B:p.urine/60*p.tauBladder};
 this.wasser=new Wasser(this);this.heat=this.heatBalance(1, this.wasser.evaporation(0));this.mahlzeit=new Mahlzeit(this);this.initial=this.inventory();this.ledger=Object.fromEntries(Object.keys(this.initial).map(k=>[k,{input:0,output:0}]));this.history=[];this.events=[];this.sample();}
 setCarrier(t,spec,{initialize=false}={}){
 const d=deriveCarrier(this.base,t,spec),previous=this.p;
 this.cfg=d.cfg;this.p=Object.fromEntries(Object.entries(d.cfg.parameters).map(([k,v])=>[k,v.value]));
 this.carrier=d.carrier;this.measures=d.measures;this.carrierSpec=spec;
 if(initialize){this.reset();return d}
 // Keep every amount and ledger entry. A smaller oxygen capacity transfers
 // excess bound O2 to the existing lung pool; it does not discard material.
 const before=this.inventory(),moves={};
 for(const [key,volume,pressure] of [['AO','artery','poA'],['VO','vein','poA'],['TO','tissue','poA']]){
  const ceiling=this.p[volume]*this.p.capacity*this.hill(this.p[pressure]);
  if(this.y[key]>ceiling){const amount=this.y[key]-ceiling;this.y[key]-=amount;this.y.LO+=amount;moves[key]=amount}
 }
 this.input.heart=this.p.heart;
 this.switches ||= [];this.switches.push({time:this.time,previousHeart:previous.heart,carrier:this.carrier,before,after:this.inventory(),oxygenToLung:moves});
 this.sample(true);return d;
 }
 hill(p){const a=Math.pow(p,this.p.hill);return a/(Math.pow(this.p.p50,this.p.hill)+a)}
 inverse(s){if(!(s>0&&s<1))throw Error('O2-Puffer außerhalb (0,1)');return this.p.p50*Math.pow(s/(1-s),1/this.p.hill)}
 inventory(){const y=this.y;return {oxygen:y.LO+y.AO+y.VO+y.TO,co2:y.LC+y.AC+y.VC+y.TC,glucose:y.D+y.P+y.H+y.GB,insulin:y.IB,water:y.DW+y.W+y.B}}
 balance(){const v=this.inventory();return Object.fromEntries(Object.keys(v).map(k=>[k,v[k]-this.initial[k]-this.ledger[k].input+this.ledger[k].output]))}
 massBalance(){
  return Object.fromEntries(Object.entries(this.balance()).map(([substance, amount]) => {
   const factor = substance === 'glucose' ? 1 : this.p[substance + 'MassFactor'];
   return [substance, amount * factor];
  }));
 }
 setInput(v){
  const next={...this.input};
  for(const key of Object.keys(next))if(Number.isFinite(v[key]))next[key]=v[key];
  if(next.heart<40||next.heart>180||next.resp<8||next.resp>40||next.urine<0||next.urine>150||
    next.resistanceFactor<0.5||next.resistanceFactor>1.5)throw Error('Störgröße außerhalb des Modellbereichs');
  this.input=next;
 }
 heatBalance(metabolic, evaporationGramsPerSecond){
  const p=this.p, mass=this.carrier?.weight||70, temperature=this.y.temperature;
  const error=temperature-this.temperatureSetpoint;
  const basal=p.oxygenUse*p.oxygenHeat;
  const basalEvaporation=basal*p.evaporationShare;
  const dryShare=p.radiationShare+p.convectionShare+p.conductionShare;
  const dryRest=basal*dryShare;
  // At the setpoint, perfusion carries the baseline dry flux.
  const skinFlow=dryRest/(p.bloodHeatCapacity*(this.temperatureSetpoint-p.skinTemperature0))*Math.exp(error*p.skinFlowGain);
  const perfusion=p.bloodHeatCapacity*skinFlow;
  // Effective conductance calibrated at the assumed skin/ambient temperatures.
  const referenceGradient=p.skinTemperature0-p.ambientTemperature;
  const conductanceScale=basal/referenceGradient;
  const dryConductance=conductanceScale*dryShare;
  const skinTemperature=(perfusion*temperature+dryConductance*p.ambientTemperature)/(perfusion+dryConductance);
  const dryScale=conductanceScale*(skinTemperature-p.ambientTemperature);
  const radiation=dryScale*p.radiationShare;
  const convection=dryScale*p.convectionShare;
  const conduction=dryScale*p.conductionShare;
  // Credit the sourced baseline heat fraction and add deviations from the
  // water model's separate baseline evaporative mass flux.
  const evaporation=Math.max(0,basalEvaporation+
   p.latentHeat*(evaporationGramsPerSecond-this.wasser.evaporation(0)));
  const production=basal*metabolic+p.shiverGain*Math.max(0,-error);
  const change=(production-radiation-convection-conduction-evaporation)/(mass*p.bodyHeatCapacity);
  return {production,radiation,convection,conduction,evaporation,unexplainedRestFraction:1-(dryShare+p.evaporationShare),skinTemperature,skinFlow,change};
 }
 event(kind){const y=this.y,p=this.p;if(kind==='fever'){this.temperatureSetpoint=p.feverSetpoint;}else if(kind==='defervescence'){this.temperatureSetpoint=p.temperature0;}else if(kind==='waterFast'){this.wasser.startFast();}else if(kind==='drink1500'){this.wasser.drink(1.5);}else if(kind==='nutrientFast'){this.gegenregulation.startFast();this.mahlzeit.fastUntil=this.time+43200;}else if(kind==='mixed'){this.mahlzeit.eat();}else if(kind==='fast'){this.gegenregulation.startFast();}else if(kind.startsWith('exercise:')){this.belastung.start(kind.split(':')[1]);}else if(kind==='meal'){this.gegenregulation.meal();y.D+=p.meal;this.ledger.glucose.input+=p.meal}else if(kind==='drink'){this.wasser.drink(.5)}else if(kind==='hold'){this.holdUntil=this.ticks+Math.round(p.hold/p.dt)}else throw Error('Unbekannter Versuch');this.events.push({kind,time:this.time});this.sample(true)}
 get time(){return this.ticks*this.p.dt}
 step(){const p=this.p,y=this.y,dt=p.dt,dm=dt/60,x=this.belastung.step(),M=p.oxygenUse*x.metabolic,N=M*p.rq,Q=x.heart*p.stroke/60,Q0=p.heart*p.stroke/60,rr=x.ventilation/p.restVentilation;
 const mapTarget=p.heart*p.stroke/1000*p.svr0/80;
 const error=mapTarget-x.map;
 const delay=this.heartDelay, index=this.heartDelayIndex;
 const whole=Math.floor(this.heartDelaySteps), fraction=this.heartDelaySteps-whole;
 delay[index]=error;
 const recent=(index-whole+delay.length)%delay.length;
 const older=(recent-1+delay.length)%delay.length;
 const delayedError=delay[recent]*(1-fraction)+delay[older]*fraction;
 this.heartDelayIndex=(index+1)%delay.length;
 this.heartPressureError+=(delayedError-this.heartPressureError)*(-Math.expm1(-dt/p.baroHeartSeconds));
 this.vascularPressureError+=(error-this.vascularPressureError)*(-Math.expm1(-dt/p.baroVascularSeconds));
 const Ca=y.AO/p.artery,Cv=y.VO/p.vein,Ct=y.TO/p.tissue,pa=this.inverse(Ca/p.capacity),pl=y.LO*p.atm/p.lung;
 let jl=M/(p.poL-p.poA)*(pl-pa),jt=M/(p.capacity*(this.hill(p.poA)-this.hill(p.poT)))*(Ca-Ct),f=Q*(Ca-Cv),vo=rr*(p.oxygenUse+p.ventO*(p.poL-pl));
 // A capacity-reducing carrier switch can make the lung/arterial exchange
 // stiff. Implicit Euler on this single conservative exchange (bisection)
 // prevents explicit overshoot; all untouched STOFF1 paths remain exact.
 if(this.switches?.length&&(pl>140||pa>140)){
  const cap=p.artery*p.capacity,total=y.LO+y.AO+dt*(vo-f),g=M/(p.poL-p.poA);
  let lo=cap*1e-12,hi=Math.min(cap*(1-1e-12),total);
  for(let i=0;i<45;i++){const a=(lo+hi)/2,l=total-a;
   const residual=a-y.AO-dt*(g*(l*p.atm/p.lung-this.inverse(a/cap))-f);
   if(residual>0)hi=a;else lo=a;
  }
  jl=((lo+hi)/2-y.AO)/dt+f;
 }
 const cla=y.AC/p.coA,clv=y.VC/p.coV,clt=y.TC/p.coT,cll=y.LC*p.atm/p.lung;
 const fc=N/(p.pcV-p.pcA)*(Q/Q0)*(clv-cla),jlc=N/(p.pcA-p.pcL)*(cla-cll),jtc=N/(p.pcT-p.pcV)*(clt-clv),ec=rr*(p.oxygenUse*p.rq+p.ventC*(cll-p.pcL));
 this.belastung.co2Output=ec*60;this.belastung.oxygenUptake=vo*60;
 const a=y.D/p.tauGut,b=y.P/p.tauPortal,h=y.H/p.tauLiver,G=y.GB/p.glucoseVolume,I=y.IB/p.insulinVolume;
 const baseProd=p.glucoseVolume*p.p1*p.glucose0,baseUse=p.glucoseVolume*(p.p1*G+y.X*Math.max(0,G-p.glucose0));
 const {production:prod,uptake:use}=this.gegenregulation.step(x.metabolic-1,G,baseProd,baseUse);
 const sec=p.insulinVolume*(p.insulin0+p.secretionGain*Math.max(0,G-p.glucose0))/p.tauI,clear=y.IB/p.tauI;
 // STOFF7: legacy single-pool renal feedback is replaced by Wasser.
 const out=y.B/p.tauBladder;
 const dx=(p.si*(I-p.insulin0)-y.X)/p.tauX;
 this.mahlzeit.step(dm,use+x.glucoseUse);
 y.LO+=dt*(vo-jl);y.AO+=dt*(jl-f);y.VO+=dt*(f-jt);y.TO+=dt*(jt-M);
 y.LC+=dt*(jlc-ec);y.AC+=dt*(fc-jlc);y.VC+=dt*(jtc-fc);y.TC+=dt*(N-jtc)+x.bufferGas;
 y.D-=dm*a;y.P+=dm*(a-b);y.H+=dm*(p.liverFraction*b-h);y.GB+=dm*((1-p.liverFraction)*b+h+prod-use-x.glucoseUse);y.IB+=dm*(sec-clear);y.X+=dm*dx;
 const thermalSweat=p.sweatGain*Math.max(0,y.temperature-this.temperatureSetpoint);
 const waterFlux=this.wasser.step(this.belastung.response,thermalSweat);
 this.heat=this.heatBalance(x.metabolic,waterFlux.evaporation);
 y.temperature+=dt*this.heat.change;y.DW=this.wasser.gut*1000;y.W=this.wasser.total*1000;y.q=waterFlux.urine/dm;y.B+=waterFlux.urine-dm*out;
 const l=this.ledger;l.oxygen.input+=dt*vo;l.oxygen.output+=dt*M;l.co2.input+=dt*N;l.co2.output+=dt*ec;if(x.bufferGas>=0)l.co2.input+=x.bufferGas;else l.co2.output-=x.bufferGas;l.glucose.input+=dm*prod;l.glucose.output+=dm*(use+x.glucoseUse);l.insulin.input+=dm*sec;l.insulin.output+=dm*clear;l.water.input+=waterFlux.input;l.water.output+=dm*out+waterFlux.loss;
 this.ticks++;if(this.ticks%Math.round(1/p.dt)===0)this.sample();
 }
 advance(seconds){const n=Math.round(seconds/this.p.dt);if(Math.abs(n*this.p.dt-seconds)>1e-7)throw Error('Zeit ist kein Vielfaches der Schrittweite');for(let i=0;i<n;i++)this.step();return this.values()}
 values(){const y=this.y,p=this.p;return {...this.mahlzeit.values(),...this.belastung.values(),...this.gegenregulation.values(),glucoseUse:this.belastung.values().glucoseUse-(this.y.X*Math.max(0,this.y.GB/this.p.glucoseVolume-this.p.glucose0)*this.p.glucoseVolume)*(1-1/(1+this.gegenregulation.p.adrenalineUptakeGain*(this.gegenregulation.adrenaline-1))),time:this.time,temperature:y.temperature,temperatureSetpoint:this.temperatureSetpoint,sa:100*y.AO/(p.artery*p.capacity),sv:100*y.VO/(p.vein*p.capacity),co2:y.AC/p.coA,glucose:y.GB/p.glucoseVolume,insulin:y.IB/p.insulinVolume,water:y.W/1000,urine:y.q*60,bladder:y.B,portal:y.P/p.tauPortal/1000,hold:Math.max(0,(this.holdUntil-this.ticks)*p.dt),...this.wasser.values()}}
 sample(event=false){const v=this.values();if(event&&this.history.at(-1)?.time===v.time)this.history.pop();this.history.push(v);while(this.history.length&&this.history[0].time<this.time-this.p.history)this.history.shift()}
 snapshot(){return {stoff7:this.wasser.snapshot(),stoff6:this.mahlzeit.snapshot(),stoff5:this.gegenregulation.snapshot(),stoff4:this.belastung.snapshot(),carrier:this.carrier,measures:this.measures,switches:this.switches||[],values:this.values(),heat:this.heat,history:this.history,balance:this.balance(),massBalanceMg:this.massBalance(),ledger:this.ledger,pools:this.y,inputs:this.input,events:this.events}}
}
