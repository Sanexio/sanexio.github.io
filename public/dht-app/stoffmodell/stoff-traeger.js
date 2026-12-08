// Published estimators and explicitly chosen model mappings: QUELLEN_STOFF2.md.
export function validateCarrier(t, spec){
 for(const [k,[lo,hi]] of Object.entries(spec.ranges))if(!Number.isFinite(t[k])||t[k]<lo||t[k]>hi)throw Error('Träger: '+k+' außerhalb '+lo+'–'+hi);
 if(!['male','female'].includes(t.sex))throw Error('Träger: Geschlecht fehlt');
 return Object.fromEntries(['weight','height','age','sex','pulse'].map(k=>[k,t[k]]));
}
export function estimates(t){
 const h=t.height/100,w=t.weight;
 const blood=t.sex==='male'?.3669*h**3+.03219*w+.6041:.3561*h**3+.03308*w+.1833;
 const basal=9.99*w+6.25*t.height-4.92*t.age+(t.sex==='male'?5:-161);
 return {blood,basal};
}
export function deriveCarrier(base,t,spec){
 t=validateCarrier(t,spec);const cfg=structuredClone(base),p=cfg.parameters,r=estimates(spec.reference),e=estimates(t);
 const b=e.blood/r.blood,w=t.weight/spec.reference.weight,m=e.basal/r.basal;
 const scale=(k,s)=>{p[k].value=base.parameters[k].value*s};
 for(const k of ['artery','vein','coA','coV','stroke'])scale(k,b);
 for(const k of ['lung','tissue','coT','glucoseVolume','insulinVolume','water0'])scale(k,w);
 for(const k of ['oxygenUse','ventO','ventC','restVentilation'])scale(k,m);
 scale('p1',m/w); // chosen basal turnover / effective distribution space
 p.heart.value=t.pulse;
 const measures={bloodL:e.blood,basalKcalDay:e.basal,cardiacLMin:p.stroke.value*t.pulse/1000,ventilationLMin:p.restVentilation.value,
  glucoseL:p.glucoseVolume.value/10,insulinL:p.insulinVolume.value/1000,waterL:p.water0.value/1000,
  bloodScale:b,weightScale:w,metabolicScale:m};
 return {cfg,carrier:t,measures};
}
