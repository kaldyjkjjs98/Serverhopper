export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET');

  const { placeId } = req.query;
  if (!placeId) {
    return res.status(400).json({ error: 'Place ID is required' });
  }

  const apiKey = process.env.ROBLOX_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'ROBLOX_API_KEY is not configured' });
  }

  try {
    // 1. Ambil nama game dari Universe API
    const universeRes = await fetch(`https://apis.roblox.com/universes/v1/places/${placeId}/universe`, {
      headers: { 'x-api-key': apiKey }
    });

    let gameName = "Roblox Experience";
    if (universeRes.ok) {
      const universeData = await universeRes.json();
      const universeId = universeData.universeId;
      if (universeId) {
        const gameRes = await fetch(`https://games.roblox.com/v1/games?universeIds=${universeId}`);
        if (gameRes.ok) {
          const gameData = await gameRes.json();
          if (gameData.data && gameData.data.length > 0) {
            gameName = gameData.data[0].name;
          }
        }
      }
    }

    // 2. Ambil daftar server publik dan saring yang masih aktif
    const serversRes = await fetch(`https://games.roblox.com/v1/games/${placeId}/servers/Public?limit=100`, {
      headers: { 'x-api-key': apiKey }
    });

    let servers = [];
    if (serversRes.ok) {
      const serversData = await serversRes.json();
      // Hanya ambil server yang pemainnya belum mencapai batas maksimal (tidak penuh)
      servers = (serversData.data || []).filter(server => server.playing < server.maxPlayers);
    }

    return res.status(200).json({
      name: gameName,
      servers: servers
    });

  } catch (error) {
    return res.status(500).json({ error: 'Internal Server Error', details: error.message });
  }
  }
