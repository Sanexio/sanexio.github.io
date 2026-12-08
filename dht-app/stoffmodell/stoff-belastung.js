// STOFF4: open, conservative schematic extension. All choices: QUELLEN_STOFF4.md.
export class Belastung {
 constructor(model){this.m=model;this.c=model.cfg.stoff4;this.until=0;this.level=0;this.response=0;this.lactate=0;this.buffer=0;this.produced=0;this.cleared=0;this.bufferUsed=0;this.bufferRestored=0;this.gasNet=0;this.glucoseUsed=0;this.last=null;}
 start(level){if(!(level in this.c.levels))throw Error('Belastungsstufe fehlt');this.level=this.c.levels[level];this.until=this.m.time+this.c.durationSeconds;}
 state(){const m=this.m,c=this.c,e=this.response,heart=Math.max(c.heartMin,Math.min(c.heartMax,m.input.heart+c.heartGain*e)),resp=Math.max(c.respMin,Math.min(c.respMax,m.input.resp+c.respGain*e));return {metabolic:1+e,heart,resp,ventFactor:1+e,glucoseUse:0,bufferGas:0};}
 step(){const m=this.m,c=this.c,dt=m.p.dt,target=m.time<this.until?this.level:0;
 this.response=target+(this.response-target)*Math.exp(-dt/(target?c.tauOnSeconds:c.tauOffSeconds));if(!target&&this.response<1e-14)this.response=0;
 const s=this.state(),volume=c.ecfLKg*(m.carrier?.weight||70),G=m.y.GB/m.p.glucoseVolume,availability=Math.max(0,G/m.p.glucose0);
 const production=c.lactateProductionMmolLMin*this.response**2*volume*availability*dt/60,clearance=this.lactate*(1-Math.exp(-dt/c.lactateTauSeconds));
 this.lactate+=production-clearance;this.produced+=production;this.cleared+=clearance;
 // Associated proton load is an explicit choice, NOT dissociation of lactate.
 const desired=c.bufferPerLactate*this.lactate,delta=desired-this.buffer;
 this.buffer=desired;if(delta>=0)this.bufferUsed+=delta;else this.bufferRestored-=delta;
 s.bufferGas=delta*c.gasMlMmol;this.gasNet+=s.bufferGas;
 const aerobic=m.p.oxygenUse*this.response*60/c.gasMlMmol/c.oxygenPerGlucose*c.glucoseMgMmol*c.carbohydrateFraction*availability;
 s.glucoseUse=aerobic+production/dt*60/2*c.glucoseMgMmol;this.glucoseUsed+=s.glucoseUse*dt/60;this.last=s;return s;
 }
 values(){const m=this.m,c=this.c,s=this.state(),volume=c.ecfLKg*(m.carrier?.weight||70),bicarbonate=c.bicarbonate0MmolL-this.buffer/volume,co2=m.y?.AC/m.p.coA||m.p.pcA;
 return {co2Output:this.co2Output??m.p.oxygenUse*m.p.rq*60,oxygenUptake:this.oxygenUptake??m.p.oxygenUse*60,ph:c.pK+Math.log10(bicarbonate/(c.alphaMmolLmmHg*co2)),bicarbonate,lactate:c.lactate0MmolL+this.lactate/volume,oxygenUse:m.p.oxygenUse*60*s.metabolic,co2Production:m.p.oxygenUse*m.p.rq*60*s.metabolic,heart:s.heart,cardiac:s.heart*m.p.stroke/1000,ventilation:m.ticks<m.holdUntil?0:m.p.restVentilation*(m.input.resp/m.p.resp)*s.ventFactor,resp:s.resp,glucoseUse:(m.p.glucoseVolume*(m.p.p1*(m.y?.GB/m.p.glucoseVolume||m.p.glucose0)+(m.y?.X||0)*Math.max(0,(m.y?.GB/m.p.glucoseVolume||m.p.glucose0)-m.p.glucose0)))+(this.last?.glucoseUse||0),exercise:Math.max(0,this.until-m.time),effort:this.response};
 }
 snapshot(){return {values:this.values(),lactateMmol:this.lactate,bufferDeficitMmol:this.buffer,producedMmol:this.produced,clearedMmol:this.cleared,bufferUsedMmol:this.bufferUsed,bufferRestoredMmol:this.bufferRestored,bufferGasMl:this.gasNet,glucoseUsedMg:this.glucoseUsed,balance:{lactate:this.lactate-this.produced+this.cleared,bicarbonate:this.buffer-this.bufferUsed+this.bufferRestored,carbon:this.gasNet-this.buffer*this.c.gasMlMmol}};}
}
