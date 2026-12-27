// STOFF7: conservative schematic water/salt model; all coefficients are choices.
export class Wasser {
 constructor(m){this.m=m;this.c=m.cfg.stoff7;const c=this.c;this.total0=m.p.water0/1000;this.ecf0=this.total0*(1-c.icfFraction);this.cell=this.total0*c.icfFraction;this.plasma=this.ecf0*c.plasmaEcfFraction;this.interstitial=this.ecf0-this.plasma;this.na=c.sodium0*this.ecf0;this.k=c.potassium0*this.ecf0;this.osmI=c.osm0*this.cell;this.gut=0;this.adh=1;this.q=m.p.urine;this.fastUntil=0;this.recover=false;this.book={water:{input:0,output:0,initial:this.total0},sodium:{input:0,output:0,initial:this.na},potassium:{input:0,output:0,initial:this.k}};this.last={skin:0,resp:0,sweat:0};}
 get ecf(){return this.plasma+this.interstitial}
 get total(){return this.ecf+this.cell}
 drink(l){if(!Number.isFinite(l)||l<0||l>1.5)throw Error('Trinkmenge außerhalb 0–1,5 l');this.gut+=l;this.book.water.input+=l;this.m.ledger.water.input+=l*1000;}
 startFast(){this.fastUntil=this.m.time+this.c.fastSeconds;this.recover=true;}
 evaporation(sweatGramsPerSecond){
  const insensible=(this.c.skinLDay+this.c.respLDay)*(this.total0/42)*1000/86400;
  const p=this.m.p;
  return insensible+Math.min(sweatGramsPerSecond*p.sweatEvapFraction,p.sweatEvapLimit/p.latentHeat);
 }
 step(effort,thermalSweat=0){const c=this.c,dt=this.m.p.dt,scale=this.total0/42,fast=this.m.time<this.fastUntil;
 const osm=2*(this.na+this.k)/this.ecf,target=Math.exp(Math.max(-4,Math.min(4,(osm-c.osm0)/c.osmGain)));
 this.adh=target+(this.adh-target)*Math.exp(-dt/c.adhSeconds);
 const tq=Math.max(c.urineMinMlH,Math.min(c.urineMaxMlH,this.m.p.urine/this.adh));this.q=tq+(this.q-tq)*Math.exp(-dt/c.renalSeconds);
 const skin=c.skinLDay*scale/86400,resp=c.respLDay*scale/86400,sweat=(c.sweatLHourPerEffort*scale*effort+thermalSweat)/3600;
 let input=fast?0:this.m.p.urine/3600000+skin+resp;
 if(this.recover&&!fast)input+=Math.max(0,this.total0-this.total-this.gut)/c.recoverySeconds;
 const absorption=this.gut*(1-Math.exp(-dt/c.gutSeconds));this.gut-=absorption;
 const urine=Math.min(this.q*dt/3600000,this.plasma*.05),loss=Math.min((skin+resp+sweat)*dt,this.plasma*.05);
 this.plasma+=absorption+input*dt-urine-loss;
 const naIn=fast?0:c.sodiumMmolDay*scale/86400+(this.recover?Math.max(0,c.sodium0*this.ecf0-this.na)/c.recoverySeconds:0),kIn=fast?0:c.potassiumMmolDay*scale/86400+(this.recover?Math.max(0,c.potassium0*this.ecf0-this.k)/c.recoverySeconds:0);
 const naOut=Math.min(this.na*.01,dt*(Math.max(0,c.sodiumMmolDay*scale/86400+(this.na-c.sodium0*this.ecf0)/c.saltSeconds)+sweat*c.sweatNaMmolL)),kOut=Math.min(this.k*.01,dt*(Math.max(0,c.potassiumMmolDay*scale/86400+(this.k-c.potassium0*this.ecf0)/c.saltSeconds)+sweat*c.sweatKMmolL));
 this.na+=naIn*dt-naOut;this.k+=kIn*dt-kOut;
 // Passive water redistribution; each transfer has exactly one source/sink.
 const desiredCell=this.total*this.osmI/(this.osmI+2*(this.na+this.k)),cellMove=(desiredCell-this.cell)*(1-Math.exp(-dt/c.mixSeconds));this.cell+=cellMove;this.plasma-=cellMove;
 const desiredPlasma=this.ecf*c.plasmaEcfFraction,mix=(desiredPlasma-this.plasma)*(1-Math.exp(-dt/c.mixSeconds));this.plasma+=mix;this.interstitial-=mix;
 const w=this.book.water;w.input+=input*dt;w.output+=urine+loss;this.book.sodium.input+=naIn*dt;this.book.sodium.output+=naOut;this.book.potassium.input+=kIn*dt;this.book.potassium.output+=kOut;
 this.last={input:input*1000*3600,skin:skin*1000*3600,resp:resp*1000*3600,sweat:sweat*1000*3600,urine:urine*1000/dt*3600};
 const waterLossScale=loss/((skin+resp+sweat)*dt);
 return {input:input*dt*1000,loss:loss*1000,urine:urine*1000,evaporation:this.evaporation(sweat*1000)*waterLossScale};
 }
 values(){const c=this.c;return {water:this.total,urine:this.last.urine??this.q,osmolality:2*(this.na+this.k)/this.ecf,sodium:this.na/this.ecf,potassium:this.k/this.ecf,adh:this.adh,urineOsmolality:c.osm0*this.m.p.urine/this.q,plasmaWater:this.plasma,interstitialWater:this.interstitial,cellWater:this.cell,sweat:this.last.sweat,waterFast:Math.max(0,this.fastUntil-this.m.time)}}
 balance(){return Object.fromEntries([['water',this.total+this.gut],['sodium',this.na],['potassium',this.k]].map(([k,v])=>[k,v-this.book[k].initial-this.book[k].input+this.book[k].output]));}
 snapshot(){return {values:this.values(),balance:this.balance(),book:this.book,ratesMlH:this.last,fastUntil:this.fastUntil,recovery:this.recover,convention:'salt boundary at renal formation; bladder water in parent ledger',pools:{plasma:this.plasma,interstitial:this.interstitial,cell:this.cell,gut:this.gut,sodium:this.na,potassium:this.k}}}
}
