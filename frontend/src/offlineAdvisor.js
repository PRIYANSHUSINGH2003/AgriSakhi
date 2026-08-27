const cropLabels={wheat:'wheat',rice:'rice',maize:'maize',cotton:'cotton',tomato:'tomato',potato:'potato'};
export function offlineAnswer({query,crop='wheat',soil='loamy',weather='normal'}){
  const q=query.toLowerCase();
  const name=cropLabels[crop]||crop;
  if(q.includes('price')||q.includes('mandi')||q.includes('market')||q.includes('भाव')||q.includes('मंडी'))
    return {intent:'market', title:'Market awareness', summary:`Offline mode cannot verify today's mandi price for ${name}.`, steps:['Check the official AGMARKNET/OGD feed when connectivity returns.','Compare at least two nearby markets and deduct transport/commission costs.','Treat any saved price as a historical reference, never as a guaranteed live price.'], confidence:.4, mode:'offline-client'};
  if(q.includes('scheme')||q.includes('subsidy')||q.includes('loan')||q.includes('insurance')||q.includes('योजना'))
    return {intent:'scheme', title:'Scheme navigator', summary:'Offline mode can guide you to verify schemes, but eligibility changes by season/state.', steps:['Select your state before applying.','Keep land/ID/bank documents ready when the official portal asks for them.','Verify the current notification before submitting an application.'], confidence:.5, mode:'offline-client'};
  if(q.includes('disease')||q.includes('leaf')||q.includes('yellow')||q.includes('spot')||q.includes('pest')||q.includes('कीट')||q.includes('रोग'))
    return {intent:'disease', title:'Plant-health triage', summary:'A symptom alone is not enough to safely name a disease.', steps:['Take a close, well-lit photo of both leaf sides.','Note crop age, recent rain/irrigation and visible insects.','Confirm uncertain cases with a local KVK/agri officer before spraying.'], confidence:.45, mode:'offline-client'};
  const hot=weather==='summer'||weather==='hot';
  return {intent:'irrigation', title:'Irrigation decision', summary:`For ${name} on ${soil} soil, offline mode recommends checking root-zone moisture before watering${hot?' and checking more frequently during heat':''}.`, steps:['Do not irrigate by calendar alone.', 'Reduce irrigation after meaningful rainfall and avoid prolonged waterlogging.', 'Use local weather/soil observations to refine timing.'], confidence:.58, mode:'offline-client'};
}
