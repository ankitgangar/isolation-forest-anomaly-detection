const el = id => document.getElementById(id);
let currentFile, timer, revision = 0, loading = false;
async function loadExample() {
  const ticket = ++revision;
  loading = true;
  currentFile = null;
  el('file').value = '';
  const name = el('example').value;
  el('download').href = `/datasets/${name}`;
  try {
    const response = await fetch(`/datasets/${name}`);
    if (!response.ok) throw Error('Could not load example.');
    const blob = await response.blob();
    if (ticket !== revision) return;
    currentFile = new File([blob], name, {type:'text/csv'});
    loading = false;
    detect();
  } catch (error) { if (ticket === revision) { loading = false; el('status').textContent = error.message; } }
}
async function detect() {
  if (!currentFile || loading) return;
  const ticket = ++revision;
  const form = new FormData();
  form.append('file', currentFile);
  form.append('contamination', el('contamination').value);
  form.append('estimators', el('estimators').value);
  el('status').textContent = 'Running Isolation Forest…';
  try {
    const response = await fetch('/detect', {method:'POST', body:form});
    const data = await response.json();
    if (ticket !== revision) return;
    if (!response.ok) throw Error(data.error || 'Detection failed.');
    const traces = [1,-1].map(label => {
      const indices = data.labels.map((v,i)=>v===label?i:-1).filter(i=>i>=0);
      return {type:'scatter', mode:'markers', name:label===1?'Normal':'Anomaly', x:indices.map(i=>data.x[i]), y:indices.map(i=>data.y[i]), customdata:indices.map(i=>[i+1,data.scores[i]]), marker:{color:label===1?'#2563eb':'#dc2626',size:label===1?7:10,opacity:0.8}, hovertemplate:'Row %{customdata[0]}<br>X: %{x}<br>Y: %{y}<br>Score: %{customdata[1]:.4f}<extra>%{fullData.name}</extra>'};
    });
    Plotly.react('plot', traces, {margin:{t:20,r:20,b:60,l:65},xaxis:{title:data.columns[0]},yaxis:{title:data.columns[1]},legend:{orientation:'h'},hovermode:'closest'}, {responsive:true});
    el('total').textContent = data.total;
    el('normal').textContent = data.total-data.anomalies;
    el('anomalies').textContent = data.anomalies;
    el('features').textContent = `Model uses ${data.columns.length} numeric columns; plot shows the first two.`;
    el('status').textContent = `Analyzed ${currentFile.name}`;
  } catch(error) { if(ticket===revision) { el('status').textContent=error.message; ['total','normal','anomalies'].forEach(id=>el(id).textContent='—'); el('features').textContent=''; Plotly.purge('plot'); } }
}
el('file').addEventListener('change',()=>{ if(el('file').files.length){++revision;loading=false;currentFile=el('file').files[0];detect();} });
el('example').addEventListener('change',loadExample);
for(const [id,out] of [['contamination','cvalue'],['estimators','evalue']]){
  el(id).addEventListener('input',()=>{el(out).textContent=id==='contamination'?Number(el(id).value).toFixed(2):el(id).value;clearTimeout(timer);if(!loading) ++revision;timer=setTimeout(detect,350);});
}
loadExample();
