// STOFF5: schematic counterregulation; each choice/equation in QUELLEN_STOFF5.md.
export class Gegenregulation {
 constructor(m){this.m=m;this.p=Object.fromEntries(Object.entries(m.cfg.stoff5.parameters).map(([k,v])=>[k,v.value]));this.glucagon=this.p.glucagonBasal;this.adrenaline=this.p.adrenalineBasal;this.fastUntil=0;this.fastDrive=0;this.last=null;}
 startFast(){this.fastUntil=this.m.time+this.p.fastDurationSeconds;}
 meal(){this.fastUntil=0;}
 step(effort,G,prod,use){const m=this.m,p=this.p,dt=m.p.dt;
 const targetG=p.glucagonBasal+p.glucagonGain*Math.max(0,(m.p.glucose0-G)/m.p.glucose0),targetA=p.adrenalineBasal+p.adrenalineGain*effort;
 this.glucagon=targetG+(this.glucagon-targetG)*Math.exp(-dt/p.glucagonTauSeconds);
 this.adrenaline=targetA+(this.adrenaline-targetA)*Math.exp(-dt/p.adrenalineTauSeconds);
 const f=m.time<this.fastUntil?p.fastReduction:0;this.fastDrive=f+(this.fastDrive-f)*Math.exp(-dt/p.fastTauSeconds);
 const extra=prod*(p.glucagonHepaticGain*(this.glucagon-p.glucagonBasal)+p.adrenalineHepaticGain*(this.adrenaline-p.adrenalineBasal));
 const basal=m.p.glucoseVolume*m.p.p1*G,uptake=this.adrenaline===p.adrenalineBasal?use:basal+(use-basal)/(1+p.adrenalineUptakeGain*(this.adrenaline-p.adrenalineBasal));
 this.last={production:prod*(1-this.fastDrive)+extra,uptake};return this.last;
 }
 values(){const m=this.m,p=this.p,clock=p.clockStartHour+m.time/3600;
 return {glucagon:this.glucagon,adrenaline:this.adrenaline,cortisol:p.cortisolMean+p.cortisolAmplitude*Math.cos(2*Math.PI*(clock-p.cortisolPeakHour)/(p.daySeconds/3600)),clockHour:((clock%24)+24)%24,fast:Math.max(0,this.fastUntil-m.time),fastDrive:this.fastDrive,hepaticRelease:this.last?.production??m.p.glucoseVolume*m.p.p1*m.p.glucose0};}
 snapshot(){return {...this.values(),last:this.last,cortisolFlux:false};}
}
