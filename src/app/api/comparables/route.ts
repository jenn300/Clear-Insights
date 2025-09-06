export async function GET(req: Request) {
  console.log("📢 /api/comparables was called");

  const url = `https://financialmodelingprep.com/api/v3/screeners?...&apikey=${process.env.FMP_API_KEY}`;
  console.log("Fetching URL:", url);

  try {
    const res = await fetch(url);
    const data = await res.json();

    console.log("✅ API Response sample:", data?.[0]); // log first item

    return new Response(JSON.stringify(data), { status: 200 });
  } catch (error) {
    console.error("❌ Error in /api/comparables:", error);
    return new Response(JSON.stringify({ error: "Failed to fetch comparables" }), { status: 500 });
  }
} 