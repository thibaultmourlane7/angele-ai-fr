document.getElementById('sendBtn').addEventListener('click', async () => {
  const input = document.getElementById('userInput').value.trim();
  const genImage = document.getElementById('genImage').checked;
  const resultText = document.getElementById('textResp');
  const resultImg = document.getElementById('imgResp');

  if(!input){ alert('Écris d\'abord ta demande.'); return; }

  resultText.textContent = '⏳ Angèl réfléchit...';
  resultImg.innerHTML = '';

  try {
    const res = await fetch('/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: input, generateImage: genImage })
    });

    if(!res.ok){
      const err = await res.json().catch(()=>({error:'Erreur inconnue'}));
      resultText.textContent = 'Erreur : ' + (err.error || JSON.stringify(err));
      return;
    }

    const data = await res.json();
    resultText.textContent = data.text || 'Aucune réponse texte.';
    if(data.image){
      const img = document.createElement('img');
      img.src = data.image;
      img.alt = 'Image générée';
      resultImg.appendChild(img);
    }
  } catch(e){
    resultText.textContent = 'Erreur de connexion : ' + e.message;
  }
});

document.getElementById('clearBtn').addEventListener('click', () => {
  document.getElementById('userInput').value = '';
  document.getElementById('textResp').textContent = 'Aucune réponse pour le moment.';
  document.getElementById('imgResp').innerHTML = '';
});
