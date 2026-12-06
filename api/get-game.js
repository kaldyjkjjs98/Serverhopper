export default async function handler(req, res) {
    // Mengizinkan web kamu mengakses backend ini
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET');

    const { placeId } = req.query;

    if (!placeId) {
        return res.status(400).json({ error: 'Place ID diperlukan!' });
    }

    try {
        // Menggunakan API Key yang tersimpan aman di server Vercel (Environment Variables)
        const response = await fetch(`https://apis.roblox.com/universes/v1/places/${placeId}/universe`, {
            headers: {
                'x-api-key': process.env.ROBLOX_API_KEY
            }
        });

        if (!response.ok) {
            throw new Error('Gagal mengambil data dari Roblox');
        }

        const data = await response.json();
        
        // Kirim balik hasilnya ke web frontend HP kamu
        return res.status(200).json(data);
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
}
