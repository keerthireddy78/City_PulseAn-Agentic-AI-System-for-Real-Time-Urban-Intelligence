import { onRequest } from "firebase-functions/v2/https";
import { onDocumentCreated } from "firebase-functions/v2/firestore";
import * as admin from "firebase-admin";
import fetch from "node-fetch";

admin.initializeApp();

// 🧩 Base URLs for n8n workflows
const N8N_REPORTS_URL = "https://city-pulse18.app.n8n.cloud/webhook/ingest/reports";
const N8N_SCRAPE_URL  = "https://city-pulse18.app.n8n.cloud/webhook/ingest/scrape";

// 🌐 Basic test endpoint (for quick verification)
export const helloWorld = onRequest((req, res) => {
  res.status(200).send("👋 Hello from CityPulse Functions (Deployed Successfully)");
});

// 🧠 Helper function to safely send data to n8n
async function sendToN8N(url: string, payload: any) {
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      console.error(`❌ n8n webhook failed (${response.status}): ${await response.text()}`);
    } else {
      console.log(`✅ Sent to n8n successfully (${url})`);
    }
  } catch (error) {
    console.error(`🚨 Network or n8n error for ${url}:`, error);
  }
}

// 🔔 Trigger when new user-submitted report is created
export const onReportCreate = onDocumentCreated("reports/{reportId}", async (event) => {
  const snap = event.data;
  if (!snap) return;

  const report = snap.data();
  console.log("📥 New user report:", report);

  await sendToN8N(N8N_REPORTS_URL, {
    id: event.params.reportId,
    ...report,
  });

  await snap.ref.update({
    status: report?.status || "pending",
    forwardedTo: "n8n_ingest_reports",
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  });
});

// 🔔 Trigger when new scraped report is created
export const onScrapeReportCreate = onDocumentCreated("scrape_reports/{reportId}", async (event) => {
  const snap = event.data;
  if (!snap) return;

  const scrapeReport = snap.data();
  console.log("📥 New scrape report:", scrapeReport);

  await sendToN8N(N8N_SCRAPE_URL, {
    id: event.params.reportId,
    ...scrapeReport,
  });

  await snap.ref.update({
    status: scrapeReport?.status || "pending",
    forwardedTo: "n8n_ingest_scrape",
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  });
});
