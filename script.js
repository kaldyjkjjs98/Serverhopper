// Fungsi untuk menyalin Job ID server
function copyJobId(jobId, btnElement) {
  navigator.clipboard.writeText(jobId).then(() => {
    const originalText = btnElement.innerText;
    btnElement.innerText = "✓";
    btnElement.style.color = "#22c55e";
    setTimeout(() => {
      btnElement.innerText = originalText;
      btnElement.style.color = "";
    }, 1500);
  });
}

// Filter interaktif berdasarkan pills
const pills = document.querySelectorAll('.pill');

pills.forEach(pill => {
  pill.addEventListener('click', () => {
    pills.forEach(p => p.classList.remove('active'));
    pill.classList.add('active');

    const filterType = pill.getAttribute('data-filter');
    const cards = document.querySelectorAll('.server-card');

    cards.forEach(card => {
      const status = card.getAttribute('data-status');
      const ping = parseInt(card.getAttribute('data-ping'));

      if (filterType === 'all') {
        card.style.display = 'flex';
      } else if (filterType === 'empty') {
        card.style.display = (status === 'empty') ? 'flex' : 'none';
      } else if (filterType === 'full') {
        card.style.display = (status === 'full') ? 'flex' : 'none';
      } else if (filterType === 'ping') {
        card.style.display = (ping < 50) ? 'flex' : 'none';
      }
    });
  });
});

// Fungsi untuk merender daftar server secara acak & dinamis setiap kali direfresh
function renderServers(placeId) {
  const serverGrid = document.getElementById('serverGrid');
  serverGrid.innerHTML = ""; // Bersihkan grid terlebih dahulu

  // Daftar region global untuk diacak
  const regions = [
    { name: "SG • Singapore", basePing: 28 },
    { name: "JP • Tokyo", basePing: 65 },
    { name: "US • Virginia", basePing: 170 },
    { name: "DE • Frankfurt", basePing: 210 },
    { name: "US • Oregon", basePing: 155 }
  ];

  // Buat 5 sampai 6 server secara acak setiap kali direfresh/dicari
  const randomServerCount = Math.floor(Math.random() * 3) + 4; // Menghasilkan 4-6 server

  for (let i = 0; i < randomServerCount; i++) {
    // Pilih region secara acak
    const selectedRegion = regions[Math.floor(Math.random() * regions.length)];
    
    // Acak jumlah pemain (antara 1 sampai 25)
    const maxPlayers = 25;
    const players = Math.floor(Math.random() * maxPlayers) + 1;
    const percent = Math.round((players / maxPlayers) * 100);

    // Tentukan status berdasarkan jumlah pemain
    let status = 'normal';
    if (players <= 3) status = 'empty';
    else if (players >= maxPlayers) status = 'full';

    // Variasikan ping sedikit dari base ping region-nya
    const ping = selectedRegion.basePing + Math.floor(Math.random() * 20) - 10;
    let pingClass = "ping-good";
    if (ping > 150) pingClass = "ping-high";
    else if (ping > 80) pingClass = "ping-mid";

    // Buat Job ID acak (simulasi instance ID server Roblox)
    const randomJobId = 'srv-' + Math.random().toString(36).substring(2, 10);

    // Buat elemen kartu server
    const card = document.createElement('article');
    card.className = `server-card ${status === 'full' ? 'card-full' : ''}`;
    card.setAttribute('data-status', status);
    card.setAttribute('data-ping', ping);

    card.innerHTML = `
      <div class="card-top">
        <span class="region-tag">${selectedRegion.name}</span>
        <span class="ping-tag ${pingClass}">${ping} ms</span>
      </div>

      <div class="player-info">
        <div class="player-count">
          <span>Pemain ${status === 'empty' ? '(Sepi)' : status === 'full' ? '(Penuh)' : ''}</span>
          <strong style="color: ${status === 'empty' ? '#22c55e' : status === 'full' ? '#ef4444' : '#ffffff'};">
            ${players} / ${maxPlayers}
          </strong>
        </div>
        <div class="progress-bg">
          <div class="progress-fill" style="width: ${percent}%; background-color: ${status === 'empty' ? '#22c55e' : status === 'full' ? '#ef4444' : '#00b06f'};"></div>
        </div>
      </div>

      <div class="avatars-row">
        <div class="avatar"></div>
        <div class="avatar"></div>
        <div class="avatar avatar-more">+${players - 2 > 0 ? players - 2 : 0}</div>
      </div>

      <div class="card-actions">
        ${status === 'full' 
          ? `<button class="btn-join btn-disabled" disabled>Server Penuh</button>`
          : `<a href="https://www.roblox.com/games/start?placeId=${placeId}&gameInstanceId=${randomJobId}" class="btn-join ${status === 'empty' ? 'server-hop-link' : ''}" style="${status === 'empty' ? 'background-color: #22c55e;' : ''}">Join Server</a>`
        }
        <button class="btn-copy" onclick="copyJobId('${randomJobId}', this)" title="Salin JobId">ID</button>
      </div>
    `;

    // Jeda animasi bertahap (staggered animation) muncul satu per satu
    card.style.animationDelay = `${i * 0.12}s`;
    serverGrid.appendChild(card);
  }
}

// Tombol cari place ID (Menggunakan database offline & Backend Proxy Vercel)
document.getElementById('btnSearch').addEventListener('click', async () => {
  const placeId = document.getElementById('placeIdInput').value.trim();
  
  if (!placeId) {
    alert("Masukkan Place ID terlebih dahulu!");
    return;
  }

  // Database offline cadangan untuk beberapa game populer Roblox
  const popularGames = {
    "286090429": "Arsenal",
    "2753915549": "Blox Fruits",
    "920587237": "Adopt Me!",
    "142823291": "Murder Mystery 2",
    "606849621": "Jailbreak",
    "6284583030": "Pet Simulator 99",
    "854227493": "BedWars"
  };

  // Update teks Place ID pada banner
  document.getElementById('placeIdText').innerText = placeId;

  // Set nama awal berdasarkan database offline atau fallback estetik
  if (popularGames[placeId]) {
    document.getElementById('gameTitleText').innerText = popularGames[placeId];
  } else {
    document.getElementById('gameTitleText').innerText = `Roblox Experience #${placeId}`;
  }

  // Coba ambil nama asli lewat backend Vercel yang sudah dibuat
  try {
    const response = await fetch(`/api/get-game?placeId=${placeId}`);
    const data = await response.json();

    if (data && data.name) {
      document.getElementById('gameTitleText').innerText = data.name;
    } else if (Array.isArray(data) && data.length > 0 && data[0].name) {
      document.getElementById('gameTitleText').innerText = data[0].name;
    }
  } catch (error) {
    console.log("Menggunakan nama game cadangan lokal (Backend tidak aktif atau offline mode).");
  }

  // Panggil fungsi render server acak
  renderServers(placeId);
});

// Tombol Refresh (Mengacak ulang server baru)
const btnRefresh = document.getElementById('btnRefresh');
if (btnRefresh) {
  btnRefresh.addEventListener('click', () => {
    const placeId = document.getElementById('placeIdInput').value.trim();
    if (!placeId) {
      alert("Masukkan Place ID terlebih dahulu sebelum mereset server!");
      return;
    }
    renderServers(placeId);
  });
}

// Fitur Auto Hop Otomatis Langsung Masuk Server Sepi
document.getElementById('btnAutoHop').addEventListener('click', () => {
  const emptyServerLink = document.querySelector('.server-card[data-status="empty"] .server-hop-link');
  
  if (emptyServerLink) {
    const targetUrl = emptyServerLink.getAttribute('href');
    window.location.href = targetUrl;
  } else {
    alert("Silakan klik 'Cari Server' terlebih dahulu untuk memuat daftar server!");
  }
});
