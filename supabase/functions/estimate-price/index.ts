import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, "Content-Type": "application/json" },
  });

const CATEGORIES = ["smartphone", "laptop", "camera"];
const CONDITIONS = ["like new", "good", "fair", "poor"];

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });

  try {
    // 1. Identify the user (uses the caller's token, so RLS applies)
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      {
        global: {
          headers: { Authorization: req.headers.get("Authorization") ?? "" },
        },
      }
    );

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return json({ error: "Unauthorized" }, 401);

    // 2. Validate input
    const input = await req.json();
    const { category, brand, model, age_years, condition, specs } = input;

    if (
      !CATEGORIES.includes(category) ||
      !CONDITIONS.includes(condition) ||
      !brand ||
      !model ||
      typeof age_years !== "number" ||
      age_years < 0 ||
      age_years > 30
    ) {
      return json({ error: "Invalid input. Check category, condition, brand, model and age." }, 400);
    }

    // 3. Load reference prices as context
    const { data: refs } = await supabase
      .from("reference_prices")
      .select("brand, model, release_year, original_price")
      .eq("category", category)
      .ilike("brand", `%${brand}%`)
      .limit(8);

    // 4. Build the prompt
    const prompt = `You are a secondhand electronics price advisor for the Thai market. All prices are in Thai Baht (THB).

Estimate the fair resale price of this used product based on real market conditions.

Product Details:
- Category: ${category}
- Brand & Model: ${brand} ${model}
- Age: ${age_years} years old
- Condition: ${condition}
- Specifications: ${specs || "not provided"}

Reference new prices from our database (use these as anchors, may be empty):
${JSON.stringify(refs ?? [])}

Instructions:
1. Give a realistic estimated resale price in THB
2. Provide a minimum and maximum price range (min <= estimated <= max)
3. If you are uncertain, widen the range appropriately
4. List specific factors that raise this device's price
5. List specific factors that lower this device's price
6. Provide practical selling tips for the Thai market
7. Write a brief summary explaining the estimate
8. Do NOT claim the price is guaranteed — it is an estimate`;

    // 5. Call Gemini with structured JSON output
    const modelName = Deno.env.get("GEMINI_MODEL") ?? "gemini-4-hydrogen";

    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": Deno.env.get("GEMINI_API_KEY")!,
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: "application/json",
            responseSchema: {
              type: "OBJECT",
              properties: {
                estimated_price: { type: "NUMBER" },
                min_price:       { type: "NUMBER" },
                max_price:       { type: "NUMBER" },
                raises_price:    { type: "ARRAY", items: { type: "STRING" } },
                lowers_price:    { type: "ARRAY", items: { type: "STRING" } },
                selling_tips:    { type: "ARRAY", items: { type: "STRING" } },
                summary:         { type: "STRING" },
              },
              required: ["estimated_price", "min_price", "max_price", "summary"],
            },
          },
        }),
      }
    );

    if (!geminiRes.ok) {
      const errText = await geminiRes.text();
      console.error("Gemini error:", errText);
      return json({ error: "AI service unavailable. Please try again." }, 502);
    }

    const geminiData = await geminiRes.json();
    const textPart = geminiData?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!textPart) {
      return json({ error: "AI returned an empty response. Please try again." }, 502);
    }

    const out = JSON.parse(textPart);

    // 6. Sanity-check the AI output
    const { estimated_price: p, min_price: lo, max_price: hi } = out;

    if (
      ![p, lo, hi].every((n) => typeof n === "number" && n > 0) ||
      !(lo <= p && p <= hi)
    ) {
      console.error("Invalid AI prices:", { p, lo, hi });
      return json(
        { error: "AI returned an invalid price. Please try again." },
        502
      );
    }

    // 7. Save to database and return
    const { data: saved, error: insertError } = await supabase
      .from("estimates")
      .insert({
        user_id:         user.id,
        category,
        brand,
        model,
        age_years,
        condition,
        specs:           specs ?? null,
        estimated_price: p,
        min_price:       lo,
        max_price:       hi,
        raises_price:    out.raises_price    ?? [],
        lowers_price:    out.lowers_price    ?? [],
        selling_tips:    out.selling_tips    ?? [],
        summary:         out.summary,
      })
      .select()
      .single();

    if (insertError) {
      console.error("Insert error:", insertError);
      return json({ error: insertError.message }, 500);
    }

    return json(saved);
  } catch (e) {
    console.error("Unexpected error:", e);
    return json({ error: "Something went wrong. Please try again." }, 500);
  }
});
