// STOFF6. Gram-equivalent balances; choices and boundaries: QUELLEN_STOFF6.md.
export class Mahlzeit {
 constructor(m){this.m=m;this.p=Object.fromEntries(Object.entries(m.cfg.stoff6.parameters).map(([k,v])=>[k,v.value]));this.meal={...m.cfg.stoff6.meal};this.batches=[];this.input={carbohydrate:0,fat:0,protein:0};this.used={carbohydrate:0,fat:0,protein:0};this.tag=0;this.tg=0;this.ffa=0;this.aa=0;this.proteinStore=0;this.scale=m.p.glucoseVolume/m.base.parameters.glucoseVolume.value;this.glycogen=this.p.glycogenInitial*this.scale;this.fatStore=this.p.fatInitial*this.scale;this.initial={carbohydrate:this.glycogen,fat:this.fatStore,protein:0};this.bile=1;this.active=false;this.lastMeal=-1;this.fastUntil=0;this.tau=this.p.tauBase;}
 configure(v){const next={...this.meal,...v};for(const[k,[lo,hi]]of Object.entries(this.m.cfg.stoff6.ranges))if(!Number.isFinite(next[k])||next[k]<lo||next[k]>hi)throw Error('Mahlzeit außerhalb Bereich: '+k);this.meal=next;}
 eat(){const p=this.p,q={...this.meal};this.tau=p.tauBase+p.tauCarb*q.carbohydrate+p.tauFat*q.fat+p.tauProtein*q.protein;this.batches.push({...q,tau:this.tau});for(const k of Object.keys(this.input))this.input[k]+=q[k];this.lastMeal=this.m.time;this.active=true;this.fastUntil=0;this.m.gegenregulation.meal();}
 step(dm,use){if(!this.active&&this.fastUntil<=this.m.time)return;this.active=true;const m=this.m,p=this.p;
 // Tagged share of actual glucose uptake, computed before new absorption.
 const consumed=Math.min(this.tag,dm*use*this.tag/Math.max(1e-12,m.y.GB/1000)/1000);this.tag-=consumed;this.used.carbohydrate+=consumed;
 let C=0,F=0,P=0;for(const b of this.batches){const f=-Math.expm1(-dm/b.tau);const c=b.carbohydrate*f,lip=b.fat*f,aa=b.protein*f;b.carbohydrate-=c;b.fat-=lip;b.protein-=aa;C+=c;F+=lip;P+=aa;}
 this.batches=this.batches.filter(b=>b.carbohydrate+b.fat+b.protein>1e-12);
 const stored=Math.min(C*p.glycogenFraction,Math.max(0,p.glycogenCapacity*this.scale-this.glycogen));this.glycogen+=stored;let glucose=C-stored;
 if(m.time<this.fastUntil){const g=Math.min(this.glycogen,p.fastGlycogen*dm/60),f=Math.min(this.fatStore,p.fastFat*dm/60);this.glycogen-=g;glucose+=g;this.fatStore-=f;this.ffa+=f;}
 this.tag+=glucose;m.y.GB+=glucose*1000;m.ledger.glucose.input+=glucose*1000;
 this.tg+=F;const hydro=this.tg*(-Math.expm1(-dm/p.tgTau));this.tg-=hydro;this.fatStore+=hydro*p.fatStoreFraction;this.ffa+=hydro*(1-p.fatStoreFraction);const ox=this.ffa*(-Math.expm1(-dm/p.ffaTau));this.ffa-=ox;this.used.fat+=ox;
 this.aa+=P;const clear=this.aa*(-Math.expm1(-dm/p.aaTau));this.aa-=clear;this.proteinStore+=clear*p.proteinStoreFraction;this.used.protein+=clear*(1-p.proteinStoreFraction);
 const bileRate=1/p.bileRefill+p.bileGain*F/dm,bileTarget=1/p.bileRefill/bileRate;this.bile=bileTarget+(this.bile-bileTarget)*Math.exp(-bileRate*dm);
 }
 rest(){const r={carbohydrate:this.tag,fat:this.tg+this.ffa,protein:this.aa};for(const b of this.batches)for(const k of Object.keys(r))r[k]+=b[k];return r;}
 balance(){const rest=this.rest(),store={carbohydrate:this.glycogen,fat:this.fatStore,protein:this.proteinStore};return Object.fromEntries(Object.keys(rest).map(k=>[k,{input:this.input[k],initial:this.initial[k],store:store[k],storeChange:store[k]-this.initial[k],consumed:this.used[k],rest:rest[k],residual:this.input[k]-(store[k]-this.initial[k])-this.used[k]-rest[k]}]));}
 values(){const p=this.p,V=p.plasmaReference*this.scale;return {triglycerides:p.tgBasal+this.tg*100/V,freeFattyAcids:p.ffaBasal+this.ffa*1000/(p.ffaMolarMass*V),aminoAcids:p.aaBasal+this.aa*1000/(p.aaMolarMass*V),liverGlycogen:this.glycogen,glycogenFill:100*this.glycogen/(p.glycogenCapacity*this.scale),fatStore:this.fatStore,gallbladderFill:100*this.bile,gastricTau:this.tau,mealAge:this.lastMeal<0?-1:this.m.time-this.lastMeal};}
 snapshot(){return {values:this.values(),meal:this.meal,batches:this.batches,balance:this.balance(),tag:this.tag,tg:this.tg,ffa:this.ffa,aa:this.aa};}
}
