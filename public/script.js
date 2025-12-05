// fetch and list songs on index
async function fetchSongs(){
  const res = await fetch('/api/musicas');
  const list = await res.json();
  const el = document.getElementById('songList');
  if(!list.length) el.innerHTML = '<div class="muted">Nenhuma música disponível.</div>';
  else {
    el.innerHTML = list.map(s=>`
      <div class="song">
        <div>
          <strong>${s.titulo}</strong><br><small class="muted">${s.data_upload}</small>
          <div><audio controls src="/uploads/${encodeURIComponent(s.arquivo)}"></audio></div>
        </div>
        <div>
          <a class="btn small" href="/uploads/${encodeURIComponent(s.arquivo)}" target="_blank">Play</a>
          <a class="btn small" href="/download/${s.id}">⬇ Download</a>
        </div>
      </div>
    `).join('');
  }
}

document.getElementById('uploadForm').addEventListener('submit', async e=>{
  e.preventDefault();
  const file = document.getElementById('file').files[0];
  const titulo = document.getElementById('titulo').value;
  if(!file) return alert('Selecione um arquivo');
  const fd = new FormData();
  fd.append('musica', file);
  fd.append('titulo', titulo);
  const status = document.getElementById('uploadStatus');
  status.textContent = 'Enviando...';
  const res = await fetch('/upload',{method:'POST',body:fd});
  const j = await res.json();
  status.textContent = j.success ? 'Upload concluído' : 'Erro';
  fetchSongs();
});

fetchSongs();
